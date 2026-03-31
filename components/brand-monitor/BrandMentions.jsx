import { useState, useMemo } from 'react'
import {
  Radio, Loader2, RefreshCw, AlertCircle, ExternalLink, Clock,
  TrendingUp, MessageSquare, Newspaper, Globe, Users, Search,
  ChevronDown, ChevronUp, BarChart2, Heart, Frown, Minus, Tag, Link2,
} from 'lucide-react'

const CHANNEL_META = {
  news:   { label: 'News',    Icon: Newspaper,     color: '#1a73e8' },
  social: { label: 'Social',  Icon: Users,         color: '#10b981' },
  forum:  { label: 'Forums',  Icon: MessageSquare, color: '#f59e0b' },
  web:    { label: 'Web',     Icon: Globe,         color: '#8b5cf6' },
  search: { label: 'Search',  Icon: Search,        color: '#0ea5e9' },
}

const SENT_META = {
  positive: { label: 'Positive', color: '#10b981', bg: '#f0fdf4', border: '#bbf7d0' },
  neutral:  { label: 'Neutral',  color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb' },
  negative: { label: 'Negative', color: '#ef4444', bg: '#fef2f2', border: '#fecaca' },
}

const KEYWORD_COLORS = ['#1a73e8','#10b981','#f59e0b','#8b5cf6','#ef4444']

function timeAgo(ts) {
  const diff = Date.now() - ts * 1000
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return mins + 'm ago'
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return hrs + 'h ago'
  return Math.floor(hrs / 24) + 'd ago'
}

function formatDay(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function VolumeBar({ label, value, max, color }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
      <span style={{ fontSize: 12, color: 'var(--bm-text-primary)', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
      <div style={{ width: 100, height: 6, background: 'var(--bm-bg-raised)', borderRadius: 99, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ width: pct + '%', height: '100%', background: color || 'var(--bm-accent)', borderRadius: 99, transition: 'width 0.3s ease' }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--bm-text-secondary)', width: 24, textAlign: 'right', flexShrink: 0 }}>{value}</span>
    </div>
  )
}

/**
 * Props:
 *   data             — { mentions, analytics, periodDays, errors, syncedAt }
 *   brandName        — string
 *   searchTerms      — string[]
 *   monitoredDomains — string[]
 *   onRefresh        — () => void
 *   refreshing       — boolean
 */
export default function BrandMentions({ data, brandName, searchTerms = [], monitoredDomains = [], onRefresh, refreshing }) {
  const { mentions = [], analytics = {}, periodDays = 30, errors = [], syncedAt } = data || {}
  const { channels = [], sentiments = [], trend = [], topSources = [], byQuery = [], byDomain = [] } = analytics

  const [filterChannel,   setFilterChannel]   = useState('')
  const [filterSentiment, setFilterSentiment] = useState('')
  const [filterSearch,    setFilterSearch]    = useState('')

  const allKeywords   = useMemo(() => [brandName, ...searchTerms].filter(Boolean), [brandName, searchTerms])
  const [selectedKws, setSelectedKws]     = useState([])
  const [kwMode,      setKwMode]          = useState('any') // 'any' | 'all'

  const [selectedDomains, setSelectedDomains] = useState([])

  const [expandedId,  setExpandedId]  = useState(null)
  const [showSources, setShowSources] = useState(false)
  const [showKwVol,   setShowKwVol]   = useState(false)
  const [showDomVol,  setShowDomVol]  = useState(false)

  function toggleKw(kw) {
    setSelectedKws(prev => prev.includes(kw) ? prev.filter(k => k !== kw) : [...prev, kw])
  }
  function toggleDomain(d) {
    setSelectedDomains(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])
  }

  const filtered = useMemo(() => {
    let list = mentions
    if (filterChannel)   list = list.filter(m => m.channel === filterChannel)
    if (filterSentiment) list = list.filter(m => m.sentiment === filterSentiment)
    if (filterSearch) {
      const q = filterSearch.toLowerCase()
      list = list.filter(m => (m.title + m.snippet + m.source_name + m.author).toLowerCase().includes(q))
    }
    if (selectedKws.length > 0) {
      if (kwMode === 'any') {
        list = list.filter(m => selectedKws.includes(m.matched_query))
      } else {
        list = list.filter(m => {
          const hay = (m.title + ' ' + m.snippet).toLowerCase()
          return selectedKws.every(kw => hay.includes(kw.toLowerCase()))
        })
      }
    }
    if (selectedDomains.length > 0) {
      list = list.filter(m => m.matched_domain && selectedDomains.includes(m.matched_domain))
    }
    return list
  }, [mentions, filterChannel, filterSentiment, filterSearch, selectedKws, kwMode, selectedDomains])

  const sentMap    = useMemo(() => Object.fromEntries(sentiments.map(s => [s.sentiment, s.n])), [sentiments])
  const totalSent  = (sentMap.positive || 0) + (sentMap.neutral || 0) + (sentMap.negative || 0)
  const lastSyncTs = syncedAt ? Math.floor(new Date(syncedAt).getTime() / 1000) : null
  const maxQuery   = byQuery[0]?.n  || 1
  const maxDomain  = byDomain[0]?.n || 1
  const isFiltered = !!(filterChannel || filterSentiment || filterSearch || selectedKws.length || selectedDomains.length)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--bm-text-primary)', marginBottom: 3 }}>Brand Mentions</h3>
          <p style={{ fontSize: 12.5, color: 'var(--bm-text-muted)' }}>Unified feed — last {periodDays} days.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {lastSyncTs && (
            <span style={{ fontSize: 11, color: 'var(--bm-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={11} /> {timeAgo(lastSyncTs)}
            </span>
          )}
          <button onClick={onRefresh} disabled={refreshing} style={{
            display: 'flex', alignItems: 'center', gap: 7, padding: '9px 16px',
            borderRadius: 9, border: 'none', background: 'var(--bm-accent)', color: '#fff',
            fontSize: 13, fontWeight: 600, cursor: refreshing ? 'not-allowed' : 'pointer', opacity: refreshing ? 0.7 : 1,
          }}>
            {refreshing
              ? <><Loader2 size={13} style={{ animation: 'bm-spin 0.7s linear infinite' }} />Syncing…</>
              : <><RefreshCw size={13} />Sync Now</>}
          </button>
        </div>
      </div>

      {/* Engine errors */}
      {errors.length > 0 && (
        <div style={{ padding: '10px 14px', borderRadius: 9, background: 'var(--bm-negative-bg)', border: '1px solid var(--bm-negative-border)', color: 'var(--bm-negative)', fontSize: 12.5, display: 'flex', gap: 8 }}>
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{errors.length} engine{errors.length > 1 ? 's' : ''} had errors: {errors.map(e => e.engine).join(', ')}.</span>
        </div>
      )}

      {/* Summary stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
        {[
          { label: 'Total Mentions', value: mentions.length,       color: 'var(--bm-text-primary)' },
          { label: 'Positive',       value: sentMap.positive || 0, color: '#10b981' },
          { label: 'Neutral',        value: sentMap.neutral  || 0, color: '#6b7280' },
          { label: 'Negative',       value: sentMap.negative || 0, color: '#ef4444' },
        ].map(s => (
          <div key={s.label} style={{ padding: '13px 14px', borderRadius: 10, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)' }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--bm-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Sentiment bar */}
      {totalSent > 0 && (
        <div style={{ borderRadius: 10, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)', padding: '12px 16px' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--bm-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Sentiment mix</div>
          <div style={{ display: 'flex', height: 8, borderRadius: 99, overflow: 'hidden', gap: 1 }}>
            {['positive','neutral','negative'].map(s => {
              const pct = Math.round(((sentMap[s] || 0) / totalSent) * 100)
              if (!pct) return null
              return <div key={s} style={{ width: pct + '%', background: SENT_META[s].color, transition: 'width 0.4s ease' }} />
            })}
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 7 }}>
            {[['positive', Heart], ['neutral', Minus], ['negative', Frown]].map(([s, Ic]) => {
              const pct = totalSent > 0 ? Math.round(((sentMap[s] || 0) / totalSent) * 100) : 0
              return (
                <span key={s} style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4, color: SENT_META[s].color }}>
                  <Ic size={11} /> {pct}%
                </span>
              )
            })}
          </div>
        </div>
      )}

      {/* Keyword volume */}
      {byQuery.length > 0 && (
        <div style={{ borderRadius: 10, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)', overflow: 'hidden' }}>
          <button onClick={() => setShowKwVol(v => !v)}
            style={{ width: '100%', padding: '12px 16px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left' }}>
            <Tag size={13} style={{ color: 'var(--bm-accent)' }} />
            <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--bm-text-primary)', flex: 1 }}>Keyword volume</span>
            <span style={{ fontSize: 11, color: 'var(--bm-text-muted)' }}>{byQuery.length} keyword{byQuery.length !== 1 ? 's' : ''}</span>
            {showKwVol ? <ChevronUp size={13} style={{ color: 'var(--bm-text-muted)' }} /> : <ChevronDown size={13} style={{ color: 'var(--bm-text-muted)' }} />}
          </button>
          {showKwVol && (
            <div style={{ borderTop: '1px solid var(--bm-border)', padding: '4px 16px 12px' }}>
              {byQuery.map((q, i) => (
                <VolumeBar key={q.query} label={q.query} value={q.n} max={maxQuery} color={KEYWORD_COLORS[i % KEYWORD_COLORS.length]} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Domain citation volume */}
      {byDomain.length > 0 && (
        <div style={{ borderRadius: 10, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)', overflow: 'hidden' }}>
          <button onClick={() => setShowDomVol(v => !v)}
            style={{ width: '100%', padding: '12px 16px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left' }}>
            <Link2 size={13} style={{ color: '#10b981' }} />
            <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--bm-text-primary)', flex: 1 }}>Domain citation volume</span>
            <span style={{ fontSize: 11, color: 'var(--bm-text-muted)' }}>{byDomain.length} domain{byDomain.length !== 1 ? 's' : ''}</span>
            {showDomVol ? <ChevronUp size={13} style={{ color: 'var(--bm-text-muted)' }} /> : <ChevronDown size={13} style={{ color: 'var(--bm-text-muted)' }} />}
          </button>
          {showDomVol && (
            <div style={{ borderTop: '1px solid var(--bm-border)', padding: '4px 16px 12px' }}>
              {byDomain.map(d => (
                <VolumeBar key={d.domain} label={d.domain} value={d.n} max={maxDomain} color="#10b981" />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Trend */}
      {trend.length > 1 && (
        <div style={{ borderRadius: 10, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)', padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <TrendingUp size={13} style={{ color: 'var(--bm-accent)' }} />
            <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--bm-text-primary)' }}>{periodDays}-Day Mention Volume</span>
            <span style={{ fontSize: 11, color: 'var(--bm-text-muted)', marginLeft: 'auto' }}>{trend.reduce((a, t) => a + t.n, 0)} total</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
            {trend.map(t => {
              const max = Math.max(...trend.map(x => x.n), 1)
              const pct = Math.round((t.n / max) * 100)
              return (
                <div key={t.day} title={formatDay(t.day) + ': ' + t.n}
                  style={{ flex: 1, background: 'var(--bm-accent)', opacity: 0.2 + (pct / 100) * 0.8,
                    borderRadius: '3px 3px 0 0', height: Math.max(4, pct * 0.5) + 'px', minWidth: 3 }} />
              )
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
            {[trend[0], trend[Math.floor(trend.length / 2)], trend[trend.length - 1]].map(t => (
              <span key={t.day} style={{ fontSize: 10, color: 'var(--bm-text-muted)' }}>{formatDay(t.day)}</span>
            ))}
          </div>
        </div>
      )}

      {/* Keyword filter (pills + AND/OR toggle) */}
      {allKeywords.length > 0 && (
        <div style={{ borderRadius: 10, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)', padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
            <Tag size={13} style={{ color: 'var(--bm-accent)', flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--bm-text-primary)' }}>Filter by keyword</span>
            <div style={{ marginLeft: 'auto', display: 'flex', background: 'var(--bm-bg-raised)', borderRadius: 7, padding: 2, gap: 1 }}>
              {['any','all'].map(m => (
                <button key={m} onClick={() => setKwMode(m)}
                  style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 5, border: 'none', cursor: 'pointer',
                    background: kwMode === m ? 'var(--bm-accent)' : 'transparent',
                    color: kwMode === m ? '#fff' : 'var(--bm-text-muted)' }}>
                  {m === 'any' ? 'Any (OR)' : 'All (AND)'}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {allKeywords.map((kw, i) => {
              const active = selectedKws.includes(kw)
              const color  = KEYWORD_COLORS[i % KEYWORD_COLORS.length]
              const cnt    = byQuery.find(q => q.query === kw)?.n || 0
              return (
                <button key={kw} onClick={() => toggleKw(kw)}
                  style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 11px', borderRadius: 99,
                    border: '1.5px solid ' + (active ? color : 'var(--bm-border)'),
                    background: active ? color + '18' : 'transparent',
                    color: active ? color : 'var(--bm-text-secondary)',
                    fontSize: 12, fontWeight: active ? 700 : 500, cursor: 'pointer', transition: 'all .15s' }}>
                  {kw}{cnt > 0 && <span style={{ fontSize: 11, color: active ? color : 'var(--bm-text-muted)' }}>{cnt}</span>}
                </button>
              )
            })}
            {selectedKws.length > 0 && (
              <button onClick={() => setSelectedKws([])}
                style={{ padding: '5px 11px', borderRadius: 99, border: '1.5px solid var(--bm-border)', background: 'transparent', color: 'var(--bm-text-muted)', fontSize: 12, cursor: 'pointer' }}>
                Clear
              </button>
            )}
          </div>
          {selectedKws.length > 1 && (
            <p style={{ fontSize: 11, color: 'var(--bm-text-muted)', marginTop: 8 }}>
              {kwMode === 'any' ? 'Showing mentions where any selected keyword appears.' : 'Showing mentions where all selected keywords appear in the text.'}
            </p>
          )}
        </div>
      )}

      {/* Domain filter */}
      {monitoredDomains.length > 0 && (
        <div style={{ borderRadius: 10, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)', padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Link2 size={13} style={{ color: '#10b981', flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--bm-text-primary)' }}>Filter by domain</span>
            <span style={{ fontSize: 11, color: 'var(--bm-text-muted)', marginLeft: 4 }}>
              {selectedDomains.length === 0 ? 'All domains' : selectedDomains.length + ' selected'}
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {monitoredDomains.map(d => {
              const active = selectedDomains.includes(d)
              const cnt    = byDomain.find(x => x.domain === d)?.n || 0
              return (
                <button key={d} onClick={() => toggleDomain(d)}
                  style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 11px', borderRadius: 99,
                    border: '1.5px solid ' + (active ? '#10b981' : 'var(--bm-border)'),
                    background: active ? '#10b98118' : 'transparent',
                    color: active ? '#10b981' : 'var(--bm-text-secondary)',
                    fontSize: 12, fontWeight: active ? 700 : 500, cursor: 'pointer',
                    fontFamily: 'monospace', transition: 'all .15s' }}>
                  {d}{cnt > 0 && <span style={{ fontSize: 11, color: active ? '#10b981' : 'var(--bm-text-muted)' }}>{cnt}</span>}
                </button>
              )
            })}
            {selectedDomains.length > 0 && (
              <button onClick={() => setSelectedDomains([])}
                style={{ padding: '5px 11px', borderRadius: 99, border: '1.5px solid var(--bm-border)', background: 'transparent', color: 'var(--bm-text-muted)', fontSize: 12, cursor: 'pointer' }}>
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {/* Search + channel/sentiment dropdowns */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--bm-text-muted)', pointerEvents: 'none' }} />
          <input value={filterSearch} onChange={e => setFilterSearch(e.target.value)}
            placeholder="Search mentions…"
            style={{ width: '100%', padding: '8px 10px 8px 30px', borderRadius: 8, border: '1px solid var(--bm-border)',
              background: 'var(--bm-bg-raised)', color: 'var(--bm-text-primary)', fontSize: 12.5, boxSizing: 'border-box' }} />
        </div>

        {/* Channel dropdown */}
        <div style={{ position: 'relative' }}>
          <select value={filterChannel} onChange={e => setFilterChannel(e.target.value)}
            style={{ padding: '8px 28px 8px 12px', borderRadius: 8, border: '1px solid var(--bm-border)',
              background: 'var(--bm-bg-surface)', color: filterChannel ? 'var(--bm-accent)' : 'var(--bm-text-secondary)',
              fontSize: 12, fontWeight: filterChannel ? 600 : 400, cursor: 'pointer', appearance: 'none', WebkitAppearance: 'none' }}>
            <option value="">All channels</option>
            {channels.map(c => {
              const m = CHANNEL_META[c.channel] || { label: c.channel }
              return <option key={c.channel} value={c.channel}>{m.label} ({c.n})</option>
            })}
          </select>
          <ChevronDown size={12} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--bm-text-muted)', pointerEvents: 'none' }} />
        </div>

        {/* Sentiment dropdown */}
        <div style={{ position: 'relative' }}>
          <select value={filterSentiment} onChange={e => setFilterSentiment(e.target.value)}
            style={{ padding: '8px 28px 8px 12px', borderRadius: 8, border: '1px solid var(--bm-border)',
              background: 'var(--bm-bg-surface)', color: filterSentiment ? SENT_META[filterSentiment]?.color : 'var(--bm-text-secondary)',
              fontSize: 12, fontWeight: filterSentiment ? 600 : 400, cursor: 'pointer', appearance: 'none', WebkitAppearance: 'none' }}>
            <option value="">All sentiments</option>
            <option value="positive">Positive ({sentMap.positive || 0})</option>
            <option value="neutral">Neutral ({sentMap.neutral || 0})</option>
            <option value="negative">Negative ({sentMap.negative || 0})</option>
          </select>
          <ChevronDown size={12} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--bm-text-muted)', pointerEvents: 'none' }} />
        </div>

        {isFiltered && (
          <button onClick={() => { setFilterChannel(''); setFilterSentiment(''); setFilterSearch(''); setSelectedKws([]); setSelectedDomains([]) }}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--bm-border)', background: 'transparent', color: 'var(--bm-text-muted)', fontSize: 12, cursor: 'pointer' }}>
            Clear all
          </button>
        )}
      </div>

      {isFiltered && (
        <p style={{ fontSize: 12, color: 'var(--bm-text-muted)' }}>{filtered.length} of {mentions.length} mentions</p>
      )}

      {/* Mentions feed */}
      {filtered.length === 0 ? (
        <div style={{ padding: '40px 24px', textAlign: 'center', borderRadius: 12, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)' }}>
          <Radio size={28} style={{ color: 'var(--bm-text-muted)', display: 'block', margin: '0 auto 12px' }} />
          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--bm-text-primary)', marginBottom: 4 }}>No mentions found</p>
          <p style={{ fontSize: 12, color: 'var(--bm-text-muted)', maxWidth: 360, margin: '0 auto', lineHeight: 1.6 }}>
            {mentions.length === 0
              ? 'Click Sync Now to fetch mentions from Reddit, Hacker News, GDELT and connected news APIs.'
              : 'No results match your current filters.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map(m => {
            const sent  = SENT_META[m.sentiment] || SENT_META.neutral
            const ch    = CHANNEL_META[m.channel] || { label: m.channel, Icon: Globe, color: '#888' }
            const ChIc  = ch.Icon
            const isExp = expandedId === m.id
            const kwIdx = allKeywords.indexOf(m.matched_query)
            const kwColor = kwIdx >= 0 ? KEYWORD_COLORS[kwIdx % KEYWORD_COLORS.length] : null
            return (
              <div key={m.id} style={{ borderRadius: 12, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)', overflow: 'hidden' }}>
                <div style={{ padding: '13px 16px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: sent.color, flexShrink: 0, marginTop: 5 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 5 }}>
                      <a href={m.url} target="_blank" rel="noopener noreferrer"
                        style={{ fontSize: 13, fontWeight: 600, color: 'var(--bm-text-primary)', textDecoration: 'none', lineHeight: 1.4, flex: 1 }}>
                        {m.title || m.url}
                      </a>
                      <a href={m.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--bm-text-muted)', flexShrink: 0, marginTop: 2 }}>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4, color: ch.color }}>
                        <ChIc size={11} />{m.source_name}
                      </span>
                      {m.author && <span style={{ fontSize: 11, color: 'var(--bm-text-muted)' }}>by {m.author}</span>}
                      <span style={{ fontSize: 11, color: 'var(--bm-text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Clock size={10} />{timeAgo(m.published_at)}
                      </span>
                      {m.reach != null && m.reach > 0 && (
                        <span style={{ fontSize: 11, color: 'var(--bm-text-muted)' }}>↑ {m.reach.toLocaleString()}</span>
                      )}
                      {m.matched_query && m.matched_query !== brandName && kwColor && (
                        <span style={{ fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 20,
                          background: kwColor + '18', color: kwColor, border: '1px solid ' + kwColor + '44' }}>
                          {m.matched_query}
                        </span>
                      )}
                      {m.matched_domain && (
                        <span style={{ fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 20,
                          background: '#f0fdf4', color: '#10b981', border: '1px solid #bbf7d0', fontFamily: 'monospace' }}>
                          {m.matched_domain}
                        </span>
                      )}
                      <span style={{ fontSize: 10.5, fontWeight: 600, padding: '2px 7px', borderRadius: 20,
                        background: sent.bg, color: sent.color, border: '1px solid ' + sent.border, marginLeft: 'auto' }}>
                        {sent.label}
                      </span>
                    </div>
                  </div>
                  {m.snippet && (
                    <button onClick={() => setExpandedId(isExp ? null : m.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--bm-text-muted)', flexShrink: 0, padding: 0, marginTop: 2 }}>
                      {isExp ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  )}
                </div>
                {isExp && m.snippet && (
                  <div style={{ borderTop: '1px solid var(--bm-border)', padding: '10px 16px 12px', fontSize: 12.5,
                    color: 'var(--bm-text-secondary)', lineHeight: 1.65, background: 'var(--bm-bg-raised)',
                    borderLeft: '3px solid ' + sent.color }}>
                    {m.snippet}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Top sources */}
      {topSources.length > 0 && (
        <div style={{ borderRadius: 12, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)', overflow: 'hidden' }}>
          <button onClick={() => setShowSources(v => !v)}
            style={{ width: '100%', padding: '13px 16px', background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left' }}>
            <BarChart2 size={13} style={{ color: 'var(--bm-accent)' }} />
            <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--bm-text-primary)', flex: 1 }}>Top sources</span>
            {showSources ? <ChevronUp size={13} style={{ color: 'var(--bm-text-muted)' }} /> : <ChevronDown size={13} style={{ color: 'var(--bm-text-muted)' }} />}
          </button>
          {showSources && (
            <div style={{ borderTop: '1px solid var(--bm-border)', padding: '8px 0' }}>
              {topSources.map((s, i) => {
                const maxN = topSources[0].n
                const pct  = Math.round((s.n / maxN) * 100)
                return (
                  <div key={s.source_name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 16px' }}>
                    <span style={{ fontSize: 11, color: 'var(--bm-text-muted)', width: 16, textAlign: 'right', flexShrink: 0 }}>{i + 1}</span>
                    <span style={{ fontSize: 12.5, color: 'var(--bm-text-primary)', flex: 1 }}>{s.source_name}</span>
                    <div style={{ width: 80, height: 5, background: 'var(--bm-bg-raised)', borderRadius: 99, overflow: 'hidden', flexShrink: 0 }}>
                      <div style={{ width: pct + '%', height: '100%', background: 'var(--bm-accent)', borderRadius: 99 }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--bm-text-secondary)', width: 28, textAlign: 'right', flexShrink: 0 }}>{s.n}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      <style>{`@keyframes bm-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
