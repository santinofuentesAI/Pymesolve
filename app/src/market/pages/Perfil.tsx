import { useQuery } from "@tanstack/react-query"
import { Link, useNavigate, useParams } from "react-router-dom"
import { api } from "../api"
import { oficio, rubro } from "../labels"
import { useMode } from "../mode"
import { formatUsdc } from "../money"
import styles from "../styles.module.css"

export function Perfil() {
	const { id } = useParams()
	const nav = useNavigate()
	const { actorId } = useMode()
	const user = useQuery({
		queryKey: ["user", id],
		queryFn: () => api.user(id!),
		enabled: Boolean(id),
	})
	const problems = useQuery({
		queryKey: ["problems"],
		queryFn: () => api.problems(),
	})
	const pools = useQuery({ queryKey: ["pools"], queryFn: api.pools })
	const gh = useQuery({
		queryKey: ["gh", user.data?.github],
		queryFn: () => api.github(user.data!.github!),
		enabled: Boolean(user.data?.github && user.data.verified),
	})

	if (user.isLoading) return <p className={styles.empty}>Abriendo el perfil…</p>
	const me = user.data
	if (!me) return <p className={styles.empty}>No está esa persona.</p>

	const published = (problems.data ?? []).filter((p) => p.pymeId === me.id)
	const done = (pools.data ?? []).filter(
		(p) =>
			p.dev_id === me.id &&
			(p.status === "Released" || p.status === "Resolved"),
	)

	return (
		<section>
			<button
				type="button"
				className={styles.backLink}
				onClick={() => void nav(-1)}
			>
				← Volver
			</button>

			<div className={styles.hero}>
				<p className={styles.kicker}>
					{me.kind === "dev" ? "Oficio" : "Comercio"} · {oficio(me.trade)} ·{" "}
					{me.neighborhood}
				</p>
				<h1>{me.name}</h1>
			</div>

			{me.kind === "dev" ? (
				<div className={styles.cardHead}>
					<span
						className={`${styles.badge} ${me.verified ? styles.badgeOk : styles.badgeWarn}`}
					>
						{me.verified ? "Verificado por la mesa" : "En revisión"}
					</span>
				</div>
			) : null}

			{me.kind === "dev" && !me.verified && (
				<p className={styles.note}>
					La mesa está revisando sus enlaces. Hasta que se apruebe, no toma
					encargos.
				</p>
			)}

			<article className={styles.card}>
				<p className={styles.kicker}>
					{me.kind === "dev" ? "Qué hace" : "Qué es este comercio"}
				</p>
				<p>{me.bio || "Todavía no se presentó."}</p>
			</article>

			{me.pedido ? (
				<article className={styles.card}>
					<p className={styles.kicker}>Qué pide</p>
					<p>
						<strong>{me.pedido.title}.</strong> {me.pedido.body}
					</p>
				</article>
			) : null}

			{(me.bullets ?? []).length > 0 && (
				<article className={styles.card}>
					<p className={styles.kicker}>
						{me.kind === "dev"
							? "En qué le sirve a una pyme"
							: "El lunes, concreto"}
					</p>
					<ul className={styles.bullets}>
						{(me.bullets ?? []).map((b) => (
							<li key={b}>{b}</li>
						))}
					</ul>
				</article>
			)}

			{me.kind === "pyme" && published.length > 0 && (
				<div className={styles.form}>
					<div className={styles.sectionHead}>
						<h2>Pedidos publicados</h2>
						<span className={styles.badge}>{published.length}</span>
					</div>
					<div className={styles.list}>
						{published.map((p) => (
							<div key={p.id} className={styles.card}>
								<div className={styles.cardHead}>
									<span className={styles.badge}>{rubro(p.category)}</span>
									<b>{formatUsdc(p.amountUsdc)} USDC</b>
								</div>
								<p>
									<strong>{p.title}</strong>
								</p>
								<p>{p.body}</p>
								{p.poolId ? (
									<Link className={styles.block} to={`/encargo/${p.poolId}`}>
										<button type="button">Ver encargo</button>
									</Link>
								) : null}
							</div>
						))}
					</div>
				</div>
			)}

			{me.kind === "dev" && (me.drive || me.social || me.linkedin) ? (
				<div className={styles.form}>
					<div className={styles.sectionHead}>
						<h2>Portafolio y trabajos</h2>
					</div>
					<div className={styles.list}>
						{me.drive ? (
							<a
								className={styles.listRow}
								href={me.drive}
								target="_blank"
								rel="noreferrer"
							>
								<span>
									<strong>Drive o videos</strong>
									<p className={styles.meta}>{me.drive}</p>
								</span>
								<span className={styles.badge}>Abrir</span>
							</a>
						) : null}
						{me.social ? (
							<a
								className={styles.listRow}
								href={me.social}
								target="_blank"
								rel="noreferrer"
							>
								<span>
									<strong>Página o WhatsApp</strong>
									<p className={styles.meta}>{me.social}</p>
								</span>
								<span className={styles.badge}>Abrir</span>
							</a>
						) : null}
						{me.linkedin ? (
							<a
								className={styles.listRow}
								href={me.linkedin}
								target="_blank"
								rel="noreferrer"
							>
								<span>
									<strong>LinkedIn o Fiverr</strong>
									<p className={styles.meta}>{me.linkedin}</p>
								</span>
								<span className={styles.badge}>Abrir</span>
							</a>
						) : null}
					</div>
				</div>
			) : null}

			{me.kind === "dev" && me.verified ? (
				<div className={styles.form}>
					{gh.data ? (
						<article className={styles.card}>
							<div className={styles.cardHead}>
								<p className={styles.kicker}>GitHub</p>
								<span className={styles.badge}>
									{gh.data.publicRepos} repos · desde{" "}
									{new Date(gh.data.createdAt).getFullYear()}
								</span>
							</div>
							<ul className={styles.bullets}>
								{gh.data.repos.map((r) => (
									<li key={r.name}>
										<a href={r.htmlUrl} target="_blank" rel="noreferrer">
											{r.name}
										</a>
									</li>
								))}
							</ul>
						</article>
					) : null}
					{done.length > 0 ? (
						<div className={styles.list}>
							<div className={styles.sectionHead}>
								<h2>Cartas entregadas</h2>
								<span className={styles.badge}>{done.length}</span>
							</div>
							{done.map((p) => (
								<Link
									key={p.id}
									to={`/encargo/${p.id}`}
									className={styles.listRow}
								>
									<p>
										<strong>{p.title}</strong>
									</p>
									<span className={styles.badge}>Ver carta</span>
								</Link>
							))}
						</div>
					) : null}
				</div>
			) : null}

			{me.id === actorId && (
				<Link className={styles.block} to="/ajustes">
					<button type="button">Editar mi perfil en Ajustes</button>
				</Link>
			)}
		</section>
	)
}
