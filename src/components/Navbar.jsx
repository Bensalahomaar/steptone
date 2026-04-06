import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ShoppingBasket, Menu, X, Search } from 'lucide-react'
import { useStore } from '../context/StoreContext'

/** @param {{ offsetTop?: boolean }} props — `offsetTop` : sous la barre d’annonce (accueil) */
export default function Navbar({ offsetTop = false }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { cartCount, setCartOpen, categoryTree } = useStore()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const familyLinks = (categoryTree?.families || []).map((f) => ({
    label: f.label,
    path: `/shop/${f.slug}`,
  }))
  const navLinks = [{ label: 'Accueil', path: '/' }, ...familyLinks]

  const navLinkActive = (path) => {
    const p = location.pathname
    if (path === '/') return p === '/'
    return p === path || p.startsWith(`${path}/`)
  }

  return (
    <nav className={`fixed ${offsetTop ? 'top-11' : 'top-0'} left-0 right-0 z-50 transition-all duration-500 ${
      scrolled
        ? 'bg-white/95 shadow-lg shadow-neutral-200/50 backdrop-blur-md dark:bg-[#0f0f0f]/95 dark:shadow-black/50'
        : offsetTop
          ? 'bg-white dark:bg-[#0f0f0f]'
          : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="StepTone"
              className="h-12 w-auto max-w-[180px] object-contain object-left dark:invert group-hover:opacity-90 transition-opacity duration-300"
            />
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link text-xs tracking-[0.2em] uppercase font-medium transition-colors duration-300 ${
                  navLinkActive(link.path)
                    ? 'text-gold-600 dark:text-gold-400 active'
                    : 'text-neutral-600 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="text-neutral-600 hover:text-gold-600 dark:text-gray-400 dark:hover:text-gold-400 transition-colors p-1"
            >
              <Search size={18} />
            </button>
            <button
              onClick={() => setCartOpen(true)}
              className="relative text-neutral-600 hover:text-gold-600 dark:text-gray-400 dark:hover:text-gold-400 transition-colors p-1"
            >
              <ShoppingBasket size={18} strokeWidth={1.75} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold-500 text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden text-neutral-600 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-white p-1"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="pb-4 animate-fade-in">
            <div className="relative max-w-md mx-auto">
              <input
                type="text"
                placeholder="Rechercher un produit..."
                autoFocus
                className="input-dark pr-10 text-sm"
                onKeyDown={e => {
                  if (e.key === 'Escape') setSearchOpen(false)
                  if (e.key === 'Enter') {
                    navigate('/#catalogue')
                    setSearchOpen(false)
                  }
                }}
              />
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-gray-500" />
            </div>
          </div>
        )}

        {menuOpen && (
          <div className="lg:hidden bg-white border-t border-neutral-200 pb-6 animate-fade-in dark:bg-[#0f0f0f] dark:border-[#1a1a1a]">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-3 text-xs tracking-[0.2em] uppercase text-neutral-600 hover:text-gold-600 hover:bg-neutral-100 dark:text-gray-400 dark:hover:text-gold-400 dark:hover:bg-[#1a1a1a] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
