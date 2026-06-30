import { createServerSupabase } from '@/lib/supabase-server'
import DiarioView from '@/components/DiarioView'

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

export default async function DiarioPage({
  searchParams,
}: {
  searchParams: { edition?: string }
}) {
  const supabase = createServerSupabase()

  const { data: allReports } = await supabase
    .from('reports')
    .select('id, edition_number, period_start, period_end, quality_grade, signals_processed, generated_at')
    .order('edition_number', { ascending: false })

  const edition = searchParams.edition ? parseInt(searchParams.edition) : allReports?.[0]?.edition_number

  const { data: report } = await supabase
    .from('reports')
    .select('*')
    .eq('edition_number', edition)
    .single()

  return (
    <DiarioView
      report={report as Report | null}
      allReports={(allReports ?? []) as Omit<Report, 'diario_text' | 'google_doc_url'>[]}
    />
  )
}
