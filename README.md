<p align="center">
  <img src="docs/images/hero-banner.jpg" alt="PymeSolve — Tres comercios, un solo encargo, pagás una vez" width="100%" />
</p>

<h1 align="center">PymeSolve</h1>

<p align="center">
  <strong>¿Quién te lo hace? La pyme paga una vez, no tres.</strong><br />
  Mercado de encargos compartidos para pequeñas y medianas empresas en Costa Rica, sobre Stellar Testnet, Trustless Work y Cavos.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Stellar-Testnet-18130D?style=for-the-badge&logo=stellar&logoColor=F2BE54" alt="Stellar Testnet" />
  <img src="https://img.shields.io/badge/Soroban_SDK-26-F2BE54?style=for-the-badge&labelColor=18130D" alt="Soroban SDK 26" />
  <img src="https://img.shields.io/badge/Trustless_Work-API_V1-1F6B32?style=for-the-badge" alt="Trustless Work" />
  <img src="https://img.shields.io/badge/Cavos-Email_%26_Google-18130D?style=for-the-badge" alt="Cavos" />
  <img src="https://img.shields.io/badge/React_19-Vite_8-18130D?style=for-the-badge&logo=react&logoColor=F2BE54" alt="React 19 + Vite 8" />
  <img src="https://img.shields.io/badge/License-Apache_2.0-594F43?style=for-the-badge" alt="Apache-2.0" />
</p>

---

Una pyme publica lo que necesita. Si otro comercio pide algo parecido en el mismo rubro, **se juntan ambos problemas en un solo encargo** (asistido en local por IA o plantillas). Un oficio verificado ve el encargo, lo toma y entrega la **carta del lunes**, mientras el USDC espera en un **retén** de Trustless Work hasta que otra persona confirma **Yo lo vi**.

Sin extensiones ni frases semilla: con **Cavos** se entra con correo o Google y el XLM solo cubre comisiones mínimas de red. Además incluye un modo rápido tipo mazo de tarjetas (**deslizar a la derecha = Me sirve**, **izquierda = Ahora no**) que guarda personas y moldes en **Gente que me sirve**, con perfil completo y chat directo en **Encargos**.

---

## Así se ve la app

Diseño móvil en columna de **440 px**, colores sólidos, bordes firmes y tres temas (**Papel claro**, **Verde campo** y **Noche**).

| Bienvenida (4 pasos) | Problemas y precio comparado | Encargo y fases | Modo tarjetas (Dopamina) | Tema Noche |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/images/screen-intro.png" alt="Bienvenida de PymeSolve" width="180" /> | <img src="docs/images/screen-problemas.png" alt="Pantalla Problemas" width="180" /> | <img src="docs/images/screen-encargo.png" alt="Detalle del encargo" width="180" /> | <img src="docs/images/screen-dopamina.png" alt="Modo tarjetas Pasar oficios" width="180" /> | <img src="docs/images/screen-noche.png" alt="Ajustes en tema Noche" width="180" /> |

---

## El caso que abre

**Soda El Casado**, **Pulpería Doña Lidi** y **Salón Nidia** necesitan el mismo clip de 20 segundos: el plato contra la ventana y el nombre del local al final.

- **Sin PymeSolve:** tres presupuestos separados (**30 USDC** cada local).
- **Con PymeSolve:** un solo encargo (**10 USDC** cada uno, meta **30 USDC**). El oficio cobra la meta completa una vez, deja la **carta del lunes** como molde y puede volver a cobrarla con el próximo grupo.

> Hecha para probar en **Stellar Testnet**. La plata de prueba no tiene valor real.

---

## Cómo funciona, de punta a punta

<p align="center">
  <img src="docs/images/how-it-works.jpg" alt="Flujo visual de PymeSolve en 4 pasos" width="100%" />
</p>

