import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { api } from "../api"
import styles from "../styles.module.css"

export function MesaInicio() {
	const altas = useQuery({ queryKey: ["altas"], queryFn: api.altas })
	const summons = useQuery({ queryKey: ["summons"], queryFn: api.summons })
	const nAltas = altas.data?.length ?? 0
	const nChats = summons.data?.length ?? 0

	return (
		<section>
			<div className={styles.pageHeader}>
				<p className={styles.kicker}>La mesa</p>
				<h1 className={styles.display}>
					Mirás altas y chats. No tomás encargos.
				</h1>
				<p className={styles.lede}>
					Revisás los enlaces de oficios nuevos y entrás a un chat solo si un
					comercio te llama por un desacuerdo.
				</p>
			</div>

			<article className={styles.card}>
				<div className={styles.cardHead}>
					<p className={styles.kicker}>Altas de oficios</p>
					<span
						className={`${styles.badge} ${nAltas > 0 ? styles.badgeWarn : styles.badgeOk}`}
					>
						{nAltas} pendientes
					</span>
				</div>
				<h2>
					{nAltas === 0
						? "Nadie esperando revisión."
						: nAltas === 1
							? "1 enlace para revisar."
							: `${nAltas} enlaces para revisar.`}
				</h2>
				<Link className={styles.block} to="/mesa">
					<button type="button" className={styles.primary}>
						Revisar altas
					</button>
				</Link>
			</article>

			<article className={styles.card}>
				<div className={styles.cardHead}>
					<p className={styles.kicker}>Desacuerdos</p>
					<span
						className={`${styles.badge} ${nChats > 0 ? styles.badgeWarn : styles.badgeOk}`}
					>
						{nChats} abiertos
					</span>
				</div>
				<h2>
					{nChats === 0
						? "Nadie te llamó todavía."
						: nChats === 1
							? "1 chat esperando resolución."
							: `${nChats} chats esperando resolución.`}
				</h2>
				<Link className={styles.block} to="/asistente">
					<button type="button">Abrir bandeja</button>
				</Link>
			</article>
		</section>
	)
}
