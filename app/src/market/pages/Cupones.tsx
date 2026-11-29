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
type VistaCupones = "plan" | "cupones" | "caja"

function normalizeWaPhone(raw: string): string {
	const digits = raw.replace(/\D/g, "")
	if (!digits) return ""
	return digits.length === 8 ? `506${digits}` : digits
}

const PLANES: Record<
	MetaId,
	{
		label: string
		medida: string
		ctaLabel: string
		ctaTo: "cupones" | "/publicar"
		acciones: [string, string, string]
	}
> = {
	whatsapp: {
		label: "Más mensajes",
		medida: "Meta: chats nuevos por semana",
		ctaLabel: "Pedir clip o pauta →",
		ctaTo: "/publicar",
		acciones: [
			"Fijá tu menú o 3 servicios con precio en el estado de WhatsApp.",
			"Grabá un clip vertical de 15 s mostrando el trabajo y poné enlace al chat.",
			"Cobrá local por SINPE Móvil al confirmar y guardá el contacto del cliente.",
		],
	},
	resenas: {
		label: "Más reseñas",
		medida: "Meta: reseñas nuevas cada lunes",
		ctaLabel: "Crear cupón de regreso →",
		ctaTo: "cupones",
		acciones: [
			"Revisá horario, pin en el mapa y 5 fotos reales del local en Google.",
			"Enviá un mensaje corto el mismo día que entregás pidiendo 1 reseña honesta.",
			"Activá un cupón de regreso en la segunda visita para clientes que ya compraron.",
		],
	},
	alianza: {
		label: "Alianza del barrio",
		medida: "Meta: pases canjeados entre vecinos",
		ctaLabel: "Emitir cupón de alianza →",
		ctaTo: "cupones",
		acciones: [
			"Elegí un comercio vecino con los mismos clientes pero sin competir (soda + barbería).",
			"Emití un cupón cruzado: al comprar aquí se quema un descuento allá.",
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

	const [vista, setVista] = useState<VistaCupones>(
		cuponQueryParam > 0 ? "cupones" : "plan",
	)
	const [meta, setMeta] = useState<MetaId>("alianza")
	const [mostrarForm, setMostrarForm] = useState(false)
	const [titulo, setTitulo] = useState("")
	const [premio, setPremio] = useState("")
	const [aliado, setAliado] = useState("")
	const [usosMax, setUsosMax] = useState("20")
	const [clienteCanje, setClienteCanje] = useState("")
	const [cuponCanjeId, setCuponCanjeId] = useState(
		cuponQueryParam > 0 ? String(cuponQueryParam) : "1",
	)
	const [waPhone, setWaPhone] = useState("")
	const [waMsg, setWaMsg] = useState(
		"Hola, quiero info de las promos de esta semana",
	)
	const [busy, setBusy] = useState<string | null>(null)

	const tituloId = useId()
	const premioId = useId()
	const aliadoId = useId()
	const usosId = useId()
	const canjeId = useId()
	const clienteId = useId()
	const waPhoneId = useId()
	const waMsgId = useId()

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

	function fillExample() {
		setTitulo("Casado + Corte 20%")
		setPremio("20% de descuento en Barbería El Corte al almorzar hoy")
		setUsosMax("25")
	}

	const plan = PLANES[meta]
	const items = lista.data ?? []
	const activos = items.filter((c) => c.activo)
	const waDigits = normalizeWaPhone(waPhone)
	const waDirectUrl = waDigits
		? `https://wa.me/${waDigits}?text=${encodeURIComponent(waMsg.trim() || "Hola")}`
		: ""

	return (
		<section className={styles.stack}>
			<Link to="/" className={styles.backLink}>
				← Volver a inicio
			</Link>

			<div className={styles.hero}>
				<span className={styles.kicker}>Crecimiento medible · sin humo</span>
				<h1>Plan semanal y cupones QR</h1>
				<p className={styles.lede}>
					Elegí una meta real de ventas. Los comercios pagan local por SINPE;
					Stellar quema cupones para evitar fraude y liquida en USDC al talento
					remoto.
				</p>
			</div>

			{!address ? (
				<div className={styles.notice} role="status">
					Podés explorar el plan y ver los cupones sin cuenta. Para emitir,
					reclamar o quemar pases, tocá <strong>Entrar</strong> o{" "}
					<strong>Wallet</strong> arriba.
				</div>
			) : null}

			<div className={styles.switch} role="tablist" aria-label="Secciones">
				<button
					type="button"
					role="tab"
					aria-selected={vista === "plan"}
					className={vista === "plan" ? styles.switchOn : undefined}
					onClick={() => setVista("plan")}
				>
					1. Plan
				</button>
				<button
					type="button"
					role="tab"
					aria-selected={vista === "cupones"}
					className={vista === "cupones" ? styles.switchOn : undefined}
					onClick={() => setVista("cupones")}
				>
					2. Cupones ({activos.length})
				</button>
				<button
					type="button"
					role="tab"
					aria-selected={vista === "caja"}
					className={vista === "caja" ? styles.switchOn : undefined}
					onClick={() => setVista("caja")}
				>
					3. Caja QR
				</button>
			</div>

			{vista === "plan" ? (
				<>
					<article className={styles.card}>
						<div className={styles.cardHead}>
							<span className={styles.badge}>Elegí tu meta</span>
							<span className={styles.badge}>{plan.medida}</span>
						</div>
						<div
							className={styles.switch}
							role="group"
							aria-label="Elegir meta"
						>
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
						{plan.ctaTo === "cupones" ? (
							<button
								type="button"
								className={styles.primary}
								onClick={() => {
									setVista("cupones")
									setMostrarForm(true)
								}}
							>
								{plan.ctaLabel}
							</button>
						) : (
							<Link to={plan.ctaTo} className={styles.block}>
								<button type="button" className={styles.primary}>
									{plan.ctaLabel}
								</button>
							</Link>
						)}
					</article>

					{meta === "whatsapp" ? (
						<article className={styles.card}>
							<div className={styles.cardHead}>
								<span className={styles.badge}>Enlace directo</span>
								<span className={styles.badge}>wa.me</span>
							</div>
							<h2 className={styles.job}>Mandá directo a tu WhatsApp</h2>
							<p className={styles.meta}>
								Poné tu número (si es de Costa Rica podés poner 8 dígitos) y
								abrí o copiá el enlace listo para pegar en redes.
							</p>
							<div className={styles.stack}>
								<label htmlFor={waPhoneId}>
									<strong>Número de WhatsApp</strong>
								</label>
								<input
									id={waPhoneId}
									type="tel"
									inputMode="tel"
									placeholder="Ej: 8888-8888 o +506 8888 8888"
									value={waPhone}
									onChange={(e) => setWaPhone(e.target.value)}
								/>
								<label htmlFor={waMsgId}>
									<strong>Mensaje inicial listo</strong>
								</label>
								<input
									id={waMsgId}
									type="text"
									value={waMsg}
									onChange={(e) => setWaMsg(e.target.value)}
									maxLength={140}
								/>
								<div className={styles.actions}>
									<button
										type="button"
										className={styles.primary}
										disabled={!waDirectUrl}
										onClick={() => {
											if (waDirectUrl) {
												window.open(
													waDirectUrl,
													"_blank",
													"noopener,noreferrer",
												)
											}
										}}
									>
										{waDirectUrl ? "Ir a WhatsApp →" : "Poné un número arriba"}
									</button>
									<button
										type="button"
										disabled={!waDirectUrl}
										onClick={() => {
											if (!waDirectUrl) return
											void navigator.clipboard
												.writeText(waDirectUrl)
												.then(() => {
													addNotification(
														"Enlace de WhatsApp copiado.",
														"success",
													)
												})
										}}
									>
										Copiar enlace
									</button>
								</div>
							</div>
						</article>
					) : null}

					<article className={styles.card}>
						<div className={styles.cardHead}>
							<span className={styles.badge}>Riel híbrido real</span>
						</div>
						<h2 className={styles.job}>SINPE en CR + USDC para LATAM</h2>
						<p className={styles.meta}>
							Los negocios locales pagan sus campañas en colones por SINPE
							Móvil. Cuando el encargo lo toma un especialista remoto en otro
							país, se liquida en USDC sobre Stellar (SEP-24 / MoneyGram Access
							o anchor regional).
						</p>
					</article>
				</>
			) : null}

			{vista === "cupones" ? (
				<div className={styles.stack}>
					<div className={styles.cardHead}>
						<span className={styles.badge}>
							Contrato: {CUPONES_CONTRACT_ID.slice(0, 8)}…
						</span>
						{address ? (
							<span className={styles.badge}>
								Referidos: {referidos.data ?? 0}
							</span>
						) : null}
					</div>

					<button
						type="button"
						className={mostrarForm ? undefined : styles.primary}
						onClick={() => setMostrarForm((v) => !v)}
					>
						{mostrarForm
							? "Cerrar formulario"
							: "+ Emitir nuevo cupón o alianza"}
					</button>

					{mostrarForm ? (
						<article className={styles.card}>
							<div className={styles.cardHead}>
								<span className={styles.badge}>Soroban Testnet</span>
								<button
									type="button"
									className={styles.linkish}
									onClick={fillExample}
								>
									Rellenar ejemplo
								</button>
							</div>
							<h2 className={styles.job}>Nuevo cupón del barrio</h2>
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
									<strong>Pases disponibles</strong>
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
									disabled={
										busy === "emitir" || !titulo.trim() || !premio.trim()
									}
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
												setMostrarForm(false)
											},
											"Cupón emitido en Stellar Testnet.",
										)
									}
								>
									{busy === "emitir"
										? "Publicando en Stellar…"
										: "Publicar cupón"}
								</button>
							</div>
						</article>
					) : null}

					{lista.isLoading ? (
						<p className={styles.meta}>Leyendo contrato en Testnet…</p>
					) : items.length === 0 ? (
						<div className={styles.empty}>
							Todavía no hay cupones emitidos en este contrato. Tocá{" "}
							<strong>+ Emitir nuevo cupón o alianza</strong> para crear el
							primero.
						</div>
					) : (
						items.map((c) => {
							const mine = Boolean(address && c.emisor === address)
							const pct = Math.min(
								100,
								Math.round((c.usos / Math.max(1, c.usos_max)) * 100),
							)
							const shareUrl = `${window.location.origin}/cupones?c=${c.id}${
								address ? `&ref=${address}` : ""
							}`
							const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
								`${c.titulo}: ${c.premio}. Reclamá tu pase único aquí: ${shareUrl}`,
							)}`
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
									<div className={styles.meterTrack} aria-hidden="true">
										<div
											className={styles.meterFill}
											style={{ width: `${pct}%` }}
										/>
									</div>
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
												className={styles.primary}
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
												void navigator.clipboard
													.writeText(shareUrl)
													.then(() => {
														addNotification(
															"Enlace copiado para compartir.",
															"success",
														)
													})
											}}
										>
											Copiar enlace
										</button>
										<a
											href={waHref}
											target="_blank"
											rel="noreferrer"
											className={styles.backLink}
										>
											Enviar por WhatsApp
										</a>
										{c.activo ? (
											<button
												type="button"
												onClick={() => {
													setCuponCanjeId(String(c.id))
													setVista("caja")
												}}
											>
												Canjear en caja
											</button>
										) : null}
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
			) : null}

			{vista === "caja" ? (
				<article className={styles.card}>
					<div className={styles.cardHead}>
						<span className={styles.badge}>Mostrador</span>
						<span className={styles.badge}>Anti-captura</span>
					</div>
					<h2 className={styles.job}>Quemar pase al escanear en caja</h2>
					<p className={styles.meta}>
						Solo el comercio emisor o su aliado pueden validar el pase. Una vez
						quemado en Stellar, no vuelve a pasar aunque muestren captura.
					</p>

					{activos.length > 0 ? (
						<div className={styles.actions} aria-label="Elegir cupón rápido">
							{activos.slice(0, 4).map((c) => (
								<button
									key={c.id}
									type="button"
									className={
										cuponCanjeId === String(c.id) ? styles.switchOn : undefined
									}
									onClick={() => setCuponCanjeId(String(c.id))}
								>
									#{c.id} · {c.titulo}
								</button>
							))}
						</div>
					) : null}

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
						{address ? (
							<button
								type="button"
								className={styles.linkish}
								onClick={() => setClienteCanje(address)}
							>
								Usar mi cuenta para probar
							</button>
						) : null}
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
							{busy === "canjear"
								? "Validando en Stellar…"
								: "Quemar pase en caja"}
						</button>
					</div>
				</article>
			) : null}
		</section>
	)
}
