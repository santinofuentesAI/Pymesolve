import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useMemo, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useNotification } from "../../hooks/useNotification"
import { errorMessage } from "../../lib/errors"
import { api } from "../api"
import { oficio } from "../labels"
import { useMode } from "../mode"
import { formatUsdc } from "../money"
import styles from "../styles.module.css"
import { type Molde, type User } from "../types"

function clip(text: string, n: number): string {
	const t = text.trim()
	if (t.length <= n) return t
	return `${t.slice(0, n).trimEnd()}…`
}

function uniqueBullets(bio: string, bullets: string[] = []): string[] {
	const head = bio.trim().toLowerCase().slice(0, 24)
	return bullets
		.filter((b) => !head || !b.trim().toLowerCase().startsWith(head))
		.slice(0, 3)
}

export function Dopamina() {
	const { role, actorId } = useMode()
	const qc = useQueryClient()
	const nav = useNavigate()
	const { addNotification } = useNotification()
	const feedRef = useRef<HTMLDivElement>(null)
	const [deck, setDeck] = useState<"pyme" | "dev" | "molde">(
		role === "dev" ? "pyme" : "dev",
	)
	const [activeIdx, setActiveIdx] = useState(0)
	const [busyId, setBusyId] = useState<string | null>(null)

	const cards = useQuery({
		queryKey: ["cards", deck],
		queryFn: () => api.cards(deck === "molde" ? "dev" : deck),
		enabled: deck !== "molde",
	})
	const moldes = useQuery({
		queryKey: ["moldes", actorId],
		queryFn: () => api.moldes(false),
		enabled: deck === "molde",
	})
	const liked = useQuery({
		queryKey: ["liked", actorId],
		queryFn: api.liked,
		enabled: role !== "admin",
	})

	const likedIds = useMemo(
		() => new Set((liked.data ?? []).map((p) => p.id)),
		[liked.data],
	)
	const list = useMemo(
		() => (cards.data?.cards ?? []).filter((u) => u.id !== actorId),
		[cards.data?.cards, actorId],
	)
	const moldeList = useMemo(() => moldes.data ?? [], [moldes.data])
	const total = deck === "molde" ? moldeList.length : list.length

	useEffect(() => {
		setActiveIdx(0)
		feedRef.current?.scrollTo({ top: 0, behavior: "instant" })
	}, [deck])

	useEffect(() => {
		const el = feedRef.current
		if (!el || total === 0) return

		const syncIdx = (node: Element | null | undefined) => {
			if (!node) return
			const idx = Number(node.getAttribute("data-idx"))
			if (Number.isFinite(idx)) setActiveIdx(idx)
		}

		if ("onscrollsnapchange" in HTMLElement.prototype) {
			const onSnap = (ev: Event) => {
				const target = (ev as Event & { snapTargetBlock?: Element })
					.snapTargetBlock
				syncIdx(target)
			}
			el.addEventListener("scrollsnapchange", onSnap)
			return () => el.removeEventListener("scrollsnapchange", onSnap)
		}

		const slides = Array.from(el.querySelectorAll("[data-idx]"))
		if (slides.length === 0) return
		const observer = new IntersectionObserver(
			() => {
				const scrollTop = el.getBoundingClientRect().top + el.clientTop
				const current = slides.reduce<Element | undefined>((best, slide) => {
					const { bottom } = slide.getBoundingClientRect()
					if (bottom <= scrollTop + 1) return best
					if (!best) return slide
					return bottom < best.getBoundingClientRect().bottom ? slide : best
				}, undefined)
				syncIdx(current)
			},
			{
				root: el,
				rootMargin: "-1px 0px 0px 0px",
				threshold: [0, 0.9],
			},
		)
		for (const slide of slides) observer.observe(slide)
		return () => observer.disconnect()
	}, [deck, total])

	function scrollToSlide(idx: number) {
		const el = feedRef.current
		if (!el) return
		const clamped = Math.max(0, Math.min(total - 1, idx))
		const slide = el.querySelector<HTMLElement>(`[data-idx="${clamped}"]`)
		if (!slide) return
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
		slide.scrollIntoView({
			block: "start",
			behavior: reduce ? "auto" : "smooth",
		})
		setActiveIdx(clamped)
	}

	async function markLike(user: User, nextIdx: number) {
		if (deck === "molde") return
		setBusyId(user.id)
		try {
			await api.interest(user.id, deck)
			await Promise.all([
				qc.invalidateQueries({ queryKey: ["liked"] }),
				qc.invalidateQueries({ queryKey: ["cards"] }),
			])
			addNotification(`${user.name} guardado en Gente que me sirve.`, "success")
			if (nextIdx < total) scrollToSlide(nextIdx)
		} catch (e) {
			addNotification(errorMessage(e), "error")
		} finally {
			setBusyId(null)
		}
	}

	async function openDm(user: User) {
		setBusyId(user.id)
		try {
			if (!likedIds.has(user.id) && deck !== "molde") {
				await api.interest(user.id, deck)
				await qc.invalidateQueries({ queryKey: ["liked"] })
			}
			void nav(`/chats/gente/${user.id}`)
		} catch (e) {
			addNotification(errorMessage(e), "error")
		} finally {
			setBusyId(null)
		}
	}

	async function joinMolde(molde: Molde) {
		if (role !== "pyme") {
			addNotification("Solo un comercio se suma a un molde.", "warning")
			return
		}
		setBusyId(String(molde.id))
		try {
			await api.joinMolde(molde.id)
			await qc.invalidateQueries({ queryKey: ["moldes"] })
			addNotification("Te sumaste al próximo grupo de este molde.", "success")
		} catch (e) {
			addNotification(errorMessage(e), "error")
		} finally {
			setBusyId(null)
		}
	}

	return (
		<section className={styles.tiktok}>
			<div className={styles.tiktokTop}>
				<div className={styles.cardHead}>
					<p className={styles.kicker}>
						Dopamina · {deck === "molde" ? "Moldes" : "Para vos"}
					</p>
					{total > 0 ? (
						<span className={`${styles.badge} ${styles.badgeAccent}`}>
							{Math.min(activeIdx + 1, total)} / {total}
						</span>
					) : null}
				</div>
				<div
					className={styles.switch}
					role="tablist"
					aria-label="Tipo de tarjetas"
				>
					<button
						type="button"
						role="tab"
						aria-selected={deck === "pyme"}
						className={deck === "pyme" ? styles.primary : undefined}
						onClick={() => setDeck("pyme")}
					>
						Comercios
					</button>
					<button
						type="button"
						role="tab"
						aria-selected={deck === "dev"}
						className={deck === "dev" ? styles.primary : undefined}
						onClick={() => setDeck("dev")}
					>
						Oficios
					</button>
					<button
						type="button"
						role="tab"
						aria-selected={deck === "molde"}
						className={deck === "molde" ? styles.primary : undefined}
						onClick={() => setDeck("molde")}
					>
						Moldes
					</button>
				</div>
			</div>

			{deck === "molde" ? (
				moldes.isLoading ? (
					<p className={styles.empty}>Abriendo moldes…</p>
				) : moldeList.length === 0 ? (
					<div className={styles.card}>
						<h2>Todavía no hay moldes listos.</h2>
						<p className={styles.lede}>
							Cuando un oficio entrega una carta del lunes, queda acá para el
							próximo grupo.
						</p>
					</div>
				) : (
					<div
						ref={feedRef}
						className={styles.tiktokFeed}
						tabIndex={0}
						role="region"
						aria-label="Feed vertical de moldes"
						onKeyDown={(e) => {
							if (e.key === "ArrowDown") {
								e.preventDefault()
								scrollToSlide(activeIdx + 1)
							}
							if (e.key === "ArrowUp") {
								e.preventDefault()
								scrollToSlide(activeIdx - 1)
							}
						}}
					>
						{moldeList.map((molde, idx) => {
							const ahorro = Math.max(molde.soloUsdc - molde.shareUsdc, 0)
							return (
								<article
									key={molde.id}
									data-idx={idx}
									className={styles.tiktokSlide}
								>
									<div className={styles.tiktokCard}>
										<div className={styles.tiktokContent}>
											<div className={styles.cardHead}>
												<span className={styles.badge}>
													Molde · {molde.devName}
												</span>
												<span
													className={`${styles.badge} ${styles.badgeAccent}`}
												>
													{formatUsdc(molde.shareUsdc)} USDC
												</span>
											</div>
											<h2>{molde.title}</h2>
											<p className={styles.tiktokBio}>
												{clip(molde.letter, 220)}
											</p>
											<div className={styles.split}>
												<div className={styles.splitMain}>
													<span>Tu parte</span>
													<strong>{formatUsdc(molde.shareUsdc)} USDC</strong>
												</div>
												<div className={styles.splitSide}>
													<span>Solo saldría</span>
													<strong>{formatUsdc(molde.soloUsdc)} USDC</strong>
													<em>
														{molde.waiting} en cola · ahorrás{" "}
														{formatUsdc(ahorro)}
													</em>
												</div>
											</div>
											<p className={styles.meta}>
												Deslizá hacia arriba para ver el siguiente molde.
											</p>
										</div>

										<aside className={styles.tiktokRail} aria-label="Acciones">
											<button
												type="button"
												className={`${styles.tiktokBtn} ${molde.joined ? styles.tiktokBtnOn : ""}`}
												disabled={busyId === String(molde.id) || molde.joined}
												onClick={() => void joinMolde(molde)}
											>
												{molde.joined ? "Sumado" : "Me sumo"}
											</button>
											<Link
												to={`/perfil/${molde.devId}`}
												className={styles.tiktokBtn}
											>
												Oficio
											</Link>
											<div className={styles.tiktokStepper}>
												<button
													type="button"
													className={styles.tiktokStep}
													disabled={idx === 0}
													aria-label="Tarjeta anterior"
													onClick={() => scrollToSlide(idx - 1)}
												>
													↑
												</button>
												<button
													type="button"
													className={styles.tiktokStep}
													disabled={idx >= total - 1}
													aria-label="Siguiente tarjeta"
													onClick={() => scrollToSlide(idx + 1)}
												>
													↓
												</button>
											</div>
										</aside>
									</div>
								</article>
							)
						})}
					</div>
				)
			) : cards.isLoading ? (
				<p className={styles.empty}>Abriendo el feed…</p>
			) : list.length === 0 ? (
				<div className={styles.card}>
					<h2>No hay tarjetas en esta lista.</h2>
					<p className={styles.lede}>
						Probá cambiando entre Comercios, Oficios o Moldes arriba.
					</p>
				</div>
			) : (
				<div
					ref={feedRef}
					className={styles.tiktokFeed}
					tabIndex={0}
					role="region"
					aria-label="Feed vertical de personas y comercios"
					onKeyDown={(e) => {
						if (e.key === "ArrowDown") {
							e.preventDefault()
							scrollToSlide(activeIdx + 1)
						}
						if (e.key === "ArrowUp") {
							e.preventDefault()
							scrollToSlide(activeIdx - 1)
						}
					}}
				>
					{list.map((card, idx) => {
						const saved = likedIds.has(card.id)
						const bullets = uniqueBullets(card.bio, card.bullets)
						return (
							<article
								key={card.id}
								data-idx={idx}
								className={styles.tiktokSlide}
							>
								<div className={styles.tiktokCard}>
									<div className={styles.tiktokContent}>
										<div className={styles.cardHead}>
											<span className={styles.badge}>
												{card.neighborhood} · {oficio(card.trade)}
											</span>
											{card.kind === "dev" ? (
												<span
													className={`${styles.badge} ${card.verified ? styles.badgeOk : styles.badgeWarn}`}
												>
													{card.verified ? "Verificado" : "En revisión"}
												</span>
											) : (
												<span className={styles.badge}>Comercio</span>
											)}
										</div>
										<h2>{card.name}</h2>
										<p className={styles.tiktokBio}>
											{clip(card.bio || "Todavía no se presentó.", 200)}
										</p>
										{card.pedido ? (
											<div className={styles.deckPedido}>
												<p className={styles.kicker}>Qué pide</p>
												<strong>{card.pedido.title}</strong>
											</div>
										) : null}
										{bullets.length > 0 ? (
											<ul className={styles.deckHits}>
												{bullets.map((b) => (
													<li key={b}>{clip(b, 100)}</li>
												))}
											</ul>
										) : null}
										<p className={styles.meta}>
											Deslizá hacia arriba para seguir viendo · {idx + 1} de{" "}
											{total}
										</p>
									</div>

									<aside className={styles.tiktokRail} aria-label="Acciones">
										<button
											type="button"
											className={`${styles.tiktokBtn} ${saved ? styles.tiktokBtnOn : ""}`}
											disabled={busyId === card.id}
											onClick={() => void markLike(card, idx + 1)}
										>
											{saved ? "Guardado" : "Me sirve"}
										</button>
										<Link
											to={`/perfil/${card.id}`}
											className={styles.tiktokBtn}
										>
											Perfil
										</Link>
										<button
											type="button"
											className={styles.tiktokBtn}
											disabled={busyId === card.id}
											onClick={() => void openDm(card)}
										>
											Chat
										</button>
										<div className={styles.tiktokStepper}>
											<button
												type="button"
												className={styles.tiktokStep}
												disabled={idx === 0}
												aria-label="Tarjeta anterior"
												onClick={() => scrollToSlide(idx - 1)}
											>
												↑
											</button>
											<button
												type="button"
												className={styles.tiktokStep}
												disabled={idx >= total - 1}
												aria-label="Siguiente tarjeta"
												onClick={() => scrollToSlide(idx + 1)}
											>
												↓
											</button>
										</div>
									</aside>
								</div>
							</article>
						)
					})}
				</div>
			)}
		</section>
	)
}
