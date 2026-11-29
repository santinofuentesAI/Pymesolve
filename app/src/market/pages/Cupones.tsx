import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useId, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useNotification } from "../../hooks/useNotification"
import { useWallet } from "../../hooks/useWallet"
import {
	CUPONES_CONTRACT_ID,
	chainCanjearCupon,
	chainDesactivarCupon,
	chainEmitirCupon,
	chainListCupones,
	chainReclamarCupon,
	chainReferidosDe,
} from "../chain"
import styles from "../styles.module.css"

type MetaId = "whatsapp" | "resenas" | "alianza"

const PLANES: Record<
	MetaId,
	{
		label: string
		medida: string
		acciones: [string, string, string]
	}
> = {
	whatsapp: {
		label: "Más mensajes",
		medida: "Medí cuántos chats nuevos entran por semana",
		acciones: [
			"Fijá tu menú o lista de 3 servicios con precio en el estado de WhatsApp.",
			"Grabá un clip vertical de 15 s mostrando cómo queda el trabajo y poné el enlace al chat.",
			"Pedí pago local por SINPE Móvil al confirmar y guardá el contacto del cliente.",
		],
	},
	resenas: {
		label: "Más reseñas",
		medida: "Medí reseñas nuevas en Google Maps cada lunes",
		acciones: [
			"Revisá horario, pin en el mapa y 5 fotos reales de tu local en Google.",
			"Enviá un mensaje corto el mismo día que entregás pidiendo 1 reseña honesta.",
			"Activá un cupón de regreso en la segunda visita para clientes que ya compraron.",
		],
	},
	alianza: {
		label: "Alianza del barrio",
		medida: "Medí pases canjeados entre comercios vecinos",
		acciones: [
			"Elegí un negocio vecino con los mismos clientes pero sin competir (ej. soda + barbería).",
			"Emití un cupón cruzado abajo: al comprar aquí se quema un descuento allá.",
			"Compartí el enlace del cupón en mostrador; Stellar bloquea capturas repetidas.",
		],
	},
}

