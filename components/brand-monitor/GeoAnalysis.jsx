import { useState } from 'react'
import {
  Cpu, CheckCircle, AlertCircle, ChevronDown, ChevronUp,
  ExternalLink, Zap, TrendingUp, FileText, BarChart2,
  Search, Globe, RefreshCw, Info, Award, Target,
  ArrowUpRight, List, HelpCircle, Hash, BookOpen,
  MessageSquare, Table2, Tag, AlignLeft, Terminal,
} from 'lucide-react'

// ─── Score Ring ────────────────────────────────────────────────────────────

function ScoreRing({ score, size = 52, strokeWidth = 5 }) {
  const r     = (size - strokeWidth * 2) / 2
  const circ  = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  const color = score >= 75 ? '#10b981' : score >= 55 ? '#1a73e8' : score >= 35 ? '#f59e0b' : '#ef4444'
  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f0f4f8" strokeWidth={strokeWidth} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: 'stroke-dashoffset 0.5s ease' }} />
      <text x={size/2} y={size/2 + 1} textAnchor="middle" dominantBaseline="middle"
        style={{ fontSize: size < 44 ? '10px' : '12px', fontWeight: 700, fill: color, fontFamily: 'Inter, sans-serif' }}>
        {score}
      </text>
    </svg>
  )
}

// ─── Score Badge ───────────────────────────────────────────────────────────

function ScoreBadge({ score }) {
  const color = score >= 75 ? '#10b981' : score >= 55 ? '#1a73e8' : score >= 35 ? '#f59e0b' : '#ef4444'
  const bg    = score >= 75 ? '#f0fdf4' : score >= 55 ? '#e8f0fe' : score >= 35 ? '#fffbeb' : '#fef2f2'
  const label = score >= 75 ? 'Excellent' : score >= 55 ? 'Good' : score >= 35 ? 'Fair' : 'Poor'
  return (
    <span style={{ background: bg, color, border: `1px solid ${color}33`, borderRadius: 20, padding: '2px 9px', fontSize: '10.5px', fontWeight: 700 }}>
      {label}
    </span>
  )
}

// ─── Signal chips ──────────────────────────────────────────────────────────

const SIGNAL_DEFS = [
  { key: 'hasDefinitions',    icon: <BookOpen size={11} />,    label: 'Definitions' },
  { key: 'hasLists',          icon: <List size={11} />,        label: 'Lists' },
  { key: 'hasFaqs',           icon: <HelpCircle size={11} />,  label: 'FAQs' },
  { key: 'hasStats',          icon: <Hash size={11} />,        label: 'Statistics' },
  { key: 'hasStepByStep',     icon: <Target size={11} />,      label: 'Steps' },
  { key: 'hasComparisons',    icon: <BarChart2 size={11} />,   label: 'Comparisons' },
  { key: 'hasExpertQuotes',   icon: <MessageSquare size={11} />, label: 'Quotes' },
  { key: 'hasTableData',      icon: <Table2 size={11} />,      label: 'Tables' },
  { key: 'hasStructuredData', icon: <Tag size={11} />,         label: 'Schema' },
  { key: 'hasMetaDescription',icon: <AlignLeft size={11} />,   label: 'Meta Desc' },
]

// ─── Page Card ─────────────────────────────────────────────────────────────

