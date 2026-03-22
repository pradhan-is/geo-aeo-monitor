import { Zap, AlertCircle, BarChart2, ArrowUpRight, CheckCircle, Target, BookOpen, HelpCircle, Hash, List, Tag, AlignLeft, MessageSquare, Table2 } from 'lucide-react'

const SIGNAL_DEFS = [
  { key: 'hasDefinitions',    label: 'Definitions',   description: 'Clear term definitions AI can cite',       icon: <BookOpen size={13} /> },
  { key: 'hasFaqs',           label: 'FAQs',          description: 'Q&A format preferred by AI engines',       icon: <HelpCircle size={13} /> },
  { key: 'hasStats',          label: 'Statistics',    description: 'Data points and quantitative facts',       icon: <Hash size={13} /> },
  { key: 'hasLists',          label: 'Lists',         description: 'Bullet/numbered lists for extraction',     icon: <List size={13} /> },
  { key: 'hasStepByStep',     label: 'Step-by-Step',  description: 'How-to guides with numbered steps',       icon: <Target size={13} /> },
  { key: 'hasComparisons',    label: 'Comparisons',   description: 'Side-by-side comparisons',                icon: <BarChart2 size={13} /> },
  { key: 'hasExpertQuotes',   label: 'Expert Quotes', description: 'Attributed quotes signal authority',      icon: <MessageSquare size={13} /> },
  { key: 'hasTableData',      label: 'Tables',        description: 'Structured tabular data',                 icon: <Table2 size={13} /> },
  { key: 'hasStructuredData', label: 'Schema Markup', description: 'JSON-LD / microdata',                     icon: <Tag size={13} /> },
  { key: 'hasMetaDescription',label: 'Meta Desc',     description: 'Accurate meta description',               icon: <AlignLeft size={13} /> },
]

function ScoreBar({ value, color }) {
  return (
    <div style={{ height: 6, background: '#f0f0f0', borderRadius: 99, overflow: 'hidden', flex: 1 }}>
      <div style={{ width: `${Math.min(100, value)}%`, height: '100%', background: color, borderRadius: 99, transition: 'width 0.4s ease' }} />
    </div>
  )
}

// Derive priority actions from GEO data
function getPriorityActions(geoData) {
  if (!geoData) return []
  const allPages = [...(geoData.needsWork || []), ...(geoData.optimized || [])]
  const total    = allPages.length
  if (total === 0) return []

  // Count weakness frequency
  const weaknessCounts = {}
  for (const page of allPages) {
    for (const w of page.weaknesses || []) {
      weaknessCounts[w] = (weaknessCounts[w] || 0) + 1
    }
  }

  // Priority actions sorted by frequency
  return Object.entries(weaknessCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([action, count]) => ({
      action,
      affectedPages: count,
      pct: Math.round((count / total) * 100),
      impact: count >= total * 0.6 ? 'High' : count >= total * 0.3 ? 'Medium' : 'Low',
    }))
}

// Get signal coverage across all pages
function getSignalCoverage(geoData) {
  if (!geoData) return []
  const allPages = [...(geoData.needsWork || []), ...(geoData.optimized || [])]
  const total    = allPages.length
  if (total === 0) return []

  return SIGNAL_DEFS.map(sig => {
    const count = allPages.filter(p => p.signals?.[sig.key]).length
    const pct   = Math.round((count / total) * 100)
    return { ...sig, count, pct, total }
  }).sort((a, b) => a.pct - b.pct)
}

// Top pages to prioritize
function getTopOpportunities(geoData) {
  if (!geoData) return []
  return (geoData.needsWork || [])
    .slice(0, 6)
    .map(page => {
      const pathPart = (() => { try { return new URL(page.url).pathname || '/' } catch { return page.url } })()
      return { ...page, pathPart }
    })
}

