import { useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "../api"
import { oficio } from "../labels"
import { useMode } from "../mode"
import styles from "../styles.module.css"

export function Altas() {
	const { role } = useMode()
	const qc = useQueryClient()
	const altas = useQuery({ queryKey: ["altas"], queryFn: api.altas })

	if (role !== "admin") {
		return <p className={styles.empty}>Solo la mesa mira las altas.</p>
	}

	return (
		<section>
			<div className={styles.pageHeader}>
				<p className={styles.kicker}>Altas</p>
				<h1 className={styles.display}>Enlaces para mirar con calma.</h1>
				<p className={styles.lede}>
					Una persona real revisa GitHub, Drive, LinkedIn o Fiverr antes de
					habilitar a un oficio para tomar encargos.
				</p>
			</div>

			{(altas.data ?? []).length === 0 && (
				<p className={styles.empty}>No hay nadie esperando revisión.</p>
			)}

			<div className={styles.list}>
				{(altas.data ?? []).map((p) => (
					<article key={p.id} className={styles.card}>
						<div className={styles.cardHead}>
							<strong>{p.name}</strong>
							<span className={styles.badge}>
								{oficio(p.trade)} · {p.kind}
							</span>
						</div>
						<p>
							<a
								className={styles.link}
								href={p.url}
								target="_blank"
								rel="noreferrer"
							>
								{p.url}
							</a>
						</p>
						<div className={styles.row}>
							<button
								type="button"
								className={styles.primary}
								onClick={() =>
									void api
										.reviewProof(p.id, "aprobado")
										.then(() => qc.invalidateQueries({ queryKey: ["altas"] }))
								}
							>
								Es real
							</button>
							<button
								type="button"
								onClick={() =>
									void api
										.reviewProof(p.id, "rechazado")
										.then(() => qc.invalidateQueries({ queryKey: ["altas"] }))
								}
							>
								Devolver
							</button>
						</div>
					</article>
				))}
			</div>
		</section>
	)
}
