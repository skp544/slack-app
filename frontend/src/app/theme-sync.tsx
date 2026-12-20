import { useEffect } from "react"

import { useThemeStore } from "@/stores/theme.store"

/** Keeps the `dark` class on <html> in sync with the chosen theme (and the OS, for "system"). */
export function ThemeSync() {
  const theme = useThemeStore((s) => s.theme)

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")

    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches)
      document.documentElement.classList.toggle("dark", dark)
    }

    apply()
    media.addEventListener("change", apply)
    return () => media.removeEventListener("change", apply)
  }, [theme])

  return null
}
