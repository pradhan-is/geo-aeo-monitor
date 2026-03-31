import { useState } from 'react'
import {
  Search, ExternalLink, ChevronDown, ChevronRight,
  Loader2, AlertCircle, Key, Braces, List,
  Sparkles, BookOpen, HelpCircle, Link2,
} from 'lucide-react'

function extractDomain(url) {
  try { return new URL(url).hostname } catch { return url }
}

function SkeletonCard() {
  return (
    <div style={{ padding: '16px 18px', background: '#fff', border: '1px solid #e8eaed', borderRadius: 12 }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: '#f0f0f0', flexShrink: 0, animation: 'bm-shimmer 1.5s infinite' }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ height: 14, width: '60%', background: '#f0f0f0', borderRadius: 4, animation: 'bm-shimmer 1.5s infinite' }} />
          <div style={{ height: 12, width: '35%', background: '#f0f0f0', borderRadius: 4, animation: 'bm-shimmer 1.5s infinite' }} />
          <div style={{ height: 12, width: '85%', background: '#f0f0f0', borderRadius: 4, animation: 'bm-shimmer 1.5s infinite' }} />
        </div>
      </div>
    </div>
  )
}

// JSON Tree Viewer
function JsonValue({ value }) {
  if (value === null)      return <span style={{ color: '#94a3b8' }}>null</span>
  if (value === undefined) return <span style={{ color: '#94a3b8' }}>undefined</span>
  if (typeof value === 'boolean') return <span style={{ color: '#0ea5e9' }}>{String(value)}</span>
  if (typeof value === 'number')  return <span style={{ color: '#f59e0b' }}>{value}</span>
  if (typeof value === 'string') {
    const isUrl = value.startsWith('http')
    return isUrl
      ? <a href={value} target="_blank" rel="noopener noreferrer" style={{ color: '#60a5fa', wordBreak: 'break-all', fontSize: 11 }}>{`"${value}"`}</a>
      : <span style={{ color: '#4ade80', wordBreak: 'break-word' }}>{`"${value}"`}</span>
  }
  return <span style={{ color: '#94a3b8', fontSize: 11 }}>{JSON.stringify(value)}</span>
}

function JsonNode({ label, value, depth, defaultOpen }) {
  const isObject = value !== null && typeof value === 'object'
  const entries  = isObject ? (Array.isArray(value) ? value.map((v, i) => [i, v]) : Object.entries(value)) : []
  const isEmpty  = isObject && entries.length === 0
  const [open, setOpen] = useState(defaultOpen !== undefined ? defaultOpen : depth < 2)
  const bracket = Array.isArray(value) ? ['[', ']'] : ['{', '}']
  const count   = entries.length

  return (
    <div style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: 11, lineHeight: 1.8 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0, flexWrap: 'wrap' }}>
        {label !== undefined && (
          <span style={{ color: '#c084fc', marginRight: 4 }}>
            {typeof label === 'number' ? label : `"${label}"`}:&nbsp;
          </span>
        )}
        {!isObject && <JsonValue value={value} />}
        {isObject && isEmpty && <span style={{ color: '#475569' }}>{bracket[0]}{bracket[1]}</span>}
        {isObject && !isEmpty && (
          <span>
            <button onClick={() => setOpen(o => !o)} style={{ background: 'none', border: 'none', padding: '0 2px 0 0', cursor: 'pointer', color: '#64748b', display: 'inline-flex', alignItems: 'center', verticalAlign: 'middle' }}>
              {open ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
            </button>
            <span style={{ color: '#475569' }}>{bracket[0]}</span>
            {!open && (
              <>
                <button onClick={() => setOpen(true)} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 3, padding: '0 5px', fontSize: 10, color: '#64748b', cursor: 'pointer', margin: '0 3px' }}>
                  {count} {Array.isArray(value) ? 'item' : 'key'}{count !== 1 ? 's' : ''}
                </button>
                <span style={{ color: '#475569' }}>{bracket[1]}</span>
              </>
            )}
          </span>
        )}
      </div>
      {isObject && !isEmpty && open && (
        <div style={{ paddingLeft: 18, borderLeft: '1.5px solid #1e293b', marginLeft: 6 }}>
          {entries.map(([k, v]) => <JsonNode key={k} label={k} value={v} depth={depth + 1} defaultOpen={defaultOpen} />)}
          <span style={{ color: '#475569', fontFamily: 'monospace', fontSize: 11 }}>{bracket[1]}</span>
        </div>
      )}
    </div>
  )
}

