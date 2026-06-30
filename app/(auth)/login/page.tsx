'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'login' | 'magic'>('login')
  const [magicSent, setMagicSent] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
    setLoading(false)
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    })
    if (error) {
      setError(error.message)
    } else {
      setMagicSent(true)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-mako-bg flex items-center justify-center px-4">
      {/* Glow de fondo */}
      <div className="fixed inset-0 bg-mako-glow pointer-events-none" />

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-mako-purple flex items-center justify-center text-white font-bold text-xl shadow-lg glow-purple">
              M
            </div>
            <span className="text-3xl font-bold tracking-tight text-mako-text">
              MAKO
            </span>
          </div>
          <p className="text-mako-muted text-sm tracking-widest uppercase">
            Intelligence Dashboard
          </p>
        </div>

        {/* Card */}
        <div className="bg-mako-card border border-mako-border rounded-2xl p-8 shadow-xl">
          {magicSent ? (
            <div className="text-center py-4">
              <div className="text-4xl mb-4">📧</div>
              <h2 className="text-xl font-semibold text-mako-text mb-2">
                Revisá tu email
              </h2>
              <p className="text-mako-muted text-sm">
                Te mandamos un link de acceso a <strong className="text-mako-purple">{email}</strong>.
                Hacé click en el link para entrar.
              </p>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-mako-text mb-6">
                {mode === 'login' ? 'Acceder' : 'Acceso por email'}
              </h2>

              <form onSubmit={mode === 'login' ? handleLogin : handleMagicLink} className="space-y-4">
                <div>
                  <label className="block text-xs text-mako-muted mb-1.5 uppercase tracking-wider">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    placeholder="tu@email.com"
                    className="w-full bg-mako-bg border border-mako-border rounded-lg px-4 py-3 text-mako-text placeholder-mako-muted-dark focus:outline-none focus:border-mako-purple transition-colors text-sm"
                  />
                </div>

                {mode === 'login' && (
                  <div>
                    <label className="block text-xs text-mako-muted mb-1.5 uppercase tracking-wider">
                      Contraseña
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="w-full bg-mako-bg border border-mako-border rounded-lg px-4 py-3 text-mako-text placeholder-mako-muted-dark focus:outline-none focus:border-mako-purple transition-colors text-sm"
                    />
                  </div>
                )}

                {error && (
                  <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-mako-purple hover:bg-mako-purple-light disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-all duration-200 text-sm tracking-wide"
                >
                  {loading ? 'Procesando...' : mode === 'login' ? 'Ingresar' : 'Enviar link de acceso'}
                </button>
              </form>

              <div className="mt-4 pt-4 border-t border-mako-border text-center">
                <button
                  onClick={() => { setMode(mode === 'login' ? 'magic' : 'login'); setError('') }}
                  className="text-mako-muted hover:text-mako-purple text-sm transition-colors"
                >
                  {mode === 'login'
                    ? '¿Preferís acceder con link por email?'
                    : 'Usar contraseña en cambio'}
                </button>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-mako-muted text-xs mt-6">
          confiá en tu tiempo · abrazá tu proceso
        </p>
      </div>
    </div>
  )
}
