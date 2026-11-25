import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { api } from "../api"
import { oficio, rubro } from "../labels"
import { useMode } from "../mode"
import { formatUsdc } from "../money"
import { currentPhase, phasesOf, type PhaseId } from "../phases"
import styles from "../styles.module.css"
import { type Liked, type Pool, type Role } from "../types"

function frase(role: Role, fase: PhaseId, taken: boolean): string {
	if (role === "dev" && fase === "oficio" && !taken) {
		return "Podés tomar este encargo."
	}
	if (role === "pyme" && fase === "depositar") {
		return "Te toca dejar tu parte en el retén."
	}
	switch (fase) {
		case "juntar":
			return "Se están juntando comercios."
		case "firmar":
			return "Falta que cada comercio confirme."
		case "oficio":
			return taken ? "Ya hay oficio asignado." : "Busca un oficio verificado."
		case "depositar":
			return "Cada comercio deposita su parte en el retén."
		case "carta":
			return "Falta la carta del lunes."
		case "cerrar":
			return "Mayoría con «Yo lo vi», o la mesa si hay pelea."
		default: {
			const neverPhase: never = fase
			return neverPhase
		}
	}
}

function boton(role: Role, fase: PhaseId, taken: boolean): string {
	if (role === "dev" && fase === "oficio" && !taken) return "Tomar este encargo"
	if (role === "pyme") return "Seguir mi parte"
	return "Seguir este encargo"
}

function GenteQueMeSirve({ people }: { people: Liked[] }) {
	return (
		<div className={styles.form}>
			<div className={styles.sectionHead}>
				<h2>Gente que me sirve</h2>
				<span className={styles.badge}>{people.length}</span>
			</div>
			{people.length === 0 ? (
				<p className={styles.empty}>
					Todavía no guardaste a nadie. Deslizá a la derecha en Pasar oficios y
					aparecen acá con perfil y chat directo.
				</p>
			) : (
				<div className={styles.list}>
					{people.map((person) => (
						<article key={person.id} className={styles.card}>
							<div className={styles.cardHead}>
								<strong>{person.name}</strong>
								<span className={styles.badge}>
									{oficio(person.trade)} · {person.neighborhood}
								</span>
							</div>
							<p>{person.line}</p>
							<div className={styles.row}>
								<Link to={`/perfil/${person.id}`}>Ver perfil</Link>
								<Link to={`/chats/gente/${person.id}`}>Escribir</Link>
							</div>
						</article>
					))}
				</div>
			)}
		</div>
	)
}

export function Encargos() {
	const { role, actorId } = useMode()
	const pools = useQuery({ queryKey: ["pools"], queryFn: api.pools })
	const liked = useQuery({
		queryKey: ["liked", actorId],
		queryFn: api.liked,
		enabled: role !== "admin",
	})
	const allPools = (pools.data ?? []).filter((p) => p.members.length > 0)
	const pool =
		allPools.find(
			(p) =>
				p.status !== "Cancelled" &&
				p.status !== "Released" &&
				p.status !== "Resolved",
		) ?? allPools[0]
	const others = pool ? allPools.filter((p) => p.id !== pool.id) : []

	if (pools.isLoading) return <p className={styles.empty}>Abriendo encargos…</p>
	if (!pool) {
		return (
			<section>
				<div className={styles.pageHeader}>
					<p className={styles.kicker}>Encargos</p>
					<h1 className={styles.display}>Todavía no hay un encargo.</h1>
					<p className={styles.lede}>
						Publicá un problema o sumate a uno gemelo para armar el grupo.
					</p>
				</div>
				<Link className={styles.block} to="/publicar">
					<button type="button" className={styles.primary}>
						Publicar problema
					</button>
				</Link>
				{role !== "admin" ? (
					<GenteQueMeSirve people={liked.data ?? []} />
				) : null}
			</section>
		)
	}

	const fase = currentPhase(pool)
	const phases = phasesOf(pool)
	const stepIdx = phases.findIndex((p) => p.current)
	const stepLabel =
		stepIdx >= 0 ? `Paso ${stepIdx + 1} de ${phases.length}` : "Completado"
	const taken = Boolean(pool.dev_id)
	const fundedCount = pool.members.filter((m) => m.funded).length
	const pct =
		pool.members.length > 0
			? Math.round((fundedCount / pool.members.length) * 100)
			: 0
	const enChat = (p: Pool) =>
		role === "dev"
			? p.dev_id === actorId
			: p.members.some((m) => m.pyme_id === actorId)

	return (
		<section>
			<div className={styles.pageHeader}>
				<p className={styles.kicker}>Encargos</p>
				<h1 className={styles.display}>Seguí el trato paso a paso.</h1>
			</div>

			<article className={styles.card}>
				<div className={styles.cardHead}>
					<span className={styles.badge}>{rubro(pool.category)}</span>
					<span className={`${styles.badge} ${styles.badgeAccent}`}>
						{stepLabel}
					</span>
				</div>
				<h2 className={styles.job}>{pool.title}</h2>
				<p>{pool.summary}</p>
				<div className={styles.split}>
					<div className={styles.splitMain}>
						<span>Meta del encargo</span>
						<strong>{formatUsdc(pool.committed_usdc)} USDC</strong>
					</div>
					<div className={styles.splitSide}>
						<span>En el retén</span>
						<strong>
							{fundedCount} / {pool.members.length}
						</strong>
						<em>{frase(role, fase, taken)}</em>
					</div>
				</div>
				<div
					className={styles.meter}
					role="progressbar"
					aria-valuenow={pct}
					aria-valuemin={0}
					aria-valuemax={100}
					aria-label="Progreso en el retén"
				>
					<div className={styles.meterFill} style={{ width: `${pct}%` }} />
				</div>
				<div className={styles.names}>
					{pool.members.map((m) => (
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
				<Link className={styles.block} to={`/encargo/${pool.id}`}>
					<button type="button" className={styles.primary}>
						{boton(role, fase, taken)}
					</button>
				</Link>
				{enChat(pool) ? (
					<Link className={styles.block} to={`/encargo/${pool.id}#chat`}>
						<button type="button">Abrir chat del encargo</button>
					</Link>
				) : null}
			</article>

			{others.length > 0 ? (
				<div className={styles.form}>
					<div className={styles.sectionHead}>
						<h2>Otros encargos</h2>
						<span className={styles.badge}>{others.length}</span>
					</div>
					<div className={styles.list}>
						{others.map((other) => (
							<Link
								key={other.id}
								to={`/encargo/${other.id}`}
								className={styles.listRow}
							>
								<div>
									<p className={styles.kicker}>
										{rubro(other.category)} · {other.members.length} comercios
									</p>
									<p>
										<strong>{other.title}</strong>
									</p>
								</div>
								<b>{formatUsdc(other.committed_usdc)} USDC</b>
							</Link>
						))}
					</div>
				</div>
			) : null}

			{role !== "admin" ? <GenteQueMeSirve people={liked.data ?? []} /> : null}

			{role !== "admin" ? (
				<Link to="/dopamina" className={styles.invite}>
					<span className={styles.inviteBody}>
						<span className={styles.kicker}>Dopamina · feed vertical</span>
						<strong>
							{role === "dev" ? "Pasar comercios" : "Pasar oficios"}
						</strong>
						<em>Deslizá vertical para guardar gente en esta lista.</em>
					</span>
					<span className={styles.badge}>Abrir</span>
				</Link>
			) : null}
		</section>
	)
}