function JsonViewer({ data }) {
  const [expandAll, setExpandAll] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const [copied, setCopied] = useState(false)

  const toggle = () => { setExpandAll(e => !e); setResetKey(k => k + 1) }
  const copy = () => {
    navigator.clipboard?.writeText(JSON.stringify(data, null, 2))
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div style={{ background: '#0f172a', borderRadius: 10, overflow: 'hidden', border: '1px solid #1e293b' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 14px', borderBottom: '1px solid #1e293b' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Braces size={12} style={{ color: '#6366f1' }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', fontFamily: 'monospace', letterSpacing: '0.05em' }}>RAW JSON</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={toggle} style={{ fontSize: 10, fontWeight: 600, color: '#94a3b8', background: '#1e293b', border: '1px solid #334155', borderRadius: 5, padding: '3px 10px', cursor: 'pointer' }}>
            {expandAll ? 'Collapse all' : 'Expand all'}
          </button>
          <button onClick={copy} style={{ fontSize: 10, fontWeight: 600, color: copied ? '#4ade80' : '#94a3b8', background: '#1e293b', border: '1px solid #334155', borderRadius: 5, padding: '3px 10px', cursor: 'pointer' }}>
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>
      <div style={{ padding: '12px 16px', overflowX: 'auto', maxHeight: 560, overflowY: 'auto' }}>
        <JsonNode key={resetKey} value={data} depth={0} defaultOpen={expandAll ? true : undefined} />
      </div>
    </div>
  )
}

// Result sections
function SectionLabel({ icon: Icon, label, color, bg, count }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
      <div style={{ width: 22, height: 22, borderRadius: 6, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={12} style={{ color }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</span>
      {count != null && <span style={{ fontSize: 10, color: '#80868b' }}>({count})</span>}
    </div>
  )
}

function AiOverviewCard({ ao }) {
  const [open, setOpen] = useState(true)
  if (!ao) return null
  const text = ao.text || (ao.blocks || []).map(b => b.snippet || b.text || '').filter(Boolean).join('\n\n')
  return (
    <div style={{ background: 'linear-gradient(135deg,#f0f4ff,#faf5ff)', border: '1px solid #c7d2fe', borderRadius: 12, padding: '14px 16px', marginBottom: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: open ? 10 : 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div style={{ width: 22, height: 22, borderRadius: 6, background: 'linear-gradient(135deg,#6366f1,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={11} style={{ color: '#fff' }} />
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.07em' }}>AI Overview</span>
          <span style={{ fontSize: 10, background: '#ede9fe', color: '#7c3aed', border: '1px solid #c4b5fd', borderRadius: 10, padding: '1px 7px', fontWeight: 600 }}>SGE</span>
        </div>
        <button onClick={() => setOpen(o => !o)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7c3aed', display: 'flex' }}>
          {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
      </div>
      {open && (
        <>
          {text && <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.65, marginBottom: ao.references?.length ? 12 : 0 }}>{text}</p>}
          {ao.references?.length > 0 && (
            <div>
              <p style={{ fontSize: 10, fontWeight: 700, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 7 }}>Citations</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {ao.references.map((ref, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <span style={{ width: 16, height: 16, borderRadius: 4, background: '#ede9fe', color: '#7c3aed', fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>{i + 1}</span>
                    <div>
                      <a href={ref.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: '#4f46e5', fontWeight: 600, textDecoration: 'none', display: 'block', lineHeight: 1.3 }}>
                        {ref.title || extractDomain(ref.link)}
                      </a>
                      {ref.snippet && <p style={{ fontSize: 11, color: '#6b7280', marginTop: 2, lineHeight: 1.5 }}>{ref.snippet}</p>}
                      <span style={{ fontSize: 10, color: '#9ca3af', fontFamily: 'monospace' }}>{extractDomain(ref.link)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {ao.followUpQuestions?.length > 0 && (
            <div style={{ marginTop: 10 }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 5 }}>Follow-up questions</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {ao.followUpQuestions.map((q, i) => (
                  <span key={i} style={{ fontSize: 11, color: '#4f46e5', background: '#ede9fe', border: '1px solid #c4b5fd', borderRadius: 20, padding: '2px 10px' }}>{q}</span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function AnswerBoxCard({ ab }) {
  if (!ab) return null
  return (
    <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 12, padding: '14px 16px', marginBottom: 12 }}>
      <SectionLabel icon={BookOpen} label="Featured Snippet" color="#166534" bg="#dcfce7" />
      {ab.title && <p style={{ fontSize: 13, fontWeight: 700, color: '#14532d', marginBottom: 5 }}>{ab.title}</p>}
      {ab.answer && <p style={{ fontSize: 13, color: '#166534', lineHeight: 1.6 }}>{ab.answer}</p>}
      {ab.list?.length > 0 && (
        <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
          {ab.list.map((item, i) => <li key={i} style={{ fontSize: 12, color: '#166534', lineHeight: 1.7 }}>{item}</li>)}
        </ul>
      )}
      {ab.link && (
        <a href={ab.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: '#15803d', fontFamily: 'monospace', display: 'flex', alignItems: 'center', gap: 4, marginTop: 8, textDecoration: 'none' }}>
          <ExternalLink size={10} />{extractDomain(ab.link)}
        </a>
      )}
    </div>
  )
}

function KnowledgeGraphCard({ kg }) {
  if (!kg) return null
  const attrs = Object.entries(kg.attributes || {})
  return (
    <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 12, padding: '14px 16px', marginBottom: 12 }}>
      <SectionLabel icon={BookOpen} label="Knowledge Panel" color="#9a3412" bg="#ffedd5" />
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        {kg.image && <img src={kg.image} alt={kg.title} style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover', flexShrink: 0, border: '1px solid #fed7aa' }} />}
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 700, fontSize: 14, color: '#7c2d12', marginBottom: 2 }}>{kg.title}</p>
          {kg.type && <p style={{ fontSize: 11, color: '#c2410c', marginBottom: 4 }}>{kg.type}</p>}
          {kg.description && <p style={{ fontSize: 12, color: '#9a3412', lineHeight: 1.5 }}>{kg.description}</p>}
        </div>
      </div>
      {attrs.length > 0 && (
        <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }}>
          {attrs.slice(0, 8).map(([k, v]) => (
            <div key={k}>
              <span style={{ fontSize: 10, fontWeight: 600, color: '#c2410c', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{k}: </span>
              <span style={{ fontSize: 11, color: '#7c2d12' }}>{String(v)}</span>
            </div>
          ))}
        </div>
      )}
      {kg.website && (
        <a href={kg.website} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: '#c2410c', fontFamily: 'monospace', display: 'flex', alignItems: 'center', gap: 4, marginTop: 8, textDecoration: 'none' }}>
          <ExternalLink size={10} />{extractDomain(kg.website)}
        </a>
      )}
    </div>
  )
}

function PaaItem({ item }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ border: '1px solid #e8eaed', borderRadius: 9, overflow: 'hidden', background: '#fff' }}>
      <button onClick={() => setOpen(o => !o)} style={{ width: '100%', textAlign: 'left', padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 13, color: '#202124', fontWeight: 500, fontFamily: 'Inter, sans-serif' }}>{item.question}</span>
        {open ? <ChevronDown size={13} style={{ color: '#80868b', flexShrink: 0 }} /> : <ChevronRight size={13} style={{ color: '#80868b', flexShrink: 0 }} />}
      </button>
      {open && (
        <div style={{ padding: '0 14px 12px', borderTop: '1px solid #f0f0f0' }}>
          {item.snippet && <p style={{ fontSize: 12, color: '#5f6368', lineHeight: 1.6, marginTop: 8 }}>{item.snippet}</p>}
          {item.link && (
            <a href={item.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: '#1a73e8', display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, textDecoration: 'none' }}>
              <ExternalLink size={10} />{item.title || extractDomain(item.link)}
            </a>
          )}
        </div>
      )}
    </div>
  )
}

function PeopleAlsoAsk({ questions }) {
  if (!questions?.length) return null
  return (
    <div style={{ marginBottom: 14 }}>
      <SectionLabel icon={HelpCircle} label="People Also Ask" color="#7c3aed" bg="#ede9fe" count={questions.length} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {questions.map((q, i) => <PaaItem key={i} item={q} />)}
      </div>
    </div>
  )
}

function OrganicCard({ r }) {
  const [showLinks, setShowLinks] = useState(false)
  const hasSitelinks = r.sitelinks?.length > 0
  return (
    <div style={{ padding: '14px 16px', background: '#fff', border: '1px solid #e8eaed', borderRadius: 12, transition: 'box-shadow 0.15s' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 14px rgba(0,0,0,0.07)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ width: 26, height: 26, borderRadius: 7, background: '#e8f0fe', color: '#1a73e8', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {r.position}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 3 }}>
            <a href={r.link} target="_blank" rel="noopener noreferrer" style={{ color: '#1a73e8', fontWeight: 600, fontSize: 14, textDecoration: 'none', lineHeight: 1.3, flex: 1 }}>
              {r.title}
            </a>
            <a href={r.link} target="_blank" rel="noopener noreferrer" style={{ color: '#80868b', flexShrink: 0, marginTop: 2 }}>
              <ExternalLink size={11} />
            </a>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7, flexWrap: 'wrap' }}>
            <span style={{ color: '#188038', fontSize: 12, fontFamily: 'monospace' }}>{r.displayedLink || extractDomain(r.link)}</span>
            <span style={{ background: '#e8f0fe', color: '#1a73e8', border: '1px solid #c5d8fb', borderRadius: 5, padding: '1px 7px', fontSize: 10, fontWeight: 600 }}>{r.searchTerm}</span>
            {r.date && <span style={{ fontSize: 10, color: '#80868b' }}>{r.date}</span>}
          </div>
          {r.snippet && <p style={{ color: '#5f6368', fontSize: 13, lineHeight: 1.6 }}>{r.snippet}</p>}
          {hasSitelinks && (
            <div style={{ marginTop: 8 }}>
              <button onClick={() => setShowLinks(o => !o)} style={{ fontSize: 11, color: '#5f6368', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, padding: 0, fontFamily: 'Inter, sans-serif' }}>
                <Link2 size={11} />
                {showLinks ? 'Hide' : 'Show'} {r.sitelinks.length} sitelink{r.sitelinks.length !== 1 ? 's' : ''}
                {showLinks ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
              </button>
              {showLinks && (
                <div style={{ marginTop: 6, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                  {r.sitelinks.map((sl, i) => (
                    <a key={i} href={sl.link || sl.url || '#'} target="_blank" rel="noopener noreferrer"
                      style={{ fontSize: 12, color: '#1a73e8', textDecoration: 'none', padding: '4px 8px', background: '#f8f9fa', border: '1px solid #e8eaed', borderRadius: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                      {sl.title || sl.text || extractDomain(sl.link || sl.url || '')}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function RelatedSearches({ items }) {
  if (!items?.length) return null
  return (
    <div style={{ marginTop: 14, padding: '12px 14px', background: '#f8f9fa', border: '1px solid #e8eaed', borderRadius: 10 }}>
      <p style={{ fontSize: 10, fontWeight: 700, color: '#80868b', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Related searches</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {items.map((s, i) => <span key={i} style={{ fontSize: 12, color: '#5f6368', background: '#fff', border: '1px solid #dadce0', borderRadius: 20, padding: '3px 11px' }}>{s}</span>)}
      </div>
    </div>
  )
}

function TermBlock({ term, view }) {
  if (view === 'json') return <JsonViewer data={term._raw || term} />
  return (
    <div>
      <AiOverviewCard ao={term.aiOverview} />
      <AnswerBoxCard ab={term.answerBox} />
      <KnowledgeGraphCard kg={term.knowledgeGraph} />
      <PeopleAlsoAsk questions={term.relatedQuestions} />
      {term.organic?.length > 0 && (
        <div>
          <SectionLabel icon={List} label="Organic Results" color="#1a73e8" bg="#e8f0fe" count={term.organic.length} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {term.organic.map((r, i) => <OrganicCard key={i} r={r} />)}
          </div>
        </div>
      )}
      <RelatedSearches items={term.relatedSearches} />
      {term.totalResults && (
        <p style={{ fontSize: 10, color: '#80868b', textAlign: 'right', marginTop: 8 }}>
          ~{Number(term.totalResults).toLocaleString()} results{term.timeTaken ? ` · ${term.timeTaken}` : ''}
        </p>
      )}
    </div>
  )
}

export default function SerpResults({ brandName, searchTerms, keys, cachedData, onResult, orgId }) {
  const hasKey   = Boolean(keys?.searchapi?.trim())
  const hasTerms = searchTerms?.length > 0

  const [loading,      setLoading]      = useState(false)
  const [terms,        setTerms]        = useState(cachedData?.terms   || [])
  const [errors,       setErrors]       = useState(cachedData?.errors  || [])
  const [fetchedAt,    setFetchedAt]    = useState(cachedData?.fetchedAt || null)
  const [fetchError,   setFetchError]   = useState(null)
  const [view,         setView]         = useState('results')
  const [dropOpen,     setDropOpen]     = useState(false)
  const [selectedTerm, setSelectedTerm] = useState('All')

  const run = async () => {
    setLoading(true); setFetchError(null)
    try {
      const res  = await fetch('/api/serp-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchTerms, keys, orgId: orgId || null }),
      })
      const data = await res.json()
      if (data.error) { setFetchError(data.error); return }
      setTerms(data.terms   || [])
      setErrors(data.errors  || [])
      setFetchedAt(data.fetchedAt)
      onResult?.(data)
    } catch (err) {
      setFetchError(err.message || 'Request failed')
    } finally { setLoading(false) }
  }

  const visibleTerms  = selectedTerm === 'All' ? terms : terms.filter(t => t.searchTerm === selectedTerm)
  const totalOrganic  = terms.reduce((n, t) => n + (t.organic?.length || 0), 0)
  const hasAiOverview = terms.some(t => t.aiOverview)

  if (!hasKey) return (
    <div style={{ padding: '40px 24px', textAlign: 'center', border: '1px solid #e8eaed', borderRadius: 12 }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
        <Key size={20} style={{ color: '#1a73e8' }} />
      </div>
      <p style={{ fontSize: 13, fontWeight: 600, color: '#202124', marginBottom: 6 }}>SearchAPI key required</p>
      <p style={{ fontSize: 12, color: '#80868b', maxWidth: 340, margin: '0 auto' }}>
        Add your SearchAPI.io key above to fetch Google SERP data, AI Overviews, and People Also Ask results.
      </p>
    </div>
  )

  if (!hasTerms) return (
    <div style={{ padding: '40px 24px', textAlign: 'center', border: '1px solid #e8eaed', borderRadius: 12 }}>
      <Search size={28} style={{ color: '#80868b', display: 'block', margin: '0 auto 12px' }} />
      <p style={{ fontSize: 13, fontWeight: 600, color: '#202124', marginBottom: 4 }}>No search terms</p>
      <p style={{ fontSize: 12, color: '#80868b' }}>Add search terms above to start tracking SERP positions.</p>
    </div>
  )

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div>
          {!loading && terms.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <p style={{ fontSize: 13, color: '#5f6368' }}>
                {totalOrganic} organic result{totalOrganic !== 1 ? 's' : ''}
                {selectedTerm !== 'All' ? ` for "${selectedTerm}"` : ' across all terms'}
              </p>
              {hasAiOverview && (
                <span style={{ fontSize: 10, fontWeight: 600, color: '#7c3aed', background: '#ede9fe', border: '1px solid #c4b5fd', borderRadius: 10, padding: '1px 8px' }}>
                  AI Overview detected
                </span>
              )}
            </div>
          )}
          {loading && <p style={{ fontSize: 13, color: '#5f6368' }}>Fetching results…</p>}
          {fetchedAt && !loading && <p style={{ fontSize: 11, color: '#80868b', marginTop: 2 }}>Last fetched {new Date(fetchedAt).toLocaleTimeString()}</p>}
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* View toggle */}
          {terms.length > 0 && (
            <div style={{ display: 'flex', background: '#f8f9fa', border: '1px solid #e8eaed', borderRadius: 8, padding: 3, gap: 2 }}>
              {[{ id: 'results', icon: List, label: 'Results' }, { id: 'json', icon: Braces, label: 'JSON' }].map(({ id, icon: Icon, label }) => (
                <button key={id} onClick={() => setView(id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 11px', borderRadius: 6, border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 600, background: view === id ? '#fff' : 'transparent', color: view === id ? '#1a73e8' : '#80868b', boxShadow: view === id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none', transition: 'all 0.15s' }}>
                  <Icon size={12} />{label}
                </button>
              ))}
            </div>
          )}

          {/* Term filter */}
          {terms.length > 1 && (
            <div style={{ position: 'relative' }}>
              <button onClick={() => setDropOpen(!dropOpen)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 13px', borderRadius: 9, border: '1.5px solid #e8eaed', background: '#fff', color: '#5f6368', fontSize: 13, cursor: 'pointer', fontFamily: 'Inter, sans-serif', minWidth: 170, justifyContent: 'space-between' }}>
                <span>{selectedTerm === 'All' ? 'All terms' : selectedTerm}</span>
                <ChevronDown size={12} style={{ transform: dropOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s' }} />
              </button>
              {dropOpen && (
                <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 4px)', background: '#fff', border: '1px solid #e8eaed', borderRadius: 12, overflow: 'hidden', zIndex: 50, minWidth: 190, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
                  {['All', ...searchTerms].map(term => {
                    const active = selectedTerm === term
                    return (
                      <button key={term} onClick={() => { setSelectedTerm(term); setDropOpen(false) }}
                        style={{ width: '100%', textAlign: 'left', padding: '9px 14px', background: active ? '#e8f0fe' : 'transparent', color: active ? '#1a73e8' : '#5f6368', fontSize: 13, border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        {term === 'All' ? 'All terms' : term}
                        {active && <span style={{ fontSize: 11 }}>✓</span>}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          <button onClick={run} disabled={loading}
            className="inline-flex items-center gap-2 bg-accent text-white text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed">
            {loading
              ? <><Loader2 size={13} style={{ animation: 'bm-spin 0.7s linear infinite' }} />Fetching…</>
              : terms.length > 0 ? 'Refresh' : 'Fetch SERP'
            }
          </button>
        </div>
      </div>

      {/* Errors */}
      {fetchError && (
        <div style={{ marginBottom: 12, padding: '10px 14px', borderRadius: 9, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: 13, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} /><span>{fetchError}</span>
        </div>
      )}
      {errors.map((e, i) => (
        <div key={i} style={{ marginBottom: 8, padding: '8px 13px', borderRadius: 8, background: '#fff7ed', border: '1px solid #fed7aa', color: '#9a3412', fontSize: 12, display: 'flex', gap: 6 }}>
          <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
          <span><strong>{e.searchTerm}:</strong> {e.error}</span>
        </div>
      ))}

      {/* Skeletons */}
      {loading && <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>{Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}</div>}

      {/* Empty */}
      {!loading && terms.length === 0 && (
        <div style={{ padding: 48, textAlign: 'center', background: '#fff', border: '1px solid #e8eaed', borderRadius: 12 }}>
          <Search size={28} style={{ color: '#80868b', display: 'block', margin: '0 auto 10px' }} />
          <p style={{ color: '#5f6368', fontSize: 14 }}>Click <strong>Fetch SERP</strong> to see results — including AI Overviews, featured snippets, knowledge panels, and People Also Ask.</p>
        </div>
      )}

      {/* Results per term */}
      {!loading && visibleTerms.map(term => (
        <div key={term.searchTerm} style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, paddingBottom: 10, borderBottom: '2px solid #e8eaed', flexWrap: 'wrap' }}>
            <Search size={14} style={{ color: '#1a73e8' }} />
            <span style={{ fontSize: 14, fontWeight: 700, color: '#202124' }}>{term.searchTerm}</span>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {term.aiOverview     && <span style={{ fontSize: 10, fontWeight: 600, color: '#7c3aed', background: '#ede9fe', border: '1px solid #c4b5fd', borderRadius: 10, padding: '1px 7px' }}>AI Overview</span>}
              {term.answerBox      && <span style={{ fontSize: 10, fontWeight: 600, color: '#166534', background: '#dcfce7', border: '1px solid #86efac', borderRadius: 10, padding: '1px 7px' }}>Featured Snippet</span>}
              {term.knowledgeGraph && <span style={{ fontSize: 10, fontWeight: 600, color: '#9a3412', background: '#ffedd5', border: '1px solid #fed7aa', borderRadius: 10, padding: '1px 7px' }}>Knowledge Panel</span>}
              {term.relatedQuestions?.length > 0 && <span style={{ fontSize: 10, fontWeight: 600, color: '#5f6368', background: '#f8f9fa', border: '1px solid #e8eaed', borderRadius: 10, padding: '1px 7px' }}>PAA ×{term.relatedQuestions.length}</span>}
            </div>
          </div>
          <TermBlock term={term} view={view} />
        </div>
      ))}

      <style>{`
        @keyframes bm-spin    { to { transform: rotate(360deg); } }
        @keyframes bm-shimmer { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
    </div>
  )
}
