'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase'

type Signal = {
  id: number
  fuente: string
  texto_original: string
  texto_normalizado: string
  search_volume: number | null
  increase_percentage: number | null
  captured_at: string
  module_version: string
}

const FUENTES = [
  'Todas',
  'google-trends-argentina',
  'mercadolibre-argentina',
  'mercadolibre-argentina-resenas',
  'aliexpress-ar',
  'instagram-argentina',
  'tiktok-argentina',
  'google-shopping-ar',
  'rss-economia-ar',
  'comtrade-china-ar',
]

const FUENTE_LABELS: Record<string, string> = {
  'google-trends-argentina': 'Google Trends',
  'mercadolibre-argentina': 'MercadoLibre',
  'mercadolibre-argentina-resenas': 'ML Reseñas',
  'aliexpress-ar': 'AliExpress',
  'instagram-argentina': 'Instagram',
  'tiktok-argentina': 'TikTok',
  'google-shopping-ar': 'Google Shopping',
  'rss-economia-ar': 'Noticias',
  'comtrade-china-ar': 'Comtrade',
}

const PAGE_SIZE = 50

export default function SignalsPage() {
  const [signals, setSignals] = useState<Signal[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [fuente, setFuente] = useState('Todas')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')

  const supabase = createClient()

  const fetchSignals = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('signals')
      .select('id, fuente, texto_original, texto_normalizado, search_volume, increase_percentage, captured_at, module_version', { count: 'exact' })
      .order('captured_at', { ascending: false })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)

    if (fuente !== 'Todas') {
      query = query.eq('fuente', fuente)
    }
    if (search) {
      query = query.ilike('texto_normalizado', `%${search}%`)
    }

    const { data, count, error } = await query
    if (!error && data) {
      setSignals(data)
      setTotal(count ?? 0)
    }
    setLoading(false)
  }, [page, fuente, search, supabase])

  useEffect(() => {
    fetchSignals()
  }, [fetchSignals])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setSearch(searchInput)
    setPage(0)
  }

  function handleFuente(f: string) {
    setFuente(f)
    setPage(0)
  }

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' })

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="p-8 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-mako-text">Explorador de Señales</h1>
        <p className="text-mako-muted text-sm mt-1">
          {total.toLocaleString('es-AR')} señales en total
        </p>
      </div>

      {/* Filtros */}
      <div className="bg-mako-card border border-mako-border rounded-xl p-4 mb-6 space-y-4">
        {/* Búsqueda */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Buscar señal..."
            className="flex-1 bg-mako-bg border border-mako-border rounded-lg px-4 py-2 text-mako-text placeholder-mako-muted-dark focus:outline-none focus:border-mako-purple transition-colors text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-mako-purple hover:bg-mako-purple-light text-white text-sm font-medium rounded-lg transition-colors"
          >
            Buscar
          </button>
          {search && (
            <button
              type="button"
              onClick={() => { setSearch(''); setSearchInput(''); setPage(0) }}
              className="px-4 py-2 bg-mako-bg border border-mako-border text-mako-muted hover:text-mako-text text-sm rounded-lg transition-colors"
            >
              ✕
            </button>
          )}
        </form>

        {/* Filtro fuente */}
        <div className="flex flex-wrap gap-2">
          {FUENTES.map(f => (
            <button
              key={f}
              onClick={() => handleFuente(f)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                fuente === f
                  ? 'bg-mako-purple/20 border-mako-purple/50 text-mako-purple-light'
                  : 'bg-mako-bg border-mako-border text-mako-muted hover:border-mako-purple/30'
              }`}
            >
              {FUENTE_LABELS[f] ?? f}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-mako-card border border-mako-border rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block w-6 h-6 border-2 border-mako-purple border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-mako-muted text-sm">Cargando señales...</p>
          </div>
        ) : signals.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-mako-muted text-sm">Sin resultados para esta búsqueda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-mako-border">
                  <th className="px-5 py-3 text-left text-xs text-mako-muted uppercase tracking-wider">Señal</th>
                  <th className="px-4 py-3 text-left text-xs text-mako-muted uppercase tracking-wider">Fuente</th>
                  <th className="px-4 py-3 text-right text-xs text-mako-muted uppercase tracking-wider">Volumen</th>
                  <th className="px-4 py-3 text-right text-xs text-mako-muted uppercase tracking-wider">Aumento</th>
                  <th className="px-4 py-3 text-left text-xs text-mako-muted uppercase tracking-wider">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {signals.map((s, i) => (
                  <tr
                    key={s.id}
                    className={`border-b border-mako-border hover:bg-mako-bg transition-colors ${
                      i % 2 === 0 ? '' : 'bg-mako-bg/30'
                    }`}
                  >
                    <td className="px-5 py-3">
                      <span className="text-mako-text font-medium line-clamp-1 max-w-sm block">
                        {s.texto_original || s.texto_normalizado}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-mako-purple/15 text-mako-purple-light border border-mako-purple/20">
                        {FUENTE_LABELS[s.fuente] ?? s.fuente}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-mako-muted">
                      {s.search_volume != null ? s.search_volume.toLocaleString('es-AR') : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {s.increase_percentage != null ? (
                        <span className={`text-sm font-medium ${s.increase_percentage > 0 ? 'text-mako-teal' : 'text-red-400'}`}>
                          {s.increase_percentage > 0 ? '+' : ''}{s.increase_percentage}%
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3 text-mako-muted text-xs whitespace-nowrap">
                      {formatDate(s.captured_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-mako-muted text-sm">
            Página {page + 1} de {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-4 py-2 bg-mako-card border border-mako-border text-mako-muted hover:text-mako-text disabled:opacity-30 text-sm rounded-lg transition-colors"
            >
              ← Anterior
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="px-4 py-2 bg-mako-card border border-mako-border text-mako-muted hover:text-mako-text disabled:opacity-30 text-sm rounded-lg transition-colors"
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
