import { useState, useMemo } from 'react'
import {
  Radio, Loader2, AlertCircle, CheckCircle, XCircle,
  ChevronDown, ChevronUp, Clock, MessageSquare, TrendingUp,
} from 'lucide-react'

const ENGINE_META = {
  // Paid
  perplexity:   { label: 'Perplexity',       color: '#20808d', note: 'Live web citations',        free: false },
  openai:       { label: 'ChatGPT',           color: '#10b981', note: 'GPT-4o mini',               free: false },
  anthropic:    { label: 'Claude',            color: '#ef4444', note: 'claude-haiku',              free: false },
  gemini:       { label: 'Gemini',            color: '#4285f4', note: 'gemini-2.0-flash',          free: false },
  // Free
  groq:         { label: 'Groq',              color: '#f97316', note: 'LLaMA 3.3 70B — free',     free: true  },
  tavily:       { label: 'Tavily AI',         color: '#7c3aed', note: 'AI search + citations — free', free: true },
  brave_search: { label: 'Brave Search',      color: '#e65b00', note: 'Web ranking probe — free', free: true  },
  you_com:      { label: 'You.com',           color: '#0284c7', note: 'AI search snippets — free',free: true  },
}

function timeAgo(isoStr) {
  const diff = Date.now() - new Date(isoStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1)  return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function StatusPill({ on, label }) {
  return (
    <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: on ? '#f0fdf4' : '#fef2f2', color: on ? '#15803d' : '#dc2626', border: `1px solid ${on ? '#bbf7d0' : '#fecaca'}`, display: 'flex', alignItems: 'center', gap: 4 }}>
      {on ? <CheckCircle size={10} /> : <XCircle size={10} />}
      {label}
    </span>
  )
}

function SentimentPill({ sentiment }) {
  const cfg = {
    positive: { color: '#15803d', bg: '#f0fdf4', label: 'Positive' },
    neutral:  { color: '#92400e', bg: '#fffbeb', label: 'Neutral' },
    negative: { color: '#dc2626', bg: '#fef2f2', label: 'Negative' },
  }
  const c = cfg[sentiment] || cfg.neutral
  return <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: c.bg, color: c.color }}>{c.label}</span>
}

