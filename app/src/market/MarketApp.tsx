import { type ReactNode, useEffect, useState } from "react"
import { NavLink, Route, Routes, useLocation } from "react-router-dom"
import { WalletButton } from "../components/WalletButton"
import { Who } from "./components/Who"
import { Intro } from "./Intro"
import { useMode } from "./mode"
import { Ajustes } from "./pages/Ajustes"
import { Altas } from "./pages/Altas"
import { Asistente } from "./pages/Asistente"
import { AsistenteCaso } from "./pages/AsistenteCaso"
import { Chats } from "./pages/Chats"
import { Cupones } from "./pages/Cupones"
import { Dopamina } from "./pages/Dopamina"
import { Encargo } from "./pages/Encargo"
import { Encargos } from "./pages/Encargos"
import { GenteChat } from "./pages/GenteChat"
import { Libro } from "./pages/Libro"
import { MesaInicio } from "./pages/MesaInicio"
import { Perfil } from "./pages/Perfil"
import { Problemas } from "./pages/Problemas"
import { Publicar } from "./pages/Publicar"
import styles from "./styles.module.css"
import { INTRO_EVENT, usePrefs } from "./theme"
import { type Role } from "./types"

type TabDef = { to: string; label: string; end: boolean; icon: ReactNode }

function TabIcon({ path }: { path: string }) {
	return (
		<svg
			className={styles.tabIcon}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.1"
			strokeLinecap="square"
			strokeLinejoin="miter"
			aria-hidden="true"
		>
			<path d={path} />
		</svg>
	)
}

function tabsFor(role: Role): TabDef[] {
	switch (role) {
		case "pyme":
			return [
				{
					to: "/",
					label: "Problemas",
					end: true,
					icon: <TabIcon path="M4 6h16M4 12h10M4 18h14" />,
				},
				{
					to: "/dopamina",
					label: "Dopamina",
					end: false,
					icon: <TabIcon path="M12 4v16M7 9l5-5 5 5M7 15l5 5 5-5" />,
				},
				{
					to: "/encargos",
					label: "Encargos",
					end: false,
					icon: <TabIcon path="M4 7h16v13H4zM9 7V4h6v3" />,
				},
				{
					to: "/cupones",
					label: "Cupones",
					end: false,
					icon: <TabIcon path="M4 8h16v8H4zM9 8v8M15 12h2" />,
				},
				{
					to: "/libro",
					label: "Libro",
					end: false,
					icon: <TabIcon path="M5 4h11l3 3v13H5zM9 10h6M9 14h6" />,
				},
				{
					to: "/ajustes",
					label: "Ajustes",
					end: false,
					icon: <TabIcon path="M4 7h16M4 17h16M9 4v6M15 14v6" />,
				},
			]
		case "dev":
			return [
				{
					to: "/",
					label: "Ofertas",
					end: true,
					icon: <TabIcon path="M4 6h16M4 12h10M4 18h14" />,
				},
				{
					to: "/dopamina",
					label: "Dopamina",
					end: false,
					icon: <TabIcon path="M12 4v16M7 9l5-5 5 5M7 15l5 5 5-5" />,
				},
				{
					to: "/encargos",
					label: "Encargos",
					end: false,
					icon: <TabIcon path="M4 7h16v13H4zM9 7V4h6v3" />,
				},
				{
					to: "/chats",
					label: "Chats",
					end: false,
					icon: <TabIcon path="M4 5h16v11H9l-5 4z" />,
				},
				{
					to: "/libro",
					label: "Libro",
					end: false,
					icon: <TabIcon path="M5 4h11l3 3v13H5zM9 10h6M9 14h6" />,
				},
				{
					to: "/ajustes",
					label: "Ajustes",
					end: false,
					icon: <TabIcon path="M4 7h16M4 17h16M9 4v6M15 14v6" />,
				},
			]
		case "admin":
			return [
				{
					to: "/",
					label: "Mesa",
					end: true,
					icon: <TabIcon path="M4 10l8-6 8 6v10H4z" />,
				},
				{
					to: "/mesa",
					label: "Altas",
					end: false,
					icon: <TabIcon path="M5 12l4 4L19 6" />,
				},
				{
					to: "/asistente",
					label: "Chats",
					end: false,
					icon: <TabIcon path="M4 5h16v11H9l-5 4z" />,
				},
				{
					to: "/libro",
					label: "Libro",
					end: false,
					icon: <TabIcon path="M5 4h11l3 3v13H5zM9 10h6M9 14h6" />,
				},
				{
					to: "/ajustes",
					label: "Ajustes",
					end: false,
					icon: <TabIcon path="M4 7h16M4 17h16M9 4v6M15 14v6" />,
				},
			]
		default: {
			const neverRole: never = role
			return neverRole
		}
	}
}

