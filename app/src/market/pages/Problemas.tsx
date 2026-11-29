import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useId, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { api } from "../api"
import { rubro } from "../labels"
import { useMode } from "../mode"
import { formatUsdc } from "../money"
import { currentPhase } from "../phases"
import styles from "../styles.module.css"
import { type Molde, type Pool, type Role } from "../types"

function mirada(role: Role): { kicker: string; title: string; lede: string } {
	switch (role) {
		case "pyme":
			return {
				kicker: "La pyme paga una vez",
				title: "Encontrá quién te lo hace.",
				lede: "Publicá lo que te falta. Si otro comercio pide lo mismo, se juntan en un solo encargo.",
			}
		case "dev":
			return {
				kicker: "Oficios · Encargos abiertos",
				title: "Hay encargos para tomar.",
				lede: "Comercios que arrancan juntan un solo pedido. Lo tomás una vez y cobrás la meta completa.",
			}
		case "admin":
			return {
				kicker: "La mesa",
				title: "Mirás, no tomás.",
				lede: "Entrás a un chat solo si un comercio te llama.",
			}
		default: {
			const neverRole: never = role
			return neverRole
		}
	}
}

function pasoDe(role: Role, pool: Pool, actorId: string): string {
	switch (role) {
		case "dev":
			if (pool.dev_id === actorId) return "Seguir el encargo"
			if (pool.dev_id) return "Ver el encargo"
			return "Ver para tomar"
		case "admin":
			return "Abrir el encargo"
		case "pyme":
			return pool.members.some((m) => m.pyme_id === actorId)
				? "Seguir mi parte"
				: "Abrir ese encargo"
		default: {
			const neverRole: never = role
			return neverRole
		}
	}
}

function phaseBadge(pool: Pool): string {
	switch (currentPhase(pool)) {
		case "juntar":
			return "Juntando"
		case "firmar":
			return "Por confirmar"
		case "oficio":
			return pool.dev_id ? "Tomado" : "Busca oficio"
		case "depositar":
			return "En retén"
		case "carta":
			return "Falta la carta"
		case "cerrar":
			return pool.status === "Released" || pool.status === "Resolved"
				? "Cerrado"
				: "Por revisar"
		default:
			return "Abierto"
	}
}

function shareOf(pool: Pool, actorId: string): number {
	const mine = pool.members.find((m) => m.pyme_id === actorId)
	return (
		mine?.amount_usdc ?? pool.members[0]?.amount_usdc ?? pool.committed_usdc
	)
}

