import React, { useState } from 'react'
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAdminAuth } from '../../context/AdminAuthContext'

export default function AdminLogin() {
  const { isAuthenticated, login, isPasswordConfigured } = useAdminAuth()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from && location.state.from !== '/admin/login' ? location.state.from : '/admin'

  if (isAuthenticated) {
    return <Navigate to={from} replace />
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setBusy(true)
    const res = login(password)
    setBusy(false)
    if (res.ok) {
      toast.success('Connexion réussie')
      navigate(from, { replace: true })
    } else {
      toast.error(res.error)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center px-4 text-neutral-900">
      <div className="w-full max-w-md bg-white border border-neutral-200 shadow-sm p-8">
        <div className="flex justify-center mb-6">
          <img src="/logo.png" alt="StepTone" className="h-12 w-auto max-w-[180px] object-contain" />
        </div>
        <div className="flex items-center justify-center gap-2 text-gold-700 mb-2">
          <Lock size={18} />
          <h1 className="text-sm font-medium tracking-[0.2em] uppercase">Administration</h1>
        </div>
        <p className="text-center text-neutral-500 text-xs mb-8">Entrez le mot de passe pour accéder au tableau de bord.</p>

        {!isPasswordConfigured && (
          <div className="mb-6 p-3 bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
            Aucun mot de passe n’est défini. Créez un fichier <code className="bg-amber-100 px-1">.env</code> à la racine du
            projet avec&nbsp;:
            <pre className="mt-2 p-2 bg-white border border-amber-100 text-[10px] overflow-x-auto">
              VITE_ADMIN_PASSWORD=votre_mot_de_passe_secret
            </pre>
            Puis redémarrez le serveur de développement (<code className="bg-amber-100 px-1">npm run dev</code>).
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-password" className="block text-[10px] uppercase tracking-wider text-neutral-500 mb-1.5">
              Mot de passe
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:border-gold-500 bg-white"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={busy || !isPasswordConfigured}
            className="w-full py-3 bg-gradient-to-r from-gold-600 to-gold-500 text-white text-xs font-medium tracking-wide uppercase hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          >
            Se connecter
          </button>
        </form>

        <p className="text-center mt-8">
          <Link to="/" className="text-xs text-neutral-500 hover:text-gold-700 transition-colors">
            ← Retour à la boutique
          </Link>
        </p>
      </div>
    </div>
  )
}
