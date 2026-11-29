#![no_std]
//! # Cupones
//!
//! Cupones QR y alianzas de referidos entre comercios locales en Stellar.
//! Un comercio emite una promo (opcionalmente ligada a un comercio aliado del
//! barrio); cada cliente reclama su pase una sola vez y, al presentarlo en el
//! local, el dueño o el aliado lo quema en cadena para evitar capturas repetidas.

use soroban_sdk::{
    Address, Env, String, Vec, contract, contracterror, contractevent, contractimpl, contracttype,
};

pub const MAX_TITULO_LEN: u32 = 96;
pub const MAX_PREMIO_LEN: u32 = 140;
pub const MAX_LISTAR: u32 = 30;

const DAY_IN_LEDGERS: u32 = 17_280;
const TTL_EXTEND_TO: u32 = 30 * DAY_IN_LEDGERS;
const TTL_THRESHOLD: u32 = TTL_EXTEND_TO - DAY_IN_LEDGERS;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    /// Ese cupón no existe.
    NoExiste = 1,
    /// Este cupón ya no está activo.
    Inactivo = 2,
    /// Se acabaron los usos disponibles de este cupón.
    Agotado = 3,
    /// Ya reclamaste o usaste este cupón.
    YaCanjeado = 4,
    /// Solo el comercio emisor o su aliado pueden validar este canje.
    NoAutorizado = 5,
    /// El título o premio está vacío o es demasiado largo.
    TextoInvalido = 6,
    /// El máximo de usos debe ser mayor a cero.
    UsosInvalidos = 7,
    /// No puedes referirte a ti mismo.
    AutoReferido = 8,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Cupon {
    pub id: u32,
    pub emisor: Address,
    pub aliado: Option<Address>,
    pub titulo: String,
    pub premio: String,
    pub usos_max: u32,
    pub usos: u32,
    pub activo: bool,
    pub creado_en: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Pase {
    pub cupon_id: u32,
    pub cliente: Address,
    pub referido_por: Option<Address>,
    pub usado: bool,
    pub reclamado_en: u64,
    pub canjeado_en: u64,
}

#[contracttype]
enum DataKey {
    Contador,
    Cupon(u32),
    Pase(u32, Address),
    Referidos(Address),
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CuponEmitido {
    #[topic]
    pub emisor: Address,
    pub id: u32,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PaseReclamado {
    #[topic]
    pub cupon_id: u32,
    #[topic]
    pub cliente: Address,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CuponCanjeado {
    #[topic]
    pub cupon_id: u32,
    #[topic]
    pub operador: Address,
    pub cliente: Address,
}

#[contract]
pub struct Cupones;

#[contractimpl]
impl Cupones {
    /// Emite un cupón nuevo para un comercio o una alianza entre dos comercios.
    pub fn emitir(
        env: Env,
        emisor: Address,
        aliado: Option<Address>,
        titulo: String,
        premio: String,
        usos_max: u32,
    ) -> Result<u32, Error> {
        emisor.require_auth();

        if titulo.is_empty()
            || premio.is_empty()
            || titulo.len() > MAX_TITULO_LEN
            || premio.len() > MAX_PREMIO_LEN
        {
            return Err(Error::TextoInvalido);
        }
        if usos_max == 0 {
            return Err(Error::UsosInvalidos);
        }

        let siguiente: u32 = env
            .storage()
            .instance()
            .get(&DataKey::Contador)
            .unwrap_or(0)
            + 1;
        env.storage().instance().set(&DataKey::Contador, &siguiente);
        env.storage()
            .instance()
            .extend_ttl(TTL_THRESHOLD, TTL_EXTEND_TO);

        let cupon = Cupon {
            id: siguiente,
            emisor: emisor.clone(),
            aliado,
            titulo,
            premio,
            usos_max,
            usos: 0,
            activo: true,
            creado_en: env.ledger().timestamp(),
        };

        let key = DataKey::Cupon(siguiente);
        env.storage().persistent().set(&key, &cupon);
        env.storage()
            .persistent()
            .extend_ttl(&key, TTL_THRESHOLD, TTL_EXTEND_TO);

        CuponEmitido {
            emisor,
            id: siguiente,
        }
        .publish(&env);

        Ok(siguiente)
    }

    /// Un cliente reclama su pase único (evita reenvío infinito por WhatsApp).
    pub fn reclamar(
        env: Env,
        cupon_id: u32,
        cliente: Address,
        referido_por: Option<Address>,
    ) -> Result<(), Error> {
        cliente.require_auth();

        if let Some(ref ref_addr) = referido_por
            && *ref_addr == cliente
        {
            return Err(Error::AutoReferido);
        }

        let cupon = Self::cargar_cupon(&env, cupon_id)?;
        if !cupon.activo {
            return Err(Error::Inactivo);
        }
        if cupon.usos >= cupon.usos_max {
            return Err(Error::Agotado);
        }

        let key = DataKey::Pase(cupon_id, cliente.clone());
        if env.storage().persistent().has(&key) {
            return Err(Error::YaCanjeado);
        }

        let pase = Pase {
            cupon_id,
            cliente: cliente.clone(),
            referido_por,
            usado: false,
            reclamado_en: env.ledger().timestamp(),
            canjeado_en: 0,
        };
        env.storage().persistent().set(&key, &pase);
        env.storage()
            .persistent()
            .extend_ttl(&key, TTL_THRESHOLD, TTL_EXTEND_TO);

        PaseReclamado { cupon_id, cliente }.publish(&env);
        Ok(())
    }

    /// El comercio emisor o su aliado quema el pase en el mostrador al escanear el QR.
    pub fn canjear(
        env: Env,
        cupon_id: u32,
        cliente: Address,
        operador: Address,
    ) -> Result<(), Error> {
        operador.require_auth();

        let c_key = DataKey::Cupon(cupon_id);
        let mut cupon = Self::cargar_cupon(&env, cupon_id)?;

        let autorizado = operador == cupon.emisor
            || match &cupon.aliado {
                Some(a) => *a == operador,
                None => false,
            };
        if !autorizado {
            return Err(Error::NoAutorizado);
        }
        if !cupon.activo {
            return Err(Error::Inactivo);
        }
        if cupon.usos >= cupon.usos_max {
            return Err(Error::Agotado);
        }

        let p_key = DataKey::Pase(cupon_id, cliente.clone());
        let mut pase: Pase = env.storage().persistent().get(&p_key).unwrap_or(Pase {
            cupon_id,
            cliente: cliente.clone(),
            referido_por: None,
            usado: false,
            reclamado_en: env.ledger().timestamp(),
            canjeado_en: 0,
        });

        if pase.usado {
            return Err(Error::YaCanjeado);
        }

        let ahora = env.ledger().timestamp();
        pase.usado = true;
        pase.canjeado_en = ahora;
        env.storage().persistent().set(&p_key, &pase);
        env.storage()
            .persistent()
            .extend_ttl(&p_key, TTL_THRESHOLD, TTL_EXTEND_TO);

        if let Some(ref ref_addr) = pase.referido_por {
            let r_key = DataKey::Referidos(ref_addr.clone());
            let total: u32 = env.storage().persistent().get(&r_key).unwrap_or(0) + 1;
            env.storage().persistent().set(&r_key, &total);
            env.storage()
                .persistent()
                .extend_ttl(&r_key, TTL_THRESHOLD, TTL_EXTEND_TO);
        }

        cupon.usos += 1;
        env.storage().persistent().set(&c_key, &cupon);
        env.storage()
            .persistent()
            .extend_ttl(&c_key, TTL_THRESHOLD, TTL_EXTEND_TO);

        CuponCanjeado {
            cupon_id,
            operador,
            cliente,
        }
        .publish(&env);

        Ok(())
    }

    /// Pausa un cupón para detener nuevos reclamos o canjes.
    pub fn desactivar(env: Env, cupon_id: u32, emisor: Address) -> Result<(), Error> {
        emisor.require_auth();
        let key = DataKey::Cupon(cupon_id);
        let mut cupon = Self::cargar_cupon(&env, cupon_id)?;
        if cupon.emisor != emisor {
            return Err(Error::NoAutorizado);
        }
        cupon.activo = false;
        env.storage().persistent().set(&key, &cupon);
        env.storage()
            .persistent()
            .extend_ttl(&key, TTL_THRESHOLD, TTL_EXTEND_TO);
        Ok(())
    }

    pub fn obtener(env: Env, cupon_id: u32) -> Result<Cupon, Error> {
        Self::cargar_cupon(&env, cupon_id)
    }

    pub fn pase_de(env: Env, cupon_id: u32, cliente: Address) -> Option<Pase> {
        env.storage()
            .persistent()
            .get(&DataKey::Pase(cupon_id, cliente))
    }

    pub fn referidos_de(env: Env, referente: Address) -> u32 {
        env.storage()
            .persistent()
            .get(&DataKey::Referidos(referente))
            .unwrap_or(0)
    }

    pub fn listar(env: Env) -> Vec<Cupon> {
        let total: u32 = env
            .storage()
            .instance()
            .get(&DataKey::Contador)
            .unwrap_or(0);
        let mut res = Vec::new(&env);
        let inicio = if total > MAX_LISTAR {
            total - MAX_LISTAR + 1
        } else {
            1
        };
        let mut i = total;
        while i >= inicio {
            if let Some(c) = env.storage().persistent().get(&DataKey::Cupon(i)) {
                res.push_back(c);
            }
            if i == 1 {
                break;
            }
            i -= 1;
        }
        res
    }

    fn cargar_cupon(env: &Env, cupon_id: u32) -> Result<Cupon, Error> {
        env.storage()
            .persistent()
            .get(&DataKey::Cupon(cupon_id))
            .ok_or(Error::NoExiste)
    }
}

mod test;
