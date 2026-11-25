import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useId, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useNotification } from "../../hooks/useNotification"
import { useWallet } from "../../hooks/useWallet"
import { errorMessage } from "../../lib/errors"
import { api } from "../api"
import { chainPostProblem, chainProposeFromPyme } from "../chain"
import { useActorName } from "../components/Who"
import { useMode } from "../mode"
import { formatUsdc } from "../money"
import styles from "../styles.module.css"

const PRESETS = [5, 10, 15, 20, 30]
const RUBROS = [
	{ id: "videos", label: "Videos" },
	{ id: "web", label: "Web" },
	{ id: "marca", label: "Marca" },
] as const

export function Publicar() {
	const { role } = useMode()
	const actorName = useActorName()
	const { address, signTransaction } = useWallet()
	const { addNotification } = useNotification()
	const nav = useNavigate()
	const qc = useQueryClient()
	const [title, setTitle] = useState("")
	const [category, setCategory] =
		useState<(typeof RUBROS)[number]["id"]>("videos")
	const [body, setBody] = useState("")
	const [amount, setAmount] = useState(10)
	const [busy, setBusy] = useState(false)

	const titleId = useId()
	const titleHintId = useId()
	const bodyId = useId()
	const bodyHintId = useId()

	const gemma = useQuery({ queryKey: ["gemma"], queryFn: api.gemma })
	const twins = useQuery({
		queryKey: ["twins", title, body, category],
		queryFn: () => api.twins(title, body, category),
		enabled: title.length > 8 && body.length > 20,
	})

	const look = twins.data
	const gemelos = look?.twins ?? []
	const metaIfJoin = (look?.amountUsdc ?? 0) + amount

	async function postOwn() {
		let chainId: number | undefined
		if (address) {
			chainId = Number(
				await chainPostProblem(address, signTransaction, {
					title,
					category,
					amountUsdc: amount,
				}),
			)
		}
		return api.postProblem({
			title,
			category,
			body,
			amountUsdc: amount,
			chainId,
		})
	}

	async function publicar() {
		setBusy(true)
		try {
			await postOwn()
			addNotification(
				`Publicado. Tu parte: ${formatUsdc(amount)} USDC.`,
				"success",
			)
			await qc.invalidateQueries()
			void nav("/")
		} catch (e) {
			addNotification(errorMessage(e), "error")
		} finally {
			setBusy(false)
		}
	}

	async function sumarme() {
		setBusy(true)
		try {
			const mine = await postOwn()
			const ids = [...gemelos.map((t) => t.id), mine.id]
			const pool = await api.createPool(ids, look?.summary)
			const chainIds = [...gemelos, mine]
				.map((t) => t.chainId)
				.filter((cid): cid is number => cid != null)
			if (address && chainIds.length === gemelos.length + 1) {
				try {
					const chainId = Number(
						await chainProposeFromPyme(address, signTransaction, chainIds),
					)
					await api.patchPool(pool.id, { chainId })
				} catch (e) {
					addNotification(errorMessage(e), "error")
				}
			}
			addNotification("Te sumaste. Un solo encargo.", "success")
			await qc.invalidateQueries()
			void nav(`/encargo/${pool.id}`)
		} catch (e) {
			addNotification(errorMessage(e), "error")
		} finally {
			setBusy(false)
		}
	}

	if (role !== "pyme") {
		return (
			<section>
				<div className={styles.pageHeader}>
					<p className={styles.kicker}>Publicar</p>
					<h1 className={styles.display}>Publicar es del comercio.</h1>
					<p className={styles.lede}>
						En Ajustes elegí Comercio. El oficio toma encargos, no los publica.
					</p>
				</div>
				<Link className={styles.block} to="/ajustes">
					<button type="button" className={styles.primary}>
						Ir a Ajustes
					</button>
				</Link>
			</section>
		)
	}

	const ready = title.trim().length >= 8 && body.trim().length >= 20

	return (
		<section>
			<div className={styles.pageHeader}>
				<p className={styles.kicker}>{actorName ?? "Tu comercio"}</p>
				<h1 className={styles.display}>Contalo en una frase.</h1>
				<p className={styles.lede}>
					Si otro comercio pide algo parecido, los juntamos en un solo encargo.
				</p>
			</div>

			{title.trim().length > 8 &&
			body.trim().length > 20 &&
			twins.isFetched &&
			gemelos.length === 0 ? (
				<p className={styles.empty}>
					Nadie pidió esto todavía. Podés publicarlo solo y esperar gemelos.
				</p>
			) : null}

			{gemelos.length > 0 && (
				<article className={styles.card}>
					<div className={styles.cardHead}>
						<span className={`${styles.badge} ${styles.badgeAccent}`}>
							{gemelos.length}{" "}
							{gemelos.length === 1
								? "gemelo encontrado"
								: "gemelos encontrados"}
						</span>
						<span className={styles.badge}>
							{gemma.data?.ok ? "IA local" : "Plantilla"}
						</span>
					</div>
					<p>{look?.summary}</p>
					<div className={styles.names}>
						{gemelos.map((t) => (
							<span key={t.id}>
								<span>
									{t.pymeName}
									<em>{t.neighborhood}</em>
								</span>
								<b>{formatUsdc(t.amountUsdc)} USDC</b>
							</span>
						))}
					</div>
					<div className={styles.split}>
						<div className={styles.splitMain}>
							<span>Tu parte</span>
							<strong>{formatUsdc(amount)} USDC</strong>
						</div>
						<div className={styles.splitSide}>
							<span>Meta en grupo</span>
							<strong>{formatUsdc(metaIfJoin)} USDC</strong>
							<em>{gemelos.length + 1} comercios</em>
						</div>
					</div>
					<button
						type="button"
						className={styles.primary}
						disabled={busy}
						onClick={() => void sumarme()}
					>
						Sumarme a ese encargo
					</button>
				</article>
			)}

			<form
				className={styles.form}
				onSubmit={(e) => {
					e.preventDefault()
					if (!busy && ready) void publicar()
				}}
			>
				<fieldset className={styles.fieldset}>
					<legend>Rubro</legend>
					<div className={styles.radioChips}>
						{RUBROS.map((r) => (
							<label key={r.id} className={styles.radioChip}>
								<input
									type="radio"
									name="rubro"
									value={r.id}
									checked={category === r.id}
									onChange={() => setCategory(r.id)}
								/>
								<span>{r.label}</span>
							</label>
						))}
					</div>
				</fieldset>

				<div className={styles.field}>
					<label htmlFor={titleId}>El problema en una frase</label>
					<span id={titleHintId} className={styles.fieldHint}>
						Mínimo 8 letras. Así lo ven los oficios y otros comercios.
					</span>
					<input
						id={titleId}
						name="title"
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						placeholder="Video de 20 segundos del plato del día"
						maxLength={80}
						aria-describedby={titleHintId}
						enterKeyHint="next"
						required
					/>
				</div>

				<div className={styles.field}>
					<label htmlFor={bodyId}>Qué necesitás el lunes</label>
					<span id={bodyHintId} className={styles.fieldHint}>
						Dos o tres oraciones (mínimo 20 letras) para buscar pedidos gemelos.
					</span>
					<textarea
						id={bodyId}
						name="body"
						value={body}
						onChange={(e) => setBody(e.target.value)}
						placeholder="Qué vendés, a qué hora se graba o qué tiene que incluir."
						aria-describedby={bodyHintId}
						required
					/>
				</div>

				<fieldset className={styles.fieldset}>
					<legend>Cuánto pone tu comercio</legend>
					<div className={styles.radioChips}>
						{PRESETS.map((n) => (
							<label key={n} className={styles.radioChip}>
								<input
									type="radio"
									name="amount"
									value={n}
									checked={amount === n}
									onChange={() => setAmount(n)}
								/>
								<span>{n} USDC</span>
							</label>
						))}
					</div>
				</fieldset>

				{!address ? (
					<p className={styles.meta}>
						Sin entrar arriba se guarda en la mesa local; entrá para guardarlo
						también en tu cuenta.
					</p>
				) : null}

				<button
					type="submit"
					className={styles.primary}
					disabled={busy || !ready}
				>
					{busy ? "Publicando…" : "Publicar mi pedido"}
				</button>
			</form>
		</section>
	)
}