function PageCard({ page, index, mode }) {
  const [expanded, setExpanded] = useState(false)
  const pathPart = (() => { try { return new URL(page.url).pathname || '/' } catch { return page.url } })()

  return (
    <div style={{ background: '#fff', border: '1px solid #e8eaed', borderRadius: 12, overflow: 'hidden' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.1)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>

      <div style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 26, height: 26, borderRadius: 8, background: mode === 'optimized' ? '#f0fdf4' : '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: mode === 'optimized' ? '#16a34a' : '#dc2626' }}>#{index + 1}</span>
        </div>
        <ScoreRing score={page.geoScore} size={44} strokeWidth={4} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 3 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#202124', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {page.title || pathPart}
            </p>
            <ScoreBadge score={page.geoScore} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Globe size={10} style={{ color: '#80868b', flexShrink: 0 }} />
            <p style={{ fontSize: 11, color: '#80868b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'monospace' }}>{pathPart}</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: 10, color: '#80868b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Words</p>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#202124' }}>{page.wordCount.toLocaleString()}</p>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <a href={page.url} target="_blank" rel="noopener noreferrer" style={{ color: '#80868b', display: 'flex', padding: 4 }}><ExternalLink size={13} /></a>
            <button onClick={() => setExpanded(!expanded)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#80868b', display: 'flex', padding: 4 }}>
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 14px 12px', display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {SIGNAL_DEFS.map(({ key, icon, label }) => {
          const active = page.signals[key]
          return (
            <span key={key} style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 5, border: `1px solid ${active ? '#d1fae5' : '#e8eaed'}`, background: active ? '#f0fdf4' : '#f8f9fa', color: active ? '#059669' : '#80868b', fontSize: 10.5, fontWeight: active ? 600 : 400 }}>
              {icon}{label}
            </span>
          )
        })}
        <span style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 5, border: '1px solid #e8eaed', background: '#f8f9fa', color: '#80868b', fontSize: 10.5 }}>
          <AlignLeft size={11} />{page.signals.headingCount} H-tags
        </span>
      </div>

      {expanded && (
        <div style={{ borderTop: '1px solid #e8eaed', padding: 14, background: '#fafbff' }}>
          {page.contentPreview && (
            <div style={{ marginBottom: 14 }}>
              <p style={{ fontSize: 10.5, color: '#80868b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Content Preview</p>
              <p style={{ fontSize: 12, color: '#5f6368', lineHeight: 1.6, background: '#f8f9fa', border: '1px solid #e8eaed', borderRadius: 8, padding: '10px 12px' }}>{page.contentPreview}…</p>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {page.strengths.length > 0 && (
              <div>
                <p style={{ fontSize: 10.5, color: '#059669', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 7, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle size={11} />Strengths
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {page.strengths.map((s, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                      <Zap size={10} style={{ color: '#059669', flexShrink: 0, marginTop: 3 }} />
                      <p style={{ fontSize: 11.5, color: '#5f6368', lineHeight: 1.5 }}>{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {page.weaknesses.length > 0 && (
              <div>
                <p style={{ fontSize: 10.5, color: '#dc2626', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 7, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <AlertCircle size={11} />Improvements
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {page.weaknesses.map((w, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                      <ArrowUpRight size={10} style={{ color: '#f59e0b', flexShrink: 0, marginTop: 3 }} />
                      <p style={{ fontSize: 11.5, color: '#5f6368', lineHeight: 1.5 }}>{w}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div style={{ marginTop: 14, padding: '10px 12px', background: '#f8f9fa', border: '1px solid #e8eaed', borderRadius: 8, display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            {[
              { label: 'Content Depth', value: page.signals.contentDepthScore },
              { label: 'Word Count',    value: Math.min(100, Math.round((page.wordCount / 1500) * 100)) },
              { label: 'Headings',      value: Math.min(100, page.signals.headingCount * 12) },
              { label: 'Entities',      value: Math.min(100, page.signals.uniqueEntityCount * 5) },
            ].map(({ label, value }) => (
              <div key={label} style={{ flex: 1, minWidth: 100 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 10.5, color: '#80868b', fontWeight: 500 }}>{label}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 700, color: '#202124' }}>{value}</span>
                </div>
                <div style={{ height: 4, borderRadius: 2, background: '#e8eaed', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${value}%`, background: value >= 70 ? '#10b981' : value >= 40 ? '#1a73e8' : '#f59e0b', borderRadius: 2, transition: 'width 0.5s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Dist Bar ──────────────────────────────────────────────────────────────

function DistBar({ label, count, total, color }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: '#5f6368', fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color }}>{count} <span style={{ fontWeight: 400, color: '#80868b' }}>({pct}%)</span></span>
      </div>
      <div style={{ height: 6, borderRadius: 3, background: '#f8f9fa', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3, transition: 'width 0.6s ease' }} />
      </div>
    </div>
  )
}

// ─── Debug Panel ───────────────────────────────────────────────────────────

function DebugPanel({ debug }) {
  const [open, setOpen]         = useState(false)
  const [expandedUrl, setExp]   = useState(null)

  if (!debug) return null

  const errCount  = (debug.crawlLog || []).filter(e => e.error).length
  const skipCount = (debug.crawlLog || []).filter(e => e.skipped).length
  const okCount   = (debug.crawlLog || []).filter(e => e.geoScore !== null).length

  return (
    <div style={{ marginTop: 16, border: '1px solid #e8eaed', borderRadius: 10, overflow: 'hidden', fontFamily: 'monospace' }}>
      {/* Toggle row */}
      <button
        onClick={() => setOpen(v => !v)}
        style={{ width: '100%', padding: '8px 14px', background: '#f8f9fa', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left' }}>
        <Terminal size={13} style={{ color: '#80868b', flexShrink: 0 }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: '#5f6368', flex: 1, fontFamily: 'Inter, sans-serif' }}>Debug trace</span>
        {debug.crawlLog?.length > 0 && (
          <span style={{ fontSize: 11, color: '#80868b', fontFamily: 'Inter, sans-serif' }}>
            {okCount} scored · {skipCount} skipped · {errCount} errors
          </span>
        )}
        {open ? <ChevronUp size={13} style={{ color: '#80868b' }} /> : <ChevronDown size={13} style={{ color: '#80868b' }} />}
      </button>

      {open && (
        <div style={{ background: '#111827', color: '#d1fae5', fontSize: 11.5, lineHeight: 1.7, overflowX: 'auto' }}>

          {/* 1. Key info */}
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #1f2937' }}>
            <span style={{ color: '#6b7280' }}># API Key</span><br />
            <span style={{ color: '#fbbf24' }}>prefix</span><span style={{ color: '#9ca3af' }}>: </span>
            <span style={{ color: '#86efac' }}>{debug.keyPrefix}</span>
            {'  '}
            <span style={{ color: '#fbbf24' }}>length</span><span style={{ color: '#9ca3af' }}>: </span>
            <span style={{ color: debug.keyLength > 0 ? '#86efac' : '#f87171' }}>{debug.keyLength} chars</span>
          </div>

          {/* 2. Sitemap attempts */}
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #1f2937' }}>
            <span style={{ color: '#6b7280' }}># Sitemap discovery</span>
            {(debug.sitemapAttempts || []).map((a, i) => (
              <div key={i} style={{ marginTop: 4 }}>
                <span style={{ color: a.used ? '#34d399' : '#f87171' }}>{a.used ? '✓' : '✗'}</span>
                {' '}
                <span style={{ color: '#93c5fd' }}>{a.url}</span>
                {' '}
                <span style={{ color: '#9ca3af' }}>
                  {a.status ? `HTTP ${a.status}` : ''}
                  {a.type ? ` [${a.type}]` : ''}
                  {a.urlsFound ? ` → ${a.urlsFound} URLs` : ''}
                  {a.error ? ` ← ${a.error}` : ''}
                </span>
              </div>
            ))}
          </div>

          {/* 3. URL pipeline */}
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #1f2937' }}>
            <span style={{ color: '#6b7280' }}># URL pipeline</span><br />
            <span style={{ color: '#fbbf24' }}>sitemap</span><span style={{ color: '#9ca3af' }}>: {debug.urlsFromSitemap}  </span>
            <span style={{ color: '#fbbf24' }}>after_filter</span><span style={{ color: '#9ca3af' }}>: {debug.urlsAfterFilter}  </span>
            <span style={{ color: '#fbbf24' }}>sampled</span><span style={{ color: '#9ca3af' }}>: {debug.urlsSampled}</span>
          </div>

          {/* 4. Crawl log */}
          {debug.crawlLog?.length > 0 && (
            <div style={{ padding: '10px 14px' }}>
              <span style={{ color: '#6b7280' }}># Firecrawl calls ({debug.crawlLog.length})</span>
              {debug.crawlLog.map((entry, i) => {
                const isExp = expandedUrl === i
                const statusColor = entry.error ? '#f87171' : entry.skipped ? '#fbbf24' : '#34d399'
                const symbol = entry.error ? '✗' : entry.skipped ? '⚠' : '✓'
                return (
                  <div key={i} style={{ marginTop: 6, borderTop: i > 0 ? '1px solid #1f2937' : 'none', paddingTop: i > 0 ? 6 : 0 }}>
                    {/* Summary row — clickable */}
                    <button
                      onClick={() => setExp(isExp ? null : i)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: 6, width: '100%', textAlign: 'left', padding: 0 }}>
                      <span style={{ color: statusColor, flexShrink: 0 }}>{symbol}</span>
                      <span style={{ color: '#93c5fd', wordBreak: 'break-all', flex: 1 }}>
                        {(() => { try { return new URL(entry.url).pathname } catch { return entry.url } })()}
                      </span>
                      <span style={{ color: '#9ca3af', flexShrink: 0, marginLeft: 8 }}>
                        {entry.httpStatus ? `HTTP ${entry.httpStatus}` : ''}
                        {entry.markdownLength ? ` · ${entry.markdownLength}c` : ''}
                        {entry.geoScore !== null ? ` · score ${entry.geoScore}` : ''}
                      </span>
                      <span style={{ color: '#4b5563', marginLeft: 6 }}>{isExp ? '▲' : '▼'}</span>
                    </button>

                    {isExp && (
                      <div style={{ marginTop: 6, marginLeft: 14, color: '#9ca3af', fontSize: 11 }}>
                        {entry.error && (
                          <div><span style={{ color: '#f87171' }}>error: </span>{entry.error}</div>
                        )}
                        {entry.skipReason && (
                          <div><span style={{ color: '#fbbf24' }}>skip: </span>{entry.skipReason}</div>
                        )}
                        {entry.firecrawlSuccess !== null && (
                          <div>
                            <span style={{ color: '#d1d5db' }}>success: </span>
                            <span style={{ color: entry.firecrawlSuccess ? '#34d399' : '#f87171' }}>{String(entry.firecrawlSuccess)}</span>
                            {entry.firecrawlError && <span style={{ color: '#f87171' }}> — {entry.firecrawlError}</span>}
                          </div>
                        )}
                        {entry.responseTopLevel && (
                          <div><span style={{ color: '#d1d5db' }}>response keys: </span>{entry.responseTopLevel.join(', ')}</div>
                        )}
                        {entry.responseDataKeys && (
                          <div><span style={{ color: '#d1d5db' }}>data keys: </span>{entry.responseDataKeys.join(', ')}</div>
                        )}
                        {entry.metadataKeys?.length > 0 && (
                          <div><span style={{ color: '#d1d5db' }}>metadata keys: </span>{entry.metadataKeys.join(', ')}</div>
                        )}
                        {entry.title && (
                          <div><span style={{ color: '#d1d5db' }}>title: </span>&ldquo;{entry.title}&rdquo;</div>
                        )}
                        {entry.markdownLength > 0 && (
                          <div><span style={{ color: '#d1d5db' }}>markdown: </span>{entry.markdownLength} chars</div>
                        )}
                        {entry.contentPreview && (
                          <div style={{ marginTop: 3, padding: '4px 8px', background: '#1f2937', borderRadius: 4, color: '#d1d5db', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                            {entry.contentPreview}…
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Start prompt ──────────────────────────────────────────────────────────

function GeoStartPrompt({ domain, sitemapUrl, maxPages, hasKey, onRun }) {
  return (
    <div style={{ padding: '40px 24px', textAlign: 'center' }}>
      <div style={{ maxWidth: 520, margin: '0 auto' }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', border: '1px solid #c5d8fb' }}>
          <Cpu size={24} style={{ color: '#1a73e8' }} />
        </div>
        <h3 style={{ fontSize: 17, fontWeight: 700, color: '#202124', marginBottom: 8 }}>GEO Analysis</h3>
        <p style={{ color: '#5f6368', fontSize: 13.5, lineHeight: 1.7, marginBottom: sitemapUrl ? 8 : 20 }}>
          Scan <strong style={{ fontFamily: 'monospace', color: '#1a73e8' }}>{domain || 'your domain'}</strong> for Generative Engine Optimization signals.
          Crawls up to <strong>{maxPages}</strong> pages and scores each for AI-readiness.
        </p>
        {sitemapUrl && (
          <p style={{ color: '#80868b', fontSize: 12, marginBottom: 20, fontFamily: 'monospace' }}>
            Sitemap: {sitemapUrl}
          </p>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20, textAlign: 'left' }}>
          {[
            { icon: <BookOpen size={13} />, label: 'Clear Definitions', desc: 'AI-extractable answer formats' },
            { icon: <HelpCircle size={13} />, label: 'FAQ Structure', desc: 'Question & answer patterns' },
            { icon: <Hash size={13} />, label: 'Stats & Data', desc: 'Citable numbers & percentages' },
            { icon: <Tag size={13} />, label: 'Schema Markup', desc: 'Structured data (JSON-LD)' },
            { icon: <List size={13} />, label: 'Structured Lists', desc: 'Bullet & numbered formats' },
            { icon: <Target size={13} />, label: 'Step-by-Step', desc: 'How-to & tutorial formats' },
          ].map(({ icon, label, desc }) => (
            <div key={label} style={{ display: 'flex', gap: 9, padding: '10px 12px', background: '#f8f9fa', border: '1px solid #e8eaed', borderRadius: 9 }}>
              <span style={{ color: '#1a73e8', flexShrink: 0, marginTop: 1 }}>{icon}</span>
              <div>
                <p style={{ fontSize: 12.5, fontWeight: 600, color: '#202124' }}>{label}</p>
                <p style={{ fontSize: 11, color: '#80868b' }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
        {!hasKey && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '12px 14px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, marginBottom: 16, textAlign: 'left' }}>
            <Info size={14} style={{ color: '#d97706', flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: 12.5, color: '#92400e', lineHeight: 1.6 }}>
              GEO Analysis requires a <strong>Firecrawl API key</strong>. Add it via the API Keys button above.
            </p>
          </div>
        )}
        <button
          onClick={onRun}
          disabled={!hasKey}
          className="inline-flex items-center gap-2 bg-accent text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Cpu size={15} /> Run GEO Analysis
        </button>
        {hasKey && <p style={{ color: '#80868b', fontSize: 11.5, marginTop: 10 }}>Fetches sitemap → crawls pages → scores for AI-readiness</p>}
      </div>
    </div>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────

export default function GeoAnalysis({ domain, sitemapUrl, maxPages = 25, keys, cachedData, onResult, orgId }) {
  const hasKey = Boolean(keys?.firecrawl?.trim())
  const [state,       setState]       = useState(cachedData ? 'done' : 'idle')
  const [geoData,     setGeoData]     = useState(cachedData || null)
  const [debugInfo,   setDebugInfo]   = useState(cachedData?.debug || null)
  const [error,       setError]       = useState('')
  const [activeView,  setActiveView]  = useState('needs-work')
  const [searchQuery, setSearchQuery] = useState('')

  const runAnalysis = async () => {
    setState('loading'); setError(''); setGeoData(null); setDebugInfo(null)
    try {
      const res  = await fetch('/api/geo-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, maxPages, sitemapUrlOverride: sitemapUrl || '', keys, orgId: orgId || null }),
      })
      const data = await res.json()
      if (data.debug) setDebugInfo(data.debug)
      if (data.error) { setError(data.error); setState('error'); return }
      setGeoData(data); setState('done')
      onResult?.(data)
    } catch (err) {
      setError(err.message || 'Analysis failed')
      setState('error')
    }
  }

  const pages    = geoData ? (activeView === 'optimized' ? geoData.optimized : geoData.needsWork) : []
  const filtered = pages.filter(p =>
    !searchQuery ||
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.url.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (state === 'idle') return <GeoStartPrompt domain={domain} sitemapUrl={sitemapUrl} maxPages={maxPages} hasKey={hasKey} onRun={runAnalysis} />

  if (state === 'loading') return (
    <div style={{ padding: '48px 24px', textAlign: 'center' }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', border: '1px solid #c5d8fb' }}>
        <Cpu size={24} style={{ color: '#1a73e8', animation: 'bm-pulse 1.5s ease-in-out infinite' }} />
      </div>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#202124', marginBottom: 6 }}>Analysing GEO Signals</h3>
      <p style={{ color: '#5f6368', fontSize: 13.5, marginBottom: 8 }}>Crawling and scoring pages for AI-readiness…</p>
      <p style={{ color: '#80868b', fontSize: 12 }}>This may take 1–3 minutes for large sites</p>
    </div>
  )

  if (state === 'error') return (
    <div style={{ padding: '40px 24px', textAlign: 'center' }}>
      <AlertCircle size={32} style={{ color: '#dc2626', margin: '0 auto 14px', display: 'block' }} />
      <h3 style={{ fontSize: 16, fontWeight: 600, color: '#202124', marginBottom: 8 }}>Analysis Failed</h3>
      <p style={{ color: '#5f6368', fontSize: 13.5, marginBottom: 20 }}>{error}</p>
      <button onClick={runAnalysis} className="inline-flex items-center gap-2 text-sm font-medium text-ink-2 border border-edge-dark rounded-lg px-4 py-2 hover:text-ink hover:border-ink transition-colors">
        <RefreshCw size={14} /> Try Again
      </button>
      <DebugPanel debug={debugInfo} />
    </div>
  )

  if (!geoData) return null

  const total    = geoData.totalAnalyzed
  const avgColor = geoData.avgScore >= 75 ? '#10b981' : geoData.avgScore >= 55 ? '#1a73e8' : geoData.avgScore >= 35 ? '#f59e0b' : '#ef4444'

  return (
    <div>
      {/* Summary header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <ScoreRing score={geoData.avgScore} size={64} strokeWidth={6} />
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#202124', marginBottom: 3 }}>
              GEO Score — <span style={{ color: avgColor }}>{geoData.avgScore}/100</span>
            </h3>
            <p style={{ color: '#5f6368', fontSize: 12.5 }}>
              {total} pages analysed from <span style={{ fontFamily: 'monospace', color: '#1a73e8' }}>{geoData.domain}</span>
              {geoData.totalUrls > total && <span style={{ color: '#80868b' }}> (sampled from {geoData.totalUrls})</span>}
            </p>
          </div>
        </div>
        <button onClick={runAnalysis} className="inline-flex items-center gap-2 text-sm font-medium text-ink-2 border border-edge-dark rounded-lg px-4 py-2 hover:text-ink hover:border-ink transition-colors">
          <RefreshCw size={13} /> Re-scan
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 20 }}>
        {[
          { label: 'Excellent (75+)', value: geoData.scoreDistribution.excellent, color: '#10b981', bg: '#f0fdf4', icon: <Award size={14} /> },
          { label: 'Good (55–74)',    value: geoData.scoreDistribution.good,      color: '#1a73e8', bg: '#e8f0fe', icon: <TrendingUp size={14} /> },
          { label: 'Fair (35–54)',    value: geoData.scoreDistribution.fair,      color: '#f59e0b', bg: '#fffbeb', icon: <FileText size={14} /> },
          { label: 'Poor (<35)',      value: geoData.scoreDistribution.poor,      color: '#ef4444', bg: '#fef2f2', icon: <AlertCircle size={14} /> },
        ].map(s => (
          <div key={s.label} style={{ padding: '12px 14px', background: '#fff', border: '1px solid #e8eaed', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: s.bg, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{s.icon}</div>
            <div>
              <p style={{ fontSize: 18, fontWeight: 700, color: '#202124', lineHeight: 1 }}>{s.value}</p>
              <p style={{ fontSize: 10.5, color: '#80868b', fontWeight: 500 }}>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Distribution */}
      <div style={{ padding: '16px 18px', background: '#fff', border: '1px solid #e8eaed', borderRadius: 12, marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#5f6368', marginBottom: 2 }}>Score Distribution</p>
        <DistBar label="Excellent (75+)" count={geoData.scoreDistribution.excellent} total={total} color="#10b981" />
        <DistBar label="Good (55–74)"    count={geoData.scoreDistribution.good}      total={total} color="#1a73e8" />
        <DistBar label="Fair (35–54)"    count={geoData.scoreDistribution.fair}      total={total} color="#f59e0b" />
        <DistBar label="Poor (<35)"      count={geoData.scoreDistribution.poor}      total={total} color="#ef4444" />
      </div>

      {/* View toggle + search */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 1, background: '#f8f9fa', border: '1px solid #e8eaed', borderRadius: 10, padding: 3 }}>
          {[
            ['needs-work', <AlertCircle size={13} key="a" />, `Needs Work (${geoData.needsWork.length})`],
            ['optimized',  <CheckCircle size={13} key="b" />, `Optimised (${geoData.optimized.length})`],
          ].map(([id, icon, label]) => (
            <button key={id} onClick={() => setActiveView(id)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
                background: activeView === id ? '#fff' : 'transparent',
                color: activeView === id ? (id === 'optimized' ? '#10b981' : '#ef4444') : '#80868b',
                fontSize: 12.5, fontWeight: activeView === id ? 600 : 400, fontFamily: 'Inter, sans-serif',
                boxShadow: activeView === id ? '0 1px 3px rgba(0,0,0,0.08)' : 'none', transition: 'all 0.18s' }}>
              {icon}{label}
            </button>
          ))}
        </div>
        <div style={{ position: 'relative', flex: 1, maxWidth: 280 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#80868b' }} />
          <input
            style={{ width: '100%', paddingLeft: 30, background: '#fff', border: '1.5px solid #e8eaed', color: '#202124', borderRadius: 10, padding: '9px 13px 9px 30px', fontFamily: 'Inter, sans-serif', fontSize: 12.5, outline: 'none' }}
            placeholder="Filter pages…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        {activeView === 'optimized'
          ? <><CheckCircle size={15} style={{ color: '#10b981' }} /><h4 style={{ fontSize: 14, fontWeight: 700, color: '#202124' }}>Top GEO-Optimised Pages</h4></>
          : <><AlertCircle size={15} style={{ color: '#f59e0b' }} /><h4 style={{ fontSize: 14, fontWeight: 700, color: '#202124' }}>Pages That Need GEO Work</h4></>
        }
        <span style={{ background: '#f8f9fa', border: '1px solid #e8eaed', borderRadius: 20, padding: '1px 8px', fontSize: 11, color: '#80868b', fontWeight: 600 }}>
          {filtered.length} pages
        </span>
      </div>

      {/* Page list */}
      {filtered.length === 0 ? (
        <div style={{ padding: 40, textAlign: 'center', background: '#fff', border: '1px solid #e8eaed', borderRadius: 12 }}>
          <Globe size={24} style={{ color: '#80868b', margin: '0 auto 10px', display: 'block' }} />
          <p style={{ color: '#5f6368' }}>No pages match your filter</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map((page, i) => <PageCard key={page.url} page={page} index={i} mode={activeView} />)}
        </div>
      )}

      {/* Quick wins */}
      <div style={{ marginTop: 24, padding: '18px 20px', background: '#fafbff', border: '1px solid #e0e7ff', borderRadius: 12 }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: '#1a73e8', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
          <Info size={14} />GEO Quick Wins
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
          {[
            { tip: 'Add "X is a..." definitions to key pages', impact: 'High' },
            { tip: 'Create FAQ sections matching question searches', impact: 'High' },
            { tip: 'Include specific stats, percentages & numbers', impact: 'High' },
            { tip: 'Add JSON-LD schema (Article, FAQ, HowTo)', impact: 'High' },
            { tip: 'Use numbered lists for processes & rankings', impact: 'Medium' },
            { tip: 'Write meta descriptions over 150 characters', impact: 'Medium' },
          ].map(({ tip, impact }) => (
            <div key={tip} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <span style={{ background: impact === 'High' ? '#fef2f2' : '#fffbeb', color: impact === 'High' ? '#dc2626' : '#d97706', border: `1px solid ${impact === 'High' ? '#fecaca' : '#fde68a'}`, borderRadius: 5, padding: '1px 6px', fontSize: 9.5, fontWeight: 700, flexShrink: 0, marginTop: 2 }}>{impact}</span>
              <p style={{ fontSize: 12, color: '#5f6368', lineHeight: 1.5 }}>{tip}</p>
            </div>
          ))}
        </div>
      </div>

      <DebugPanel debug={debugInfo} />

      <style>{`@keyframes bm-pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
    </div>
  )
}
