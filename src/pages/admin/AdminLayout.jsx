import React, { useState } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../../context/AdminAuthContext'
import {
  LayoutDashboard, Package, ShoppingCart, Users, ImageIcon, FolderTree,
  ChevronLeft, Menu, X, Bell, Search, LogOut, ExternalLink
} from 'lucide-react'

const navItems = [
  { label: 'Tableau de bord', path: '/admin', icon: LayoutDashboard },
  { label: 'Produits', path: '/admin/products', icon: Package },
  { label: 'Catégories', path: '/admin/categories', icon: FolderTree },
  { label: 'Commandes', path: '/admin/orders', icon: ShoppingCart },
  { label: 'Clients', path: '/admin/customers', icon: Users },
  { label: 'Page d\'accueil', path: '/admin/accueil', icon: ImageIcon },
]

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAdminAuth()

  const handleLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  const Sidebar = ({ mobile = false }) => (
    <aside className={`
      ${mobile ? 'fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300' : 'relative flex-shrink-0 transition-all duration-300'}
      ${mobile ? (mobileOpen ? 'translate-x-0' : '-translate-x-full') : (sidebarOpen ? 'w-64' : 'w-16')}
      bg-white dark:bg-white border-r border-neutral-200 shadow-sm flex flex-col
    `}>
      <div className={`flex items-center h-16 px-4 border-b border-neutral-200 ${!sidebarOpen && !mobile ? 'justify-center' : 'justify-between'}`}>
        {(sidebarOpen || mobile) && (
          <Link to="/" className="flex items-center gap-2" title="Retour boutique">
            <img src="/logo.png" alt="StepTone" className="h-8 w-auto max-w-[140px] object-contain object-left" />
          </Link>
        )}
        {!mobile && (
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-neutral-500 hover:text-gold-600 transition-colors p-1"
          >
            <ChevronLeft size={16} className={`transition-transform duration-300 ${!sidebarOpen ? 'rotate-180' : ''}`} />
          </button>
        )}
        {mobile && (
          <button type="button" onClick={() => setMobileOpen(false)} className="text-neutral-500 hover:text-neutral-900">
            <X size={18} />
          </button>
        )}
      </div>

      {(sidebarOpen || mobile) && (
        <div className="px-4 py-3 border-b border-neutral-200 bg-neutral-50/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-gold-600 to-gold-400 flex items-center justify-center text-white text-xs font-bold">
              A
            </div>
            <div>
              <p className="text-neutral-900 text-xs font-medium">Admin StepTone</p>
              <p className="text-neutral-500 text-[10px]">Espace administration</p>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {(sidebarOpen || mobile) && (
          <p className="text-[9px] text-neutral-400 tracking-[0.3em] uppercase px-3 pb-2">Navigation</p>
        )}
        {navItems.map(({ label, path, icon: Icon }) => {
          const active = location.pathname === path || (path !== '/admin' && location.pathname.startsWith(path))
          return (
            <Link
              key={path}
              to={path}
              onClick={() => mobile && setMobileOpen(false)}
              title={!sidebarOpen && !mobile ? label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 transition-all duration-200 group relative ${
                active
                  ? 'bg-gold-500/10 text-gold-700 border-l-2 border-gold-500'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 border-l-2 border-transparent'
              } ${!sidebarOpen && !mobile ? 'justify-center' : ''}`}
            >
              <Icon size={16} className={`flex-shrink-0 ${active ? 'text-gold-600' : ''}`} />
              {(sidebarOpen || mobile) && (
                <span className="text-xs tracking-wide">{label}</span>
              )}
              {!sidebarOpen && !mobile && (
                <div className="absolute left-14 bg-white border border-neutral-200 text-neutral-800 text-xs px-3 py-1.5 rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  {label}
                </div>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-neutral-200 p-2 space-y-1">
        <Link
          to="/"
          className={`flex items-center gap-3 px-3 py-2.5 text-neutral-500 hover:text-gold-700 hover:bg-neutral-100 transition-colors ${!sidebarOpen && !mobile ? 'justify-center' : ''}`}
        >
          <ExternalLink size={15} />
          {(sidebarOpen || mobile) && <span className="text-xs">Voir la boutique</span>}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 text-neutral-500 hover:text-red-600 hover:bg-red-50 transition-colors ${!sidebarOpen && !mobile ? 'justify-center' : ''}`}
        >
          <LogOut size={15} />
          {(sidebarOpen || mobile) && <span className="text-xs">Déconnexion</span>}
        </button>
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen bg-neutral-100 flex admin-root text-neutral-900 dark:bg-neutral-100 dark:text-neutral-900">
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      <>
        {mobileOpen && (
          <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
        )}
        <Sidebar mobile />
      </>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white dark:bg-white border-b border-neutral-200 flex items-center justify-between px-6 flex-shrink-0 shadow-sm text-neutral-900">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden text-neutral-600 hover:text-neutral-900"
            >
              <Menu size={20} />
            </button>
            <span className="text-[10px] uppercase tracking-[0.25em] text-gold-600 hidden sm:inline">Administration</span>
            <div className="relative hidden sm:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder="Rechercher..."
                className="bg-neutral-50 border border-neutral-200 text-neutral-800 text-xs pl-9 pr-4 py-2 focus:outline-none focus:border-gold-500 w-52 transition-colors rounded-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button type="button" className="text-neutral-500 hover:text-gold-600 transition-colors p-2 relative">
                <Bell size={16} />
                <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-gold-500 rounded-full" />
              </button>
            </div>
            <div className="flex items-center gap-2 pl-3 border-l border-neutral-200">
              <div className="w-7 h-7 bg-gradient-to-br from-gold-600 to-gold-400 flex items-center justify-center text-white text-xs font-bold">
                A
              </div>
              <span className="text-xs text-neutral-600 hidden sm:block">Admin</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 text-neutral-900 dark:text-neutral-900">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
