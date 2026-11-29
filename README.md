<p align="center">
  <img src="docs/images/hero-banner.jpg" alt="PymeSolve — Tres comercios, un solo encargo, pagás una vez" width="100%" />
</p>

<h1 align="center">PymeSolve</h1>

<p align="center">
  <strong>Alianzas de barrio y cupones de 1 solo uso para atraer clientes sin quemar plata en anuncios.</strong><br />
  Conecta comercios vecinos que no compiten para recomendarse clientes por WhatsApp, quemar cupones en caja y dividir campañas compartidas sobre Stellar.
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

## En 10 segundos: el problema real y la solución que sí funciona

### El problema
1. **Pagar anuncios solo es caro:** la pauta digital sube cada año y una soda, barbería o taller pequeño no recupera el costo vendiendo platos o cortes individuales.
2. **Los cupones en foto se abusan:** si mandas una imagen de *"20% de descuento"* por WhatsApp, la gente la reenvía y la usa diez veces.
3. **Pagar "3 trabajos por el precio de 1" tampoco existe:** ningún creador serio hace tres videos distintos por una tercera parte de su tarifa.

### La solución validada (*Cross-Promotion* + *Coalition Loyalty*)
En el mundo real, los comercios locales crecen barato cuando **intercambian clientes con negocios vecinos que NO compiten entre sí** (los mismos clientes, distinta necesidad):

- **Ejemplo real:** **Soda El Casado** y **Barbería El Corte** están en la misma cuadra. El que almuerza en la soda se corta el pelo en el barrio.
  - Con **PymeSolve**, la soda entrega un **cupón único** para la barbería (y viceversa): **costo en anuncios = $0**, porque se prestan clientes de confianza mutua.
  - Cuando el cliente llega a caja, la barbería **quema el pase en Stellar**; si alguien muestra una captura repetida, el sistema la rechaza.
- **¿Y cuándo sí se contrata a un creador?** No para hacer 3 trabajos baratos, sino **1 sola pieza o campaña de ruta del barrio** (ej. 1 video de *"3 paradas recomendadas en Desamparados"*). El creador hace **1 trabajo y cobra su tarifa completa**, y los comercios de la ruta se reparten ese único costo.
- **Todo termina en ventas reales:** cada negocio pone su número y obtiene un **botón directo a su WhatsApp (`wa.me`)**; en Costa Rica cobra local por **SINPE Móvil**, y si contrata talento remoto de otro país puede pagar al instante en **USDC sobre Stellar**.

> Hecha para probar en **Stellar Testnet**. La plata de prueba no tiene valor real.

---

## Así se ve la app

Diseño móvil en columna de **440 px**, colores sólidos, bordes firmes y tres temas (**Papel claro**, **Verde campo** y **Noche**).

| Bienvenida (4 pasos) | Problemas y precio comparado | Encargo y fases | Modo tarjetas (Dopamina) | Tema Noche |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/images/screen-intro.png" alt="Bienvenida de PymeSolve" width="180" /> | <img src="docs/images/screen-problemas.png" alt="Pantalla Problemas" width="180" /> | <img src="docs/images/screen-encargo.png" alt="Detalle del encargo" width="180" /> | <img src="docs/images/screen-dopamina.png" alt="Modo tarjetas Pasar oficios" width="180" /> | <img src="docs/images/screen-noche.png" alt="Ajustes en tema Noche" width="180" /> |

---

## El caso que abre: alianza del barrio + campaña única

**Soda El Casado**, **Pulpería Doña Lidi** y **Barbería El Corte** comparten clientes en la misma zona pero **no compiten entre sí**.

- **Alianza sin costo en anuncios:** emiten un cupón cruzado en `/cupones`; quien almuerza en la soda recibe un pase único para la barbería que se quema en caja al escanearse.
- **Campaña compartida justa:** cuando contratan a un creador, piden **1 solo video de ruta del barrio** (no 3 videos regalados). El creador cobra su tarifa completa una vez y los 3 comercios dividen ese único costo, protegido en retén hasta confirmar **Yo lo vi**.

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
| **Comercio (Pyme)** | Plan semanal, cupones QR, pedidos compartidos, retén y confirmación de entregas. | `Problemas` · `Dopamina` · `Encargos` · `Publicar` · `Libro` · `Ajustes` |
| **Oficio** | Toma encargos, abre el retén, entrega la carta del lunes y reutiliza moldes. | `Ofertas` · `Dopamina` · `Encargos` · `Chats` · `Libro` · `Ajustes` |
| **Mesa** | Revisa altas de portafolio y desempata disputas cuando un comercio la llama. | `Mesa` · `Altas` · `Chats` · `Libro` · `Ajustes` |

- **Búsqueda directa:** una frase, un resultado claro (sin grillas interminables).
- **Privacidad en el Libro:** cada pyme ve su propio nombre; los demás aparecen como **Un comercio** o **Un oficio**. Solo la mesa ve los nombres reales.
- **Dopamina estilo TikTok:** feed vertical con enganche (`Comercios` | `Oficios` | `Moldes`) y riel lateral para guardar en **Gente que me sirve** o abrir **Perfil** / **Chat**.

---

## Plan semanal y Cupones QR en Soroban (`/cupones`)

En lugar de vender "seguidores", el comercio elige una meta semanal medible (**Más mensajes de WhatsApp**, **Más reseñas en Google**, o **Alianza del barrio**) y opera en tres pestañas limpias (`1. Plan` · `2. Cupones` · `3. Caja QR`):

- **`emitir`:** crea una promo o alianza cruzada entre dos comercios del barrio (con cupo máximo de usos).
- **`reclamar`:** asigna un pase único al cliente (con atribución opcional de referido) para evitar reenvíos infinitos por WhatsApp.
- **`canjear`:** el comercio emisor o su aliado quema el pase en caja al validar el QR; una captura repetida queda bloqueada en cadena.
- **`desactivar`:** pausa la promoción cuando el comercio lo decida.

> **Riel híbrido pensado para el mercado real:** en Costa Rica los comercios pagan en colones vía **SINPE Móvil**; cuando el encargo involucra talento remoto en otros países de Latinoamérica, la liquidación corre en **USDC sobre Stellar** (`SEP-24` / anchors regionales).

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
