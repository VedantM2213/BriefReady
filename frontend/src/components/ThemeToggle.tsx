import { Moon, Sun } from 'lucide-react'
import { useState } from 'react'

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(document.documentElement.dataset.theme === 'dark')

  function toggle() {
    const theme = isDark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    setIsDark(!isDark)
    try {
      localStorage.setItem('briefready.theme', theme)
    } catch {
      // Storage can be blocked. The button still works, the choice is just not remembered.
    }
  }

  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <button type="button" className="button-small min-w-11 justify-center sm:min-w-8" onClick={toggle} aria-label={label} title={label}>
      {isDark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
    </button>
  )
}