export function Cupones() {
	const { address, signTransaction } = useWallet()
	const { addNotification } = useNotification()
	const qc = useQueryClient()
	const [searchParams] = useSearchParams()

	const cuponQueryParam = Number(searchParams.get("c") ?? "0")
	const refParam = searchParams.get("ref") ?? ""

	const [meta, setMeta] = useState<MetaId>("alianza")
	const [titulo, setTitulo] = useState("")
	const [premio, setPremio] = useState("")
	const [aliado, setAliado] = useState("")
	const [usosMax, setUsosMax] = useState("20")
	const [clienteCanje, setClienteCanje] = useState("")
	const [cuponCanjeId, setCuponCanjeId] = useState(
		cuponQueryParam > 0 ? String(cuponQueryParam) : "",
	)
	const [busy, setBusy] = useState<string | null>(null)

	const tituloId = useId()
	const premioId = useId()
	const aliadoId = useId()
	const usosId = useId()
	const canjeId = useId()
	const clienteId = useId()

	const lista = useQuery({
		queryKey: ["cupones-chain"],
		queryFn: chainListCupones,
	})

	const referidos = useQuery({
		queryKey: ["cupones-ref", address],
		queryFn: () => chainReferidosDe(address!),
		enabled: Boolean(address),
	})

	async function run(label: string, fn: () => Promise<unknown>, okMsg: string) {
		if (!address || !signTransaction) {
			addNotification(
				"Conectá tu cuenta arriba (Entrar o Wallet) para firmar en Stellar.",
				"warning",
			)
			return
		}
		setBusy(label)
		try {
			await fn()
			addNotification(okMsg, "success")
			await qc.invalidateQueries({ queryKey: ["cupones-chain"] })
			await qc.invalidateQueries({ queryKey: ["cupones-ref"] })
		} catch (err) {
			addNotification(
				err instanceof Error ? err.message : "No se pudo completar",
				"error",
			)
		} finally {
			setBusy(null)
		}
	}

	const plan = PLANES[meta]
	const items = lista.data ?? []

	return (
		<section className={styles.stack}>
			<Link to="/" className={styles.backLink}>
				← Volver a inicio
			</Link>

			<div className={styles.hero}>
				<span className={styles.kicker}>Crecimiento medible · sin humo</span>
				<h1>Plan de la semana y cupones QR</h1>
				<p className={styles.lede}>
					No vendemos likes: elegí una meta real de ventas. Los comercios pagan
					local por SINPE; Stellar quema cupones para evitar fraude y paga en
					USDC a talento remoto de LATAM.
				</p>
			</div>

			<article className={styles.card}>
				<div className={styles.cardHead}>
					<span className={styles.badge}>Plan en 3 pasos</span>
					<span className={styles.badge}>{plan.medida}</span>
				</div>
				<div className={styles.switch} role="group" aria-label="Elegir meta">
					{(Object.keys(PLANES) as MetaId[]).map((id) => (
						<button
							key={id}
							type="button"
							className={meta === id ? styles.switchOn : undefined}
							onClick={() => setMeta(id)}
						>
							{PLANES[id].label}
						</button>
					))}
				</div>
				<ol className={styles.bullets}>
					{plan.acciones.map((a) => (
						<li key={a}>{a}</li>
					))}
				</ol>
			</article>

			<article className={styles.card}>
				<div className={styles.cardHead}>
					<span className={styles.badge}>Red Stellar · Soroban</span>
					{address ? (
						<span className={styles.badge}>
							Tus referidos: {referidos.data ?? 0}
						</span>
					) : null}
				</div>
				<h2 className={styles.job}>Emitir cupón o alianza del barrio</h2>
				<p className={styles.meta}>
					Contrato en Testnet: <code>{CUPONES_CONTRACT_ID.slice(0, 12)}…</code>
				</p>
				<div className={styles.stack}>
					<label htmlFor={tituloId}>
						<strong>Nombre corto de la promo</strong>
					</label>
					<input
						id={tituloId}
						type="text"
						placeholder="Ej: Casado + Corte 20%"
						value={titulo}
						onChange={(e) => setTitulo(e.target.value)}
						maxLength={90}
					/>
					<label htmlFor={premioId}>
						<strong>Qué gana el cliente</strong>
					</label>
					<input
						id={premioId}
						type="text"
						placeholder="Ej: 20% en Barbería El Corte al presentar este pase"
						value={premio}
						onChange={(e) => setPremio(e.target.value)}
						maxLength={135}
					/>
					<label htmlFor={aliadoId}>
						<strong>Cuenta Stellar del comercio aliado (opcional)</strong>
					</label>
					<input
						id={aliadoId}
						type="text"
						placeholder="G… (dejalo vacío si es solo tu local)"
						value={aliado}
						onChange={(e) => setAliado(e.target.value)}
					/>
					<label htmlFor={usosId}>
						<strong>Cantidad de pases disponibles</strong>
					</label>
					<input
						id={usosId}
						type="number"
						min={1}
						max={500}
						value={usosMax}
						onChange={(e) => setUsosMax(e.target.value)}
					/>
					<button
						type="button"
						className={styles.primary}
						disabled={busy === "emitir" || !titulo.trim() || !premio.trim()}
						onClick={() =>
							void run(
								"emitir",
								async () => {
									await chainEmitirCupon(address!, signTransaction!, {
										aliado,
										titulo,
										premio,
										usosMax: Math.max(1, Number(usosMax) || 10),
									})
									setTitulo("")
									setPremio("")
									setAliado("")
								},
								"Cupón emitido en Stellar Testnet.",
							)
						}
					>
						{busy === "emitir" ? "Publicando en Stellar…" : "Emitir cupón"}
					</button>
				</div>
			</article>

			<article className={styles.card}>
				<div className={styles.cardHead}>
					<span className={styles.badge}>Mostrador</span>
					<span className={styles.badge}>Anti-captura</span>
				</div>
				<h2 className={styles.job}>Quemar pase al escanear en caja</h2>
				<p className={styles.meta}>
					Solo el emisor o su comercio aliado pueden quemar el pase. Una vez
					usado, no vuelve a pasar.
				</p>
				<div className={styles.stack}>
					<label htmlFor={canjeId}>
						<strong>Número de cupón</strong>
					</label>
					<input
						id={canjeId}
						type="number"
						min={1}
						placeholder="Ej: 1"
						value={cuponCanjeId}
						onChange={(e) => setCuponCanjeId(e.target.value)}
					/>
					<label htmlFor={clienteId}>
						<strong>Cuenta Stellar del cliente</strong>
					</label>
					<input
						id={clienteId}
						type="text"
						placeholder="G…"
						value={clienteCanje}
						onChange={(e) => setClienteCanje(e.target.value)}
					/>
					<button
						type="button"
						className={styles.primary}
						disabled={
							busy === "canjear" ||
							!(Number(cuponCanjeId) > 0) ||
							!clienteCanje.trim()
						}
						onClick={() =>
							void run(
								"canjear",
								async () => {
									await chainCanjearCupon(
										address!,
										signTransaction!,
										Number(cuponCanjeId),
										clienteCanje,
									)
									setClienteCanje("")
								},
								"Pase quemado en cadena. Canje válido.",
							)
						}
					>
						{busy === "canjear" ? "Validando en Stellar…" : "Quemar pase"}
					</button>
				</div>
			</article>

			<div className={styles.stack}>
				<span className={styles.kicker}>Cupones activos en cadena</span>
				{lista.isLoading ? (
					<p className={styles.meta}>Leyendo contrato en Testnet…</p>
				) : items.length === 0 ? (
					<p className={styles.empty}>
						Todavía no hay cupones emitidos en este contrato. Creá el primero
						arriba.
					</p>
				) : (
					items.map((c) => {
						const mine = Boolean(address && c.emisor === address)
						return (
							<article key={c.id} className={styles.card}>
								<div className={styles.cardHead}>
									<span className={styles.badge}>Cupón #{c.id}</span>
									<span className={styles.badge}>
										{c.activo ? `${c.usos}/${c.usos_max} usados` : "Pausado"}
									</span>
								</div>
								<h3 className={styles.job}>{c.titulo}</h3>
								<p>{c.premio}</p>
								<p className={styles.meta}>
									Emisor: <code>{c.emisor.slice(0, 8)}…</code>
									{c.aliado ? (
										<>
											{" "}
											· Aliado: <code>{c.aliado.slice(0, 8)}…</code>
										</>
									) : null}
								</p>
								<div className={styles.actions}>
									{c.activo ? (
										<button
											type="button"
											disabled={busy === `reclamar-${c.id}`}
											onClick={() =>
												void run(
													`reclamar-${c.id}`,
													() =>
														chainReclamarCupon(
															address!,
															signTransaction!,
															c.id,
															refParam || undefined,
														),
													`Pase #${c.id} reclamado a tu cuenta.`,
												)
											}
										>
											{busy === `reclamar-${c.id}`
												? "Reclamando…"
												: "Reclamar mi pase"}
										</button>
									) : null}
									<button
										type="button"
										onClick={() => {
											const url = `${window.location.origin}/cupones?c=${c.id}${
												address ? `&ref=${address}` : ""
											}`
											void navigator.clipboard.writeText(url).then(() => {
												addNotification(
													"Enlace de cupón copiado para compartir.",
													"success",
												)
											})
										}}
									>
										Copiar enlace
									</button>
									{mine && c.activo ? (
										<button
											type="button"
											disabled={busy === `pausar-${c.id}`}
											onClick={() =>
												void run(
													`pausar-${c.id}`,
													() =>
														chainDesactivarCupon(
															address!,
															signTransaction!,
															c.id,
														),
													`Cupón #${c.id} pausado.`,
												)
											}
										>
											Pausar
										</button>
									) : null}
								</div>
							</article>
						)
					})
				)}
			</div>

			<article className={styles.card}>
				<div className={styles.cardHead}>
					<span className={styles.badge}>Riel híbrido real</span>
				</div>
				<h2 className={styles.job}>SINPE en CR + USDC para talento LATAM</h2>
				<p className={styles.meta}>
					Los negocios locales pagan sus campañas en colones por SINPE Móvil.
					Cuando el encargo lo toma un editor o estratega remoto en otro país,
					la plataforma liquida en USDC sobre Stellar (SEP-24 / MoneyGram Access
					o anchor local).
				</p>
			</article>
		</section>
	)
}