export default function AiProbes({ brandName, domain, searchTerms, keys, cachedData, onResult, orgId }) {
  const configuredEngines = Object.entries(ENGINE_META).filter(([key]) => keys?.[key]?.trim()).map(([key]) => key)
  const [running, setRunning] = useState(false)
  const [probes,  setProbes]  = useState(cachedData?.results || [])
  const [runAt,   setRunAt]   = useState(cachedData?.runAt   || null)
  const [error,   setError]   = useState(null)
  const [expanded, setExpanded] = useState(null)

  const runProbes = async () => {
    setRunning(true); setError(null)
    try {
      const res  = await fetch('/api/ai-probes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandName, domain, searchTerms, keys, orgId: orgId || null }),
      })
      const data = await res.json()
      if (data.error) { setError(data.error); return }
      setProbes(data.results || [])
      setRunAt(data.runAt)
      onResult?.(data)
    } catch (err) {
      setError(err.message || 'Probe run failed')
    } finally { setRunning(false) }
  }

  // Group by engine then by type
  const byEngine = useMemo(() => {
    const map = {}
    for (const p of probes) {
      if (!map[p.engine]) map[p.engine] = {}
      if (p.probeType === 'brand')       map[p.engine].brand       = p
      else if (p.probeType === 'competitive') map[p.engine].competitive = p
    }
    return map
  }, [probes])

  const engines = Object.keys(byEngine)

  const summary = useMemo(() => {
    const brandProbes = probes.filter(p => p.probeType === 'brand')
    return {
      total:    brandProbes.length,
      mentioned: brandProbes.filter(p => p.brandMentioned).length,
      cited:     brandProbes.filter(p => p.domainCited).length,
      positive:  brandProbes.filter(p => p.sentiment === 'positive').length,
    }
  }, [probes])

  if (!brandName) return (
    <div style={{ padding: '32px 24px', textAlign: 'center', border: '1px solid #e8eaed', borderRadius: 12 }}>
      <Radio size={28} style={{ color: '#80868b', display: 'block', margin: '0 auto 12px' }} />
      <p style={{ fontSize: 13, fontWeight: 600, color: '#202124', marginBottom: 4 }}>No brand configured</p>
      <p style={{ fontSize: 12, color: '#80868b' }}>Enter your brand name in the Brand Configuration section above.</p>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#202124', marginBottom: 2 }}>AI Brand Probes</h3>
          <p style={{ fontSize: 12, color: '#80868b' }}>
            Query AI engines directly to measure brand visibility, citation presence, and competitive ranking.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {runAt && (
            <span style={{ fontSize: 11, color: '#80868b', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={11} /> {timeAgo(runAt)}
            </span>
          )}
          <button
            onClick={runProbes}
            disabled={running || configuredEngines.length === 0}
            className="inline-flex items-center gap-2 bg-accent text-white text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {running
              ? <><Loader2 size={13} style={{ animation: 'bm-spin 0.7s linear infinite' }} /> Running…</>
              : <><Radio size={13} /> Run Probes</>
            }
          </button>
        </div>
      </div>

      {configuredEngines.length === 0 && (
        <div style={{ padding: '10px 14px', borderRadius: 9, background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', fontSize: 13, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>No AI engine keys configured. Free options: <strong>Groq</strong>, <strong>Tavily AI</strong>, <strong>Brave Search</strong>, <strong>You.com</strong> — add any one in Config above.</span>
        </div>
      )}

      {error && (
        <div style={{ padding: '10px 14px', borderRadius: 9, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: 13, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      {probes.length === 0 && !error && (
        <div style={{ padding: '32px 24px', textAlign: 'center', borderRadius: 12, border: '1px solid #e8eaed', background: '#fff' }}>
          <Radio size={28} style={{ color: '#80868b', display: 'block', margin: '0 auto 12px' }} />
          <p style={{ fontSize: 13, fontWeight: 600, color: '#202124', marginBottom: 4 }}>No probes run yet</p>
          <p style={{ fontSize: 12, color: '#80868b', maxWidth: 380, margin: '0 auto', lineHeight: 1.6 }}>
            Click <strong>Run Probes</strong> to query your configured AI engines and measure how often <strong>{brandName}</strong> appears in AI-generated answers.
          </p>
        </div>
      )}

      {probes.length > 0 && (
        <>
          {/* Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
            {[
              { label: 'Engines probed',  value: engines.length,                             color: '#202124' },
              { label: 'Brand mentioned', value: `${summary.mentioned}/${summary.total}`,    color: summary.mentioned > 0 ? '#10b981' : '#ef4444' },
              { label: 'Domain cited',    value: summary.cited,                              color: summary.cited > 0 ? '#1a73e8' : '#80868b' },
              { label: 'Positive tone',   value: summary.positive,                           color: summary.positive > 0 ? '#10b981' : '#80868b' },
            ].map(s => (
              <div key={s.label} style={{ padding: '12px 14px', borderRadius: 10, border: '1px solid #e8eaed', background: '#fff' }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: '#80868b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Per-engine cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {engines.map(engine => {
              const meta       = ENGINE_META[engine] || { label: engine, color: '#888', note: '' }
              const brandProbe = byEngine[engine].brand
              const compProbe  = byEngine[engine].competitive
              const isExpanded = expanded === engine

              return (
                <div key={engine} style={{ borderRadius: 12, border: '1px solid #e8eaed', background: '#fff', overflow: 'hidden' }}>
                  <button onClick={() => setExpanded(isExpanded ? null : engine)}
                    style={{ width: '100%', padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: meta.color, flexShrink: 0 }} />
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#202124' }}>{meta.label}</span>
                      {meta.free && <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 20, background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0' }}>Free</span>}
                      <span style={{ fontSize: 11, color: '#80868b' }}>{meta.note}</span>
                    </div>
                    {brandProbe && !brandProbe.error && (
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <StatusPill on={brandProbe.brandMentioned} label={brandProbe.brandMentioned ? 'Mentioned' : 'Not found'} />
                        {brandProbe.domainCited && <StatusPill on label="Cited" />}
                        {brandProbe.brandRank != null && (
                          <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: '#eff6ff', color: '#1d4ed8' }}>#{brandProbe.brandRank}</span>
                        )}
                        <SentimentPill sentiment={brandProbe.sentiment} />
                      </div>
                    )}
                    {brandProbe?.error && (
                      <span style={{ fontSize: 11, color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 20, padding: '3px 8px', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        Error
                      </span>
                    )}
                    {isExpanded ? <ChevronUp size={14} style={{ color: '#80868b', flexShrink: 0 }} /> : <ChevronDown size={14} style={{ color: '#80868b', flexShrink: 0 }} />}
                  </button>

                  {isExpanded && (
                    <div style={{ borderTop: '1px solid #e8eaed', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {[brandProbe, compProbe].filter(Boolean).map(probe => (
                        <div key={probe.probeType}>
                          <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#80868b', marginBottom: 6 }}>
                            {probe.probeType === 'brand' ? 'Brand Probe' : 'Competitive Probe'}
                          </div>
                          <div style={{ fontSize: 11.5, color: '#5f6368', background: '#f8f9fa', borderRadius: 8, padding: '8px 10px', marginBottom: 8, fontStyle: 'italic' }}>
                            &ldquo;{probe.query}&rdquo;
                          </div>
                          {probe.error ? (
                            <div style={{ fontSize: 12, color: '#dc2626', padding: '10px 12px', background: '#fef2f2', borderRadius: 8, border: '1px solid #fecaca', borderLeft: '3px solid #ef4444', fontFamily: 'monospace' }}>
                              {probe.error}
                            </div>
                          ) : probe.excerpt ? (
                            <div style={{ fontSize: 12.5, color: '#202124', lineHeight: 1.6, padding: '10px 12px', background: '#f8f9fa', borderRadius: 8, border: '1px solid #e8eaed', borderLeft: `3px solid ${meta.color}` }}>
                              <MessageSquare size={11} style={{ color: '#80868b', marginRight: 6, display: 'inline' }} />
                              {probe.excerpt}
                            </div>
                          ) : (
                            <div style={{ fontSize: 12, color: '#80868b', padding: '8px 12px', background: '#f8f9fa', borderRadius: 8 }}>
                              {probe.brandMentioned ? 'Brand mentioned (no excerpt captured)' : 'Brand not mentioned in this response'}
                            </div>
                          )}
                          {probe.probeType === 'competitive' && probe.competitors?.length > 0 && (
                            <div style={{ marginTop: 8 }}>
                              <span style={{ fontSize: 10, fontWeight: 600, color: '#80868b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Also mentioned: </span>
                              {probe.competitors.map(c => (
                                <span key={c} style={{ fontSize: 11, padding: '2px 7px', borderRadius: 20, background: '#f8f9fa', border: '1px solid #e8eaed', color: '#5f6368', marginLeft: 4, display: 'inline-block' }}>{c}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}

      <style>{`@keyframes bm-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
