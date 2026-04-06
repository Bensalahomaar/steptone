import React from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex items-center justify-center rounded-none border p-2 transition-colors hover:border-gold-500 hover:text-gold-500 ${
        isDark
          ? 'border-[#2a2a2a] bg-[#1a1a1a] text-gray-400 hover:text-gold-400'
          : 'border-neutral-300 bg-white text-neutral-700 hover:text-gold-600'
      } ${className}`}
      title={isDark ? 'Mode clair' : 'Mode sombre'}
      aria-label={isDark ? 'Activer le mode clair' : 'Activer le mode sombre'}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}