export function Problemas() {
	const { role, actorId } = useMode()
	const look = mirada(role)
	const searchId = useId()
	const [draft, setDraft] = useState("")
	const [q, setQ] = useState("")
	useEffect(() => {
		const timer = window.setTimeout(() => setQ(draft.trim()), 250)
		return () => window.clearTimeout(timer)
	}, [draft])
	const searching = q.length >= 2
	const problems = useQuery({
		queryKey: ["problems", q],
		queryFn: () => api.problems(q),
		enabled: searching,
	})
	const pools = useQuery({ queryKey: ["pools"], queryFn: api.pools })
	const moldes = useQuery({
		queryKey: ["moldes", actorId],
		queryFn: () => api.moldes(false),
		enabled: role === "pyme",
	})
	const molde = moldes.data?.[0]

	const featured = useMemo(() => {
		const list = pools.data ?? []
		return (
			list.find(
				(p) =>
					p.members.length > 0 &&
					(p.status === "Open" || p.status === "Proposed"),
			) ??
			list.find(
				(p) =>
					p.members.length > 0 &&
					p.status !== "Cancelled" &&
					p.status !== "Released" &&
					p.status !== "Resolved",
			) ??
			list.find((p) => p.members.length > 0) ??
			list[0]
		)
	}, [pools.data])

	const hit = useMemo(() => {
		if (!searching) return null
		return problems.data?.[0] ?? null
	}, [problems.data, searching])
	const hitPool = useMemo(() => {
		if (!hit?.poolId) return null
		return (pools.data ?? []).find((p) => p.id === hit.poolId) ?? null
	}, [hit, pools.data])

	const featuredShare = featured ? shareOf(featured, actorId) : 0
	const featuredSavings = featured
		? Math.max(featured.committed_usdc - featuredShare, 0)
		: 0

	return (
		<section>
			<div className={styles.pageHeader}>
				<p className={styles.kicker}>{look.kicker}</p>
				<h1 className={styles.display}>{look.title}</h1>
				<p className={styles.lede}>{look.lede}</p>
			</div>

			<search className={styles.search}>
				<label htmlFor={searchId}>
					{role === "dev"
						? "Buscar una oferta (una frase, un resultado)"
						: "Buscar qué se está pidiendo"}
				</label>
				<div className={styles.searchRow}>
					<input
						id={searchId}
						type="search"
						value={draft}
						onChange={(e) => setDraft(e.target.value)}
						placeholder={
							role === "dev"
								? "video, whatsapp, Desamparados"
								: "video, marca, Hatillo"
						}
						inputMode="search"
						enterKeyHint="search"
						autoCorrect="off"
						spellCheck={false}
					/>
					{draft ? (
						<button
							type="button"
							className={styles.searchClear}
							onClick={() => {
								setDraft("")
								setQ("")
							}}
						>
							Limpiar
						</button>
					) : null}
				</div>
			</search>

			{searching ? (
				problems.isFetching ? (
					<p className={styles.empty}>Buscando una sola oferta…</p>
				) : hit ? (
					<article className={styles.card}>
						<div className={styles.cardHead}>
							<span className={styles.badge}>Un solo resultado</span>
							<span className={`${styles.badge} ${styles.badgeAccent}`}>
								{rubro(hit.category)}
							</span>
						</div>
						<h2 className={styles.job}>{hit.title}</h2>
						<p>{hit.body}</p>
						<div className={styles.names}>
							<Link to={`/perfil/${hit.pymeId}`}>
								<span>
									{hit.pymeName}
									<em>{hit.neighborhood}</em>
								</span>
								<b>{formatUsdc(hit.amountUsdc)} USDC</b>
							</Link>
						</div>
						{hitPool ? (
							<>
								<div className={styles.split}>
									<div className={styles.splitMain}>
										<span>Tu parte</span>
										<strong>
											{formatUsdc(shareOf(hitPool, actorId))} USDC
										</strong>
									</div>
									<div className={styles.splitSide}>
										<span>Meta en grupo</span>
										<strong>{formatUsdc(hitPool.committed_usdc)} USDC</strong>
										<em>{hitPool.members.length} comercios</em>
									</div>
								</div>
							</>
						) : (
							<p className={styles.empty}>Todavía no se juntó con nadie.</p>
						)}
						{hit.poolId ? (
							<Link className={styles.block} to={`/encargo/${hit.poolId}`}>
								<button type="button" className={styles.primary}>
									Abrir ese encargo
								</button>
							</Link>
						) : null}
					</article>
				) : (
					<p className={styles.empty}>
						Nada con «{q}». Probá video, whatsapp o un barrio.
					</p>
				)
			) : featured ? (
				<article className={styles.card}>
					<div className={styles.cardHead}>
						<span className={styles.badge}>{rubro(featured.category)}</span>
						<span className={`${styles.badge} ${styles.badgeAccent}`}>
							{phaseBadge(featured)}
						</span>
					</div>
					<h2 className={styles.job}>{featured.title}</h2>
					<p>{featured.summary}</p>
					<div className={styles.split}>
						<div className={styles.splitMain}>
							<span>{role === "dev" ? "Meta a cobrar" : "Si te sumás"}</span>
							<strong>
								{formatUsdc(
									role === "dev" ? featured.committed_usdc : featuredShare,
								)}{" "}
								USDC
							</strong>
						</div>
						<div className={styles.splitSide}>
							<span>{role === "dev" ? "Grupo armado" : "Solo saldría"}</span>
							<strong>
								{role === "dev"
									? `${featured.members.length} pymes`
									: `${formatUsdc(featured.committed_usdc)} USDC`}
							</strong>
							{role !== "dev" && featuredSavings > 0 ? (
								<em>Ahorrás {formatUsdc(featuredSavings)} USDC</em>
							) : (
								<em>Un solo trabajo</em>
							)}
						</div>
					</div>
					<div className={styles.names}>
						{featured.members.map((m) => (
							<Link
								key={m.pyme_id}
								to={`/perfil/${m.pyme_id}`}
								className={m.pyme_id === actorId ? styles.you : undefined}
							>
								<span>
									{m.name}
									{m.pyme_id === actorId ? " · vos" : ""}
									<em>{m.neighborhood}</em>
								</span>
								<b>{formatUsdc(m.amount_usdc)} USDC</b>
							</Link>
						))}
					</div>
					<Link className={styles.block} to={`/encargo/${featured.id}`}>
						<button type="button" className={styles.primary}>
							{pasoDe(role, featured, actorId)}
						</button>
					</Link>
				</article>
			) : (
				<p className={styles.empty}>Todavía no hay un problema publicado.</p>
			)}

			{molde ? <MoldeListo molde={molde} /> : null}

			{role !== "admin" ? (
				<>
					<Link to="/cupones" className={styles.invite}>
						<span className={styles.inviteBody}>
							<span className={styles.kicker}>
								Plan semanal · Cupones QR Stellar
							</span>
							<strong>Hacete conocer sin humo</strong>
							<em>
								3 acciones de marketing medible y cupones del barrio en cadena.
							</em>
						</span>
						<span className={styles.badge}>Abrir</span>
					</Link>
					<Link to="/dopamina" className={styles.invite}>
						<span className={styles.inviteBody}>
							<span className={styles.kicker}>Dopamina · feed vertical</span>
							<strong>
								{role === "dev" ? "Pasar comercios" : "Pasar oficios"}
							</strong>
							<em>Deslizá vertical tipo TikTok y guardá quien te sirve.</em>
						</span>
						<span className={styles.badge}>Abrir</span>
					</Link>
				</>
			) : null}
		</section>
	)
}

