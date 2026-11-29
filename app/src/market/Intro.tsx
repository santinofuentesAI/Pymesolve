import { useState } from "react"
import styles from "./styles.module.css"

const STEPS: {
	kicker: string
	title: string
	body: string
	highlight?: {
		leftLabel: string
		leftValue: string
		rightLabel: string
		rightValue: string
	}
	points?: string[]
}[] = [
	{
		kicker: "Alianzas del barrio · $0 en pauta",
		title: "Intercambiá clientes con vecinos que no compiten.",
		body: "Una soda y una barbería tienen los mismos clientes pero no se quitan ventas. Se recomiendan entre sí con pases únicos en vez de pagar anuncios caros.",
	},
	{
		kicker: "Cupones QR de 1 solo uso",
		title: "El pase se quema en caja, sin capturas repetidas.",
		body: "Nada de mandar una foto de descuento que la gente reenvía veinte veces. Cada cupón se valida una sola vez en mostrador.",
	},
	{
		kicker: "1 campaña compartida justa",
		title: "1 trabajo real, 1 tarifa completa entre todos.",
		body: "Si contratan a un creador, hace 1 sola campaña de ruta del barrio (nunca 3 trabajos regalados). El pago espera seguro hasta confirmar «Yo lo vi».",
	},
	{
		kicker: "WhatsApp directo y SINPE local",
		title: "Sin enredos cripto para tu negocio.",
		body: "Entrás con correo o Google. En Costa Rica cobrás por SINPE Móvil y mandás clientes directo a tu WhatsApp; si contratás talento de otro país, cobra en USDC.",
		points: [
			"Creá tu botón directo de WhatsApp y tu primer cupón en /cupones.",
			"Explorá comercios, oficios y moldes en Dopamina.",
			"Cambiá entre Comercio, Oficio y Mesa al fondo de Ajustes.",
		],
	},
]

export function Intro({ onDone }: { onDone: () => void }) {
	const [step, setStep] = useState(0)
	const current = STEPS[step]
	const last = step === STEPS.length - 1
	if (!current) return null

	return (
		<div
			className={styles.intro}
			role="dialog"
			aria-modal="true"
			aria-labelledby="intro-title"
		>
			<div className={styles.introPanel}>
				<div className={styles.introTop}>
					<span>
						Paso {step + 1} de {STEPS.length}
					</span>
					<button type="button" onClick={onDone}>
						Saltar
					</button>
				</div>
				<div className={styles.introBars} aria-hidden="true">
					{STEPS.map((s, idx) => (
						<span
							key={s.kicker}
							className={`${styles.introBar} ${idx <= step ? styles.introBarOn : ""}`}
						/>
					))}
				</div>
				<div className={styles.introBody}>
					<p className={styles.kicker}>{current.kicker}</p>
					<h1 id="intro-title">{current.title}</h1>
					<p>{current.body}</p>
					{current.highlight ? (
						<div className={styles.split}>
							<div className={styles.splitMain}>
								<span>{current.highlight.leftLabel}</span>
								<strong>{current.highlight.leftValue}</strong>
							</div>
							<div className={styles.splitSide}>
								<span>{current.highlight.rightLabel}</span>
								<strong>{current.highlight.rightValue}</strong>
								<em>Ahorrás 20 USDC</em>
							</div>
						</div>
					) : null}
					{current.points ? (
						<ul>
							{current.points.map((point) => (
								<li key={point}>{point}</li>
							))}
						</ul>
					) : null}
				</div>
				<div className={styles.introNav}>
					<button
						type="button"
						disabled={step === 0}
						onClick={() => setStep((n) => n - 1)}
					>
						Atrás
					</button>
					<button
						type="button"
						className={styles.primary}
						onClick={() => {
							if (last) onDone()
							else setStep((n) => n + 1)
						}}
					>
						{last ? "Empezar" : "Siguiente"}
					</button>
				</div>
			</div>
		</div>
	)
}