export default function Playbook({ geoData, brandName }) {
  if (!geoData) return (
    <div style={{ padding: '48px 24px', textAlign: 'center', border: '1px solid #e8eaed', borderRadius: 12 }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', border: '1px solid #c5d8fb' }}>
        <Zap size={24} style={{ color: '#1a73e8' }} />
      </div>
      <p style={{ fontSize: 14, fontWeight: 600, color: '#202124', marginBottom: 8 }}>Run GEO Analysis first</p>
      <p style={{ fontSize: 13, color: '#80868b', maxWidth: 380, margin: '0 auto', lineHeight: 1.6 }}>
        Switch to the <strong>GEO Analysis</strong> tab and run a scan. Your personalised GEO playbook will appear here with prioritised recommendations.
      </p>
    </div>
  )

  const actions   = getPriorityActions(geoData)
  const coverage  = getSignalCoverage(geoData)
  const opps      = getTopOpportunities(geoData)
  const total     = (geoData.needsWork?.length || 0) + (geoData.optimized?.length || 0)
  const avgScore  = geoData.avgScore || 0
  const avgColor  = avgScore >= 75 ? '#10b981' : avgScore >= 55 ? '#1a73e8' : avgScore >= 35 ? '#f59e0b' : '#ef4444'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Summary banner */}
      <div style={{ padding: '16px 20px', background: avgScore >= 55 ? '#f0fdf4' : '#fffbeb', border: `1px solid ${avgScore >= 55 ? '#bbf7d0' : '#fde68a'}`, borderRadius: 12, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: '#fff', border: `2px solid ${avgColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: avgColor }}>{avgScore}</span>
        </div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#202124', marginBottom: 2 }}>
            {brandName ? `${brandName} — ` : ''}{avgScore >= 75 ? 'Strong GEO position' : avgScore >= 55 ? 'Good GEO foundation' : avgScore >= 35 ? 'GEO improvements needed' : 'GEO overhaul required'}
          </p>
          <p style={{ fontSize: 12, color: '#5f6368' }}>
            Average score {avgScore}/100 across {total} pages · {geoData.scoreDistribution?.excellent || 0} excellent · {geoData.scoreDistribution?.poor || 0} poor
          </p>
        </div>
      </div>

      {/* Priority actions */}
      {actions.length > 0 && (
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#202124', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
            <AlertCircle size={14} style={{ color: '#f59e0b' }} />Priority Actions
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {actions.map(({ action, affectedPages, pct, impact }) => (
              <div key={action} style={{ padding: '12px 14px', background: '#fff', border: '1px solid #e8eaed', borderRadius: 10, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <span style={{ background: impact === 'High' ? '#fef2f2' : impact === 'Medium' ? '#fffbeb' : '#f0f4f8', color: impact === 'High' ? '#dc2626' : impact === 'Medium' ? '#d97706' : '#5f6368', border: `1px solid ${impact === 'High' ? '#fecaca' : impact === 'Medium' ? '#fde68a' : '#e8eaed'}`, borderRadius: 5, padding: '2px 7px', fontSize: 9.5, fontWeight: 700, flexShrink: 0, marginTop: 2 }}>{impact}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 12.5, color: '#202124', lineHeight: 1.5, marginBottom: 4 }}>{action}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ height: 4, flex: 1, background: '#f0f0f0', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: impact === 'High' ? '#ef4444' : impact === 'Medium' ? '#f59e0b' : '#1a73e8', borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: 11, color: '#80868b', flexShrink: 0 }}>{affectedPages} pages ({pct}%)</span>
                  </div>
                </div>
                <ArrowUpRight size={14} style={{ color: '#80868b', flexShrink: 0, marginTop: 2 }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Signal coverage */}
      <div>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#202124', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
          <BarChart2 size={14} style={{ color: '#1a73e8' }} />GEO Signal Coverage
          <span style={{ fontSize: 11, color: '#80868b', fontWeight: 400, marginLeft: 4 }}>sorted by biggest gap</span>
        </h3>
        <div style={{ background: '#fff', border: '1px solid #e8eaed', borderRadius: 12, overflow: 'hidden' }}>
          {coverage.map(sig => {
            const color = sig.pct >= 70 ? '#10b981' : sig.pct >= 40 ? '#f59e0b' : '#ef4444'
            return (
              <div key={sig.key} title={sig.description} style={{ padding: '10px 16px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ color: '#80868b', flexShrink: 0 }}>{sig.icon}</span>
                <span style={{ fontSize: 12, color: '#5f6368', width: 130, flexShrink: 0 }}>{sig.label}</span>
                <ScoreBar value={sig.pct} color={color} />
                <span style={{ fontSize: 12, fontWeight: 600, color, width: 36, textAlign: 'right', flexShrink: 0 }}>{sig.pct}%</span>
                <span style={{ fontSize: 11, color: '#80868b', width: 55, flexShrink: 0 }}>{sig.count}/{sig.total}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Top pages to fix */}
      {opps.length > 0 && (
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#202124', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Target size={14} style={{ color: '#ef4444' }} />Top Pages to Fix
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {opps.map((page, i) => (
              <div key={page.url} style={{ padding: '12px 14px', background: '#fff', border: '1px solid #e8eaed', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 24, height: 24, borderRadius: 6, background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#dc2626' }}>#{i + 1}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 12.5, fontWeight: 600, color: '#202124', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 2 }}>{page.title || page.pathPart}</p>
                  <p style={{ fontSize: 11, color: '#80868b', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{page.pathPart}</p>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#ef4444' }}>{page.geoScore}</span>
                  <p style={{ fontSize: 10, color: '#80868b' }}>/ 100</p>
                </div>
                <a href={page.url} target="_blank" rel="noopener noreferrer" style={{ color: '#80868b', display: 'flex', padding: 4 }}>
                  <ArrowUpRight size={13} />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GEO quick wins */}
      <div style={{ padding: '18px 20px', background: '#fafbff', border: '1px solid #e0e7ff', borderRadius: 12 }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#1a73e8', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
          <Zap size={14} />GEO Playbook — High-Impact Wins
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
          {[
            { action: 'Add "X is a..." definitions to your most-visited pages', impact: 'High', why: 'AI engines extract definition-style answers for direct responses' },
            { action: 'Create FAQ sections answering your top 5 search queries', impact: 'High', why: 'Q&A format is the #1 pattern AI systems use for featured snippets' },
            { action: 'Include 3+ statistics or data points per article', impact: 'High', why: 'Cited facts make content authoritative and quotable by AI' },
            { action: 'Add JSON-LD schema (Article, FAQ, HowTo) to every page', impact: 'High', why: 'Structured data directly signals content type to AI crawlers' },
            { action: 'Use numbered how-to steps for process-based content', impact: 'Medium', why: 'Step-by-step formats are highly citable in AI-generated responses' },
            { action: 'Write meta descriptions 150–160 chars with key terms', impact: 'Medium', why: 'Meta descriptions are used by AI for page summaries' },
          ].map(({ action, impact, why }) => (
            <div key={action} style={{ padding: '12px 14px', background: '#fff', border: '1px solid #e0e7ff', borderRadius: 9 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
                <span style={{ background: impact === 'High' ? '#fef2f2' : '#fffbeb', color: impact === 'High' ? '#dc2626' : '#d97706', border: `1px solid ${impact === 'High' ? '#fecaca' : '#fde68a'}`, borderRadius: 5, padding: '1px 6px', fontSize: 9.5, fontWeight: 700, flexShrink: 0, marginTop: 2 }}>{impact}</span>
                <p style={{ fontSize: 12.5, fontWeight: 600, color: '#202124', lineHeight: 1.4 }}>{action}</p>
              </div>
              <p style={{ fontSize: 11, color: '#80868b', lineHeight: 1.5, paddingLeft: 34 }}>{why}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
