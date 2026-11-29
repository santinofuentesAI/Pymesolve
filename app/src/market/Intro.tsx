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
		kicker: "La pyme paga una vez",
		title: "El mismo trabajo. Un solo presupuesto.",
		body: "Tres comercios que necesitan el mismo video de 20 segundos juntan un solo encargo. Cada uno aporta su parte; el oficio cobra la meta completa.",
		highlight: {
			leftLabel: "Tu parte en grupo",
			leftValue: "10 USDC",
			rightLabel: "Solo saldría",
			rightValue: "30 USDC",
		},
	},
	{
		kicker: "Quién te lo hace",
		title: "Oficios con carta y moldes que se repiten.",
		body: "Un oficio revisado toma el encargo y deja la carta del lunes: qué se graba, dónde se sube y cómo se repite. Ese molde sirve para el próximo grupo.",
	},
	{
		kicker: "Crecimiento sin humo",
		title: "Cupones QR y retén cuando hace falta.",
		body: "Cada negocio arma su plan semanal medible y puede emitir cupones QR anti-captura con comercios vecinos. Si contratan un oficio, el retén cuida el trato hasta «Yo lo vi».",
	},
	{
		kicker: "Privado y listo para probar",
		title: "Tu nombre, barrio y chat no salen a la red.",
		body: "En el libro público los demás comercios aparecen como «Un comercio». En esta demo usás plata de prueba para recorrer el flujo completo.",
		points: [
			"Explorá el primer encargo abierto sin crear cuenta.",
			"Entrá arriba con correo o Google para confirmar y depositar.",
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