```mermaid
flowchart LR
  A["1. Publicar problema<br/>(rubro + monto)"] --> B["2. Juntar gemelos<br/>(1 solo encargo)"]
  B --> C["3. Oficio verificado<br/>toma el encargo"]
  C --> D["4. Pymes dejan USDC<br/>en el retén"]
  D --> E["5. Carta del lunes<br/>+ «Yo lo vi»"]
  E --> F["6. Suelta el USDC<br/>(o desempata la mesa)"]
```

1. **Una pyme publica el problema:** rubro, dos o tres oraciones y cuánto aporta.
2. **Se juntan gemelos:** si hay pedidos parecidos del mismo rubro, se arma un solo encargo y se muestra cuánto sale sumarse vs. hacerlo solo.
3. **Cada comercio confirma su parte** y un oficio verificado (externo al grupo) toma el encargo.
4. **Cada comercio deposita su USDC en el retén** de Trustless Work.
5. **El oficio deja la carta del lunes** con el paso a paso replicable y el enlace de entrega.
6. **Otra persona toca «Yo lo vi»** y se libera el USDC. Si hay desacuerdo, **la mesa** lee el chat y parte el monto.

---

## Tres roles en la misma app

La navegación inferior y el flujo completo cambian según quién entra. El selector de persona de prueba vive colapsado al fondo de **Ajustes**.

| Rol | Qué hace | Pestañas abajo |
| --- | --- | --- |
| **Comercio (Pyme)** | Publica pedidos, se suma a gemelos, deposita en el retén y confirma entregas. | `Problemas` · `Encargos` · `Publicar` · `Libro` · `Ajustes` |
| **Oficio** | Toma encargos, abre el retén, entrega la carta del lunes y reutiliza moldes. | `Ofertas` · `Encargos` · `Chats` · `Libro` · `Ajustes` |
| **Mesa** | Revisa altas de portafolio y desempata disputas cuando un comercio la llama. | `Mesa` · `Altas` · `Chats` · `Libro` · `Ajustes` |

- **Búsqueda directa:** una frase, un resultado claro (sin grillas interminables).
- **Privacidad en el Libro:** cada pyme ve su propio nombre; los demás aparecen como **Un comercio** o **Un oficio**. Solo la mesa ve los nombres reales.
- **Gente que me sirve:** lo que marcás a la derecha en el mazo queda en **Encargos** con perfil, enlaces de trabajo y chat directo.

---

## Qué va a la red y qué queda en tu máquina

<p align="center">
  <img src="docs/images/architecture-map.jpg" alt="Arquitectura híbrida on-chain y off-chain de PymeSolve" width="100%" />
</p>

| Pieza | Dónde vive | Qué guarda |
| --- | --- | --- |
| **Cuenta** | Cavos (correo / Google) o wallet | La dirección `G…` que firma. La llave nunca la ve la app. |
| **Contrato `pools`** | Stellar Testnet (Scaffold) | Quién se unió, cuánto comprometió, quién tomó el oficio, estado y dirección del retén. |
| **Contrato `cupones`** | Stellar Testnet (Soroban) | Cupones QR y alianzas de referidos entre comercios vecinos que se queman al canjearse. |
| **Retén** | Trustless Work (`@trustless-work/escrow`) | Mantiene el USDC bloqueado hasta la carta y la mayoría de **Yo lo vi**; riel híbrido SINPE local + USDC remoto (`SEP-24`). |
| **Mesa local** | `server/` (`node:http` + `node:sqlite`) | Nombres, barrio, chats, «Me sirve», Drive, altas y el Libro visible. |
| **IA local (opcional)** | Ollama (`gemma4:e2b`) | Redacta resúmenes de gemelos y viñetas; con fallback a plantillas. Nunca firma ni mueve dinero. |

