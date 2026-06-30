import { createServerSupabase } from '@/lib/supabase-server'

type Signal = {
  fuente: string
  count: number
}

type Report = {
  edition_number: number
  period_start: string
  period_end: string
  quality_grade: string
  signals_processed: number
  generated_at: string
}

type Cluster = {
  id: number
  tema: string
  fuentes: string[]
  signal_count: number
  created_at: string
}

function FuenteLabel({ fuente }: { fuente: string }) {
  const labels: Record<string, { label: string; color: string }> = {
    'google-trends-argentina': { label: 'Google Trends', color: 'bg-blue-500/20 text-blue-300' },
    'mercadolibre-argentina': { label: 'MercadoLibre', color: 'bg-yellow-500/20 text-yellow-300' },
    'mercadolibre-argentina-resenas': { label: 'ML Reseñas', color: 'bg-orange-500/20 text-orange-300' },
    'aliexpress-ar': { label: 'AliExpress', color: 'bg-red-500/20 text-red-300' },
    'instagram-argentina': { label: 'Instagram', color: 'bg-pink-500/20 text-pink-300' },
    'tiktok-argentina': { label: 'TikTok', color: 'bg-purple-500/20 text-purple-300' },
    'rss-economia-ar': { label: 'Noticias', color: 'bg-gray-500/20 text-gray-300' },
    'comtrade-china-ar': { label: 'Comtrade', color: 'bg-green-500/20 text-green-300' },
    'google-shopping-ar': { label: 'Google Shopping', color: 'bg-teal-500/20 text-teal-300' },
  }
  const match = labels[fuente] || { label: fuente, color: 'bg-mako-border text-mako-muted' }
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full ${match.color}`}>
      {match.label}
    </span>
  )
}

export default async function DashboardPage() {
  const supabase = createServerSupabase()

  const [signalsResult, lastReportResult, clustersResult] = await Promise.all([
    supabase
      .from('signals')
      .select('fuente')
      .order('captured_at', { ascending: false }),
    supabase
      .from('reports')
      .select('edition_number, period_start, period_end, quality_grade, signals_processed, generated_at')
      .order('edition_number', { ascending: false })
      .limit(1)
      .single(),
    supabase
      .from('clusters')
      .select('id, tema, fuentes, signal_count, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  // Agrupar señales por fuente
  const signalsByFuente: Record<string, number> = {}
  if (signalsResult.data) {
    for (const s of signalsResult.data) {
      signalsByFuente[s.fuente] = (signalsByFuente[s.fuente] || 0) + 1
    }
  }
  const topFuentes: Signal[] = Object.entries(signalsByFuente)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([fuente, count]) => ({ fuente, count }))

  const totalSignals = signalsResult.data?.length ?? 0
  const lastReport: Report | null = lastReportResult.data ?? null
  const clusters: Cluster[] = clustersResult.data ?? []

  const formatDate = (d: string) => new Date(d).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <div className="p-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-mako-text">Dashboard</h1>
        <p className="text-mako-muted text-sm mt-1">
          Torre de control — {new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-mako-card border border-mako-border rounded-xl p-5 glow-purple">
          <div className="text-mako-muted text-xs uppercase tracking-wider mb-2">Total Señales</div>
          <div className="text-3xl font-bold text-mako-text">{totalSignals.toLocaleString('es-AR')}</div>
          <div className="text-mako-muted text-xs mt-1">En base de datos</div>
        </div>
        <div className="bg-mako-card border border-mako-border rounded-xl p-5">
          <div className="text-mako-muted text-xs uppercase tracking-wider mb-2">Último Diario</div>
          <div className="text-3xl font-bold text-mako-purple">
            {lastReport ? `#${lastReport.edition_number}` : '—'}
          </div>
          <div className="text-mako-muted text-xs mt-1">
            {lastReport ? `Grade ${lastReport.quality_grade} · ${lastReport.signals_processed} señales` : 'Sin datos'}
          </div>
        </div>
        <div className="bg-mako-card border border-mako-border rounded-xl p-5">
          <div className="text-mako-muted text-xs uppercase tracking-wider mb-2">Clusters Detectados</div>
          <div className="text-3xl font-bold text-mako-teal">{clusters.length}</div>
          <div className="text-mako-muted text-xs mt-1">Grupos de señales relacionadas</div>
        </div>
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Señales por fuente */}
        <div className="bg-mako-card border border-mako-border rounded-xl p-6">
          <h2 className="text-sm font-semibold text-mako-text uppercase tracking-wider mb-5">
            Señales por fuente
          </h2>
          <div className="space-y-3">
            {topFuentes.map(({ fuente, count }) => {
              const pct = Math.round((count / totalSignals) * 100)
              return (
                <div key={fuente}>
                  <div className="flex items-center justify-between mb-1.5">
                    <FuenteLabel fuente={fuente} />
                    <span className="text-mako-muted text-xs">{count.toLocaleString('es-AR')}</span>
                  </div>
                  <div className="h-1.5 bg-mako-bg rounded-full overflow-hidden">
                    <div
                      className="h-full bg-mako-purple rounded-full transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Clusters recientes */}
        <div className="bg-mako-card border border-mako-border rounded-xl p-6">
          <h2 className="text-sm font-semibold text-mako-text uppercase tracking-wider mb-5">
            Clusters recientes
          </h2>
          {clusters.length === 0 ? (
            <div className="text-center py-8 text-mako-muted text-sm">
              <div className="text-3xl mb-3">🔮</div>
              Sin clusters por ahora. Aparecerán después de la próxima corrida de clustering.
            </div>
          ) : (
            <div className="space-y-3">
              {clusters.slice(0, 6).map(cluster => (
                <div
                  key={cluster.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-mako-bg border border-mako-border hover:border-mako-purple/30 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-mako-teal/10 flex items-center justify-center text-mako-teal text-sm font-bold flex-shrink-0">
                    {cluster.signal_count}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm text-mako-text truncate font-medium">
                      {cluster.tema || 'Sin tema'}
                    </div>
                    <div className="text-xs text-mako-muted mt-0.5">
                      {cluster.fuentes?.length ?? 0} fuentes · {formatDate(cluster.created_at)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Último reporte */}
      {lastReport && (
        <div className="mt-6 bg-mako-card border border-mako-border rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-mako-text uppercase tracking-wider mb-1">
                Último Diario Estratégico
              </h2>
              <p className="text-mako-muted text-sm">
                Edición #{lastReport.edition_number} · {formatDate(lastReport.period_start)} → {formatDate(lastReport.period_end)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-mako-teal/15 text-mako-teal text-sm font-semibold border border-mako-teal/30">
                Grade {lastReport.quality_grade}
              </span>
              <a
                href="/diario"
                className="px-4 py-2 bg-mako-purple hover:bg-mako-purple-light text-white text-sm font-medium rounded-lg transition-colors"
              >
                Ver Diario →
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
