import type { Plugin } from "vite"

export const CAVOS_REGISTERED_DEV_REDIRECT: string
export function patchCavosReactSource(code: string): string
export function cavosGoogleRedirectPlugin(): Plugin
