import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { api } from "../api"
import { useMode } from "../mode"
import { formatUsdc } from "../money"
import styles from "../styles.module.css"

export function Asistente() {
	const { role } = useMode()
	const summons = useQuery({
		queryKey: ["summons"],
		queryFn: api.summons,
		enabled: role === "admin",
	})

	if (role !== "admin") {
		return <p className={styles.empty}>Solo la mesa ve esta bandeja.</p>
	}

	return (
		<section>
			<div className={styles.pageHeader}>
				<p className={styles.kicker}>Bandeja de la mesa</p>
				<h1 className={styles.display}>Te llamaron a estos chats.</h1>
				<p className={styles.lede}>
					Sin llamada, este chat no aparece. El USDC sigue esperando en el
					retén.
				</p>
			</div>

			{(summons.data ?? []).length === 0 && (
				<p className={styles.empty}>Nadie te llamó todavía.</p>
			)}

			<div className={styles.list}>
				{(summons.data ?? []).map((s) => (
					<Link key={s.id} to={`/asistente/${s.id}`} className={styles.card}>
						<div className={styles.cardHead}>
							<span className={styles.badge}>{s.caller_name}</span>
							<span className={`${styles.badge} ${styles.badgeAccent}`}>
								{formatUsdc(s.committed_usdc)} USDC
							</span>
						</div>
						<h2>{s.title}</h2>
						<p>{s.reason}</p>
					</Link>
				))}
			</div>
		</section>
	)
}
