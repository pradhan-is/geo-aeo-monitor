/**
 * Brand Monitor — web app page
 * Stateless: no auth, no DB. Config + results cached in localStorage.
 */

import Head from 'next/head'
import { useState, useEffect, useRef } from 'react'
import {
  Plus, X, Radio, Loader2, RefreshCw,
  Cpu, Bot, Search, Zap, Check, ChevronDown, ExternalLink,
  Download, Upload,
} from 'lucide-react'
import BrandMentions from '../../components/brand-monitor/BrandMentions'
import GeoAnalysis   from '../../components/brand-monitor/GeoAnalysis'
import AiProbes      from '../../components/brand-monitor/AiProbes'
import SerpResults   from '../../components/brand-monitor/SerpResults'
import Playbook      from '../../components/brand-monitor/Playbook'

const BM_VARS = `
  :root {
    --bm-accent:          #1a73e8;
    --bm-bg-surface:      #ffffff;
    --bm-bg-raised:       #f8f9fa;
    --bm-border:          #e8eaed;
    --bm-border-mid:      #dadce0;
    --bm-text-primary:    #202124;
    --bm-text-secondary:  #5f6368;
    --bm-text-muted:      #80868b;
    --bm-negative:        #dc2626;
    --bm-negative-bg:     #fef2f2;
    --bm-negative-border: #fecaca;
  }
  @keyframes bm-spin    { to { transform: rotate(360deg); } }
  @keyframes bm-pulse   { 0%,100%{opacity:1} 50%{opacity:0.4} }
  @keyframes bm-shimmer { 0%{opacity:1} 50%{opacity:0.4} 100%{opacity:1} }
`

// ── Export helpers ───────────────────────────────────────────────────────────
function dlJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

function dlCsv(rows, headers, filename) {
  const esc  = v => { const s = String(v ?? ''); return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g,'""')}"` : s }
  const lines = [headers.join(','), ...rows.map(r => headers.map(h => esc(r[h])).join(','))]
  const blob  = new Blob([lines.join('\n')], { type: 'text/csv' })
  const url   = URL.createObjectURL(blob)
  const a     = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

function ExportBar({ children }) {
  return (
    <div className="flex items-center gap-2 flex-wrap pt-3 mt-3 border-t border-edge">
      <span className="text-2xs font-semibold uppercase tracking-[0.07em] text-ink-3 mr-1">Export</span>
      {children}
    </div>
  )
}

function ExportBtn({ label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1 text-2xs font-medium text-ink-2 border border-edge-dark bg-surface-alt hover:bg-white hover:text-ink px-2.5 py-1 rounded-md transition-colors"
    >
      <Download size={10} />{label}
    </button>
  )
}

const TABS = [
  { id: 'mentions',  label: 'Mentions',     icon: Radio },
  { id: 'geo',       label: 'GEO Analysis', icon: Cpu },
  { id: 'ai-probes', label: 'AI Probes',    icon: Bot },
  { id: 'serp',      label: 'SERP',         icon: Search },
  { id: 'playbook',  label: 'Playbook',     icon: Zap },
]

// Inline key input — used per-tab for relevant keys only
function KeyField({ label, keyName, keys, onUpdate, link, placeholder = '••••••••••••••••', type = 'password' }) {
  const val   = keys[keyName] || ''
  const isSet = val.trim().length > 0
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1">
        <label className="text-2xs font-semibold text-ink-3 uppercase tracking-[0.07em]">{label}</label>
        {isSet && <Check size={9} className="text-green-500 shrink-0" />}
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-0.5 text-2xs text-accent hover:underline shrink-0">
            Get key <ExternalLink size={9} />
          </a>
        )}
      </div>
      <input
        type={type}
        value={val}
        onChange={e => onUpdate(keyName, e.target.value)}
        placeholder={placeholder}
        className="w-full border border-edge-dark rounded-lg px-3 py-2 text-sm text-ink placeholder-ink-3 bg-white outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
        style={type === 'password' ? { fontFamily: 'monospace', fontSize: '13px' } : {}}
      />
    </div>
  )
}

