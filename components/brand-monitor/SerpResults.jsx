import { useState } from 'react'
import { Search, ExternalLink, ChevronDown, Loader2, AlertCircle, Key } from 'lucide-react'

function SkeletonCard() {
  return (
    <div style={{ padding: '16px 18px', background: '#fff', border: '1px solid #e8eaed', borderRadius: 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: '#f0f0f0', flexShrink: 0, animation: 'bm-shimmer 1.5s infinite' }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ height: 14, width: '65%', background: '#f0f0f0', borderRadius: 4, animation: 'bm-shimmer 1.5s infinite' }} />
          <div style={{ height: 12, width: '35%', background: '#f0f0f0', borderRadius: 4, animation: 'bm-shimmer 1.5s infinite' }} />
          <div style={{ height: 12, width: '90%', background: '#f0f0f0', borderRadius: 4, animation: 'bm-shimmer 1.5s infinite' }} />
        </div>
      </div>
    </div>
  )
}

function extractDomain(url) {
  try { return new URL(url).hostname } catch { return url }
}

function truncate(text, max) {
  if (!text) return ''
  return text.length > max ? text.slice(0, max - 1) + '…' : text
}

export default function SerpResults({ brandName, searchTerms, keys, cachedData, onResult }) {
  const hasKey         = Boolean(keys?.searchapi?.trim())
  const hasTerms       = searchTerms?.length > 0
  const [loading,      setLoading]      = useState(false)
  const [results,      setResults]      = useState(cachedData?.results || [])
  const [errors,       setErrors]       = useState(cachedData?.errors  || [])
  const [fetchedAt,    setFetchedAt]    = useState(cachedData?.fetchedAt || null)
  const [fetchError,   setFetchError]   = useState(null)
  const [selectedTerm, setSelectedTerm] = useState('All')
  const [dropOpen,     setDropOpen]     = useState(false)

  const run = async () => {
    setLoading(true); setFetchError(null)
    try {
      const res  = await fetch('/api/serp-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchTerms, keys }),
      })
      const data = await res.json()
      if (data.error) { setFetchError(data.error); return }
      setResults(data.results || [])
      setErrors(data.errors   || [])
      setFetchedAt(data.fetchedAt)
      onResult?.(data)
    } catch (err) {
      setFetchError(err.message || 'Request failed')
    } finally { setLoading(false) }
  }

  const filtered = selectedTerm === 'All' ? results : results.filter(r => r.searchTerm === selectedTerm)

  // Not configured
  if (!hasKey) return (
    <div style={{ padding: '40px 24px', textAlign: 'center', border: '1px solid #e8eaed', borderRadius: 12 }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
        <Key size={20} style={{ color: '#1a73e8' }} />
      </div>
      <p style={{ fontSize: 13, fontWeight: 600, color: '#202124', marginBottom: 6 }}>SearchAPI key required</p>
      <p style={{ fontSize: 12, color: '#80868b', maxWidth: 340, margin: '0 auto' }}>
        Add your SearchAPI.io key in API Keys above to fetch Google SERP data for your search terms.
      </p>
    </div>
  )

  if (!hasTerms) return (
    <div style={{ padding: '40px 24px', textAlign: 'center', border: '1px solid #e8eaed', borderRadius: 12 }}>
      <Search size={28} style={{ color: '#80868b', display: 'block', margin: '0 auto 12px' }} />
      <p style={{ fontSize: 13, fontWeight: 600, color: '#202124', marginBottom: 4 }}>No search terms configured</p>
      <p style={{ fontSize: 12, color: '#80868b' }}>Add search terms in the Brand Configuration section above to start tracking SERP positions.</p>
    </div>
  )

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <p style={{ fontSize: 13, color: '#5f6368' }}>
            {loading ? 'Fetching results…' : results.length > 0
              ? `${filtered.length} result${filtered.length !== 1 ? 's' : ''}${selectedTerm !== 'All' ? ` for "${selectedTerm}"` : ' across all terms'}`
              : 'No results yet — run a search to see SERP data'
            }
          </p>
          {fetchedAt && !loading && (
            <p style={{ fontSize: 11, color: '#80868b', marginTop: 2 }}>
              Last fetched {new Date(fetchedAt).toLocaleTimeString()}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {results.length > 0 && (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setDropOpen(!dropOpen)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 9, border: '1.5px solid #e8eaed', background: '#fff', color: '#5f6368', fontSize: 13, cursor: 'pointer', fontFamily: 'Inter, sans-serif', minWidth: 190, justifyContent: 'space-between' }}>
                <span>{selectedTerm === 'All' ? 'All Search Terms' : selectedTerm}</span>
                <ChevronDown size={13} style={{ transform: dropOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s' }} />
              </button>
              {dropOpen && (
                <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 4px)', background: '#fff', border: '1px solid #e8eaed', borderRadius: 12, overflow: 'hidden', zIndex: 50, minWidth: 200, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
                  {['All', ...searchTerms].map(term => {
                    const active = selectedTerm === term
                    return (
                      <button key={term} onClick={() => { setSelectedTerm(term); setDropOpen(false) }}
                        style={{ width: '100%', textAlign: 'left', padding: '9px 14px', background: active ? '#e8f0fe' : 'transparent', color: active ? '#1a73e8' : '#5f6368', fontSize: 13, border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        {term === 'All' ? 'All Search Terms' : term}
                        {active && <span style={{ fontSize: 11 }}>✓</span>}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}
          <button
            onClick={run}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-accent text-white text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading
              ? <><Loader2 size={13} style={{ animation: 'bm-spin 0.7s linear infinite' }} /> Fetching…</>
              : results.length > 0 ? 'Refresh' : 'Fetch SERP Data'
            }
          </button>
        </div>
      </div>

      {fetchError && (
        <div style={{ marginBottom: 12, padding: '10px 14px', borderRadius: 9, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: 13, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{fetchError}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading && Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
        {!loading && filtered.length === 0 && results.length === 0 && (
          <div style={{ padding: 48, textAlign: 'center', background: '#fff', border: '1px solid #e8eaed', borderRadius: 12 }}>
            <Search size={28} style={{ color: '#80868b', display: 'block', margin: '0 auto 10px' }} />
            <p style={{ color: '#5f6368', fontSize: 14 }}>Click <strong>Fetch SERP Data</strong> to see Google search results for your terms</p>
          </div>
        )}
        {!loading && filtered.map((r, idx) => (
          <div key={`${r.searchTerm}-${r.position}-${idx}`}
            style={{ padding: '16px 18px', background: '#fff', border: '1px solid #e8eaed', borderRadius: 12, transition: 'box-shadow 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: '#e8f0fe', color: '#1a73e8', fontSize: 11, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {r.position}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 3 }}>
                  <a href={r.link} target="_blank" rel="noopener noreferrer"
                    style={{ color: '#1a73e8', fontWeight: 600, fontSize: 14, textDecoration: 'none', lineHeight: 1.3 }}
                    onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                    onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
                    {r.title}
                  </a>
                  <a href={r.link} target="_blank" rel="noopener noreferrer" style={{ color: '#80868b', flexShrink: 0 }}>
                    <ExternalLink size={12} />
                  </a>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ color: '#188038', fontSize: 12, fontFamily: 'monospace' }}>{r.displayedLink || extractDomain(r.link)}</span>
                  <span style={{ background: '#e8f0fe', color: '#1a73e8', border: '1px solid #c5d8fb', borderRadius: 5, padding: '1px 7px', fontSize: 10.5, fontWeight: 500 }}>{r.searchTerm}</span>
                </div>
                <p style={{ color: '#5f6368', fontSize: 13, lineHeight: 1.55 }}>{truncate(r.snippet, 200)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes bm-spin { to { transform: rotate(360deg); } }
        @keyframes bm-shimmer { 0% { opacity: 1; } 50% { opacity: 0.4; } 100% { opacity: 1; } }
      `}</style>
    </div>
  )
}
