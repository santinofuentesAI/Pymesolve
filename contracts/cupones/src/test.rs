#![cfg(test)]
use super::*;
use soroban_sdk::{Env, String, testutils::Address as _};

fn s(env: &Env, text: &str) -> String {
    String::from_str(env, text)
}

#[test]
fn flujo_alianza_y_quema_unica() {
    let env = Env::default();
    env.mock_all_auths();

    let id_contrato = env.register(Cupones, ());
    let client = CuponesClient::new(&env, &id_contrato);

    let soda = Address::generate(&env);
    let barberia = Address::generate(&env);
    let cliente = Address::generate(&env);
    let promotor = Address::generate(&env);

    let cupon_id = client.emitir(
        &soda,
        &Some(barberia.clone()),
        &s(&env, "Casado + Corte"),
        &s(
            &env,
            "20% en Barbería El Corte al almorzar en Soda El Casado",
        ),
        &2,
    );
    assert_eq!(cupon_id, 1);

    client.reclamar(&cupon_id, &cliente, &Some(promotor.clone()));
    // El aliado (barbería) escanea y quema el pase en mostrador
    client.canjear(&cupon_id, &cliente, &barberia);

    let cupon = client.obtener(&cupon_id);
    assert_eq!(cupon.usos, 1);
    assert_eq!(client.referidos_de(&promotor), 1);

    let pase = client.pase_de(&cupon_id, &cliente).unwrap();
    assert!(pase.usado);

    // No se puede reutilizar el mismo QR/pase
    let segundo = client.try_canjear(&cupon_id, &cliente, &soda);
    assert_eq!(segundo, Err(Ok(Error::YaCanjeado)));
}

#[test]
fn bloquea_tercero_y_cupon_agotado() {
    let env = Env::default();
    env.mock_all_auths();

    let id_contrato = env.register(Cupones, ());
    let client = CuponesClient::new(&env, &id_contrato);

    let emisor = Address::generate(&env);
    let intruso = Address::generate(&env);
    let c1 = Address::generate(&env);
    let c2 = Address::generate(&env);

    let id = client.emitir(
        &emisor,
        &None,
        &s(&env, "Café gratis"),
        &s(&env, "1 café chorreado con tu primer pedido"),
        &1,
    );

    // Un tercero no autorizado no puede validar canjes
    assert_eq!(
        client.try_canjear(&id, &c1, &intruso),
        Err(Ok(Error::NoAutorizado))
    );

    // El emisor sí puede quemar el primer canje
    client.canjear(&id, &c1, &emisor);

    // Al llegar a usos_max = 1, un segundo cliente recibe Error::Agotado
    assert_eq!(
        client.try_reclamar(&id, &c2, &None),
        Err(Ok(Error::Agotado))
    );
    assert_eq!(
        client.try_canjear(&id, &c2, &emisor),
        Err(Ok(Error::Agotado))
    );
}

#[test]
fn desactivar_detiene_reclamos() {
    let env = Env::default();
    env.mock_all_auths();

    let id_contrato = env.register(Cupones, ());
    let client = CuponesClient::new(&env, &id_contrato);

    let emisor = Address::generate(&env);
    let cliente = Address::generate(&env);

    let id = client.emitir(
        &emisor,
        &None,
        &s(&env, "Promo lunes"),
        &s(&env, "2x1 en empanadas"),
        &5,
    );
    client.desactivar(&id, &emisor);

    assert_eq!(
        client.try_reclamar(&id, &cliente, &None),
        Err(Ok(Error::Inactivo))
    );
    assert_eq!(client.listar().len(), 1);
}