// Tag-style search term input — reused across SERP + Mentions tabs
function TermInput({ terms, onAdd, onRemove }) {
  const [input, setInput] = useState('')
  const add = () => {
    const t = input.trim()
    if (!t || terms.includes(t)) return
    onAdd(t); setInput('')
  }
  return (
    <div>
      <div className="flex gap-2 mb-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
          placeholder="Add keyword and press Enter…"
          className="flex-1 border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
        />
        <button onClick={add}
          className="inline-flex items-center gap-1 bg-surface-alt border border-edge-dark text-sm font-medium text-ink-2 px-3 py-2 rounded-lg hover:text-ink hover:border-ink transition-colors">
          <Plus size={13} />
        </button>
      </div>
      {terms.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {terms.map(t => (
            <span key={t} className="inline-flex items-center gap-1 text-xs font-medium text-accent bg-accent/8 border border-accent/20 px-2.5 py-0.5 rounded-full">
              {t}
              <button onClick={() => onRemove(t)} className="text-accent/60 hover:text-accent transition-colors leading-none">
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default function BrandMonitorPage() {
  const [ready,        setReady]        = useState(false)
  const [activeTab,    setActiveTab]    = useState('mentions')

  // Shared config
  const [brandName,    setBrandName]    = useState('')
  const [domain,       setDomain]       = useState('')
  const [searchTerms,  setSearchTerms]  = useState([])

  // GEO-specific config
  const [sitemapUrl,   setSitemapUrl]   = useState('')
  const [maxPages,     setMaxPages]     = useState(25)

  // Keys — managed in state, synced to localStorage
  const [keys,         setKeys]         = useState({})

  // Per-tab data
  const [mentionsData,    setMentionsData]    = useState(null)
  const [mentionsLoading, setMentionsLoading] = useState(false)
  const [mentionsError,   setMentionsError]   = useState(null)
  const [geoData,         setGeoData]         = useState(null)
  const [probesData,      setProbesData]       = useState(null)
  const [serpData,        setSerpData]         = useState(null)

  // Collapsible paid connectors in Mentions tab
  const [showPaidKeys, setShowPaidKeys] = useState(false)

  // Credentials import/export
  const credFileRef    = useRef(null)
  const [credMsg, setCredMsg] = useState(null)

  const exportCreds = () => {
    const clean = Object.fromEntries(Object.entries(keys).filter(([, v]) => String(v).trim()))
    dlJson(clean, 'brand-monitor-credentials.json')
  }

  const importCreds = e => {
    setCredMsg(null)
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        const parsed = JSON.parse(ev.target.result)
        if (typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Expected a JSON object')
        const merged = { ...keys, ...Object.fromEntries(Object.entries(parsed).filter(([, v]) => typeof v === 'string')) }
        setKeys(merged)
        localStorage.setItem('bm_keys', JSON.stringify(merged))
        const count = Object.keys(parsed).length
        setCredMsg(`✓ Imported ${count} key${count !== 1 ? 's' : ''}`)
        setTimeout(() => setCredMsg(null), 3000)
      } catch (err) {
        setCredMsg(`Error: ${err.message}`)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  useEffect(() => {
    try {
      const cfg = JSON.parse(localStorage.getItem('bm_config') || 'null')
      if (cfg) {
        setBrandName(cfg.brandName   || '')
        setDomain(cfg.domain         || '')
        setSearchTerms(cfg.searchTerms || [])
        setSitemapUrl(cfg.sitemapUrl  || '')
        if (cfg.maxPages) setMaxPages(cfg.maxPages)
      }
      const k = JSON.parse(localStorage.getItem('bm_keys') || '{}')
      setKeys(k)
      const res    = JSON.parse(localStorage.getItem('bm_results') || 'null')
      if (res)    setMentionsData(res)
      const geo    = JSON.parse(localStorage.getItem('bm_geo') || 'null')
      if (geo)    setGeoData(geo)
      const probes = JSON.parse(localStorage.getItem('bm_probes') || 'null')
      if (probes) setProbesData(probes)
      const serp   = JSON.parse(localStorage.getItem('bm_serp') || 'null')
      if (serp)   setSerpData(serp)
    } catch {}
    setReady(true)
  }, [])

  const updateKey = (k, v) => {
    const next = { ...keys, [k]: v }
    setKeys(next)
    localStorage.setItem('bm_keys', JSON.stringify(next))
  }

  const persistConfig = (overrides = {}) => {
    const cfg = { brandName: brandName.trim(), domain: domain.trim(), searchTerms, sitemapUrl: sitemapUrl.trim(), maxPages, ...overrides }
    localStorage.setItem('bm_config', JSON.stringify(cfg))
    return cfg
  }

  const fetchMentions = async () => {
    setMentionsLoading(true)
    setMentionsError(null)
    const cfg = persistConfig()
    try {
      const res  = await fetch('/api/brand-mentions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandName: cfg.brandName, domain: cfg.domain, searchTerms: cfg.searchTerms, keys }),
      })
      const data = await res.json()
      if (!res.ok || data.error) throw new Error(data.error || 'Request failed')
      setMentionsData(data)
      localStorage.setItem('bm_results', JSON.stringify(data))
    } catch (e) {
      setMentionsError(e.message)
    } finally {
      setMentionsLoading(false)
    }
  }

  const onGeoResult    = d => { setGeoData(d);    localStorage.setItem('bm_geo',    JSON.stringify(d)) }
  const onProbesResult = d => { setProbesData(d); localStorage.setItem('bm_probes', JSON.stringify(d)) }
  const onSerpResult   = d => { setSerpData(d);   localStorage.setItem('bm_serp',   JSON.stringify(d)) }

  const canFetch = brandName.trim().length >= 2

  if (!ready) return null

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Head>
        <title>Brand Monitor — Santosh Pradhan</title>
        <meta name="description" content="Track brand mentions across news, social, forums and the web." />
        <meta name="robots" content="noindex" />
      </Head>

      <style>{BM_VARS}</style>

      {/* Standalone app header */}
      <header className="border-b border-edge bg-surface">
        <div className="container py-4 flex items-center justify-between">
          <div>
            <span className="section-label">MarTech Tool</span>
            <h1 className="text-xl font-semibold text-ink leading-tight">Brand Monitor</h1>
          </div>
          <p className="text-sm text-ink-2 hidden sm:block max-w-sm leading-relaxed">
            Track mentions, GEO signals, AI engine visibility, and SERP rankings for your brand.
          </p>
        </div>
      </header>

      <div className="container py-8">
        <div className="max-w-4xl">

          {/* Credentials import / export */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xs font-semibold uppercase tracking-[0.07em] text-ink-3">Credentials</span>
            <button
              onClick={() => credFileRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-2 border border-edge-dark bg-surface-alt hover:bg-white hover:text-ink px-3 py-1.5 rounded-lg transition-colors"
            >
              <Upload size={11} />Import JSON
            </button>
            <button
              onClick={exportCreds}
              disabled={Object.keys(keys).length === 0}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-2 border border-edge-dark bg-surface-alt hover:bg-white hover:text-ink px-3 py-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Download size={11} />Export JSON
            </button>
            {credMsg && <span className="text-xs text-ink-2 ml-1">{credMsg}</span>}
            <input ref={credFileRef} type="file" accept=".json,application/json" onChange={importCreds} className="hidden" />
          </div>

          {/* Tab nav */}
          <div className="flex gap-0.5 bg-surface-alt border border-edge rounded-xl p-1 mb-6 overflow-x-auto">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium px-3 py-2.5 rounded-lg whitespace-nowrap transition-all ${
                  activeTab === id
                    ? 'bg-white text-accent shadow-sm border border-edge'
                    : 'text-ink-2 hover:text-ink'
                }`}
              >
                <Icon size={12} />{label}
              </button>
            ))}
          </div>

          {/* ── MENTIONS ─────────────────────────────────────────── */}
          <div style={{ display: activeTab === 'mentions' ? 'block' : 'none' }}>
            <div className="border border-edge rounded-xl p-5 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">
                    Brand Name *
                  </label>
                  <input
                    value={brandName}
                    onChange={e => setBrandName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && canFetch && fetchMentions()}
                    placeholder="e.g. Santosh Pradhan"
                    className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
                  />
                </div>
                <div>
                  <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">
                    Domain <span className="font-normal normal-case tracking-normal">(optional)</span>
                  </label>
                  <input
                    value={domain}
                    onChange={e => setDomain(e.target.value)}
                    placeholder="e.g. pradhan.is"
                    className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
                  />
                </div>
              </div>

              {mentionsError && (
                <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
                  {mentionsError}
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <button
                  onClick={fetchMentions}
                  disabled={mentionsLoading || !canFetch}
                  className="inline-flex items-center gap-2 bg-accent text-white text-sm font-medium px-5 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {mentionsLoading
                    ? <><Loader2 size={13} style={{ animation: 'bm-spin 0.7s linear infinite' }} />Fetching…</>
                    : mentionsData ? <><RefreshCw size={13} />Sync Again</> : 'Fetch Mentions'
                  }
                </button>
                {mentionsData && !mentionsLoading && (
                  <span className="text-xs text-ink-3">Last synced {new Date(mentionsData.syncedAt).toLocaleTimeString()}</span>
                )}
                <span className="text-xs text-ink-3 ml-auto">Reddit, HN &amp; GDELT are free</span>
              </div>

              {/* Mentions export */}
              {mentionsData && (
                <ExportBar>
                  <ExportBtn label="JSON" onClick={() => dlJson(mentionsData, `mentions-${brandName.trim() || 'report'}.json`)} />
                  <ExportBtn label="CSV" onClick={() => dlCsv(
                    mentionsData.mentions,
                    ['channel','source_name','title','url','snippet','author','sentiment','published_at','reach'],
                    `mentions-${brandName.trim() || 'report'}.csv`
                  )} />
                </ExportBar>
              )}

              {/* Paid connectors — collapsible */}
              <div className="border-t border-edge pt-3">
                <button
                  onClick={() => setShowPaidKeys(v => !v)}
                  className="inline-flex items-center gap-1.5 text-xs text-ink-2 hover:text-ink transition-colors"
                >
                  <ChevronDown size={12} style={{ transform: showPaidKeys ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s' }} />
                  {showPaidKeys ? 'Hide' : 'Add'} paid news &amp; social connectors
                </button>
                {showPaidKeys && (
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <KeyField label="NewsAPI"         keyName="newsapi"              keys={keys} onUpdate={updateKey} link="https://newsapi.org/register" />
                    <KeyField label="Currents API"    keyName="currentsapi"          keys={keys} onUpdate={updateKey} link="https://currentsapi.services/en/register" />
                    <KeyField label="TheNewsAPI"      keyName="thenewsapi"           keys={keys} onUpdate={updateKey} link="https://www.thenewsapi.com/register" />
                    <KeyField label="Brand24"         keyName="brand24"              keys={keys} onUpdate={updateKey} link="https://brand24.com" />
                    <KeyField label="Mention Token"   keyName="mention_token"        keys={keys} onUpdate={updateKey} link="https://app.mention.com" />
                    <KeyField label="Mention Acct ID" keyName="mention_account_id"   keys={keys} onUpdate={updateKey} type="text" placeholder="Account ID" />
                    <KeyField label="Brandwatch"      keyName="brandwatch_token"     keys={keys} onUpdate={updateKey} link="https://www.brandwatch.com" />
                    <KeyField label="Brandwatch Proj" keyName="brandwatch_project_id"keys={keys} onUpdate={updateKey} type="text" placeholder="Project ID" />
                    <KeyField label="Meltwater"       keyName="meltwater"            keys={keys} onUpdate={updateKey} link="https://www.meltwater.com" />
                    <KeyField label="Cision"          keyName="cision"               keys={keys} onUpdate={updateKey} link="https://www.cision.com" />
                    <KeyField label="Reddit Subreddit"keyName="reddit_subreddit"     keys={keys} onUpdate={updateKey} type="text" placeholder="e.g. marketing" />
                  </div>
                )}
              </div>
            </div>

            {mentionsData ? (
              <BrandMentions
                data={mentionsData}
                brandName={brandName.trim()}
                onRefresh={fetchMentions}
                refreshing={mentionsLoading}
              />
            ) : !mentionsLoading ? (
              <div className="border border-dashed border-edge-dark rounded-xl p-14 text-center">
                <Radio size={28} className="text-ink-3 mx-auto mb-3 opacity-40" />
                <p className="text-sm font-semibold text-ink mb-1.5">Start monitoring your brand</p>
                <p className="text-sm text-ink-2 max-w-sm mx-auto leading-relaxed">
                  Enter your brand name above and click <strong>Fetch Mentions</strong>.
                  Reddit, Hacker News and GDELT run for free — no keys needed.
                </p>
              </div>
            ) : null}
          </div>

          {/* ── GEO ANALYSIS ─────────────────────────────────────── */}
          <div style={{ display: activeTab === 'geo' ? 'block' : 'none' }}>
            <div className="border border-edge rounded-xl p-5 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">
                    Domain to scan *
                  </label>
                  <input
                    value={domain}
                    onChange={e => setDomain(e.target.value)}
                    placeholder="e.g. pradhan.is"
                    className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
                  />
                </div>
                <KeyField
                  label="Firecrawl API Key"
                  keyName="firecrawl"
                  keys={keys}
                  onUpdate={updateKey}
                  link="https://www.firecrawl.dev"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">
                    Sitemap URL <span className="font-normal normal-case tracking-normal text-ink-3">(optional — overrides auto-discovery)</span>
                  </label>
                  <input
                    type="url"
                    value={sitemapUrl}
                    onChange={e => setSitemapUrl(e.target.value)}
                    placeholder="https://example.com/sitemap.xml"
                    className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
                    style={{ fontFamily: 'monospace', fontSize: '12px' }}
                  />
                </div>
                <div>
                  <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">
                    Max pages to scan <span className="font-normal normal-case tracking-normal text-ink-3">(limits Firecrawl credits)</span>
                  </label>
                  <select
                    value={maxPages}
                    onChange={e => setMaxPages(Number(e.target.value))}
                    className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink bg-white outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
                  >
                    <option value={5}>5 pages — quick test</option>
                    <option value={10}>10 pages — lightweight</option>
                    <option value={25}>25 pages — standard</option>
                    <option value={50}>50 pages — full scan</option>
                  </select>
                </div>
              </div>
              {geoData && (
                <ExportBar>
                  <ExportBtn label="JSON" onClick={() => dlJson(geoData, `geo-analysis-${domain.trim() || 'report'}.json`)} />
                  <ExportBtn label="CSV (pages)" onClick={() => dlCsv(
                    [...(geoData.optimized || []), ...(geoData.needsWork || [])],
                    ['url','score','title'],
                    `geo-pages-${domain.trim() || 'report'}.csv`
                  )} />
                </ExportBar>
              )}
            </div>
            <GeoAnalysis
              domain={domain.trim()}
              sitemapUrl={sitemapUrl.trim()}
              maxPages={maxPages}
              keys={keys}
              cachedData={geoData}
              onResult={onGeoResult}
            />
          </div>

          {/* ── AI PROBES ─────────────────────────────────────────── */}
          <div style={{ display: activeTab === 'ai-probes' ? 'block' : 'none' }}>
            <div className="border border-edge rounded-xl p-5 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">
                    Brand Name *
                  </label>
                  <input
                    value={brandName}
                    onChange={e => setBrandName(e.target.value)}
                    placeholder="e.g. Santosh Pradhan"
                    className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
                  />
                </div>
                <div>
                  <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">
                    Domain <span className="font-normal normal-case tracking-normal">(optional)</span>
                  </label>
                  <input
                    value={domain}
                    onChange={e => setDomain(e.target.value)}
                    placeholder="e.g. pradhan.is"
                    className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
                  />
                </div>
              </div>
              <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 mb-2">AI Engine Keys</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <KeyField label="Perplexity" keyName="perplexity" keys={keys} onUpdate={updateKey} link="https://www.perplexity.ai/settings/api" />
                <KeyField label="OpenAI"     keyName="openai"     keys={keys} onUpdate={updateKey} link="https://platform.openai.com/api-keys" />
                <KeyField label="Anthropic"  keyName="anthropic"  keys={keys} onUpdate={updateKey} link="https://console.anthropic.com/settings/keys" />
                <KeyField label="Gemini"     keyName="gemini"     keys={keys} onUpdate={updateKey} link="https://makersuite.google.com/app/apikey" />
              </div>
              {probesData && (
                <ExportBar>
                  <ExportBtn label="JSON" onClick={() => dlJson(probesData, `ai-probes-${brandName.trim() || 'report'}.json`)} />
                  <ExportBtn label="CSV" onClick={() => dlCsv(
                    probesData.results || [],
                    ['engine','probeType','brandMentioned','brandRank','sentiment','domainCited','query'],
                    `ai-probes-${brandName.trim() || 'report'}.csv`
                  )} />
                </ExportBar>
              )}
            </div>
            <AiProbes
              brandName={brandName.trim()}
              domain={domain.trim()}
              searchTerms={searchTerms}
              keys={keys}
              cachedData={probesData}
              onResult={onProbesResult}
            />
          </div>

          {/* ── SERP ─────────────────────────────────────────────── */}
          <div style={{ display: activeTab === 'serp' ? 'block' : 'none' }}>
            <div className="border border-edge rounded-xl p-5 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">
                    Search Terms
                  </label>
                  <TermInput
                    terms={searchTerms}
                    onAdd={t => setSearchTerms(prev => [...prev, t])}
                    onRemove={t => setSearchTerms(prev => prev.filter(x => x !== t))}
                  />
                </div>
                <KeyField
                  label="SearchAPI.io Key"
                  keyName="searchapi"
                  keys={keys}
                  onUpdate={updateKey}
                  link="https://www.searchapi.io"
                />
              </div>
              {serpData && (
                <ExportBar>
                  <ExportBtn label="JSON" onClick={() => dlJson(serpData, `serp-${brandName.trim() || 'report'}.json`)} />
                  <ExportBtn label="CSV" onClick={() => dlCsv(
                    serpData.results || [],
                    ['searchTerm','position','title','link','displayedLink','snippet'],
                    `serp-${brandName.trim() || 'report'}.csv`
                  )} />
                </ExportBar>
              )}
            </div>
            <SerpResults
              brandName={brandName.trim()}
              searchTerms={searchTerms}
              keys={keys}
              cachedData={serpData}
              onResult={onSerpResult}
            />
          </div>

          {/* ── PLAYBOOK ─────────────────────────────────────────── */}
          <div style={{ display: activeTab === 'playbook' ? 'block' : 'none' }}>
            {geoData && (
              <div className="border border-edge rounded-xl px-5 py-3 mb-4">
                <ExportBar>
                  <ExportBtn label="Export Playbook JSON" onClick={() => dlJson({ brandName: brandName.trim(), generatedAt: new Date().toISOString(), geoData }, `playbook-${brandName.trim() || 'report'}.json`)} />
                </ExportBar>
              </div>
            )}
            <Playbook geoData={geoData} brandName={brandName.trim()} />
          </div>

        </div>
      </div>

      {/* Credits */}
      <div className="border-t border-edge mt-10 py-5">
        <div className="container">
          <p className="text-2xs text-ink-3 text-center">
            Built by{' '}
            <a
              href="https://pradhan.is"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline font-medium"
            >
              Santosh Pradhan
            </a>
            {' '}· MarTech Solutions Architect, Munich
          </p>
        </div>
      </div>
    </div>
  )
}

BrandMonitorPage.getLayout = page => page
