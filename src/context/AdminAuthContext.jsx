import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'

const SESSION_KEY = 'steptone-admin-session'

const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    if (typeof window === 'undefined') return false
    return sessionStorage.getItem(SESSION_KEY) === '1'
  })

  const login = useCallback((password) => {
    const expected = String(import.meta.env.VITE_ADMIN_PASSWORD ?? '').trim()
    if (!expected) {
      return {
        ok: false,
        error:
          'Mot de passe admin non configuré. Ajoutez VITE_ADMIN_PASSWORD dans un fichier .env à la racine du projet, puis redémarrez npm run dev.',
      }
    }
    if (String(password || '') !== expected) {
      return { ok: false, error: 'Mot de passe incorrect.' }
    }
    sessionStorage.setItem(SESSION_KEY, '1')
    setSession(true)
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY)
    setSession(false)
  }, [])

  const value = useMemo(
    () => ({
      isAuthenticated: session,
      login,
      logout,
      /** false si aucun mot de passe n’est défini (build / .env) */
      isPasswordConfigured: Boolean(String(import.meta.env.VITE_ADMIN_PASSWORD ?? '').trim()),
    }),
    [session, login, logout]
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth doit être utilisé dans AdminAuthProvider')
  return ctx
}