function homeOf(role: Role) {
	if (role === "admin") return <MesaInicio />
	return <Problemas />
}

const INTRO_KEY = "pymesolve-intro"

export default function MarketApp() {
	const { theme } = usePrefs()
	const { role } = useMode()
	const loc = useLocation()
	const tabs = tabsFor(role)
	const isFeed = loc.pathname === "/dopamina"
	const [intro, setIntro] = useState(() => {
		try {
			return localStorage.getItem(INTRO_KEY) !== "visto"
		} catch {
			return false
		}
	})

	useEffect(() => {
		const onOpen = () => setIntro(true)
		window.addEventListener(INTRO_EVENT, onOpen)
		return () => window.removeEventListener(INTRO_EVENT, onOpen)
	}, [])

	useEffect(() => {
		if (!loc.hash) window.scrollTo({ top: 0, behavior: "instant" })
	}, [loc.pathname, loc.hash])

	function closeIntro() {
		try {
			localStorage.setItem(INTRO_KEY, "visto")
		} catch {
			/* la intro no se vuelve a mostrar si el navegador guarda la marca */
		}
		setIntro(false)
	}

	return (
		<div
			className={styles.shell}
			data-theme={theme}
			data-mode={isFeed ? "dopamina" : "inicio"}
		>
			<div className={styles.frame}>
				<header className={styles.header}>
					<NavLink to="/" className={styles.logo}>
						PymeSolve
						<span>Alianzas y cupones del barrio</span>
					</NavLink>
					<WalletButton />
				</header>
				<Who />
				<main className={styles.main} id="contenido">
					<Routes>
						<Route path="/" element={homeOf(role)} />
						<Route path="/dopamina" element={<Dopamina />} />
						<Route path="/cupones" element={<Cupones />} />
						<Route path="/encargos" element={<Encargos />} />
						<Route path="/encargo/:id" element={<Encargo />} />
						<Route path="/chats" element={<Chats />} />
						<Route path="/chats/gente/:id" element={<GenteChat />} />
						<Route path="/chats/:id" element={<Chats />} />
						<Route path="/publicar" element={<Publicar />} />
						<Route path="/libro" element={<Libro />} />
						<Route path="/ajustes" element={<Ajustes />} />
						<Route path="/perfil/:id" element={<Perfil />} />
						<Route path="/mesa" element={<Altas />} />
						<Route path="/asistente" element={<Asistente />} />
						<Route path="/asistente/:id" element={<AsistenteCaso />} />
					</Routes>
				</main>
				<nav
					className={styles.tabbar}
					aria-label="Secciones"
					style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}
				>
					{tabs.map((tab) => (
						<NavLink
							key={tab.to}
							to={tab.to}
							end={tab.end}
							className={({ isActive }) => {
								const on =
									isActive ||
									(tab.to === "/encargos" &&
										loc.pathname.startsWith("/encargo")) ||
									(tab.to === "/chats" && loc.pathname.startsWith("/chats")) ||
									(tab.to === "/asistente" &&
										loc.pathname.startsWith("/asistente"))
								return `${styles.tab} ${on ? styles.tabOn : ""}`
							}}
						>
							{tab.icon}
							<span className={styles.tabLabel}>{tab.label}</span>
						</NavLink>
					))}
				</nav>
				{intro ? <Intro onDone={closeIntro} /> : null}
			</div>
		</div>
	)
}
