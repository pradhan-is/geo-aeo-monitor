import { useState, useMemo } from 'react'
import {
  Radio, Loader2, RefreshCw, AlertCircle, ExternalLink, Clock,
  TrendingUp, MessageSquare, Newspaper, Globe, Users, Search,
  ChevronDown, ChevronUp, Filter, BarChart2, Heart, Frown, Minus,
} from 'lucide-react'

const CHANNEL_META = {
  news:   { label: 'News',    icon: <Newspaper size={12} />, color: '#1a73e8' },
  social: { label: 'Social',  icon: <Users size={12} />,     color: '#10b981' },
  forum:  { label: 'Forums',  icon: <MessageSquare size={12} />, color: '#f59e0b' },
  web:    { label: 'Web',     icon: <Globe size={12} />,     color: '#8b5cf6' },
  search: { label: 'Search',  icon: <Search size={12} />,    color: '#0ea5e9' },
}

const SENT_META = {
  positive: { label: 'Positive', color: '#10b981', bg: '#f0fdf4', border: '#bbf7d0', icon: <Heart size={11} /> },
  neutral:  { label: 'Neutral',  color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb', icon: <Minus size={11} /> },
  negative: { label: 'Negative', color: '#ef4444', bg: '#fef2f2', border: '#fecaca', icon: <Frown size={11} /> },
}

function timeAgo(ts) {
  const diff = Date.now() - ts * 1000
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function formatDay(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/**
 * Props:
 *   data      — { mentions, analytics: { channels, sentiments, trend, topSources }, errors, syncedAt }
 *   brandName — string
 *   onRefresh — () => void
 *   refreshing — boolean
 */
export default function BrandMentions({ data, brandName, onRefresh, refreshing }) {
  const { mentions = [], analytics = {}, errors = [], syncedAt } = data || {}
  const { channels = [], sentiments = [], trend = [], topSources = [] } = analytics

  const [filterChannel,   setFilterChannel]   = useState('')
  const [filterSentiment, setFilterSentiment] = useState('')
  const [filterSearch,    setFilterSearch]    = useState('')
  const [showFilters,     setShowFilters]     = useState(false)
  const [expandedId,      setExpandedId]      = useState(null)
  const [showSources,     setShowSources]     = useState(false)

  const filtered = useMemo(() => {
    let list = mentions
    if (filterChannel)   list = list.filter(m => m.channel === filterChannel)
    if (filterSentiment) list = list.filter(m => m.sentiment === filterSentiment)
    if (filterSearch) {
      const q = filterSearch.toLowerCase()
      list = list.filter(m => (m.title + m.snippet + m.source_name + m.author).toLowerCase().includes(q))
    }
    return list
  }, [mentions, filterChannel, filterSentiment, filterSearch])

  const sentMap = useMemo(() => Object.fromEntries(sentiments.map(s => [s.sentiment, s.n])), [sentiments])
  const totalSent = (sentMap.positive || 0) + (sentMap.neutral || 0) + (sentMap.negative || 0)
  const lastSyncTs = syncedAt ? Math.floor(new Date(syncedAt).getTime() / 1000) : null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--bm-text-primary)', marginBottom: 3 }}>Brand Mentions</h3>
          <p style={{ fontSize: 12.5, color: 'var(--bm-text-muted)' }}>
            Unified feed from news, social, forums and web — tracking every mention of your brand across channels.
          </p>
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
            fontSize: 13, fontWeight: 600, cursor: refreshing ? 'not-allowed' : 'pointer', opacity: refreshing ? 0.7 : 1
          }}>
            {refreshing
              ? <><Loader2 size={13} style={{ animation: 'bm-spin 0.7s linear infinite' }} />Syncing…</>
              : <><RefreshCw size={13} />Sync Now</>
            }
          </button>
        </div>
      </div>

      {/* Engine errors */}
      {errors.length > 0 && (
        <div style={{ padding: '10px 14px', borderRadius: 9, background: 'var(--bm-negative-bg)', border: '1px solid var(--bm-negative-border)', color: 'var(--bm-negative)', fontSize: 12.5, display: 'flex', gap: 8 }}>
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{errors.length} engine{errors.length > 1 ? 's' : ''} had errors: {errors.map(e => e.engine).join(', ')}. Free engines (Reddit, HN, GDELT) may have rate-limited.</span>
        </div>
      )}

      {/* Summary stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
        {[
          { label: 'Total Mentions', value: mentions.length, color: 'var(--bm-text-primary)' },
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
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--bm-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Sentiment Mix</div>
          <div style={{ display: 'flex', height: 8, borderRadius: 99, overflow: 'hidden', gap: 1 }}>
            {['positive', 'neutral', 'negative'].map(s => {
              const pct = Math.round(((sentMap[s] || 0) / totalSent) * 100)
              if (!pct) return null
              return <div key={s} style={{ width: `${pct}%`, background: SENT_META[s].color, transition: 'width 0.4s ease' }} />
            })}
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 7 }}>
            {['positive', 'neutral', 'negative'].map(s => {
              const pct = totalSent > 0 ? Math.round(((sentMap[s] || 0) / totalSent) * 100) : 0
              return (
                <span key={s} style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4, color: SENT_META[s].color }}>
                  {SENT_META[s].icon} {pct}%
                </span>
              )
            })}
          </div>
        </div>
      )}

      {/* Channel filter pills */}
      {channels.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {channels.map(c => {
            const meta = CHANNEL_META[c.channel] || { label: c.channel, icon: <Globe size={12} />, color: '#888' }
            const active = filterChannel === c.channel
            return (
              <button key={c.channel}
                onClick={() => setFilterChannel(active ? '' : c.channel)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 99,
                  border: `1.5px solid ${active ? meta.color : 'var(--bm-border)'}`,
                  background: active ? `${meta.color}18` : 'var(--bm-bg-surface)',
                  color: active ? meta.color : 'var(--bm-text-secondary)',
                  fontSize: 12, fontWeight: active ? 700 : 500, cursor: 'pointer' }}>
                {meta.icon}{meta.label}
                <span style={{ fontSize: 11, color: active ? meta.color : 'var(--bm-text-muted)' }}>{c.n}</span>
              </button>
            )
          })}
          {filterChannel && (
            <button onClick={() => setFilterChannel('')}
              style={{ padding: '6px 12px', borderRadius: 99, border: '1.5px solid var(--bm-border)', background: 'transparent', color: 'var(--bm-text-muted)', fontSize: 12, cursor: 'pointer' }}>
              Clear
            </button>
          )}
        </div>
      )}

      {/* 30-day trend */}
      {trend.length > 1 && (
        <div style={{ borderRadius: 10, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)', padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <TrendingUp size={13} style={{ color: 'var(--bm-accent)' }} />
            <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--bm-text-primary)' }}>30-Day Mention Volume</span>
            <span style={{ fontSize: 11, color: 'var(--bm-text-muted)', marginLeft: 'auto' }}>{trend.reduce((a, t) => a + t.n, 0)} total</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3 }}>
            {trend.map(t => {
              const max = Math.max(...trend.map(x => x.n), 1)
              const pct = Math.round((t.n / max) * 100)
              return (
                <div key={t.day} title={`${formatDay(t.day)}: ${t.n}`}
                  style={{ flex: 1, background: 'var(--bm-accent)', opacity: 0.2 + (pct / 100) * 0.8,
                    borderRadius: '3px 3px 0 0', height: `${Math.max(4, pct * 0.4)}px`, minWidth: 4 }} />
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

      {/* Search + filters */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--bm-text-muted)', pointerEvents: 'none' }} />
          <input value={filterSearch} onChange={e => setFilterSearch(e.target.value)}
            placeholder="Search mentions…"
            style={{ width: '100%', padding: '8px 10px 8px 30px', borderRadius: 8, border: '1px solid var(--bm-border)',
              background: 'var(--bm-bg-raised)', color: 'var(--bm-text-primary)', fontSize: 12.5, boxSizing: 'border-box' }} />
        </div>
        <button onClick={() => setShowFilters(v => !v)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: 8,
            border: '1px solid var(--bm-border)', background: showFilters ? 'var(--bm-bg-raised)' : 'var(--bm-bg-surface)',
            color: 'var(--bm-text-secondary)', fontSize: 12, cursor: 'pointer' }}>
          <Filter size={12} /> Filters {showFilters ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
        </button>
      </div>

      {showFilters && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '10px 14px', borderRadius: 10,
          border: '1px solid var(--bm-border)', background: 'var(--bm-bg-raised)' }}>
          <select value={filterSentiment} onChange={e => setFilterSentiment(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: 7, border: '1px solid var(--bm-border)',
              background: 'var(--bm-bg-surface)', color: 'var(--bm-text-primary)', fontSize: 12 }}>
            <option value="">All sentiments</option>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Negative</option>
          </select>
          <select value={filterChannel} onChange={e => setFilterChannel(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: 7, border: '1px solid var(--bm-border)',
              background: 'var(--bm-bg-surface)', color: 'var(--bm-text-primary)', fontSize: 12 }}>
            <option value="">All channels</option>
            {Object.entries(CHANNEL_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <button onClick={() => { setFilterChannel(''); setFilterSentiment(''); setFilterSearch('') }}
            style={{ padding: '6px 12px', borderRadius: 7, border: '1px solid var(--bm-border)',
              background: 'transparent', color: 'var(--bm-text-muted)', fontSize: 12, cursor: 'pointer' }}>
            Clear
          </button>
        </div>
      )}

      {/* Result count */}
      {(filterChannel || filterSentiment || filterSearch) && (
        <p style={{ fontSize: 12, color: 'var(--bm-text-muted)' }}>
          {filtered.length} of {mentions.length} mentions
        </p>
      )}

      {/* Mentions feed */}
      {filtered.length === 0 ? (
        <div style={{ padding: '40px 24px', textAlign: 'center', borderRadius: 12, border: '1px solid var(--bm-border)', background: 'var(--bm-bg-surface)' }}>
          <Radio size={28} style={{ color: 'var(--bm-text-muted)', display: 'block', margin: '0 auto 12px' }} />
          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--bm-text-primary)', marginBottom: 4 }}>No mentions found</p>
          <p style={{ fontSize: 12, color: 'var(--bm-text-muted)', maxWidth: 360, margin: '0 auto', lineHeight: 1.6 }}>
            {mentions.length === 0
              ? 'Click Sync Now to fetch mentions from Reddit, Hacker News, GDELT and any connected news APIs.'
              : 'No results match your current filters.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map(m => {
            const sent = SENT_META[m.sentiment] || SENT_META.neutral
            const ch   = CHANNEL_META[m.channel] || { label: m.channel, icon: <Globe size={12} />, color: '#888' }
            const isExp = expandedId === m.id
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
                        {ch.icon}{m.source_name}
                      </span>
                      {m.author && <span style={{ fontSize: 11, color: 'var(--bm-text-muted)' }}>by {m.author}</span>}
                      <span style={{ fontSize: 11, color: 'var(--bm-text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Clock size={10} />{timeAgo(m.published_at)}
                      </span>
                      {m.reach != null && m.reach > 0 && (
                        <span style={{ fontSize: 11, color: 'var(--bm-text-muted)' }}>↑ {m.reach.toLocaleString()}</span>
                      )}
                      <span style={{ fontSize: 10.5, fontWeight: 600, padding: '2px 7px', borderRadius: 20,
                        background: sent.bg, color: sent.color, border: `1px solid ${sent.border}`,
                        display: 'flex', alignItems: 'center', gap: 3, marginLeft: 'auto' }}>
                        {sent.icon}{sent.label}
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
                    borderLeft: `3px solid ${sent.color}` }}>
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
            <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--bm-text-primary)', flex: 1 }}>Top Sources</span>
            {showSources ? <ChevronUp size={13} style={{ color: 'var(--bm-text-muted)' }} /> : <ChevronDown size={13} style={{ color: 'var(--bm-text-muted)' }} />}
          </button>
          {showSources && (
            <div style={{ borderTop: '1px solid var(--bm-border)', padding: '8px 0' }}>
              {topSources.map((s, i) => {
                const maxN = topSources[0].n
                const pct = Math.round((s.n / maxN) * 100)
                return (
                  <div key={s.source_name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 16px' }}>
                    <span style={{ fontSize: 11, color: 'var(--bm-text-muted)', width: 16, textAlign: 'right', flexShrink: 0 }}>{i + 1}</span>
                    <span style={{ fontSize: 12.5, color: 'var(--bm-text-primary)', flex: 1 }}>{s.source_name}</span>
                    <div style={{ width: 80, height: 5, background: 'var(--bm-bg-raised)', borderRadius: 99, overflow: 'hidden', flexShrink: 0 }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--bm-accent)', borderRadius: 99 }} />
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
