'use client'

import { useRouter } from 'next/navigation'

type Report = {
  id: string
  edition_number: number
  period_start: string
  period_end: string
  quality_grade: string
  signals_processed: number
  generated_at: string
  diario_text: string
  google_doc_url: string | null
}

type ReportSummary = Omit<Report, 'diario_text' | 'google_doc_url'>

interface DiarioViewProps {
  report: Report | null
  allReports: ReportSummary[]
}

const gradeColors: Record<string, string> = {
  A: 'bg-mako-teal/15 text-mako-teal border-mako-teal/30',
  B: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  C: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  D: 'bg-red-500/15 text-red-400 border-red-500/30',
}

function renderMarkdown(text: string): React.ReactNode[] {
  const lines = text.split('\n')
  const elements: React.ReactNode[] = []
  let key = 0

  const inlineFormat = (t: string) => {
    // Bold + italic
    t = t.replace(/\*\*\*(.*?)\*\*\*/g, '<b><em>$1</em></b>')
    t = t.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
    t = t.replace(/\*(.*?)\*/g, '<em>$1</em>')
    t = t.replace(/`(.*?)`/g, '<code>$1</code>')
    return t
  }

  let i = 0
  while (i < lines.length) {
    const line = lines[i]

    if (line.startsWith('# ')) {
      elements.push(
        <h1 key={key++} className="text-2xl font-bold text-mako-text mt-8 mb-4"
          dangerouslySetInnerHTML={{ __html: inlineFormat(line.slice(2)) }} />
      )
    } else if (line.startsWith('## ')) {
      elements.push(
        <h2 key={key++} className="text-xl font-semibold text-mako-purple-light mt-7 mb-3 pb-2 border-b border-mako-border"
          dangerouslySetInnerHTML={{ __html: inlineFormat(line.slice(3)) }} />
      )
    } else if (line.startsWith('### ')) {
      elements.push(
        <h3 key={key++} className="text-base font-semibold text-mako-teal mt-5 mb-2"
          dangerouslySetInnerHTML={{ __html: inlineFormat(line.slice(4)) }} />
      )
    } else if (line.startsWith('#### ')) {
      elements.push(
        <h4 key={key++} className="text-sm font-semibold text-mako-text uppercase tracking-wider mt-4 mb-2"
          dangerouslySetInnerHTML={{ __html: inlineFormat(line.slice(5)) }} />
      )
    } else if (line.startsWith('> ')) {
      elements.push(
        <blockquote key={key++} className="border-l-2 border-mako-purple pl-4 my-3 text-mako-muted italic"
          dangerouslySetInnerHTML={{ __html: inlineFormat(line.slice(2)) }} />
      )
    } else if (line.startsWith('---') || line.startsWith('***')) {
      elements.push(<hr key={key++} className="border-mako-border my-6" />)
    } else if (line.match(/^[-*+] /)) {
      const listItems: string[] = []
      while (i < lines.length && lines[i].match(/^[-*+] /)) {
        listItems.push(lines[i].slice(2))
        i++
      }
      elements.push(
        <ul key={key++} className="my-3 space-y-1.5">
          {listItems.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2 text-mako-text/90 text-sm">
              <span className="text-mako-purple mt-0.5 flex-shrink-0">▸</span>
              <span dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
            </li>
          ))}
        </ul>
      )
      continue
    } else if (line.match(/^\d+\. /)) {
      const listItems: string[] = []
      while (i < lines.length && lines[i].match(/^\d+\. /)) {
        listItems.push(lines[i].replace(/^\d+\. /, ''))
        i++
      }
      elements.push(
        <ol key={key++} className="my-3 space-y-1.5 list-decimal list-inside">
          {listItems.map((item, idx) => (
            <li key={idx} className="text-mako-text/90 text-sm"
              dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
          ))}
        </ol>
      )
      continue
    } else if (line.startsWith('|')) {
      const tableLines: string[] = []
      while (i < lines.length && lines[i].startsWith('|')) {
        tableLines.push(lines[i])
        i++
      }
      const headers = tableLines[0].split('|').filter(Boolean).map(h => h.trim())
      const rows = tableLines.slice(2).map(row => row.split('|').filter(Boolean).map(c => c.trim()))
      elements.push(
        <div key={key++} className="my-4 overflow-x-auto rounded-lg border border-mako-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-mako-bg">
                {headers.map((h, idx) => (
                  <th key={idx} className="px-4 py-2.5 text-left text-xs text-mako-purple-light uppercase tracking-wider font-semibold"
                    dangerouslySetInnerHTML={{ __html: inlineFormat(h) }} />
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="border-t border-mako-border hover:bg-mako-bg/50 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5 text-mako-text/80 text-xs"
                      dangerouslySetInnerHTML={{ __html: inlineFormat(cell) }} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      continue
    } else if (line.trim() === '') {
      elements.push(<div key={key++} className="h-2" />)
    } else {
      elements.push(
        <p key={key++} className="text-mako-text/85 leading-relaxed text-sm my-1"
          dangerouslySetInnerHTML={{ __html: inlineFormat(line) }} />
      )
    }
    i++
  }

  return elements
}

export default function DiarioView({ report, allReports }: DiarioViewProps) {
  const router = useRouter()

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="p-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mako-text">El Diario Estratégico</h1>
          <p className="text-mako-muted text-sm mt-1">
            {allReports.length} ediciones generadas
          </p>
        </div>
        {report?.google_doc_url && (
          <a
            href={report.google_doc_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-mako-card border border-mako-border text-mako-muted hover:text-mako-text hover:border-mako-purple/30 text-sm rounded-lg transition-colors flex items-center gap-2"
          >
            <span>📄</span> Ver en Google Docs
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Selector de edición */}
        <div className="xl:col-span-1">
          <div className="bg-mako-card border border-mako-border rounded-xl p-4">
            <h3 className="text-xs text-mako-muted uppercase tracking-wider mb-3">Ediciones</h3>
            <div className="space-y-1">
              {allReports.map(r => (
                <button
                  key={r.id}
                  onClick={() => router.push(`/diario?edition=${r.edition_number}`)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all ${
                    report?.edition_number === r.edition_number
                      ? 'bg-mako-purple/15 border border-mako-purple/30 text-mako-purple-light'
                      : 'text-mako-muted hover:bg-mako-bg hover:text-mako-text border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">#{r.edition_number}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded border ${gradeColors[r.quality_grade] ?? 'bg-mako-border text-mako-muted border-mako-border'}`}>
                      {r.quality_grade}
                    </span>
                  </div>
                  <div className="text-xs text-mako-muted mt-0.5">
                    {new Date(r.period_end).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Contenido del Diario */}
        <div className="xl:col-span-3">
          {!report ? (
            <div className="bg-mako-card border border-mako-border rounded-xl p-12 text-center">
              <div className="text-4xl mb-3">📊</div>
              <p className="text-mako-muted">Sin diarios disponibles todavía.</p>
            </div>
          ) : (
            <>
              {/* Metadata */}
              <div className="bg-mako-card border border-mako-border rounded-xl p-5 mb-4">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <div className="text-xs text-mako-muted uppercase tracking-wider mb-1">Edición</div>
                    <div className="text-xl font-bold text-mako-purple">#{report.edition_number}</div>
                  </div>
                  <div>
                    <div className="text-xs text-mako-muted uppercase tracking-wider mb-1">Período</div>
                    <div className="text-sm text-mako-text">
                      {formatDate(report.period_start)} → {formatDate(report.period_end)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-mako-muted uppercase tracking-wider mb-1">Señales</div>
                    <div className="text-sm text-mako-text font-medium">
                      {report.signals_processed.toLocaleString('es-AR')}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-mako-muted uppercase tracking-wider mb-1">Calidad</div>
                    <span className={`text-sm font-bold px-3 py-1 rounded-full border ${gradeColors[report.quality_grade] ?? ''}`}>
                      Grade {report.quality_grade}
                    </span>
                  </div>
                </div>
              </div>

              {/* Texto del diario */}
              <div className="bg-mako-card border border-mako-border rounded-xl p-8">
                {report.diario_text ? (
                  <div>{renderMarkdown(report.diario_text)}</div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-3xl mb-3">📝</div>
                    <p className="text-mako-muted text-sm">
                      Esta edición no tiene texto disponible.
                      {report.google_doc_url && (
                        <> Podés verla en{' '}
                          <a href={report.google_doc_url} target="_blank" className="text-mako-purple hover:underline">
                            Google Docs
                          </a>.</>
                      )}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
