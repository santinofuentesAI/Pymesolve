import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useId, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { useNotification } from "../../hooks/useNotification"
import { useWallet } from "../../hooks/useWallet"
import { errorMessage } from "../../lib/errors"
import { api } from "../api"
import { chainMarkDisputed, chainMarkResolved } from "../chain"
import { usePoolEscrow } from "../escrow"
import { formatUsdc } from "../money"
import styles from "../styles.module.css"

export function AsistenteCaso() {
	const { id } = useParams()
	const summonId = Number(id)
	const { address, signTransaction } = useWallet()
	const { addNotification } = useNotification()
	const escrowApi = usePoolEscrow()
	const nav = useNavigate()
	const qc = useQueryClient()
	const caso = useQuery({
		queryKey: ["summon", summonId],
		queryFn: () => api.summonCase(summonId),
		enabled: Number.isFinite(summonId),
	})
	const [devAmount, setDevAmount] = useState<number | "">("")
	const [opened, setOpened] = useState(false)
	const [reply, setReply] = useState("")
	const devAmountId = useId()
	const replyId = useId()

	if (caso.isLoading) return <p className={styles.empty}>Abriendo el chat…</p>
	if (!caso.data) return <p className={styles.empty}>No está esa llamada.</p>

	const { summon, brief, pool, messages } = caso.data
	const suggestedDev = brief?.suggested_dev ?? pool.committed_usdc * (2 / 3)
	const refund =
		typeof devAmount === "number"
			? Math.max(pool.committed_usdc - devAmount, 0)
			: (brief?.suggested_refund ?? 0)
	const pay = typeof devAmount === "number" ? devAmount : suggestedDev

	return (
		<section>
			<Link to="/asistente" className={styles.backLink}>
				← Bandeja
			</Link>

			<div className={styles.pageHeader}>
				<p className={styles.kicker}>Llamada {summon.id}</p>
				<h1 className={styles.display}>{pool.title}</h1>
				<p className={styles.lede}>{summon.reason}</p>
			</div>

			{brief?.body ? <p className={styles.note}>{brief.body}</p> : null}

			<div className={styles.card}>
				<div className={styles.field}>
					<label htmlFor={devAmountId}>USDC que va al oficio</label>
					<input
						id={devAmountId}
						type="number"
						min={0}
						max={pool.committed_usdc}
						value={devAmount}
						placeholder={String(suggestedDev)}
						onChange={(e) =>
							setDevAmount(e.target.value ? Number(e.target.value) : "")
						}
					/>
				</div>
				<div className={styles.split}>
					<div className={styles.splitMain}>
						<span>Al oficio</span>
						<strong>{formatUsdc(pay)} USDC</strong>
					</div>
					<div className={styles.splitSide}>
						<span>Vuelven a pymes</span>
						<strong>{formatUsdc(refund)} USDC</strong>
					</div>
				</div>
				<div className={styles.row}>
					<button
						type="button"
						disabled={!address}
						onClick={() => {
							if (!address || !pool.escrow) return
							void escrowApi
								.openDispute(address, pool.escrow, "1")
								.then(async () => {
									if (pool.chain_id != null) {
										await chainMarkDisputed(
											address,
											signTransaction,
											pool.chain_id,
										)
									}
									await api.patchPool(pool.id, { status: "Disputed" })
									setOpened(true)
									addNotification("La mesa entra al retén", "success")
								})
								.catch((e: unknown) =>
									addNotification(errorMessage(e), "error"),
								)
						}}
					>
						1. Abrir desacuerdo
					</button>
					<button
						type="button"
						className={styles.primary}
						disabled={!address || !opened}
						onClick={() => {
							if (!address || !pool.escrow) return
							const pymeWallets = pool.members.map(() => address)
							void escrowApi
								.resolve(
									address,
									pool.escrow,
									"1",
									address,
									pymeWallets,
									pay,
									refund,
								)
								.then(async () => {
									if (pool.chain_id != null) {
										await chainMarkResolved(
											address,
											signTransaction,
											pool.chain_id,
											pay,
										)
									}
									await api.verdict(summon.id, pay, refund)
									addNotification("La mesa partió el USDC", "success")
									void qc.invalidateQueries()
									void nav("/asistente")
								})
								.catch((e: unknown) =>
									addNotification(errorMessage(e), "error"),
								)
						}}
					>
						2. Partir el USDC
					</button>
				</div>
			</div>

			<div className={styles.form}>
				<div className={styles.sectionHead}>
					<h2>Chat del encargo</h2>
				</div>
				<div className={styles.chat}>
					{messages.map((m) => (
						<div
							key={m.id}
							className={`${styles.bubble} ${m.kind === "system" ? styles.system : ""}`}
						>
							<strong>
								{m.actor_name} · {m.role}
							</strong>
							<p>{m.body}</p>
						</div>
					))}
				</div>
				<form
					className={styles.composer}
					onSubmit={(e) => {
						e.preventDefault()
						if (!reply.trim()) return
						void api.sendMessage(pool.id, reply.trim()).then(() => {
							setReply("")
							void qc.invalidateQueries({ queryKey: ["summon", summonId] })
						})
					}}
				>
					<label htmlFor={replyId} className={styles.visuallyHidden}>
						Mensaje de la mesa
					</label>
					<textarea
						id={replyId}
						rows={3}
						value={reply}
						onChange={(e) => setReply(e.target.value)}
						placeholder="Una pregunta al oficio o a la pyme"
						onKeyDown={(e) => {
							if (e.key === "Enter" && !e.shiftKey) {
								e.preventDefault()
								if (e.nativeEvent.isComposing || e.keyCode === 229) return
								if (reply.trim()) {
									void api.sendMessage(pool.id, reply.trim()).then(() => {
										setReply("")
										void qc.invalidateQueries({
											queryKey: ["summon", summonId],
										})
									})
								}
							}
						}}
					/>
					<button type="submit" disabled={!reply.trim()}>
						Escribir
					</button>
				</form>
			</div>
		</section>
	)
}