- **Contrato `pools` desplegado en Testnet:** [`CDMSG23ZH5L7YKSGZ2EN4RGFI65OU4DGVOAKUDTXEGWSWPA2U23BH3RU`](https://stellar.expert/explorer/testnet/contract/CDMSG23ZH5L7YKSGZ2EN4RGFI65OU4DGVOAKUDTXEGWSWPA2U23BH3RU)
- **Contrato `cupones` desplegado en Testnet:** [`CAZB2YF3QW565VYOFTRBGBYEN4KNWBVK6KUYMRSGZVONADK7WQILIN7G`](https://stellar.expert/explorer/testnet/contract/CAZB2YF3QW565VYOFTRBGBYEN4KNWBVK6KUYMRSGZVONADK7WQILIN7G)

---

## Cómo correrlo en local

Requisitos: **Node.js 22+**, **Rust con `rustup`** y **git** (en Windows, WSL2).

```bash
npm run setup:tools
npm install
npm run doctor
npm run contracts:build
npm start
```

Abrí [`http://localhost:5173`](http://localhost:5173). La primera compilación de contratos puede tardar cerca de un minuto. Para presentaciones en vivo sin hot-reload: `npm run present`.

### Variables públicas (`app/.env`, gitignored)

- `PUBLIC_CAVOS_APP_ID`: habilita entrada con correo o Google (en [cavos.xyz/dashboard](https://cavos.xyz/dashboard), el origen permitido en desarrollo es `http://localhost:5173`, sin barra final).
- `PUBLIC_TRUSTLESS_WORK_API_KEY`: habilita el retén en testnet desde [dapp.trustlesswork.com](https://dapp.trustlesswork.com).

### Probar el flujo completo en 6 pasos

1. Abrí **Problemas** y revisá el encargo de las tres pymes (**10 USDC** cada una, meta **30 USDC**).
2. Entrá con correo o wallet arriba a la derecha.
3. En **Ajustes**, tocá **Cargar plata de prueba** (fondea XLM con Friendbot, abre trustline USDC y carga dólares de prueba).
4. Cambiá a **Usuario / Oficio** al fondo de **Ajustes** y tomá el encargo + abrí el retén.
5. Como **Pyme**, depositá tu parte en el retén.
6. Como **Oficio**, entregá la **carta del lunes**; otra pyme toca **Yo lo vi** y se libera el USDC.

---

## Estructura y comandos

```text
├── app/                Frontend React 19 + Vite (PymeSolve en app/src/market/)
├── app-lib/            Red, wallet kit, Friendbot y clientes generados
├── api/                Entrada serverless para despliegue en Vercel (/api/*)
├── contracts/          Contratos Soroban en Rust (pools, cupones, fondos, reputation)
├── server/             Mesa local en Node (HTTP + SQLite + matching + Gemma)
├── pitch/              Presentación interactiva en 13 láminas (pitch/index.html)
├── docs/images/        Banners, diagramas y capturas para documentación
└── scripts/            doctor, build de contratos, present y sync de skills
```

| Comando | Qué hace |
| --- | --- |
| `npm start` | Compila/despliega en testnet, genera clientes y levanta Vite + mesa local. |
| `npm run present` | Levanta la demo en `:5173` sin recarga en caliente y vigila `:8787`. |
| `npm run doctor` | Verifica herramientas, `app/.env`, red y claves públicas. |
| `npm run contracts:build` | Compila, despliega contratos y regenera `app-lib/clients`. |
| `npm run contracts:test` | Corre los tests de Rust (`cargo test`). |
| `npm run test:mesa` | Corre los tests del servidor local y motor de gemelos. |
| `npm run check` | Ejecuta contratos, `cargo fmt`, TypeScript, ESLint y Prettier. |

---

## Base técnica y licencia

PymeSolve está construida sobre [Scaffold Stellar](https://github.com/stellar-scaffold/cli) (Apache-2.0, The Aha Company), usando **Soroban SDK 26**, **Trustless Work** (`@trustless-work/escrow` 3.0.5, API V1) y **Cavos** (`@cavos/kit` 0.2.5) en `testnet` (`scaffold.yml` v2, CLI 0.0.28).

El detalle de atribuciones está en [`NOTICE`](NOTICE). Distribuido bajo licencia **Apache-2.0**.