function MoldeListo({ molde }: { molde: Molde }) {
	const qc = useQueryClient()
	const [busy, setBusy] = useState(false)
	const ahorro = Math.max(molde.soloUsdc - molde.shareUsdc, 0)
	return (
		<article className={styles.card}>
			<div className={styles.cardHead}>
				<span className={styles.badge}>Molde listo</span>
				<span className={styles.badge}>{molde.devName}</span>
			</div>
			<h2 className={styles.job}>{molde.title}</h2>
			<p>{molde.summary}</p>
			<p className={styles.meta}>{molde.letter}</p>
			<div className={styles.split}>
				<div className={styles.splitMain}>
					<span>Tu parte</span>
					<strong>{formatUsdc(molde.shareUsdc)} USDC</strong>
				</div>
				<div className={styles.splitSide}>
					<span>Solo saldría</span>
					<strong>{formatUsdc(molde.soloUsdc)} USDC</strong>
					<em>
						{molde.waiting} en cola · ahorrás {formatUsdc(ahorro)}
					</em>
				</div>
			</div>
			<button
				type="button"
				className={styles.primary}
				disabled={busy || molde.joined}
				onClick={() => {
					setBusy(true)
					void api
						.joinMolde(molde.id)
						.then(() => qc.invalidateQueries({ queryKey: ["moldes"] }))
						.finally(() => setBusy(false))
				}}
			>
				{molde.joined ? "Ya te sumaste al próximo" : "Sumarme al próximo"}
			</button>
		</article>
	)
}
