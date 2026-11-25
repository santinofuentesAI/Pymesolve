import { useQuery } from "@tanstack/react-query"
import { api } from "../api"
import { useMode } from "../mode"
import styles from "../styles.module.css"

function dia(iso: string): string {
	const d = new Date(iso)
	if (Number.isNaN(d.getTime())) return ""
	return d.toLocaleDateString("es-CR", { day: "numeric", month: "short" })
}

export function Libro() {
	const { role, actorId } = useMode()
	const ledger = useQuery({
		queryKey: ["ledger", role, actorId],
		queryFn: api.ledger,
	})
	const mesa = role === "admin"

	return (
		<section>
			<div className={styles.pageHeader}>
				<p className={styles.kicker}>Libro de movimientos</p>
				<h1 className={styles.display}>Quién se sumó y qué pasó.</h1>
				<p className={styles.lede}>
					{mesa
						? "La mesa ve los nombres reales. A la red van la cuenta, el monto, el rubro y el estado."
						: "Se ve cada paso del encargo. Los nombres de otros comercios u oficios quedan privados como «Un comercio» o «Un oficio»."}
				</p>
			</div>

			{ledger.isLoading ? (
				<p className={styles.empty}>Abriendo el libro…</p>
			) : null}

			{!ledger.isLoading && (ledger.data ?? []).length === 0 ? (
				<p className={styles.empty}>Todavía no hay un movimiento.</p>
			) : null}

			<div className={styles.list}>
				{(ledger.data ?? []).map((row, i) => (
					<article key={`${row.at}-${i}`} className={styles.card}>
						<div className={styles.cardHead}>
							<span className={styles.badge}>{row.actor_name}</span>
							{row.at ? (
								<span className={styles.kicker}>{dia(row.at)}</span>
							) : null}
						</div>
						<p>
							<strong>{row.body}</strong>
						</p>
					</article>
				))}
			</div>
		</section>
	)
}
