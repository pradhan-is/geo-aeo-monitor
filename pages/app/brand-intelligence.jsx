/**
 * Brand Intelligence — unified Brand Monitor + GEO Analytics
 *
 * Collect mode  → configure brand, fetch mentions / GEO / AI probes / SERP
 * Analyze mode  → visualise collected data; greyed-out preview when data absent
 *
 * Persists state to localStorage:
 *   bm_config · bm_keys · bm_results · bm_geo · bm_probes · bm_serp · bm_org
 */

import Head   from 'next/head'
import { useRouter } from 'next/router'
import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import {
  AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import {
  Plus, X, Radio, Loader2, RefreshCw,
  Cpu, Bot, Search, Zap, Check, ChevronDown,
  Download, Upload, ExternalLink, Filter,
  TrendingUp, TrendingDown, Users, DollarSign,
  MessageCircle, Link2, FileCheck, Minus,
  Globe, CheckCircle, AlertCircle, Settings,
  Database, ArrowRight, Activity,
  Building2, KeyRound, Copy, Eye, EyeOff, CloudUpload, CloudDownload, Unplug,
} from 'lucide-react'

import BrandMentions from '../../components/brand-monitor/BrandMentions'
import GeoAnalysis   from '../../components/brand-monitor/GeoAnalysis'
import AiProbes      from '../../components/brand-monitor/AiProbes'
import SerpResults   from '../../components/brand-monitor/SerpResults'
import Playbook      from '../../components/brand-monitor/Playbook'

// ── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  accent:    '#1a73e8',
  accentMid: '#4154f1',
  positive:  '#16a34a',
  neutral:   '#f59e0b',
  negative:  '#dc2626',
  purple:    '#7c3aed',
  teal:      '#0d9488',
  muted:     '#80868b',
  border:    '#e8eaed',
}
const BOT_COLOR   = '#1a73e8'
const SERP_COLOR  = '#0d9488'
const BOT_PAL     = ['#1a73e8', '#4154f1', '#7c3aed', '#06b6d4']
const SERP_PAL    = ['#0d9488', '#059669', '#ca8a04']

const BM_VARS = `
  :root {
    --bm-accent:#1a73e8;--bm-bg-surface:#fff;--bm-bg-raised:#f8f9fa;
    --bm-border:#e8eaed;--bm-border-mid:#dadce0;--bm-text-primary:#202124;
    --bm-text-secondary:#5f6368;--bm-text-muted:#80868b;
    --bm-negative:#dc2626;--bm-negative-bg:#fef2f2;--bm-negative-border:#fecaca;
  }
  @keyframes bm-spin{to{transform:rotate(360deg)}}
  @keyframes bm-pulse{0%,100%{opacity:1}50%{opacity:.4}}
`

// ── Fallback dummy data (used as greyed-out preview skeleton) ─────────────────

const D_FUNNEL_DAILY = [
  { date:'Mar 01',chatbot:4, serp:2, revenue:1200 },
  { date:'Mar 10',chatbot:5, serp:8, revenue:3100 },
  { date:'Mar 20',chatbot:9, serp:14,revenue:6200 },
  { date:'Mar 28',chatbot:18,serp:16,revenue:9100 },
]
const D_FUNNEL_TOPICS = [
  { topic:'MarTech Stack Advice',  source:'AI Chatbot',leads:22,revenue:14200,page:'/blog/martech-stack-2025'         },
  { topic:'Adobe CDP Overview',    source:'SERP AI',   leads:17,revenue:10800,page:'/blog/adobe-cdp-guide'            },
  { topic:'Salesforce vs HubSpot', source:'AI Chatbot',leads:14,revenue:9300, page:'/blog/salesforce-marketing-cloud' },
]

const buildSentiment = (n, unit) =>
  Array.from({ length: n }, (_, i) => {
    const posP = 40 + Math.round(Math.sin(i/2)*15 + (i*1.3)%10)
    const neuP = 30 + Math.round(Math.cos(i/3)*8  + (i*0.7)%5)
    const negP = 15 + Math.round(Math.sin(i/4)*6  + (i*0.9)%6)
    const tot  = 28 + Math.round(Math.abs(Math.sin(i))*12 + i*2.5)
    return {
      label:     unit==='days' ? (n-i)+'d' : unit==='weeks' ? 'W'+(n-i) : 'M'+(n-i),
      positive:  posP, neutral: neuP, negative: negP,
      positiveN: Math.round(tot*posP/100),
      neutralN:  Math.round(tot*neuP/100),
      negativeN: Math.round(tot*negP/100),
      totalN:    tot,
    }
  })
const D_SENTIMENT = {
  '7d': buildSentiment(7,'days'), '30d': buildSentiment(10,'days'),
  '12w':buildSentiment(12,'weeks'),'6m':buildSentiment(6,'months'),
}
const SENTIMENT_LABELS = { '7d':'7d','30d':'30d','12w':'12w','6m':'6m' }

const D_CHANNELS = [
  { channel:'reddit.com',           positive:52, neutral:28, negative:20, total:48, positiveN:25, neutralN:13, negativeN:10 },
  { channel:'news.ycombinator.com', positive:61, neutral:24, negative:15, total:31, positiveN:19, neutralN:7,  negativeN:5  },
  { channel:'gdeltproject.org',     positive:38, neutral:41, negative:21, total:27, positiveN:10, neutralN:11, negativeN:6  },
  { channel:'newsapi.org',          positive:44, neutral:35, negative:21, total:19, positiveN:8,  neutralN:7,  negativeN:4  },
]

const D_GROUNDING_TREND = [
  {date:'Mar 01',bot:22,serp:18},{date:'Mar 10',bot:25,serp:31},
  {date:'Mar 20',bot:31,serp:36},{date:'Mar 28',bot:48,serp:39},
]
const D_GROUNDING = [
  {query:'best martech consultant europe',   engine:'ChatGPT',   type:'bot', volume:1240,triggers:48,page:'/blog/martech-stack-2025',cited:true  },
  {query:'adobe experience platform guide',  engine:'Perplexity',type:'bot', volume:890, triggers:31,page:'/blog/adobe-cdp-guide',   cited:true  },
  {query:'salesforce marketing cloud guide', engine:'Google AI', type:'serp',volume:2100,triggers:27,page:'/blog/salesforce-mc',     cited:true  },
  {query:'what is geo optimization',         engine:'ChatGPT',   type:'bot', volume:540, triggers:15,page:'/blog/geo-optimization',  cited:true  },
  {query:'marketing automation practices',   engine:'Bing AI',   type:'serp',volume:3200,triggers:12,page:'/blog/marketing-auto',   cited:false },
]

const D_CIT_TREND = [
  {date:'Mar 01',botCitations:5, serpCitations:3, botRank:4,serpRank:7},
  {date:'Mar 10',botCitations:7, serpCitations:4, botRank:3,serpRank:5},
  {date:'Mar 20',botCitations:14,serpCitations:9, botRank:2,serpRank:3},
  {date:'Mar 28',botCitations:19,serpCitations:12,botRank:1,serpRank:2},
]
const D_CITED_PAGES = [
  {page:'/blog/martech-stack-2025',        engine:'ChatGPT',   type:'bot', citations:24,botRank:1,serpRank:3},
  {page:'/blog/adobe-cdp-guide',           engine:'Perplexity',type:'bot', citations:19,botRank:2,serpRank:5},
  {page:'/blog/salesforce-marketing-cloud',engine:'Google AI', type:'serp',citations:15,botRank:4,serpRank:2},
]
const D_BOT_SHARE  = [{name:'ChatGPT',value:38},{name:'Perplexity',value:34},{name:'Gemini',value:19},{name:'Claude',value:9}]
const D_SERP_SHARE = [{name:'Google AI',value:61},{name:'Bing AI',value:28},{name:'Other',value:11}]

// Dummy SERP term data — mirrors the shape returned by /api/serp-results
const D_SERP_TERMS = [
  {
    searchTerm: 'best martech consultant europe',
    hasAiOverview: true,
    brandRank: 2,
    totalCited: 5,
    citations: [
      { rank:1, title:'MarTech Consultant Guide 2025 — Forrester',    link:'https://forrester.com/martech-guide',        domain:'forrester.com',  isBrand:false, organicPos:3 },
      { rank:2, title:'MarTech Solutions Architect Munich — abc-corp.com',link:'https://www.abc-corp.com/blog/martech-stack-2025',domain:'abc-corp.com',     isBrand:true,  organicPos:1 },
      { rank:3, title:'Top 10 MarTech Consultants — G2',              link:'https://g2.com/martech-consultants',         domain:'g2.com',         isBrand:false, organicPos:5 },
      { rank:4, title:'Adobe Experience Cloud Overview — Adobe',      link:'https://business.adobe.com/products',        domain:'business.adobe.com', isBrand:false, organicPos:null },
      { rank:5, title:'MarTech Alliance Consultants Directory',        link:'https://martechalliance.com/directory',      domain:'martechalliance.com', isBrand:false, organicPos:8 },
    ],
  },
  {
    searchTerm: 'adobe experience platform guide',
    hasAiOverview: true,
    brandRank: 1,
    totalCited: 4,
    citations: [
      { rank:1, title:'Adobe Experience Platform Deep Dive — abc-corp.com',link:'https://www.abc-corp.com/blog/adobe-cdp-guide', domain:'abc-corp.com',   isBrand:true,  organicPos:2 },
      { rank:2, title:'AEP Documentation — Adobe Docs',                  link:'https://experienceleague.adobe.com',       domain:'experienceleague.adobe.com', isBrand:false, organicPos:1 },
      { rank:3, title:'AEP vs CDP Comparison — Gartner',                 link:'https://gartner.com/aep-review',           domain:'gartner.com',  isBrand:false, organicPos:6 },
      { rank:4, title:'AEP Implementation Best Practices — Accenture',   link:'https://accenture.com/aep-guide',          domain:'accenture.com',isBrand:false, organicPos:null },
    ],
  },
  {
    searchTerm: 'salesforce marketing cloud setup',
    hasAiOverview: false,
    brandRank: null,
    totalCited: 0,
    citations: [],
  },
]

const D_OPT_SCORE = [
  {category:'Entity Clarity',   score:82},{category:'FAQ Coverage',     score:64},
  {category:'Schema Markup',    score:91},{category:'Meta Descriptions', score:75},
  {category:'Internal Linking', score:57},{category:'Content Depth',     score:69},
]
const D_PAGE_STATUS = [{name:'Optimized',value:18},{name:'Needs Work',value:9},{name:'Not Started',value:5}]
const D_IMPROVEMENTS = [
  {page:'/blog/martech-stack-2025',         issue:'Missing FAQ schema block',             priority:'high'  },
  {page:'/blog/adobe-cdp-guide',            issue:'Meta description exceeds 155 chars',   priority:'high'  },
  {page:'/blog/salesforce-marketing-cloud', issue:'Internal links < 3',                   priority:'medium'},
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function domainOf(url) {
  if (!url) return 'unknown'
  try { return new URL(url).hostname.replace(/^www\./, '') } catch(_) { return 'unknown' }
}

function tfToDays(tfNum, tfUnit) {
  if (!tfNum || tfNum <= 0) return 0
  if (tfUnit === 'weeks')  return tfNum * 7
  if (tfUnit === 'months') return tfNum * 30
  return tfNum
}

// ── Data transforms: collected API data → chart-ready format ─────────────────

function deriveSentiment(mentionsData, cutoffDays, selChannels) {
  const sentArr = mentionsData?.analytics?.sentiments
  if (!sentArr?.length) return null

  const mentions  = mentionsData?.mentions || []
  const cutoffTs  = cutoffDays > 0 ? (Date.now()/1000 - cutoffDays*86400) : 0
  const hasFilter = selChannels && selChannels.length > 0

  const filtered = mentions.filter(m => {
    if (!m.published_at) return false
    if (cutoffTs && m.published_at < cutoffTs) return false
    if (hasFilter && !selChannels.includes(domainOf(m.url))) return false
    return true
  })

  if (filtered.length > 0) {
    const dayMap = {}
    filtered.forEach(m => {
      const day = new Date(m.published_at * 1000).toISOString().slice(0,10)
      if (!dayMap[day]) dayMap[day] = { positive:0, neutral:0, negative:0 }
      if (m.sentiment && dayMap[day][m.sentiment] !== undefined) dayMap[day][m.sentiment]++
    })
    const days = Object.keys(dayMap).sort()
    if (days.length > 0) {
      return days.map(d => {
        const v = dayMap[d]
        const t = (v.positive+v.neutral+v.negative) || 1
        return {
          label:     new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'2-digit'}),
          positive:  Math.round(v.positive/t*100),
          neutral:   Math.round(v.neutral/t*100),
          negative:  Math.round(v.negative/t*100),
          positiveN: v.positive,
          neutralN:  v.neutral,
          negativeN: v.negative,
          totalN:    t,
        }
      })
    }
  }

  // Fallback: single aggregate snapshot from sentiments totals
  const sentMap = Object.fromEntries(sentArr.map(s => [s.sentiment, s.n]))
  const total   = (sentMap.positive||0)+(sentMap.neutral||0)+(sentMap.negative||0) || 1
  const syncedAt = mentionsData?.syncedAt
  const lbl = syncedAt && !isNaN(new Date(syncedAt))
    ? new Date(syncedAt).toLocaleDateString('en-US',{month:'short',day:'2-digit'})
    : 'Now'
  return [{
    label:     lbl,
    positive:  Math.round((sentMap.positive||0)/total*100),
    neutral:   Math.round((sentMap.neutral||0)/total*100),
    negative:  Math.round((sentMap.negative||0)/total*100),
    positiveN: sentMap.positive||0,
    neutralN:  sentMap.neutral||0,
    negativeN: sentMap.negative||0,
    totalN:    total,
  }]
}

function deriveSentimentChannels(mentionsData, cutoffDays) {
  const mentions = mentionsData?.mentions
  if (!mentions?.length) return null
  const cutoffTs = cutoffDays > 0 ? (Date.now()/1000 - cutoffDays*86400) : 0
  const chMap = {}
  mentions.forEach(m => {
    if (!m.published_at) return
    if (cutoffTs && m.published_at < cutoffTs) return
    const ch = domainOf(m.url)
    if (ch === 'unknown') return
    if (!chMap[ch]) chMap[ch] = { positive:0, neutral:0, negative:0, total:0, urlCited:0 }
    chMap[ch].total++
    if (m.via_domain_url) chMap[ch].urlCited++
    if (m.sentiment && chMap[ch][m.sentiment] !== undefined) chMap[ch][m.sentiment]++
  })
  const rows = Object.entries(chMap)
    .filter(([,v]) => v.total > 0)
    .sort((a,b) => b[1].total - a[1].total)
    .map(([ch, v]) => ({
      channel:   ch,
      positive:  Math.round(v.positive/v.total*100),
      neutral:   Math.round(v.neutral/v.total*100),
      negative:  Math.round(v.negative/v.total*100),
      positiveN: v.positive,
      neutralN:  v.neutral,
      negativeN: v.negative,
      total:     v.total,
      urlCited:  v.urlCited,
    }))
  return rows.length ? rows : null
}

function extractChannels(mentionsData) {
  const mentions = mentionsData?.mentions
  if (!mentions?.length) return []
  const seen = new Set()
  mentions.forEach(m => { const d = domainOf(m.url); if (d !== 'unknown') seen.add(d) })
  return Array.from(seen).sort()
}

function deriveGrounding(probesData, serpData) {
  const rows = []
  probesData?.results?.forEach(r => {
    rows.push({ query: r.query, engine: r.engine, type: 'bot',
      volume: null, triggers: 1, page: null, cited: r.brandMentioned || r.domainCited })
  })
  serpData?.terms?.forEach(t => {
    if (t.aiOverview?.text) {
      rows.push({ query: t.searchTerm, engine: 'Google AI', type: 'serp',
        volume: null, triggers: 1, page: null, cited: true })
    }
  })
  return rows.length ? rows : null
}

function deriveSerpCitations(serpData, domain) {
  if (!serpData?.terms?.length) return null
  const rows = []
  serpData.terms.forEach(t => {
    const refs = t.aiOverview?.references || []
    let brandRank = null
    const citations = refs.map((ref, idx) => {
      const refDomain = domainOf(ref.link || '')
      const isBrand = !!(domain && ref.link && (
        ref.link.includes(domain) || refDomain === domain || refDomain === domain.replace(/^www\./, '')
      ))
      if (isBrand && brandRank === null) brandRank = idx + 1
      const organicPos = (t.organic || []).find(o => o.link === ref.link)?.position || null
      return { rank: idx+1, title: ref.title || ref.link, link: ref.link, snippet: ref.snippet || '', domain: refDomain, isBrand, organicPos }
    })
    rows.push({
      searchTerm:   t.searchTerm,
      hasAiOverview: !!(t.aiOverview?.text || refs.length),
      brandRank,
      totalCited:   refs.length,
      citations,
    })
  })
  return rows.length ? rows : null
}

function deriveBotCitations(probesData) {
  const byEngine = {}
  probesData?.results?.forEach(r => {
    if (!byEngine[r.engine]) byEngine[r.engine] = { c:0, ranks:[] }
    if (r.brandMentioned) { byEngine[r.engine].c++; if (r.brandRank) byEngine[r.engine].ranks.push(r.brandRank) }
  })
  const pages = Object.entries(byEngine)
    .filter(([,d]) => d.c > 0)
    .map(([eng, d]) => ({
      engine: eng, type:'bot', citations: d.c,
      botRank: d.ranks.length ? Math.round(d.ranks.reduce((a,b)=>a+b)/d.ranks.length) : null,
    }))
  return pages.length ? pages : null
}

// kept for DataRequired hasData check
function deriveCitations(probesData, serpData) {
  const hasBot  = probesData?.results?.some(r => r.brandMentioned)
  const hasSerp = serpData?.terms?.some(t => t.aiOverview?.references?.length)
  return (hasBot || hasSerp) ? true : null
}

function derivePages(geoData) {
  if (!geoData?.needsWork && !geoData?.optimized) return null
  const issues = (geoData.needsWork||[]).map(p=>({
    page:p.url, issue:`GEO score ${p.score}/100 — needs work`, priority: p.score<50?'high':'medium'
  }))
  return { optimized:geoData.optimized||[], needsWork:geoData.needsWork||[], issues, avgScore:geoData.avgScore }
}

function deriveLeadSignals(mentionsData) {
  if (!mentionsData?.mentions?.length) return null
  const byChannel = {}
  mentionsData.mentions.forEach(m => {
    const ch = m.channel || 'other'
    if (!byChannel[ch]) byChannel[ch] = { source:ch, leads:0, mentions:0 }
    byChannel[ch].mentions++
    if (m.sentiment==='positive') byChannel[ch].leads++
  })
  return Object.values(byChannel)
}

// ── Shared mention filter ──────────────────────────────────────────────────────

function filterMentionsList(mentions, filterChannel, filterSentiment, selectedKws, kwMode, selectedDomains) {
  let list = mentions || []
  if (filterChannel)   list = list.filter(function(m){ return m.channel === filterChannel })
  if (filterSentiment) list = list.filter(function(m){ return m.sentiment === filterSentiment })
  if (selectedKws.length > 0) {
    if (kwMode === 'any') {
      list = list.filter(function(m){ return selectedKws.includes(m.matched_query) })
    } else {
      list = list.filter(function(m){
        var hay = ((m.title||'') + ' ' + (m.snippet||'')).toLowerCase()
        return selectedKws.every(function(kw){ return hay.includes(kw.toLowerCase()) })
      })
    }
  }
  if (selectedDomains.length > 0) {
    list = list.filter(function(m){ return m.matched_domain && selectedDomains.includes(m.matched_domain) })
  }
  return list
}

const ANALYSE_KW_COLORS = ['#1a73e8','#10b981','#f59e0b','#8b5cf6','#ef4444']

function AnalysisFilterBar({ allKeywords, monitoredDomains, mentionsData,
  filterChannel, setFilterChannel, filterSentiment, setFilterSentiment,
  selectedKws, setSelectedKws, kwMode, setKwMode, selectedDomains, setSelectedDomains }) {
  const mentions = mentionsData?.mentions || []
  const channels = Array.from(new Set(mentions.map(function(m){ return m.channel }).filter(Boolean))).sort()
  function toggleKw(kw) {
    setSelectedKws(function(prev){ return prev.includes(kw) ? prev.filter(function(k){ return k!==kw }) : prev.concat([kw]) })
  }
  function toggleDomain(d) {
    setSelectedDomains(function(prev){ return prev.includes(d) ? prev.filter(function(x){ return x!==d }) : prev.concat([d]) })
  }
  return (
    <div className="flex flex-wrap items-start gap-x-5 gap-y-3 mb-5 p-3 bg-surface-alt rounded-xl border border-edge">
      {/* Channel */}
      <div className="flex items-center gap-2">
        <span className="text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em]">Channel</span>
        <select value={filterChannel} onChange={function(e){ setFilterChannel(e.target.value) }}
          className="text-2xs border border-edge rounded-lg px-2 py-1 text-ink bg-white focus:outline-none focus:border-accent">
          <option value="">All</option>
          {channels.map(function(ch){ return <option key={ch} value={ch}>{ch.charAt(0).toUpperCase()+ch.slice(1)}</option> })}
        </select>
      </div>
      {/* Sentiment */}
      <div className="flex items-center gap-2">
        <span className="text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em]">Sentiment</span>
        <select value={filterSentiment} onChange={function(e){ setFilterSentiment(e.target.value) }}
          className="text-2xs border border-edge rounded-lg px-2 py-1 text-ink bg-white focus:outline-none focus:border-accent">
          <option value="">All</option>
          <option value="positive">Positive</option>
          <option value="neutral">Neutral</option>
          <option value="negative">Negative</option>
        </select>
      </div>
      {/* Keywords */}
      {allKeywords.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em]">Keywords</span>
          <div className="flex gap-1 flex-wrap">
            {allKeywords.map(function(kw, i){
              var color = ANALYSE_KW_COLORS[i % ANALYSE_KW_COLORS.length]
              var active = selectedKws.includes(kw)
              return (
                <button key={kw} onClick={function(){ toggleKw(kw) }}
                  className={'text-2xs font-semibold px-2.5 py-1 rounded-lg border transition-all '+(active?'text-white border-transparent':'text-ink-2 border-edge hover:border-ink-3')}
                  style={active?{background:color,borderColor:color}:{}}>
                  {kw}
                </button>
              )
            })}
          </div>
          {selectedKws.length > 1 && (
            <div className="flex gap-0.5 ml-1">
              {['any','all'].map(function(mode){
                return (
                  <button key={mode} onClick={function(){ setKwMode(mode) }}
                    className={'text-2xs font-semibold px-2 py-0.5 rounded-md border transition-all '+(kwMode===mode?'bg-ink text-white border-ink':'text-ink-3 border-edge hover:border-ink-3')}>
                    {mode.toUpperCase()}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
      {/* Domains */}
      {monitoredDomains.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em]">Domain</span>
          <div className="flex gap-1 flex-wrap">
            {monitoredDomains.map(function(d){
              var active = selectedDomains.includes(d)
              return (
                <button key={d} onClick={function(){ toggleDomain(d) }}
                  className={'text-2xs font-mono px-2.5 py-1 rounded-lg border transition-all '+(active?'bg-teal-600 text-white border-teal-600':'text-ink-2 border-edge hover:border-ink-3')}>
                  {d}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Shared UI helpers ─────────────────────────────────────────────────────────

function fmtEur(n) { return n>=1000?'€'+(n/1000).toFixed(1)+'k':'€'+n }
function filterByPage(list, q) {
  if (!q) return list
  const lq = q.toLowerCase()
  return list.filter(i => i.page?.toLowerCase().includes(lq))
}

function StatCard({ icon:Icon, label, value, sub, trend, color=C.accent }) {
  const up=trend>0, down=trend<0
  return (
    <div className="bg-white border border-edge rounded-xl p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg" style={{background:color+'14'}}><Icon size={16} style={{color}} /></div>
        {trend!=null && (
          <span className={'inline-flex items-center gap-0.5 text-2xs font-semibold px-1.5 py-0.5 rounded-full '+(up?'bg-green-50 text-green-600':down?'bg-red-50 text-red-600':'bg-surface-alt text-ink-3')}>
            {up?<TrendingUp size={9}/>:down?<TrendingDown size={9}/>:<Minus size={9}/>}
            {trend>0?'+'+trend+'%':''+trend+'%'}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-ink leading-none mb-1">{value}</p>
      {sub && <p className="text-xs text-ink-3 mb-0.5">{sub}</p>}
      <p className="text-xs font-semibold text-ink-2">{label}</p>
    </div>
  )
}

function Panel({ children, className='' }) {
  return <div className={'bg-white border border-edge rounded-xl p-5 '+className}>{children}</div>
}
function PL({ children }) {
  return <p className="text-2xs font-semibold uppercase tracking-[0.07em] text-ink-3 mb-3">{children}</p>
}
function SectionHeader({ icon:Icon, title, description, color=C.accent }) {
  return (
    <div className="flex items-start gap-3 mb-5">
      <div className="p-2.5 rounded-xl shrink-0" style={{background:color+'14'}}><Icon size={18} style={{color}}/></div>
      <div>
        <h2 className="text-base font-bold text-ink leading-tight">{title}</h2>
        <p className="text-sm text-ink-2 leading-snug mt-0.5">{description}</p>
      </div>
    </div>
  )
}
function TypeBadge({ type }) {
  return type==='bot'
    ? <span className="inline-flex items-center gap-1 text-2xs font-semibold px-2 py-0.5 rounded-full border bg-blue-50 text-blue-600 border-blue-200"><Bot size={9}/>Bot</span>
    : <span className="inline-flex items-center gap-1 text-2xs font-semibold px-2 py-0.5 rounded-full border bg-teal-50 text-teal-700 border-teal-200"><Globe size={9}/>SERP</span>
}
const PRIO = { high:'bg-red-50 text-red-600 border-red-200', medium:'bg-amber-50 text-amber-600 border-amber-200', low:'bg-blue-50 text-blue-600 border-blue-200' }

function ChartTip({ active, payload, label }) {
  if (!active||!payload?.length) return null
  return (
    <div className="bg-white border border-edge rounded-lg shadow-sm px-3 py-2 text-xs">
      <p className="font-semibold text-ink mb-1">{label}</p>
      {payload.map(p=><p key={p.name} style={{color:p.color}} className="leading-relaxed">{p.name}: <strong>{p.value}</strong></p>)}
    </div>
  )
}
function SentimentTip({ active, payload, label }) {
  if (!active||!payload?.length) return null
  return (
    <div className="bg-white border border-edge rounded-lg shadow-sm px-3 py-2.5 text-xs min-w-[160px]">
      <p className="font-semibold text-ink mb-1.5">{label}</p>
      {payload.map((p,i) => {
        const n = p.payload[p.dataKey+'N']
        return (
          <div key={i} className="flex items-center gap-2 mb-0.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{background:p.color}}/>
            <span className="text-ink-2 flex-1">{p.name}</span>
            <span className="font-semibold text-ink">
              {n!=null ? n+' ('+p.value+'%)' : p.value+'%'}
            </span>
          </div>
        )
      })}
    </div>
  )
}

// ── DataRequired: greyed preview + overlay when data is absent ────────────────

function DataRequired({ hasData, configMissing, collectLabel, collectHint, onCollect, children }) {
  if (hasData) return <>{children}</>
  return (
    <div className="relative rounded-2xl overflow-hidden">
      {/* Preview skeleton — blurred & dimmed */}
      <div className="opacity-20 pointer-events-none select-none" style={{filter:'blur(2px)'}}>
        {children}
      </div>
      {/* Overlay */}
      <div className="absolute inset-0 flex items-start justify-center pt-20 bg-white/75 backdrop-blur-[1px]">
        <div className="bg-white border border-edge rounded-2xl shadow-sm px-8 py-7 text-center max-w-sm mx-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{background:C.accent+'14'}}>
            <Database size={20} style={{color:C.accent}} />
          </div>
          <p className="font-bold text-ink mb-1.5">
            {configMissing ? 'Brand not configured' : 'No '+collectLabel+' data yet'}
          </p>
          <p className="text-sm text-ink-2 mb-5 leading-relaxed">
            {configMissing
              ? 'Add your brand name and domain to get started.'
              : collectHint || 'Collect '+collectLabel+' data to populate this view.'}
          </p>
          <button onClick={onCollect}
            className="inline-flex items-center gap-2 bg-accent text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:opacity-90 transition-opacity">
            {configMissing ? <><Settings size={13}/>Configure brand</> : <><ArrowRight size={13}/>Collect {collectLabel}</>}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Onboarding page ───────────────────────────────────────────────────────────

const ONBOARD_FEATURES = [
  { icon: Bot,           color: '#1a73e8', title: 'AI Bot Probes',     desc: 'Measure how ChatGPT, Claude, Gemini, Perplexity and open-weight models respond to queries about your brand — rank, sentiment, and citations.' },
  { icon: Search,        color: '#0d9488', title: 'SERP AI Overview',  desc: "Track your citation rank in Google's AI Overview — the new dominant position above all organic results." },
  { icon: MessageCircle, color: '#4154f1', title: 'Social Sentiment',  desc: 'Aggregate sentiment across Reddit, Hacker News, Google News and social channels with a per-channel breakdown and trend view.' },
  { icon: DollarSign,    color: '#16a34a', title: 'Dark Funnel',       desc: 'Surface AI-driven inbound signals and attribute pipeline to AI chatbot and SERP AI touchpoints — before a user ever visits your site.' },
  { icon: FileCheck,     color: '#7c3aed', title: 'GEO Optimization',  desc: 'Score every page for AI citation readiness — schema markup, entity clarity, FAQ coverage, meta quality, and internal linking.' },
  { icon: Link2,         color: '#ca8a04', title: 'Citation Tracking', desc: 'See exactly which pages are cited in AI answers, at what rank, and across how many engines — SERP AI and chatbots combined.' },
]

const ONBOARD_STEPS = [
  { num: '01', label: 'Configure', desc: 'Enter your brand name, domain, and API keys for the engines you want to probe.', color: '#60a5fa' },
  { num: '02', label: 'Run',       desc: 'Trigger AI probes, SERP checks, sentiment fetches and GEO scans with one click per source.', color: '#a78bfa' },
  { num: '03', label: 'Analyse',   desc: 'Explore your citation rate, SERP AI rank, sentiment trends and page-level GEO scores.', color: '#34d399' },
]

function OnboardingPage({ onOpenConfig }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 40%, #1a3a8f 100%)', position: 'relative' }}>
      {/* Dot grid overlay */}
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.055) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none', zIndex: 0 }}/>

      {/* Ambient glow */}
      <div style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translate(-50%,-50%)', width: 600, height: 400, background: 'radial-gradient(ellipse, rgba(99,102,241,0.22) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }}/>

      {/* Hero */}
      <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 24px 56px', textAlign: 'center' }}>
        {/* Top badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: 999, padding: '5px 16px', marginBottom: 32 }}>
          <Activity size={12} style={{ color: '#93c5fd' }}/>
          <span style={{ fontSize: 10, fontWeight: 700, color: '#93c5fd', textTransform: 'uppercase', letterSpacing: '0.12em' }}>GEO Analytics Platform</span>
        </div>

        {/* Headline */}
        <h1 style={{ fontSize: 'clamp(30px, 5vw, 52px)', fontWeight: 800, color: '#fff', lineHeight: 1.15, maxWidth: 760, marginBottom: 20 }}>
          Know where your brand stands
          <br/>
          <span style={{ background: 'linear-gradient(90deg, #60a5fa 0%, #a78bfa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            in the age of AI search
          </span>
        </h1>

        <p style={{ fontSize: 18, color: '#bfdbfe', maxWidth: 540, lineHeight: 1.7, marginBottom: 48 }}>
          Track AI chatbot citations, SERP AI rankings, brand sentiment and GEO readiness — all in one unified intelligence dashboard.
        </p>

        {/* 3-step flow */}
        <div style={{ display: 'flex', alignItems: 'stretch', gap: 0, marginBottom: 48, flexWrap: 'wrap', justifyContent: 'center' }}>
          {ONBOARD_STEPS.map(function(step, i) {
            return (
              <div key={step.num} style={{ display: 'flex', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 14, padding: '22px 28px', width: 200, textAlign: 'center', backdropFilter: 'blur(8px)' }}>
                  <div style={{ width: 38, height: 38, borderRadius: '50%', background: step.color + '22', border: '1.5px solid ' + step.color + '55', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: step.color, letterSpacing: '0.04em' }}>{step.num}</span>
                  </div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 8 }}>{step.label}</p>
                  <p style={{ fontSize: 12, color: '#93c5fd', lineHeight: 1.55 }}>{step.desc}</p>
                </div>
                {i < ONBOARD_STEPS.length - 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', padding: '0 6px' }}>
                    <ArrowRight size={16} style={{ color: 'rgba(255,255,255,0.25)' }}/>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <button
          onClick={onOpenConfig}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: '#ffffff', color: '#202124', fontSize: 15, fontWeight: 700, padding: '14px 30px', borderRadius: 12, border: 'none', cursor: 'pointer', boxShadow: '0 4px 24px rgba(0,0,0,0.3)', transition: 'transform .15s, box-shadow .15s' }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 36px rgba(0,0,0,0.35)' }}
          onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.3)' }}
        >
          <Settings size={16}/>
          Step 1 — Configure your brand
          <ArrowRight size={15}/>
        </button>

        {/* Stat strip */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '24px 56px', marginTop: 56 }}>
          {[['8','AI engines probed'],['12+','Data sources monitored'],['50+','GEO signals checked'],['Free','to use — BYO API keys']].map(function(item) {
            return (
              <div key={item[1]} style={{ textAlign: 'center' }}>
                <p style={{ fontSize: 30, fontWeight: 800, color: '#fff', lineHeight: 1 }}>{item[0]}</p>
                <p style={{ fontSize: 12, color: '#93c5fd', marginTop: 5 }}>{item[1]}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Feature grid */}
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1100, margin: '0 auto', padding: '0 24px 80px', width: '100%' }}>
        <p style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#60a5fa', marginBottom: 24 }}>What you can measure</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
          {ONBOARD_FEATURES.map(function(f) {
            return (
              <div key={f.title}
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, padding: '22px 24px', backdropFilter: 'blur(8px)', transition: 'background .2s, border-color .2s' }}
                onMouseEnter={function(e) { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.22)' }}
                onMouseLeave={function(e) { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)' }}
              >
                <div style={{ width: 42, height: 42, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14, background: f.color + '28' }}>
                  <f.icon size={19} style={{ color: f.color }}/>
                </div>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 13, color: '#bfdbfe', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            )
          })}
        </div>

        {/* Bottom note + CTA */}
        <div style={{ textAlign: 'center', marginTop: 52 }}>
          <p style={{ fontSize: 13, color: '#7dd3fc', marginBottom: 16 }}>
            Free to use. Bring your own API keys. No brand data stored server-side.
          </p>
          <button
            onClick={onOpenConfig}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.25)', color: '#e0f2fe', fontSize: 13, fontWeight: 600, padding: '10px 22px', borderRadius: 10, cursor: 'pointer', transition: 'background .15s' }}
            onMouseEnter={function(e) { e.currentTarget.style.background = 'rgba(255,255,255,0.18)' }}
            onMouseLeave={function(e) { e.currentTarget.style.background = 'rgba(255,255,255,0.1)' }}
          >
            <Settings size={13}/> Get started — configure now
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Full-page config screen (shown to new users from onboarding CTAs) ──────────

function ConfigPage({ onBack, brandName, setBrandName, brandDescription, setBrandDescription,
  geoGoals, setGeoGoals, monitoredDomains, setMonitoredDomains,
  searchTerms, setSearchTerms, monitoringPeriodDays, setMonitoringPeriodDays,
  sitemapUrl, setSitemapUrl, maxPages, setMaxPages,
  keys, updateKey, credFileRef, importCreds, credMsg,
  orgId, orgName, orgSecret, onOrgCreated, onOrgConnected, onOrgSync, onOrgPull, onOrgDisconnect }) {
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Top bar */}
      <div className="border-b border-edge bg-white sticky top-0 z-30">
        <div className="container py-3 flex items-center gap-3">
          <Activity size={15} className="text-accent shrink-0"/>
          <span className="text-sm font-bold text-ink">Brand Intelligence</span>
          <span className="text-ink-3 text-sm mx-1">/</span>
          <span className="text-sm text-ink-2">Configure</span>
        </div>
      </div>

      <div className="container py-10 max-w-2xl">
        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          {ONBOARD_STEPS.map(function(step, i) {
            const active = i === 0
            return (
              <div key={step.num} className="flex items-center gap-3">
                <div className={'flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full ' + (active ? 'bg-accent text-white' : 'bg-surface-alt text-ink-3 border border-edge')}>
                  <span>{step.num}</span>
                  <span>{step.label}</span>
                </div>
                {i < ONBOARD_STEPS.length - 1 && <ArrowRight size={13} className="text-edge-dark shrink-0"/>}
              </div>
            )
          })}
        </div>

        <h1 className="text-2xl font-bold text-ink mb-1">Configure your brand</h1>
        <p className="text-sm text-ink-2 mb-8 leading-relaxed">
          Enter your brand name, domain, and API keys for the data sources you want to monitor.
          Everything is stored locally in your browser — nothing is sent to our servers.
        </p>

        {/* Privacy note */}
        <div className="mb-6 px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 leading-relaxed">
          API keys are stored in your browser (localStorage) and sent only when fetching data.
          If you sync to an organisation, settings including API keys are stored encrypted in your Supabase instance.
          Reddit, Hacker News and GDELT are always free with no key required.
        </div>

        <CollectConfig
          brandName={brandName} setBrandName={setBrandName}
          brandDescription={brandDescription} setBrandDescription={setBrandDescription}
          geoGoals={geoGoals} setGeoGoals={setGeoGoals}
          monitoredDomains={monitoredDomains} setMonitoredDomains={setMonitoredDomains}
          searchTerms={searchTerms} setSearchTerms={setSearchTerms}
          monitoringPeriodDays={monitoringPeriodDays} setMonitoringPeriodDays={setMonitoringPeriodDays}
          sitemapUrl={sitemapUrl} setSitemapUrl={setSitemapUrl}
          maxPages={maxPages} setMaxPages={setMaxPages}
          keys={keys} updateKey={updateKey}
          credFileRef={credFileRef} importCreds={importCreds} credMsg={credMsg}
          orgId={orgId} orgName={orgName} orgSecret={orgSecret}
          onOrgCreated={onOrgCreated} onOrgConnected={onOrgConnected}
          onOrgSync={onOrgSync} onOrgPull={onOrgPull} onOrgDisconnect={onOrgDisconnect}
        />

        {/* Done CTA */}
        <div className="mt-8 pt-6 border-t border-edge flex items-center justify-between">
          <p className="text-xs text-ink-3">Brand name is required to continue.</p>
          <button
            onClick={onBack}
            disabled={brandName.trim().length < 2}
            className="inline-flex items-center gap-2 bg-accent text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-accent-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Check size={14}/>
            Done — go to dashboard
            <ArrowRight size={14}/>
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Inline config input helpers ───────────────────────────────────────────────

function KeyField({ label, keyName, keys, onUpdate, link, placeholder='••••••••••••••••', type='password', badge }) {
  const val=keys[keyName]||'', isSet=val.trim().length>0
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1">
        <label className="text-2xs font-semibold text-ink-3 uppercase tracking-[0.07em]">{label}</label>
        {badge && <span className="text-2xs font-bold px-1.5 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-200">{badge}</span>}
        {isSet && <Check size={9} className="text-green-500 shrink-0"/>}
        {link && <a href={link} target="_blank" rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-0.5 text-2xs text-accent hover:underline shrink-0">
          Get key <ExternalLink size={9}/></a>}
      </div>
      <input type={type} value={val} onChange={e=>onUpdate(keyName,e.target.value)}
        placeholder={placeholder}
        className="w-full border border-edge-dark rounded-lg px-3 py-2 text-sm text-ink placeholder-ink-3 bg-white outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
        style={type==='password'?{fontFamily:'monospace',fontSize:'13px'}:{}} />
    </div>
  )
}

function TermInput({ terms, onAdd, onRemove, placeholder='Add keyword, press Enter…' }) {
  const [input,setInput]=useState('')
  const add=()=>{ const t=input.trim(); if(!t||terms.includes(t)) return; onAdd(t); setInput('') }
  return (
    <div>
      <div className="flex gap-2 mb-2">
        <input value={input} onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&(e.preventDefault(),add())}
          placeholder={placeholder}
          className="flex-1 border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"/>
        <button onClick={add}
          className="inline-flex items-center gap-1 bg-surface-alt border border-edge-dark text-sm font-medium text-ink-2 px-3 py-2 rounded-lg hover:text-ink hover:border-ink transition-colors">
          <Plus size={13}/>
        </button>
      </div>
      {terms.length>0 && (
        <div className="flex flex-wrap gap-1.5">
          {terms.map(t=>(
            <span key={t} className="inline-flex items-center gap-1 text-xs font-medium text-accent bg-accent/8 border border-accent/20 px-2.5 py-0.5 rounded-full">
              {t}<button onClick={()=>onRemove(t)} className="text-accent/60 hover:text-accent leading-none"><X size={10}/></button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function DomainInput({ domains, onAdd, onRemove }) {
  const [input, setInput] = useState('')
  const normalise = d => d.trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
  const add = () => {
    const d = normalise(input)
    if (!d || domains.map(x => normalise(x)).includes(d)) return
    onAdd(d); setInput('')
  }
  return (
    <div>
      <div className="flex gap-2 mb-2">
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
          placeholder="e.g. abc-corp.com — press Enter"
          className="flex-1 border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
          style={{ fontFamily: 'monospace', fontSize: '12px' }}/>
        <button onClick={add}
          className="inline-flex items-center gap-1 bg-surface-alt border border-edge-dark text-sm font-medium text-ink-2 px-3 py-2 rounded-lg hover:text-ink hover:border-ink transition-colors">
          <Plus size={13}/>
        </button>
      </div>
      {domains.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {domains.map(d => (
            <span key={d} className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full" style={{ fontFamily: 'monospace' }}>
              {d}<button onClick={() => onRemove(d)} className="text-teal-400 hover:text-teal-700 leading-none"><X size={10}/></button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function dlJson(data, filename) {
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download=filename; a.click(); URL.revokeObjectURL(a.href)
}

// ── Run page: config summary banner ──────────────────────────────────────────

const SOURCE_KEYS = {
  mentions: [
    { key: 'newsapi',       label: 'NewsAPI' },
    { key: 'brand24',       label: 'Brand24' },
    { key: 'mention_token', label: 'Mention' },
    { key: 'searchapi',     label: 'Google News' },
  ],
  geo: [
    { key: 'firecrawl', label: 'Firecrawl' },
    { key: 'searchapi', label: 'SearchAPI' },
  ],
  probes: [
    { key: 'groq',       label: 'Groq' },
    { key: 'tavily',     label: 'Tavily' },
    { key: 'brave_search',label: 'Brave' },
    { key: 'you_com',    label: 'You.com' },
    { key: 'openai',     label: 'OpenAI' },
    { key: 'anthropic',  label: 'Anthropic' },
    { key: 'gemini',     label: 'Gemini' },
    { key: 'perplexity', label: 'Perplexity' },
  ],
  serp: [
    { key: 'searchapi', label: 'SearchAPI' },
  ],
}

function RunConfigSummary({ tab, brandName, brandDescription, monitoredDomains, searchTerms, sitemapUrl, maxPages, keys, onEditConfig }) {
  const relevantKeys = SOURCE_KEYS[tab] || []
  const setKeys = relevantKeys.filter(s => keys[s.key] && keys[s.key].trim())
  const freeAlways = tab === 'mentions' ? ['Reddit', 'HN', 'GDELT'] : tab === 'probes' ? ['Groq (free tier)'] : []

  return (
    <div className="mb-5 rounded-xl border border-edge bg-surface-alt px-5 py-4 flex flex-wrap gap-x-8 gap-y-3 items-start">
      {/* Brand */}
      <div className="min-w-0">
        <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 mb-1">Brand</p>
        <p className="text-sm font-semibold text-ink truncate max-w-[200px]">{brandName}</p>
        {brandDescription && <p className="text-xs text-ink-2 mt-0.5 max-w-[220px] line-clamp-2 leading-relaxed">{brandDescription}</p>}
      </div>

      {/* Keywords — mentions + probes + serp */}
      {(tab === 'mentions' || tab === 'probes' || tab === 'serp') && (
        <div>
          <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 mb-1">Keywords</p>
          <div className="flex flex-wrap gap-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">{brandName}</span>
            {(searchTerms || []).map(t => (
              <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-white border border-edge text-ink-2">{t}</span>
            ))}
          </div>
        </div>
      )}

      {/* Domains — mentions + geo + probes */}
      {(tab === 'mentions' || tab === 'geo' || tab === 'probes') && monitoredDomains && monitoredDomains.length > 0 && (
        <div>
          <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 mb-1">Domains</p>
          <div className="flex flex-wrap gap-1">
            {monitoredDomains.map(d => (
              <span key={d} className="text-xs px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-700" style={{ fontFamily: 'monospace' }}>{d}</span>
            ))}
          </div>
        </div>
      )}

      {/* GEO scan params */}
      {tab === 'geo' && (
        <div>
          <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 mb-1">Scan</p>
          <p className="text-xs text-ink-2">{maxPages} pages</p>
          {sitemapUrl && <p className="text-xs text-ink-3 mt-0.5 font-mono truncate max-w-[200px]">{sitemapUrl}</p>}
        </div>
      )}

      {/* Sources */}
      <div>
        <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 mb-1">Sources</p>
        <div className="flex flex-wrap gap-1">
          {freeAlways.map(s => (
            <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-green-50 border border-green-200 text-green-700">{s}</span>
          ))}
          {setKeys.map(s => (
            <span key={s.key} className="text-xs px-2 py-0.5 rounded-full bg-white border border-edge text-ink-2">{s.label}</span>
          ))}
          {setKeys.length === 0 && freeAlways.length === 0 && (
            <span className="text-xs text-ink-3">No sources configured</span>
          )}
        </div>
      </div>

      {/* Edit link */}
      <button
        onClick={onEditConfig}
        className="ml-auto self-start inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-dark transition-colors shrink-0">
        <Settings size={11}/>Edit config
      </button>
    </div>
  )
}

// ── COLLECT: Config tab ───────────────────────────────────────────────────────

// ── OrgPanel ──────────────────────────────────────────────────────────────────

function OrgPanel({ orgId, orgName, orgSecret, onCreated, onConnected, onSync, onPull, onDisconnect }) {
  const [mode,        setMode]        = useState('idle') // idle | creating | connecting
  const [nameInput,   setNameInput]   = useState('')
  const [secretInput, setSecretInput] = useState('')
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState(null)
  const [flash,       setFlash]       = useState(null)  // { msg, type:'ok'|'err' }
  const [showSecret,  setShowSecret]  = useState(false)
  const [syncStatus,  setSyncStatus]  = useState(null)  // 'syncing'|'pulling'|null

  const connected = !!(orgId && orgSecret)

  function showFlash(msg, type) {
    setFlash({ msg, type })
    setTimeout(function() { setFlash(null) }, 3500)
  }

  async function handleCreate() {
    if (!nameInput.trim()) { setError('Organisation name is required.'); return }
    setError(null); setLoading(true)
    try {
      const res  = await fetch('/api/org', { method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ name: nameInput.trim() }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create organisation')
      setMode('idle'); setNameInput('')
      onCreated({ id: data.id, name: data.name, secret: data.secretKey })
      showFlash('Organisation created. Copy your secret key — it won\'t be shown again.', 'ok')
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  async function handleConnect() {
    if (!secretInput.trim()) { setError('Secret key is required.'); return }
    setError(null); setLoading(true)
    try {
      const res  = await fetch('/api/org?secret=' + encodeURIComponent(secretInput.trim()))
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Organisation not found')
      setMode('idle'); setSecretInput('')
      onConnected({ id: data.id, name: data.name, secret: data.secretKey, settings: data.settings })
      showFlash('Connected to ' + data.name + '. Settings pulled from org.', 'ok')
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  async function handleSync() {
    setSyncStatus('syncing')
    try {
      await onSync()
      showFlash('Settings synced to org.', 'ok')
    } catch (e) { showFlash(e.message || 'Sync failed.', 'err') }
    finally { setSyncStatus(null) }
  }

  async function handlePull() {
    setSyncStatus('pulling')
    try {
      await onPull()
      showFlash('Settings pulled from org.', 'ok')
    } catch (e) { showFlash(e.message || 'Pull failed.', 'err') }
    finally { setSyncStatus(null) }
  }

  function copySecret() {
    if (!orgSecret) return
    navigator.clipboard.writeText(orgSecret).then(function() {
      showFlash('Secret key copied.', 'ok')
    })
  }

  const masked = orgSecret
    ? orgSecret.slice(0, 8) + '••••••••••••••••' + orgSecret.slice(-4)
    : ''

  return (
    <Panel>
      <div className="flex items-center justify-between mb-1">
        <PL><Building2 size={13} className="inline mr-1.5 opacity-60"/>Organisation</PL>
        {connected && (
          <span className="inline-flex items-center gap-1 text-2xs font-semibold px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
            <Check size={10}/> Connected
          </span>
        )}
      </div>
      <p className="text-xs text-ink-3 mb-4 leading-relaxed">
        Sync configuration and API keys across devices. A secret key is generated on creation and never shown again — store it safely.
      </p>

      {/* Flash */}
      {flash && (
        <div className={'mb-3 px-3 py-2 rounded-lg text-xs font-medium ' + (flash.type==='ok' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200')}>
          {flash.msg}
        </div>
      )}

      {/* ── Connected state ── */}
      {connected && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 p-3 bg-surface-alt rounded-lg border border-edge">
            <Building2 size={15} className="text-accent shrink-0"/>
            <span className="text-sm font-semibold text-ink flex-1 truncate">{orgName}</span>
            <span className="text-2xs font-mono text-ink-3 hidden sm:block">{masked}</span>
          </div>

          {/* Secret key row */}
          <div className="flex items-center gap-2">
            <KeyRound size={13} className="text-ink-3 shrink-0"/>
            <code className="flex-1 text-2xs font-mono text-ink-2 bg-surface-alt border border-edge rounded-lg px-2.5 py-1.5 truncate">
              {showSecret ? orgSecret : masked}
            </code>
            <button onClick={function() { setShowSecret(function(v){ return !v }) }}
              className="p-1.5 rounded-lg border border-edge text-ink-3 hover:text-ink hover:border-ink-3 transition-colors"
              title={showSecret ? 'Hide' : 'Show'}>
              {showSecret ? <EyeOff size={13}/> : <Eye size={13}/>}
            </button>
            <button onClick={copySecret}
              className="p-1.5 rounded-lg border border-edge text-ink-3 hover:text-ink hover:border-ink-3 transition-colors"
              title="Copy secret key">
              <Copy size={13}/>
            </button>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button onClick={handleSync} disabled={!!syncStatus}
              className="inline-flex items-center gap-1.5 text-2xs font-semibold px-3 py-1.5 rounded-lg bg-accent text-white hover:opacity-90 transition-opacity disabled:opacity-50">
              {syncStatus==='syncing' ? <Loader2 size={12} className="animate-spin"/> : <CloudUpload size={12}/>}
              {syncStatus==='syncing' ? 'Syncing…' : 'Sync to org'}
            </button>
            <button onClick={handlePull} disabled={!!syncStatus}
              className="inline-flex items-center gap-1.5 text-2xs font-semibold px-3 py-1.5 rounded-lg border border-edge text-ink-2 hover:border-ink-3 hover:text-ink transition-colors disabled:opacity-50">
              {syncStatus==='pulling' ? <Loader2 size={12} className="animate-spin"/> : <CloudDownload size={12}/>}
              {syncStatus==='pulling' ? 'Pulling…' : 'Pull from org'}
            </button>
            <button onClick={onDisconnect}
              className="inline-flex items-center gap-1.5 text-2xs font-semibold px-3 py-1.5 rounded-lg border border-edge text-ink-3 hover:border-red-300 hover:text-red-600 transition-colors ml-auto">
              <Unplug size={12}/> Disconnect
            </button>
          </div>
        </div>
      )}

      {/* ── Not connected: idle ── */}
      {!connected && mode === 'idle' && (
        <div className="flex flex-wrap gap-2">
          <button onClick={function() { setMode('creating'); setError(null) }}
            className="inline-flex items-center gap-1.5 text-2xs font-semibold px-3 py-1.5 rounded-lg bg-accent text-white hover:opacity-90 transition-opacity">
            <Plus size={12}/> Create organisation
          </button>
          <button onClick={function() { setMode('connecting'); setError(null) }}
            className="inline-flex items-center gap-1.5 text-2xs font-semibold px-3 py-1.5 rounded-lg border border-edge text-ink-2 hover:border-ink-3 hover:text-ink transition-colors">
            <KeyRound size={12}/> Connect existing
          </button>
        </div>
      )}

      {/* ── Create form ── */}
      {!connected && mode === 'creating' && (
        <div className="space-y-3">
          <div>
            <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">Organisation name</label>
            <input value={nameInput} onChange={function(e){ setNameInput(e.target.value) }}
              onKeyDown={function(e){ if(e.key==='Enter') handleCreate() }}
              placeholder="e.g. Acme Brand Team"
              autoFocus
              className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"/>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button onClick={handleCreate} disabled={loading}
              className="inline-flex items-center gap-1.5 text-2xs font-semibold px-3 py-1.5 rounded-lg bg-accent text-white hover:opacity-90 transition-opacity disabled:opacity-50">
              {loading ? <><Loader2 size={12} className="animate-spin"/>Creating…</> : <><Check size={12}/>Create</>}
            </button>
            <button onClick={function() { setMode('idle'); setError(null); setNameInput('') }}
              className="text-2xs font-semibold px-3 py-1.5 rounded-lg border border-edge text-ink-3 hover:text-ink transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Connect form ── */}
      {!connected && mode === 'connecting' && (
        <div className="space-y-3">
          <div>
            <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">Secret key</label>
            <input value={secretInput} onChange={function(e){ setSecretInput(e.target.value) }}
              onKeyDown={function(e){ if(e.key==='Enter') handleConnect() }}
              placeholder="bmi_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              autoFocus
              className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm font-mono text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"/>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button onClick={handleConnect} disabled={loading}
              className="inline-flex items-center gap-1.5 text-2xs font-semibold px-3 py-1.5 rounded-lg bg-accent text-white hover:opacity-90 transition-opacity disabled:opacity-50">
              {loading ? <><Loader2 size={12} className="animate-spin"/>Connecting…</> : <><Check size={12}/>Connect</>}
            </button>
            <button onClick={function() { setMode('idle'); setError(null); setSecretInput('') }}
              className="text-2xs font-semibold px-3 py-1.5 rounded-lg border border-edge text-ink-3 hover:text-ink transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}
    </Panel>
  )
}

function CollectConfig({ brandName, setBrandName, brandDescription, setBrandDescription,
  geoGoals, setGeoGoals, monitoredDomains, setMonitoredDomains,
  searchTerms, setSearchTerms, monitoringPeriodDays, setMonitoringPeriodDays,
  sitemapUrl, setSitemapUrl, maxPages, setMaxPages,
  keys, updateKey, credFileRef, importCreds, credMsg,
  orgId, orgName, orgSecret, onOrgCreated, onOrgConnected, onOrgSync, onOrgPull, onOrgDisconnect }) {
  const [showPaid, setShowPaid] = useState(false)
  return (
    <div className="space-y-5">

      {/* ── Organisation ── */}
      <OrgPanel
        orgId={orgId} orgName={orgName} orgSecret={orgSecret}
        onCreated={onOrgCreated} onConnected={onOrgConnected}
        onSync={onOrgSync} onPull={onOrgPull} onDisconnect={onOrgDisconnect}/>

      {/* ── Brand Identity ── */}
      <Panel>
        <PL>Brand identity</PL>
        <p className="text-xs text-ink-3 mb-4 leading-relaxed">
          Describe your brand so the tool can contextualise AI probe results and attribution.
        </p>

        <div className="mb-4">
          <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">Brand Name *</label>
          <input value={brandName} onChange={e => setBrandName(e.target.value)}
            placeholder="e.g. ABC Corp"
            className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"/>
        </div>

        <div className="mb-4">
          <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">
            What does your brand do?
            <span className="ml-1.5 font-normal normal-case text-ink-3">Used in AI probe prompts</span>
          </label>
          <textarea value={brandDescription} onChange={e => setBrandDescription(e.target.value)}
            placeholder="e.g. MarTech Solutions Architect specialising in CDP implementation, Salesforce Marketing Cloud, and GDPR-compliant data activation for European enterprises."
            rows={3}
            className="w-full border border-edge-dark rounded-lg px-3.5 py-2.5 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition resize-none leading-relaxed"/>
        </div>

        <div>
          <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">
            GEO observation goals
            <span className="ml-1.5 font-normal normal-case text-ink-3">What do you want to track?</span>
          </label>
          <textarea value={geoGoals} onChange={e => setGeoGoals(e.target.value)}
            placeholder={'e.g. Am I cited when users ask about CDP in Europe? How do I rank vs competitors in AI search?'}
            rows={3}
            className="w-full border border-edge-dark rounded-lg px-3.5 py-2.5 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition resize-none leading-relaxed"/>
        </div>
      </Panel>

      {/* ── Mentions & Sentiment ── */}
      <Panel>
        <PL>Mentions &amp; sentiment monitoring</PL>
        <p className="text-xs text-ink-3 mb-4 leading-relaxed">
          Configure what to monitor and for how long. All free sources (Reddit, Hacker News, GDELT) run automatically.
        </p>

        {/* Monitoring period */}
        <div className="mb-5">
          <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">Monitoring window</label>
          <p className="text-xs text-ink-3 mb-2">How far back to include mentions. Maximum 3 months.</p>
          <div className="flex gap-2">
            {[[30,'30 days'],[60,'60 days'],[90,'90 days (max)']].map(function(opt) {
              const active = monitoringPeriodDays === opt[0]
              return (
                <button key={opt[0]} onClick={() => setMonitoringPeriodDays(opt[0])}
                  className={'text-xs font-semibold px-3.5 py-2 rounded-lg border transition-colors ' + (active ? 'bg-accent text-white border-accent' : 'text-ink-2 border-edge hover:border-ink-3')}>
                  {opt[1]}
                </button>
              )
            })}
          </div>
        </div>

        {/* Keywords */}
        <div className="mb-5">
          <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1">Search keywords</label>
          <p className="text-xs text-ink-3 mb-2">Searched across all sources. Brand name is always included. Max 4 additional keywords.</p>
          <TermInput
            terms={searchTerms}
            placeholder="Add keyword or phrase, press Enter…"
            onAdd={t => setSearchTerms(prev => prev.length < 4 ? [...prev, t] : prev)}
            onRemove={t => setSearchTerms(prev => prev.filter(x => x !== t))}/>
        </div>

        {/* Monitored domains */}
        <div className="mb-5">
          <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1">Tracked domains</label>
          <p className="text-xs text-ink-3 mb-2">Mentions are flagged when their URL or text references any of these domains. Selectable in the dashboard.</p>
          <DomainInput
            domains={monitoredDomains}
            onAdd={d => setMonitoredDomains(prev => [...prev, d])}
            onRemove={d => setMonitoredDomains(prev => prev.filter(x => x !== d))}/>
        </div>

        {/* Mention connectors */}
        <div>
          <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1">Paid connectors</label>
          <p className="text-xs text-ink-3 mb-3">Optional. Add API keys to expand coverage beyond free sources.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <KeyField label="NewsAPI"          keyName="newsapi"            keys={keys} onUpdate={updateKey} link="https://newsapi.org/register"/>
            <KeyField label="Google News"      keyName="searchapi"          keys={keys} onUpdate={updateKey} link="https://www.searchapi.io"/>
            <KeyField label="Brand24"          keyName="brand24"            keys={keys} onUpdate={updateKey} link="https://brand24.com"/>
            <KeyField label="Mention Token"    keyName="mention_token"      keys={keys} onUpdate={updateKey} link="https://app.mention.com"/>
            <KeyField label="Mention Account"  keyName="mention_account_id" keys={keys} onUpdate={updateKey}/>
            <KeyField label="Reddit Subreddit" keyName="reddit_subreddit"   keys={keys} onUpdate={updateKey} type="text" placeholder="e.g. marketing"/>
          </div>
        </div>
      </Panel>

      {/* ── GEO scan settings ── */}
      <Panel>
        <PL>GEO scan settings</PL>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">
              Sitemap URL <span className="font-normal normal-case text-ink-3">(optional)</span>
            </label>
            <input type="url" value={sitemapUrl} onChange={e => setSitemapUrl(e.target.value)}
              placeholder="https://example.com/sitemap.xml"
              className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
              style={{ fontFamily: 'monospace', fontSize: '12px' }}/>
          </div>
          <div>
            <label className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 block mb-1.5">Max pages (GEO scan)</label>
            <select value={maxPages} onChange={e => setMaxPages(Number(e.target.value))}
              className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink bg-white outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition">
              <option value={5}>5 pages — quick</option>
              <option value={10}>10 pages — lightweight</option>
              <option value={25}>25 pages — standard</option>
              <option value={50}>50 pages — full scan</option>
            </select>
          </div>
        </div>
      </Panel>

      <Panel>
        <PL>API keys</PL>

        {/* Free AI Probes */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2.5">
            <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3">Free AI Probes</p>
            <span className="text-2xs text-green-600 font-medium">No cost — generous free tiers</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <KeyField label="Groq"         keyName="groq"         badge="Free" keys={keys} onUpdate={updateKey} link="https://console.groq.com/keys"/>
            <KeyField label="Tavily AI"    keyName="tavily"       badge="Free" keys={keys} onUpdate={updateKey} link="https://app.tavily.com/home"/>
            <KeyField label="Brave Search" keyName="brave_search" badge="Free" keys={keys} onUpdate={updateKey} link="https://api.search.brave.com/register"/>
            <KeyField label="You.com"      keyName="you_com"      badge="Free" keys={keys} onUpdate={updateKey} link="https://api.you.com/"/>
          </div>
        </div>

        {/* SERP + GEO */}
        <div className="mb-4 pt-3 border-t border-edge">
          <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 mb-2.5">SERP &amp; GEO</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <KeyField label="SearchAPI.io" keyName="searchapi" keys={keys} onUpdate={updateKey} link="https://www.searchapi.io"/>
            <KeyField label="Firecrawl"    keyName="firecrawl" keys={keys} onUpdate={updateKey} link="https://www.firecrawl.dev"/>
          </div>
        </div>

        {/* Paid AI engines */}
        <div className="pt-3 border-t border-edge">
          <button onClick={()=>setShowPaid(v=>!v)}
            className="inline-flex items-center gap-1.5 text-xs text-ink-2 hover:text-ink transition-colors mb-2">
            <ChevronDown size={12} style={{transform:showPaid?'rotate(180deg)':'none',transition:'transform .18s'}}/>
            {showPaid?'Hide':'Show'} paid AI engines &amp; social connectors
          </button>
          {showPaid && (
            <div className="space-y-3">
              <div>
                <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 mb-2">Paid AI Engines</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <KeyField label="Perplexity" keyName="perplexity" keys={keys} onUpdate={updateKey} link="https://www.perplexity.ai/settings/api"/>
                  <KeyField label="OpenAI"     keyName="openai"     keys={keys} onUpdate={updateKey} link="https://platform.openai.com/api-keys"/>
                  <KeyField label="Anthropic"  keyName="anthropic"  keys={keys} onUpdate={updateKey} link="https://console.anthropic.com/settings/keys"/>
                  <KeyField label="Gemini"     keyName="gemini"     keys={keys} onUpdate={updateKey} link="https://makersuite.google.com/app/apikey"/>
                </div>
              </div>
              <div>
                <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 mb-2">News &amp; Social</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <KeyField label="NewsAPI"         keyName="newsapi"            keys={keys} onUpdate={updateKey} link="https://newsapi.org/register"/>
                  <KeyField label="Brand24"         keyName="brand24"            keys={keys} onUpdate={updateKey} link="https://brand24.com"/>
                  <KeyField label="Mention Token"   keyName="mention_token"      keys={keys} onUpdate={updateKey} link="https://app.mention.com"/>
                  <KeyField label="Mention Acct ID" keyName="mention_account_id" keys={keys} onUpdate={updateKey} type="text" placeholder="Account ID"/>
                  <KeyField label="Brandwatch"      keyName="brandwatch_token"   keys={keys} onUpdate={updateKey} link="https://www.brandwatch.com"/>
                  <KeyField label="Meltwater"       keyName="meltwater"          keys={keys} onUpdate={updateKey} link="https://www.meltwater.com"/>
                </div>
              </div>
            </div>
          )}
        </div>
      </Panel>

      <Panel>
        <PL>Import / Export configuration</PL>
        <p className="text-xs text-ink-3 mb-3 leading-relaxed">
          Export saves brand configuration and all API keys into a single JSON file. Import restores everything from a previously exported file.
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={()=>credFileRef.current?.click()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-2 border border-edge-dark bg-surface-alt hover:bg-white hover:text-ink px-3 py-1.5 rounded-lg transition-colors">
            <Upload size={11}/>Import
          </button>
          <button
            onClick={()=>dlJson({
              config: { brandName, brandDescription, geoGoals, monitoredDomains, searchTerms, monitoringPeriodDays, sitemapUrl, maxPages },
              keys:   Object.fromEntries(Object.entries(keys).filter(([,v])=>String(v).trim())),
            }, 'brand-intelligence-config.json')}
            disabled={!brandName.trim() && !Object.keys(keys).length}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-2 border border-edge-dark bg-surface-alt hover:bg-white hover:text-ink px-3 py-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            <Download size={11}/>Export
          </button>
          {credMsg && <span className="text-xs text-ink-2">{credMsg}</span>}
          <input ref={credFileRef} type="file" accept=".json,application/json" onChange={importCreds} className="hidden"/>
        </div>
      </Panel>
    </div>
  )
}

// ── COLLECT: Mentions tab ─────────────────────────────────────────────────────

function CollectMentions({ brandName, brandDescription, monitoredDomains, searchTerms, keys, mentionsData, mentionsLoading, mentionsError, fetchMentions, onEditConfig }) {
  const canFetch = brandName.trim().length >= 2
  return (
    <div>
      <RunConfigSummary tab="mentions" brandName={brandName} brandDescription={brandDescription}
        monitoredDomains={monitoredDomains} searchTerms={searchTerms} keys={keys} onEditConfig={onEditConfig}/>
      <Panel className="mb-6">
        {mentionsError && <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">{mentionsError}</div>}
        <div className="flex items-center gap-3 mb-4">
          <button onClick={fetchMentions} disabled={mentionsLoading||!canFetch}
            className="inline-flex items-center gap-2 bg-accent text-white text-sm font-medium px-5 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed">
            {mentionsLoading
              ? <><Loader2 size={13} style={{animation:'bm-spin .7s linear infinite'}}/>Fetching…</>
              : mentionsData ? <><RefreshCw size={13}/>Sync again</> : 'Fetch mentions'}
          </button>
          {mentionsData && !mentionsLoading && <span className="text-xs text-ink-3">Last synced {new Date(mentionsData.syncedAt).toLocaleTimeString()}</span>}
          <span className="text-xs text-ink-3 ml-auto">Reddit, HN &amp; GDELT are free</span>
        </div>
      </Panel>
      {mentionsData
        ? <BrandMentions data={mentionsData} brandName={brandName.trim()} searchTerms={searchTerms} monitoredDomains={monitoredDomains} onRefresh={fetchMentions} refreshing={mentionsLoading}/>
        : !mentionsLoading && (
          <div className="border border-dashed border-edge-dark rounded-xl p-14 text-center">
            <Radio size={28} className="text-ink-3 mx-auto mb-3 opacity-40"/>
            <p className="text-sm font-semibold text-ink mb-1.5">Start monitoring your brand</p>
            <p className="text-sm text-ink-2 max-w-sm mx-auto leading-relaxed">Enter a brand name in Config and click <strong>Fetch mentions</strong>.</p>
          </div>
        )}
    </div>
  )
}

// ── COLLECT: GEO tab ──────────────────────────────────────────────────────────

function CollectGeo({ domain, sitemapUrl, maxPages, keys, geoData, onGeoResult, orgId }) {
  return (
    <GeoAnalysis domain={domain.trim()} sitemapUrl={sitemapUrl.trim()} maxPages={maxPages}
      keys={keys} cachedData={geoData} onResult={onGeoResult} orgId={orgId}/>
  )
}

// ── COLLECT: AI Probes tab ────────────────────────────────────────────────────

function CollectProbes({ brandName, domain, searchTerms, keys, probesData, onProbesResult, orgId }) {
  return (
    <AiProbes brandName={brandName.trim()} domain={domain.trim()} searchTerms={searchTerms}
      keys={keys} cachedData={probesData} onResult={onProbesResult} orgId={orgId}/>
  )
}

// ── ANALYZE: Dark Funnel ──────────────────────────────────────────────────────

function AnalyzeDarkFunnel({ mentionsData, pageFilter, hasConfig, onCollect, brandName, searchTerms, monitoredDomains }) {
  const allKeywords = [brandName].concat(searchTerms||[]).filter(Boolean)

  const [filterChannel,   setFilterChannel]   = useState('')
  const [filterSentiment, setFilterSentiment] = useState('')
  const [selectedKws,     setSelectedKws]     = useState([])
  const [kwMode,          setKwMode]          = useState('any')
  const [selectedDomains, setSelectedDomains] = useState([])

  const filteredMentions = filterMentionsList(
    mentionsData?.mentions, filterChannel, filterSentiment, selectedKws, kwMode, selectedDomains
  )
  const filteredData = mentionsData ? Object.assign({}, mentionsData, { mentions: filteredMentions }) : mentionsData

  const leadSignals = deriveLeadSignals(filteredData)
  const hasData     = !!(mentionsData?.mentions?.length)

  const topics  = filterByPage(leadSignals || D_FUNNEL_TOPICS, pageFilter)
  const totLeads = topics.reduce((s,t)=>s+(t.leads||t.mentions||0), 0)

  return (
    <section className="mb-10">
      <SectionHeader icon={DollarSign} title="Dark Funnel" color={C.accent}
        description={hasData ? "Lead signals derived from brand mentions — channel attribution for AI-driven inbound."
          : "Leads and revenue attributed to AI Chatbot and SERP AI touchpoints."} />
      <DataRequired hasData={hasConfig && hasData} configMissing={!hasConfig}
        collectLabel="Mentions" collectHint="Run a Mentions scan to derive lead signals from brand mentions." onCollect={onCollect}>
        <AnalysisFilterBar
          allKeywords={allKeywords} monitoredDomains={monitoredDomains||[]} mentionsData={mentionsData}
          filterChannel={filterChannel} setFilterChannel={setFilterChannel}
          filterSentiment={filterSentiment} setFilterSentiment={setFilterSentiment}
          selectedKws={selectedKws} setSelectedKws={setSelectedKws}
          kwMode={kwMode} setKwMode={setKwMode}
          selectedDomains={selectedDomains} setSelectedDomains={setSelectedDomains} />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <StatCard icon={Users}        label="Lead signals"   value={totLeads}                              trend={+18} color={C.accent}   />
          <StatCard icon={DollarSign}   label="Pipeline est."  value={hasData?'Connect CRM':fmtEur(51500)}  trend={hasData?undefined:+24} color={C.positive}  />
          <StatCard icon={Bot}          label="Bot signals"    value={hasData?topics.filter(t=>t.source==='AI Chatbot'||t.channel==='reddit'||t.channel==='hackernews').length:45} trend={+31} color={C.accentMid} />
          <StatCard icon={Globe}        label="SERP signals"   value={hasData?topics.filter(t=>t.source==='SERP AI').length:35}  trend={+14} color={C.teal} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Panel>
            <PL>Lead signals over time</PL>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={D_FUNNEL_DAILY} margin={{top:4,right:8,bottom:0,left:0}}>
                <defs>
                  <linearGradient id="g-chat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={BOT_COLOR}  stopOpacity={0.15}/><stop offset="95%" stopColor={BOT_COLOR}  stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="g-serp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={SERP_COLOR} stopOpacity={0.15}/><stop offset="95%" stopColor={SERP_COLOR} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                <XAxis dataKey="date" tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false}/>
                <YAxis tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false} width={24}/>
                <Tooltip content={<ChartTip/>}/>
                <Legend wrapperStyle={{fontSize:11}}/>
                <Area type="monotone" dataKey="chatbot" name="AI Chatbot" stroke={BOT_COLOR}  strokeWidth={2} fill="url(#g-chat)" dot={false}/>
                <Area type="monotone" dataKey="serp"    name="SERP AI"    stroke={SERP_COLOR} strokeWidth={2} fill="url(#g-serp)" dot={false}/>
              </AreaChart>
            </ResponsiveContainer>
          </Panel>
          <Panel>
            <PL>{hasData ? 'Mentions by channel' : 'Pipeline revenue (€)'}</PL>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={D_FUNNEL_DAILY} margin={{top:4,right:8,bottom:0,left:0}}>
                <defs>
                  <linearGradient id="g-rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={C.positive} stopOpacity={0.2}/><stop offset="95%" stopColor={C.positive} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                <XAxis dataKey="date" tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false}/>
                <YAxis tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false} width={36} tickFormatter={v=>'€'+(v/1000)+'k'}/>
                <Tooltip content={<ChartTip/>}/>
                <Area type="monotone" dataKey="revenue" name="Revenue (€)" stroke={C.positive} strokeWidth={2} fill="url(#g-rev)" dot={false}/>
              </AreaChart>
            </ResponsiveContainer>
          </Panel>
        </div>
        {hasData && topics.length > 0 && (
          <Panel className="mt-4">
            <PL>Lead signals by channel</PL>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-edge">
                  <th className="text-left text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-4">Channel</th>
                  <th className="text-right text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-4">Mentions</th>
                  <th className="text-right text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2">Positive signals</th>
                </tr></thead>
                <tbody>
                  {topics.slice(0,6).map((t,i)=>(
                    <tr key={i} className="border-b border-edge last:border-0">
                      <td className="py-2.5 pr-4 font-medium text-ink capitalize">{t.source||t.channel}</td>
                      <td className="py-2.5 pr-4 text-right text-ink">{t.mentions||t.leads}</td>
                      <td className="py-2.5 text-right font-semibold text-green-600">{t.leads||'—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}
      </DataRequired>
    </section>
  )
}

// ── ANALYZE: Social Sentiment ─────────────────────────────────────────────────

const TF_PRESETS = [
  { label:'7d',  num:7,   unit:'days'   },
  { label:'30d', num:30,  unit:'days'   },
  { label:'3m',  num:3,   unit:'months' },
  { label:'6m',  num:6,   unit:'months' },
  { label:'All', num:0,   unit:'days'   },
]

function AnalyzeSentiment({ mentionsData, hasConfig, onCollect, brandName, searchTerms, monitoredDomains }) {
  const allKeywords = [brandName].concat(searchTerms||[]).filter(Boolean)

  const [tfNum,       setTfNum]       = useState(30)
  const [tfUnit,      setTfUnit]      = useState('days')
  const [customNum,   setCustomNum]   = useState('')
  const [customUnit,  setCustomUnit]  = useState('days')

  const [filterChannel,   setFilterChannel]   = useState('')
  const [filterSentiment, setFilterSentiment] = useState('')
  const [selectedKws,     setSelectedKws]     = useState([])
  const [kwMode,          setKwMode]          = useState('any')
  const [selectedDomains, setSelectedDomains] = useState([])

  const cutoffDays   = tfToDays(tfNum, tfUnit)

  // pre-filter mentions before sentiment derivation
  const filteredMentions = filterMentionsList(
    mentionsData?.mentions, filterChannel, filterSentiment, selectedKws, kwMode, selectedDomains
  )
  const filteredData = mentionsData ? Object.assign({}, mentionsData, { mentions: filteredMentions }) : mentionsData

  const real         = deriveSentiment(filteredData, cutoffDays, [])
  const hasData      = !!real
  const dummyPeriod  = tfNum<=7?'7d':tfNum<=30?'30d':tfNum<=84?'12w':'6m'
  const data         = real || D_SENTIMENT[dummyPeriod]
  const chReal       = deriveSentimentChannels(filteredData, cutoffDays)
  const chData       = chReal || D_CHANNELS

  const last     = data[data.length-1]
  const prev     = data[data.length-2]
  const posTrend = prev && prev.positive ? Math.round(((last.positive-prev.positive)/prev.positive)*100) : 0

  const totalPos = data.reduce((s,d) => s+(d.positiveN||0), 0)
  const totalNeu = data.reduce((s,d) => s+(d.neutralN||0),  0)
  const totalNeg = data.reduce((s,d) => s+(d.negativeN||0), 0)

  function applyPreset(p) { setTfNum(p.num); setTfUnit(p.unit); setCustomNum(''); setCustomUnit('days') }
  function applyCustom()  {
    const n = parseInt(customNum, 10)
    if (n > 0) { setTfNum(n); setTfUnit(customUnit) }
  }
  const activePreset = TF_PRESETS.find(p => p.num===tfNum && p.unit===tfUnit)

  return (
    <section className="mb-10">
      <SectionHeader icon={MessageCircle} title="Social Sentiment" color={C.accentMid}
        description="How brand sentiment has shifted across channels over time." />
      <DataRequired hasData={hasConfig && hasData} configMissing={!hasConfig}
        collectLabel="Mentions" collectHint="Fetch brand mentions to see real sentiment trends." onCollect={onCollect}>

        {/* ── Timeframe ── */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mb-3 p-3 bg-surface-alt rounded-xl border border-edge">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em]">Timeframe</span>
            <div className="flex gap-1">
              {TF_PRESETS.map(p=>(
                <button key={p.label} onClick={()=>applyPreset(p)}
                  className={'text-2xs font-semibold px-2.5 py-1 rounded-lg border transition-all '+(activePreset?.label===p.label?'bg-accent text-white border-accent':'text-ink-2 border-edge hover:border-ink-3')}>
                  {p.label}
                </button>
              ))}
            </div>
            <span className="text-ink-3 text-2xs">or</span>
            <div className="flex items-center gap-1">
              <input type="number" min="1" placeholder="30"
                value={customNum} onChange={e=>setCustomNum(e.target.value)}
                className="w-14 text-2xs border border-edge rounded-lg px-2 py-1 text-ink bg-white focus:outline-none focus:border-accent"
              />
              <select value={customUnit} onChange={e=>setCustomUnit(e.target.value)}
                className="text-2xs border border-edge rounded-lg px-2 py-1 text-ink bg-white focus:outline-none focus:border-accent">
                <option value="days">days</option>
                <option value="weeks">weeks</option>
                <option value="months">months</option>
              </select>
              <button onClick={applyCustom}
                className="text-2xs font-semibold px-2.5 py-1 rounded-lg border border-accent text-accent hover:bg-accent hover:text-white transition-all">
                Apply
              </button>
            </div>
          </div>
        </div>

        {/* ── Filters ── */}
        <AnalysisFilterBar
          allKeywords={allKeywords} monitoredDomains={monitoredDomains||[]} mentionsData={mentionsData}
          filterChannel={filterChannel} setFilterChannel={setFilterChannel}
          filterSentiment={filterSentiment} setFilterSentiment={setFilterSentiment}
          selectedKws={selectedKws} setSelectedKws={setSelectedKws}
          kwMode={kwMode} setKwMode={setKwMode}
          selectedDomains={selectedDomains} setSelectedDomains={setSelectedDomains} />

        {/* ── KPI row ── */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <StatCard icon={TrendingUp}   label="Positive" value={last.positive+'%'} sub={totalPos ? totalPos+' mentions' : null} trend={posTrend} color={C.positive}/>
          <StatCard icon={Minus}        label="Neutral"  value={last.neutral+'%'}  sub={totalNeu ? totalNeu+' mentions' : null} trend={0}        color={C.neutral}/>
          <StatCard icon={TrendingDown} label="Negative" value={last.negative+'%'} sub={totalNeg ? totalNeg+' mentions' : null} trend={0}        color={C.negative}/>
        </div>

        {/* ── Sentiment trend ── */}
        <Panel className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <PL>Sentiment over time
              {hasData && <span className="text-green-600 normal-case font-normal ml-1">(live data)</span>}
            </PL>
            <span className="text-2xs text-ink-3">
              {tfNum > 0 ? 'Last '+tfNum+' '+tfUnit : 'All time'}
              {filterChannel ? ' — '+filterChannel : ''}
              {selectedKws.length > 0 ? ' — '+selectedKws.join(', ') : ''}
            </span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data} margin={{top:4,right:8,bottom:0,left:0}}>
              <defs>
                <linearGradient id="g-pos" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.positive} stopOpacity={0.2}/><stop offset="95%" stopColor={C.positive} stopOpacity={0}/></linearGradient>
                <linearGradient id="g-neg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.negative} stopOpacity={0.15}/><stop offset="95%" stopColor={C.negative} stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
              <XAxis dataKey="label" tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false}/>
              <YAxis tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false} width={28} unit="%"/>
              <Tooltip content={<SentimentTip/>}/>
              <Legend wrapperStyle={{fontSize:11}}/>
              <Area type="monotone" dataKey="positive" name="Positive" stroke={C.positive} strokeWidth={2} fill="url(#g-pos)" dot={false}/>
              <Area type="monotone" dataKey="neutral"  name="Neutral"  stroke={C.neutral}  strokeWidth={2} fill="none" dot={false} strokeDasharray="4 2"/>
              <Area type="monotone" dataKey="negative" name="Negative" stroke={C.negative} strokeWidth={2} fill="url(#g-neg)" dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </Panel>

        {/* ── Channel comparison ── */}
        <Panel>
          <PL className="mb-4">Sentiment by channel
            {chReal && <span className="text-green-600 normal-case font-normal ml-1">(live data)</span>}
          </PL>
          <ResponsiveContainer width="100%" height={Math.max(180, chData.length * 44)}>
            <BarChart data={chData} layout="vertical" margin={{top:0,right:24,bottom:0,left:8}}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false}/>
              <XAxis type="number" tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false} unit="%"/>
              <YAxis type="category" dataKey="channel" tick={{fontSize:11,fill:'#202124'}} tickLine={false} axisLine={false} width={140}/>
              <Tooltip content={<SentimentTip/>}/>
              <Legend wrapperStyle={{fontSize:11}}/>
              <Bar dataKey="positive" name="Positive" stackId="s" fill={C.positive} radius={[0,0,0,0]}/>
              <Bar dataKey="neutral"  name="Neutral"  stackId="s" fill={C.neutral}  radius={[0,0,0,0]}/>
              <Bar dataKey="negative" name="Negative" stackId="s" fill={C.negative} radius={[4,4,4,4]}/>
            </BarChart>
          </ResponsiveContainer>
          {/* Channel totals table */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-edge">
                <th className="text-left text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-4">Channel</th>
                <th className="text-right text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-3">Mentions</th>
                <th className="text-right text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-3">Positive</th>
                <th className="text-right text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-3">Neutral</th>
                <th className="text-right text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-3">Negative</th>
                <th className="text-right text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2">Brand URL cited</th>
              </tr></thead>
              <tbody>
                {chData.map((row,i)=>(
                  <tr key={i} className="border-b border-edge last:border-0">
                    <td className="py-2.5 pr-4 font-medium text-ink">{row.channel}</td>
                    <td className="py-2.5 pr-3 text-right text-ink-2 tabular-nums">{row.total}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">
                      <span className="font-semibold text-green-600">{row.positiveN!=null?row.positiveN:Math.round(row.total*row.positive/100)}</span>
                      <span className="text-ink-3 ml-1">{'('+row.positive+'%)'}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">
                      <span className="text-amber-600">{row.neutralN!=null?row.neutralN:Math.round(row.total*row.neutral/100)}</span>
                      <span className="text-ink-3 ml-1">{'('+row.neutral+'%)'}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">
                      <span className="text-red-600">{row.negativeN!=null?row.negativeN:Math.round(row.total*row.negative/100)}</span>
                      <span className="text-ink-3 ml-1">{'('+row.negative+'%)'}</span>
                    </td>
                    <td className="py-2.5 text-right tabular-nums">
                      {row.urlCited > 0
                        ? <span className="inline-flex items-center gap-1 text-2xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200">{row.urlCited}</span>
                        : <span className="text-ink-3">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

      </DataRequired>
    </section>
  )
}

// ── ANALYZE: Grounding Queries ────────────────────────────────────────────────

function AnalyzeGrounding({ probesData, serpData, pageFilter, hasConfig, onCollect }) {
  const [typeFilter, setTypeFilter] = useState('all')
  const real    = deriveGrounding(probesData, serpData)
  const hasData = !!real
  const source  = real || D_GROUNDING
  const rows    = filterByPage(source, pageFilter).filter(q=>typeFilter==='all'||q.type===typeFilter)

  return (
    <section className="mb-10">
      <SectionHeader icon={Cpu} title="Grounding Queries" color={C.neutral}
        description="Queries AI engines resolved using your content as a grounding source." />
      <DataRequired hasData={hasConfig && hasData} configMissing={!hasConfig}
        collectLabel="AI Probes + SERP" collectHint="Run AI Probes and SERP scans to surface grounding queries." onCollect={onCollect}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <StatCard icon={Search}      label="Total queries"   value={source.length}                             trend={+27} color={C.neutral}  />
          <StatCard icon={Bot}         label="AI Bot queries"  value={source.filter(q=>q.type==='bot').length}   trend={+34} color={BOT_COLOR}  />
          <StatCard icon={Globe}       label="SERP queries"    value={source.filter(q=>q.type==='serp').length}  trend={+19} color={SERP_COLOR} />
          <StatCard icon={CheckCircle} label="Cited rate"      value={Math.round((source.filter(q=>q.cited).length/source.length||1)*100)+'%'} trend={+8} color={C.positive}/>
        </div>
        <Panel className="mb-4">
          <PL>Grounding triggers over time {hasData && <span className="text-green-600 normal-case font-normal">(live data)</span>}</PL>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={D_GROUNDING_TREND} margin={{top:4,right:8,bottom:0,left:0}}>
              <defs>
                <linearGradient id="g-gbot" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={BOT_COLOR}  stopOpacity={0.15}/><stop offset="95%" stopColor={BOT_COLOR}  stopOpacity={0}/></linearGradient>
                <linearGradient id="g-gserp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={SERP_COLOR} stopOpacity={0.15}/><stop offset="95%" stopColor={SERP_COLOR} stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
              <XAxis dataKey="date" tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false}/>
              <YAxis tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false} width={24}/>
              <Tooltip content={<ChartTip/>}/>
              <Legend wrapperStyle={{fontSize:11}}/>
              <Area type="monotone" dataKey="bot"  name="AI Bots" stroke={BOT_COLOR}  strokeWidth={2} fill="url(#g-gbot)"  dot={false}/>
              <Area type="monotone" dataKey="serp" name="SERP AI" stroke={SERP_COLOR} strokeWidth={2} fill="url(#g-gserp)" dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </Panel>
        <Panel>
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <PL>Top queries</PL>
            <div className="flex gap-1">
              {['all','bot','serp'].map(f=>(
                <button key={f} onClick={()=>setTypeFilter(f)}
                  className={'text-2xs font-semibold px-2.5 py-1 rounded-lg border transition-all '+(typeFilter===f?'bg-accent text-white border-accent':'text-ink-2 border-edge hover:border-ink-3')}>
                  {f==='all'?'All':f==='bot'?'AI Bots':'SERP AI'}
                </button>
              ))}
            </div>
          </div>
          {rows.length===0
            ? <p className="text-sm text-ink-3 py-4 text-center">No queries match the filter.</p>
            : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-edge">
                  <th className="text-left text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-3">Query</th>
                  <th className="text-left text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-3">Engine</th>
                  <th className="text-left text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-3">Type</th>
                  {!hasData && <th className="text-right text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-3">Volume</th>}
                  <th className="text-right text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-3">Triggers</th>
                  <th className="text-center text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2">Cited</th>
                </tr></thead>
                <tbody>
                  {rows.map((q,i)=>(
                    <tr key={i} className="border-b border-edge last:border-0">
                      <td className="py-2.5 pr-3 font-medium text-ink max-w-[200px] truncate">{q.query}</td>
                      <td className="py-2.5 pr-3 text-xs text-ink-2">{q.engine}</td>
                      <td className="py-2.5 pr-3"><TypeBadge type={q.type}/></td>
                      {!hasData && <td className="py-2.5 pr-3 text-right text-ink-2">{q.volume?.toLocaleString()??'—'}</td>}
                      <td className="py-2.5 pr-3 text-right font-semibold text-ink">{q.triggers}</td>
                      <td className="py-2.5 text-center">
                        {q.cited ? <CheckCircle size={13} className="text-green-500 inline-block"/> : <AlertCircle size={13} className="text-amber-400 inline-block"/>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </DataRequired>
    </section>
  )
}

// ── ANALYZE: AI Citations ─────────────────────────────────────────────────────

function RankBadge({ rank, color }) {
  if (rank==null) return <span className="text-ink-3 text-xs">—</span>
  return <span className="inline-block text-xs font-bold tabular-nums px-2 py-0.5 rounded-lg min-w-[2rem] text-center" style={{background:color+'18',color}}>{'#'+rank}</span>
}

function AnalyzeCitations({ probesData, serpData, domain, pageFilter, hasConfig, onCollect }) {
  const [view, setView] = useState('serp')

  const hasData     = !!deriveCitations(probesData, serpData)
  const serpTerms   = deriveSerpCitations(serpData, domain)
  const botCited    = deriveBotCitations(probesData)

  // Real SERP data or dummy
  const serpRows    = serpTerms || D_SERP_TERMS
  const serpReal    = !!serpTerms
  const botRows     = botCited  || D_CITED_PAGES
  const botReal     = !!botCited

  // KPI values from real SERP data
  const serpCited   = serpRows.filter(t => t.hasAiOverview)
  const brandCited  = serpRows.filter(t => t.brandRank != null)
  const bestSerpRank = brandCited.length ? Math.min(...brandCited.map(t=>t.brandRank)) : null
  const totalSerpCit = serpRows.reduce((s,t) => s+t.totalCited, 0)

  // Bot KPI
  const bestBotRank = probesData?.results?.filter(r=>r.brandRank).map(r=>r.brandRank).sort((a,b)=>a-b)[0] ?? null

  // Domain citation share from real SERP references (for pie)
  const domainShareMap = {}
  serpRows.forEach(t => t.citations.forEach(c => {
    domainShareMap[c.domain] = (domainShareMap[c.domain]||0) + 1
  }))
  const serpDomainShare = serpReal
    ? Object.entries(domainShareMap).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([name,value])=>({name,value}))
    : D_SERP_SHARE

  // Filter by page
  const filteredSerpRows = pageFilter
    ? serpRows.map(t=>({...t, citations: t.citations.filter(c=>c.link.toLowerCase().includes(pageFilter.toLowerCase()) || c.title.toLowerCase().includes(pageFilter.toLowerCase()))})).filter(t=>t.citations.length)
    : serpRows

  return (
    <section className="mb-10">
      <SectionHeader icon={Link2} title="AI Citations" color={C.purple}
        description="Citation rank and visibility — across AI chatbots and Google AI Overview (SERP)." />
      <DataRequired hasData={hasConfig && hasData} configMissing={!hasConfig}
        collectLabel="AI Probes + SERP" collectHint="Run AI Probes and SERP scans to see citation data." onCollect={onCollect}>

        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <StatCard icon={Globe}     label="Best SERP rank"  value={bestSerpRank?'#'+bestSerpRank:'—'}   color={SERP_COLOR}/>
          <StatCard icon={Bot}       label="Best bot rank"   value={bestBotRank ?'#'+bestBotRank :'—'}   color={BOT_COLOR} />
          <StatCard icon={Link2}     label="SERP cited"      value={serpCited.length+' / '+serpRows.length+' terms'} color={C.purple}/>
          <StatCard icon={FileCheck} label="Brand cited"     value={brandCited.length+' queries'}         color={C.positive}/>
        </div>

        {/* View toggle */}
        <div className="flex gap-1 mb-4">
          {[['serp','SERP AI Overview'],['bot','AI Bot Probes']].map(([v,lbl])=>(
            <button key={v} onClick={()=>setView(v)}
              className={'text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all '+(view===v?'bg-accent text-white border-accent':'text-ink-2 border-edge hover:border-ink-3')}>
              {lbl}
            </button>
          ))}
        </div>

        {/* ── SERP AI Overview view ── */}
        <div style={{display:view==='serp'?'block':'none'}}>
          {/* Summary: brand rank per query */}
          <Panel className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <PL>Brand citation rank per search query
                {serpReal && <span className="text-green-600 normal-case font-normal ml-1">(live data)</span>}
              </PL>
              <span className="text-2xs text-ink-3">Lower = better &nbsp; #1 = top citation</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-edge">
                  <th className="text-left text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-4">Search query</th>
                  <th className="text-center text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-4">AI Overview</th>
                  <th className="text-center text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-4">Total cited</th>
                  <th className="text-center text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2">Brand rank</th>
                </tr></thead>
                <tbody>
                  {serpRows.map((t,i)=>(
                    <tr key={i} className="border-b border-edge last:border-0">
                      <td className="py-2.5 pr-4 font-medium text-ink">{t.searchTerm}</td>
                      <td className="py-2.5 pr-4 text-center">
                        {t.hasAiOverview
                          ? <span className="inline-flex items-center gap-1 text-2xs font-semibold px-2 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-200"><CheckCircle size={9}/>Yes</span>
                          : <span className="text-2xs text-ink-3">No</span>}
                      </td>
                      <td className="py-2.5 pr-4 text-center text-ink-2 tabular-nums">{t.totalCited || '—'}</td>
                      <td className="py-2.5 text-center">
                        {t.brandRank
                          ? <span className="inline-block text-xs font-bold tabular-nums px-2 py-0.5 rounded-lg min-w-[2rem] text-center" style={{background:SERP_COLOR+'18',color:SERP_COLOR}}>{'#'+t.brandRank}</span>
                          : <span className="text-2xs text-ink-3">not cited</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          {/* Per-term citation lists */}
          {filteredSerpRows.filter(t=>t.citations.length>0).map((t,ti)=>(
            <Panel key={ti} className="mb-4">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <PL>{'"'+t.searchTerm+'"'}</PL>
                <div className="flex items-center gap-2">
                  {t.brandRank &&
                    <span className="inline-block text-2xs font-bold px-2 py-0.5 rounded-full" style={{background:SERP_COLOR+'18',color:SERP_COLOR}}>{'Brand #'+t.brandRank}</span>}
                  <span className="text-2xs text-ink-3">{t.citations.length+' citations in AI Overview'}</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-edge">
                    <th className="text-center text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-3 w-10">Rank</th>
                    <th className="text-left text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-4">Title / URL</th>
                    <th className="text-left text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-4">Domain</th>
                    <th className="text-center text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2">Organic</th>
                  </tr></thead>
                  <tbody>
                    {t.citations.map((c,ci)=>(
                      <tr key={ci} className={'border-b border-edge last:border-0'+(c.isBrand?' bg-blue-50/40':'')}>
                        <td className="py-2.5 pr-3 text-center">
                          <span className="inline-block text-xs font-bold tabular-nums px-2 py-0.5 rounded-lg min-w-[2rem] text-center"
                            style={{background:(c.isBrand?SERP_COLOR:C.muted)+'18', color:c.isBrand?SERP_COLOR:C.muted}}>
                            {'#'+c.rank}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4">
                          <div className="flex items-start gap-1.5">
                            {c.isBrand && <span className="mt-0.5 shrink-0 inline-flex items-center gap-0.5 text-2xs font-semibold px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200">Brand</span>}
                            <div>
                              <p className="font-medium text-ink leading-tight">{c.title}</p>
                              <a href={c.link} target="_blank" rel="noopener noreferrer"
                                className="text-2xs text-ink-3 hover:text-accent truncate block max-w-[280px]">{c.link}</a>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-ink-2">{c.domain}</td>
                        <td className="py-2.5 text-center">
                          {c.organicPos
                            ? <span className="text-xs font-semibold text-ink-2">{'#'+c.organicPos}</span>
                            : <span className="text-2xs text-ink-3">—</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          ))}

          {/* Domain share pie */}
          <Panel>
            <div className="flex items-center gap-2 mb-3">
              <PL>Citation share by domain</PL>
              {!serpReal && <span className="text-2xs text-ink-3">(preview)</span>}
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={serpDomainShare} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
                  {serpDomainShare.map((_,i)=><Cell key={i} fill={SERP_PAL[i%SERP_PAL.length]}/>)}
                </Pie>
                <Tooltip formatter={v=>v+' citations'}/>
                <Legend wrapperStyle={{fontSize:10}}/>
              </PieChart>
            </ResponsiveContainer>
          </Panel>
        </div>

        {/* ── AI Bot Probes view ── */}
        <div style={{display:view==='bot'?'block':'none'}}>
          <Panel className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <PL>Citations over time</PL>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={D_CIT_TREND} margin={{top:4,right:8,bottom:0,left:0}}>
                <defs>
                  <linearGradient id="g-bcit" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={BOT_COLOR} stopOpacity={0.15}/><stop offset="95%" stopColor={BOT_COLOR} stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                <XAxis dataKey="date" tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false}/>
                <YAxis tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false} width={20}/>
                <Tooltip content={<ChartTip/>}/>
                <Area type="monotone" dataKey="botCitations" name="Bot Citations" stroke={BOT_COLOR} strokeWidth={2} fill="url(#g-bcit)" dot={false}/>
              </AreaChart>
            </ResponsiveContainer>
          </Panel>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <Panel>
              <PL className="mb-3">AI Bot share</PL>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={D_BOT_SHARE} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={3} dataKey="value">
                    {D_BOT_SHARE.map((_,i)=><Cell key={i} fill={BOT_PAL[i%BOT_PAL.length]}/>)}
                  </Pie>
                  <Tooltip formatter={v=>v+'%'}/>
                  <Legend wrapperStyle={{fontSize:10}} formatter={(v,e)=>v+' '+e.payload.value+'%'}/>
                </PieChart>
              </ResponsiveContainer>
            </Panel>
            <Panel>
              <PL className="mb-3">Rank trend</PL>
              <p className="text-2xs text-ink-3 mb-2">Lower = better</p>
              <ResponsiveContainer width="100%" height={140}>
                <AreaChart data={D_CIT_TREND} margin={{top:4,right:8,bottom:0,left:0}}>
                  <defs>
                    <linearGradient id="g-brank" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={BOT_COLOR} stopOpacity={0.12}/><stop offset="95%" stopColor={BOT_COLOR} stopOpacity={0}/></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                  <XAxis dataKey="date" tick={{fontSize:9,fill:C.muted}} tickLine={false} axisLine={false}/>
                  <YAxis reversed domain={[1,8]} tick={{fontSize:9,fill:C.muted}} tickLine={false} axisLine={false} width={20} tickFormatter={v=>'#'+v}/>
                  <Tooltip content={<ChartTip/>}/>
                  <Area type="monotone" dataKey="botRank" name="Bot rank" stroke={BOT_COLOR} strokeWidth={2} fill="url(#g-brank)" dot={{r:3,fill:BOT_COLOR}}/>
                </AreaChart>
              </ResponsiveContainer>
            </Panel>
          </div>
          <Panel>
            <PL className="mb-3">Bot citations by engine
              {botReal && <span className="text-green-600 normal-case font-normal ml-1">(live data)</span>}
            </PL>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-edge">
                  <th className="text-left text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-4">Engine</th>
                  <th className="text-right text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2 pr-4">Citations</th>
                  <th className="text-center text-2xs font-semibold text-ink-3 uppercase tracking-[0.06em] pb-2">Avg rank</th>
                </tr></thead>
                <tbody>
                  {(botReal ? botRows : D_CITED_PAGES).map((p,i)=>(
                    <tr key={i} className="border-b border-edge last:border-0">
                      <td className="py-2.5 pr-4 font-medium text-ink">{p.engine}</td>
                      <td className="py-2.5 pr-4 text-right font-semibold text-ink tabular-nums">{p.citations}</td>
                      <td className="py-2.5 text-center">
                        {(p.botRank!=null&&p.botRank!=='—')
                          ? <span className="inline-block text-xs font-bold px-2 py-0.5 rounded-lg" style={{background:BOT_COLOR+'18',color:BOT_COLOR}}>{'#'+p.botRank}</span>
                          : <span className="text-ink-3">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

      </DataRequired>
    </section>
  )
}

// ── ANALYZE: Pages Optimized ──────────────────────────────────────────────────

function AnalyzePages({ geoData, pageFilter, hasConfig, onCollect }) {
  const real    = derivePages(geoData)
  const hasData = !!real
  const items   = filterByPage(real?.issues || D_IMPROVEMENTS, pageFilter)
  const total   = D_PAGE_STATUS.reduce((s,p)=>s+p.value, 0)
  const pct     = real
    ? Math.round(((real.optimized?.length||0)/((real.optimized?.length||0)+(real.needsWork?.length||0)||1))*100)
    : Math.round((D_PAGE_STATUS[0].value/total)*100)
  const avg = real?.avgScore ?? Math.round(D_OPT_SCORE.reduce((s,c)=>s+c.score,0)/D_OPT_SCORE.length)

  return (
    <section className="mb-10">
      <SectionHeader icon={FileCheck} title="Pages Optimized" color={C.positive}
        description="GEO readiness across content — schema, entity clarity, FAQ coverage, and meta quality." />
      <DataRequired hasData={hasConfig && hasData} configMissing={!hasConfig}
        collectLabel="GEO Analysis" collectHint="Run a GEO Analysis scan to assess page optimization." onCollect={onCollect}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <StatCard icon={FileCheck}   label="Optimized pages"  value={pct+'%'}        trend={+8} color={C.positive}/>
          <StatCard icon={TrendingUp}  label="Avg GEO score"    value={avg+'/100'}      trend={+5} color={C.accent}  />
          <StatCard icon={AlertCircle} label="Needs work"       value={real?.needsWork?.length ?? D_PAGE_STATUS[1].value} color={C.neutral} />
          <StatCard icon={Minus}       label="Not started"      value={real ? 0 : D_PAGE_STATUS[2].value}                color={C.negative}/>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <Panel>
            <PL>Page status {hasData && <span className="text-green-600 normal-case font-normal">(live data)</span>}</PL>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={hasData?[{name:'Optimized',value:real.optimized.length},{name:'Needs Work',value:real.needsWork.length}]:D_PAGE_STATUS}
                  cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                  {(hasData?[0,1]:D_PAGE_STATUS).map((_,i)=><Cell key={i} fill={[C.positive,C.neutral,C.border][i]}/>)}
                </Pie>
                <Tooltip formatter={v=>v+' pages'}/>
                <Legend wrapperStyle={{fontSize:11}} formatter={(v,e)=>v+' — '+e.payload.value}/>
              </PieChart>
            </ResponsiveContainer>
          </Panel>
          <Panel>
            <PL>GEO score by category</PL>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={D_OPT_SCORE} layout="vertical" margin={{top:0,right:12,bottom:0,left:4}}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false}/>
                <XAxis type="number" domain={[0,100]} tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false}/>
                <YAxis type="category" dataKey="category" tick={{fontSize:10,fill:C.muted}} tickLine={false} axisLine={false} width={110}/>
                <Tooltip content={<ChartTip/>}/>
                <Bar dataKey="score" name="Score" radius={[0,4,4,0]} barSize={12}>
                  {D_OPT_SCORE.map((c,i)=><Cell key={i} fill={c.score>=80?C.positive:c.score>=65?C.neutral:C.negative}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        </div>
        <Panel>
          <PL>Priority improvements{pageFilter?' — filter: '+pageFilter:''}</PL>
          {items.length===0
            ? <p className="text-sm text-ink-3 py-4 text-center">No issues match the filter.</p>
            : <div className="space-y-2">
              {items.map((item,i)=>(
                <div key={i} className="flex items-start gap-3 py-2 border-b border-edge last:border-0">
                  <span className={'text-2xs font-bold px-2 py-0.5 rounded-full border shrink-0 mt-0.5 '+PRIO[item.priority]}>{item.priority}</span>
                  <span className="font-mono text-xs text-ink-2 shrink-0 pt-0.5 hidden sm:block">{item.page}</span>
                  <span className="text-sm text-ink flex-1">{item.issue}</span>
                </div>
              ))}
            </div>}
        </Panel>
      </DataRequired>
    </section>
  )
}

// ── ANALYZE: Page Analyzer ────────────────────────────────────────────────────

function syntheticAnalysis(url) {
  const seed=url.split('').reduce((a,c)=>a+c.charCodeAt(0),0)
  const score=55+(seed%35), links=2+(seed%4), words=450+(seed%600)
  const checks=[
    {label:'JSON-LD schema detected',               pass:score>72},
    {label:'Entity named in first 100 words',       pass:score>68},
    {label:'FAQ section present & marked up',       pass:score>80},
    {label:'Meta description 120-155 chars',         pass:score>65},
    {label:'Content depth >= 800 words ('+words+')',  pass:words>=800},
    {label:'Internal links >= 3 (found: '+links+')',  pass:links>=3},
    {label:'Canonical URL set',                       pass:score>60},
    {label:'Open Graph tags complete',                pass:score>70},
  ]
  return { url, score, botVisibility:score>78?'High':score>65?'Medium':'Low',
    serpVisibility:score>82?'High':score>68?'Medium':'Low', checks,
    issues:checks.filter(c=>!c.pass).map(c=>({issue:'Fix: '+c.label, priority:score<65?'high':'medium'})) }
}
const VIS_COLOR = v => v==='High'?C.positive:v==='Medium'?C.neutral:C.negative
const SC_COLOR  = s => s>=80?C.positive:s>=65?C.neutral:C.negative

function AnalyzePageAnalyzer() {
  const [url,setUrl]=useState(''), [loading,setLoading]=useState(false)
  const [result,setResult]=useState(null), [error,setError]=useState(null)
  const ref=useRef(null)
  const analyze=()=>{
    const t=url.trim(); if(!t){setError('Enter a URL or path.');return}
    setError(null);setResult(null);setLoading(true)
    setTimeout(()=>{setResult(syntheticAnalysis(t));setLoading(false)},1600)
  }
  return (
    <section className="mb-10">
      <SectionHeader icon={Zap} title="Page Analyzer" color={C.accentMid}
        description="Analyze any page for GEO readiness — schema, entity signals, AI visibility, and improvement actions."/>
      <Panel className="mb-4">
        <PL>Enter a page URL or path</PL>
        <div className="flex gap-2">
          <input ref={ref} value={url} onChange={e=>setUrl(e.target.value)} onKeyDown={e=>e.key==='Enter'&&analyze()}
            placeholder="https://www.abc-corp.com/blog/martech-stack-2025"
            className="flex-1 border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition font-mono"/>
          <button onClick={analyze} disabled={loading}
            className="inline-flex items-center gap-2 bg-accent text-white text-sm font-medium px-5 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 shrink-0">
            {loading?<><Loader2 size={13} className="animate-spin"/>Analyzing…</>:<><Zap size={13}/>Analyze</>}
          </button>
        </div>
        {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
        <p className="text-2xs text-ink-3 mt-2">
          Returns synthetic data. Wire up <code className="bg-surface-alt px-1 rounded">GET /api/analyze-page?url=…</code> for live results.
        </p>
      </Panel>
      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {[...Array(4)].map((_,i)=><div key={i} className="bg-white border border-edge rounded-xl p-4 animate-pulse"><div className="h-8 bg-surface-alt rounded mb-2 w-16"/><div className="h-3 bg-surface-alt rounded w-24"/></div>)}
        </div>
      )}
      {result && (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-mono text-ink-2 truncate flex-1 mr-4"><ExternalLink size={11} className="inline mr-1 text-ink-3"/>{result.url}</p>
            <button onClick={()=>{setResult(null);setUrl('');setError(null);ref.current?.focus()}}
              className="text-2xs font-semibold text-ink-3 hover:text-ink border border-edge px-2.5 py-1 rounded-lg transition-colors shrink-0">Clear</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <div className="bg-white border border-edge rounded-xl p-4 col-span-2 sm:col-span-1 flex flex-col items-center justify-center">
              <p className="text-4xl font-bold mb-1" style={{color:SC_COLOR(result.score)}}>{result.score}</p>
              <p className="text-xs font-semibold text-ink-2">GEO Score</p>
              <p className="text-2xs text-ink-3">out of 100</p>
            </div>
            {[['Bot visibility',result.botVisibility,BOT_COLOR,Bot],['SERP visibility',result.serpVisibility,SERP_COLOR,Globe]].map(([label,val,col,Icon])=>(
              <div key={label} className="bg-white border border-edge rounded-xl p-4">
                <div className="p-2 rounded-lg mb-3 w-fit" style={{background:col+'14'}}><Icon size={16} style={{color:col}}/></div>
                <p className="text-lg font-bold mb-1" style={{color:VIS_COLOR(val)}}>{val}</p>
                <p className="text-xs font-semibold text-ink-2">{label}</p>
              </div>
            ))}
            <div className="bg-white border border-edge rounded-xl p-4">
              <div className="p-2 rounded-lg mb-3 w-fit" style={{background:C.purple+'14'}}><FileCheck size={16} style={{color:C.purple}}/></div>
              <p className="text-lg font-bold text-ink mb-1">{result.checks.filter(c=>c.pass).length}/{result.checks.length}</p>
              <p className="text-xs font-semibold text-ink-2">Checks passed</p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Panel>
              <PL>GEO checklist</PL>
              <div className="space-y-2">
                {result.checks.map((c,i)=>(
                  <div key={i} className="flex items-center gap-2.5">
                    {c.pass ? <CheckCircle size={14} className="text-green-500 shrink-0"/> : <AlertCircle size={14} className="text-amber-400 shrink-0"/>}
                    <span className={'text-sm '+(c.pass?'text-ink':'text-ink-2')}>{c.label}</span>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel>
              <PL>{result.issues.length===0?'No issues found':result.issues.length+' issue'+(result.issues.length>1?'s':'')+' to fix'}</PL>
              {result.issues.length===0
                ? <div className="flex flex-col items-center justify-center py-8 gap-2"><CheckCircle size={28} className="text-green-400"/><p className="text-sm font-semibold text-ink">Page is fully optimized</p></div>
                : <div className="space-y-2">{result.issues.map((item,i)=>(
                  <div key={i} className="flex items-start gap-2.5 py-1.5 border-b border-edge last:border-0">
                    <span className={'text-2xs font-bold px-2 py-0.5 rounded-full border shrink-0 mt-0.5 '+PRIO[item.priority]}>{item.priority}</span>
                    <span className="text-sm text-ink">{item.issue}</span>
                  </div>
                ))}</div>}
            </Panel>
          </div>
        </>
      )}
      {!result && !loading && (
        <div className="border border-dashed border-edge-dark rounded-xl p-14 text-center">
          <Zap size={28} className="text-ink-3 mx-auto mb-3 opacity-30"/>
          <p className="text-sm font-semibold text-ink mb-1.5">Analyze any page for GEO readiness</p>
          <p className="text-sm text-ink-2 max-w-sm mx-auto leading-relaxed">Enter a URL or path above to see GEO score, AI visibility, checklist, and priority fixes.</p>
        </div>
      )}
    </section>
  )
}

// ── Nav config ────────────────────────────────────────────────────────────────

const COLLECT_TABS = [
  {id:'config',   label:'Config',    icon:Settings  },
  {id:'mentions', label:'Mentions',  icon:Radio,     dataKey:'mentions'},
  {id:'geo',      label:'GEO',       icon:Globe,     dataKey:'geo'    },
  {id:'probes',   label:'AI Probes', icon:Bot,       dataKey:'probes' },
  {id:'serp',     label:'SERP',      icon:Search,    dataKey:'serp'   },
  {id:'playbook', label:'Playbook',  icon:Zap,       dataKey:'geo'    },
]
// Data collection tabs (no Config — that lives in the settings modal)
const DATA_TABS = COLLECT_TABS.filter(function(t) { return t.id !== 'config' })
const ANALYZE_TABS = [
  {id:'darkfunnel',label:'Dark Funnel',    icon:DollarSign,    needsData:'mentions'},
  {id:'sentiment', label:'Sentiment',      icon:MessageCircle, needsData:'mentions'},
  {id:'grounding', label:'Grounding',      icon:Cpu,           needsData:'probes'  },
  {id:'citations', label:'Citations',      icon:Link2,         needsData:'probes'  },
  {id:'pages',     label:'Pages',          icon:FileCheck,     needsData:'geo'     },
  {id:'analyzer',  label:'Page Analyzer',  icon:Zap                               },
]

// ── Main page ─────────────────────────────────────────────────────────────────

export default function BrandIntelligence() {
  const router = useRouter()

  const [ready,        setReady]        = useState(false)
  const [configView,   setConfigView]   = useState(false)
  const [dataOpen,     setDataOpen]     = useState(false)
  const [collectTab,   setCollectTab]   = useState('mentions')
  const [analyzeTab,   setAnalyzeTab]   = useState('darkfunnel')
  const [pageFilter,   setPageFilter]   = useState('')
  const [filterInput,  setFilterInput]  = useState('')

  // Org
  const [orgId,     setOrgId]     = useState(null)
  const [orgName,   setOrgName]   = useState('')
  const [orgSecret, setOrgSecret] = useState('')

  // Config — domain replaced by monitoredDomains[]
  const [brandName,            setBrandName]            = useState('')
  const [brandDescription,     setBrandDescription]     = useState('')
  const [geoGoals,             setGeoGoals]             = useState('')
  const [monitoredDomains,     setMonitoredDomains]     = useState([])
  const [searchTerms,          setSearchTerms]          = useState([])
  const [monitoringPeriodDays, setMonitoringPeriodDays] = useState(90)
  const [sitemapUrl,           setSitemapUrl]           = useState('')
  const [maxPages,             setMaxPages]             = useState(25)
  const [keys,                 setKeys]                 = useState({})

  // Collected data
  const [mentionsData,    setMentionsData]    = useState(null)
  const [mentionsLoading, setMentionsLoading] = useState(false)
  const [mentionsError,   setMentionsError]   = useState(null)
  const [geoData,         setGeoData]         = useState(null)
  const [probesData,      setProbesData]      = useState(null)
  const [serpData,        setSerpData]        = useState(null)

  const credFileRef = useRef(null)
  const [credMsg,   setCredMsg] = useState(null)

  // Persist config on change
  useEffect(() => {
    if (!ready) return
    localStorage.setItem('bm_config', JSON.stringify({ brandName, brandDescription, geoGoals, monitoredDomains, searchTerms, monitoringPeriodDays, sitemapUrl, maxPages }))
  }, [brandName, brandDescription, geoGoals, monitoredDomains, searchTerms, monitoringPeriodDays, sitemapUrl, maxPages, ready])

  // Persist org on change
  useEffect(() => {
    if (!ready) return
    if (orgId) {
      localStorage.setItem('bm_org', JSON.stringify({ id: orgId, name: orgName, secret: orgSecret }))
    } else {
      localStorage.removeItem('bm_org')
    }
  }, [orgId, orgName, orgSecret, ready])

  // Load missing result types from DB cache when org is connected (cross-device sync)
  const cacheLoadedRef = useRef(false)
  useEffect(() => {
    if (!ready || !orgId || cacheLoadedRef.current) return
    cacheLoadedRef.current = true
    loadOrgCache(orgId)
  }, [ready, orgId])

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const cfg = JSON.parse(localStorage.getItem('bm_config') || 'null')
      if (cfg) {
        setBrandName(cfg.brandName || '')
        setBrandDescription(cfg.brandDescription || '')
        setGeoGoals(cfg.geoGoals || '')
        setMonitoredDomains(Array.isArray(cfg.monitoredDomains) ? cfg.monitoredDomains : (cfg.domain ? [cfg.domain] : []))
        setSearchTerms(cfg.searchTerms || [])
        if (cfg.monitoringPeriodDays) setMonitoringPeriodDays(cfg.monitoringPeriodDays)
        setSitemapUrl(cfg.sitemapUrl || '')
        if (cfg.maxPages) setMaxPages(cfg.maxPages)
      }
      const k = JSON.parse(localStorage.getItem('bm_keys') || '{}')
      setKeys(k)
      const org = JSON.parse(localStorage.getItem('bm_org') || 'null')
      if (org && org.id && org.secret) {
        setOrgId(org.id); setOrgName(org.name || ''); setOrgSecret(org.secret)
      }
      const r = JSON.parse(localStorage.getItem('bm_results') || 'null'); if (r) setMentionsData(r)
      const g = JSON.parse(localStorage.getItem('bm_geo')     || 'null'); if (g) setGeoData(g)
      const p = JSON.parse(localStorage.getItem('bm_probes')  || 'null'); if (p) setProbesData(p)
      const s = JSON.parse(localStorage.getItem('bm_serp')    || 'null'); if (s) setSerpData(s)
    } catch {}
    setReady(true)
  }, [])

  const updateKey = (k, v) => {
    const next = { ...keys, [k]: v }
    setKeys(next)
    localStorage.setItem('bm_keys', JSON.stringify(next))
  }

  const importCreds = e => {
    setCredMsg(null)
    const file = e.target.files?.[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        const parsed = JSON.parse(ev.target.result)
        if (typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Expected JSON object')

        // Detect format: new = { config, keys }, old = flat key/value object
        const isNew = 'config' in parsed || 'keys' in parsed
        const rawKeys   = isNew ? (parsed.keys   || {}) : parsed
        const rawConfig = isNew ? (parsed.config  || {}) : {}

        // Restore keys
        const cleanKeys = Object.fromEntries(Object.entries(rawKeys).filter(([,v]) => typeof v === 'string'))
        const mergedKeys = { ...keys, ...cleanKeys }
        setKeys(mergedKeys)
        localStorage.setItem('bm_keys', JSON.stringify(mergedKeys))

        // Restore config fields when present
        let configCount = 0
        if (rawConfig.brandName        !== undefined) { setBrandName(rawConfig.brandName);               configCount++ }
        if (rawConfig.brandDescription !== undefined) { setBrandDescription(rawConfig.brandDescription); configCount++ }
        if (rawConfig.geoGoals         !== undefined) { setGeoGoals(rawConfig.geoGoals);                 configCount++ }
        if (Array.isArray(rawConfig.monitoredDomains)) { setMonitoredDomains(rawConfig.monitoredDomains); configCount++ }
        else if (rawConfig.domain      !== undefined) { setMonitoredDomains(rawConfig.domain ? [rawConfig.domain] : []); configCount++ }
        if (Array.isArray(rawConfig.searchTerms))       { setSearchTerms(rawConfig.searchTerms); configCount++ }
        if (rawConfig.monitoringPeriodDays !== undefined){ setMonitoringPeriodDays(Number(rawConfig.monitoringPeriodDays) || 90); configCount++ }
        if (rawConfig.sitemapUrl       !== undefined)    { setSitemapUrl(rawConfig.sitemapUrl); configCount++ }
        if (rawConfig.maxPages         !== undefined)    { setMaxPages(Number(rawConfig.maxPages) || 10); configCount++ }
        if (configCount > 0) {
          const next = {
            brandName:            rawConfig.brandName            ?? brandName,
            brandDescription:     rawConfig.brandDescription     ?? brandDescription,
            geoGoals:             rawConfig.geoGoals             ?? geoGoals,
            monitoredDomains:     rawConfig.monitoredDomains     ?? monitoredDomains,
            searchTerms:          rawConfig.searchTerms          ?? searchTerms,
            monitoringPeriodDays: rawConfig.monitoringPeriodDays ?? monitoringPeriodDays,
            sitemapUrl:           rawConfig.sitemapUrl           ?? sitemapUrl,
            maxPages:             rawConfig.maxPages             ?? maxPages,
          }
          localStorage.setItem('bm_config', JSON.stringify(next))
        }

        const kCount = Object.keys(cleanKeys).length
        const parts = []
        if (configCount > 0) parts.push(configCount+' config field'+(configCount!==1?'s':''))
        if (kCount > 0)      parts.push(kCount+' key'+(kCount!==1?'s':''))
        setCredMsg('Imported '+parts.join(' + '))
        setTimeout(() => setCredMsg(null), 3500)
      } catch (err) { setCredMsg('Error: '+err.message) }
    }
    reader.readAsText(file); e.target.value = ''
  }

  // ── Org handlers ─────────────────────────────────────────────────────────────

  // Build the settings bag that gets synced to the org
  function buildOrgSettings() {
    return {
      version:              1,
      brandName,
      brandDescription,
      geoGoals,
      monitoredDomains,
      searchTerms,
      monitoringPeriodDays,
      sitemapUrl,
      maxPages,
      keys,
    }
  }

  // Apply settings bag pulled from org to local state
  function applyOrgSettings(s) {
    if (!s) return
    if (s.brandName            !== undefined) setBrandName(s.brandName)
    if (s.brandDescription     !== undefined) setBrandDescription(s.brandDescription)
    if (s.geoGoals             !== undefined) setGeoGoals(s.geoGoals)
    if (Array.isArray(s.monitoredDomains))    setMonitoredDomains(s.monitoredDomains)
    if (Array.isArray(s.searchTerms))         setSearchTerms(s.searchTerms)
    if (s.monitoringPeriodDays !== undefined) setMonitoringPeriodDays(Number(s.monitoringPeriodDays) || 90)
    if (s.sitemapUrl           !== undefined) setSitemapUrl(s.sitemapUrl)
    if (s.maxPages             !== undefined) setMaxPages(Number(s.maxPages) || 25)
    if (s.keys && typeof s.keys === 'object') {
      const merged = Object.assign({}, keys, s.keys)
      setKeys(merged)
      localStorage.setItem('bm_keys', JSON.stringify(merged))
    }
  }

  function handleOrgCreated(org) {
    setOrgId(org.id); setOrgName(org.name); setOrgSecret(org.secret)
  }

  async function handleOrgConnected(org) {
    setOrgId(org.id); setOrgName(org.name); setOrgSecret(org.secret)
    applyOrgSettings(org.settings)
    await loadOrgCache(org.id)
  }

  async function handleOrgSync() {
    const res  = await fetch('/api/org', { method:'PUT', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ secret: orgSecret, settings: buildOrgSettings() }) })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Sync failed')
  }

  async function handleOrgPull() {
    const res  = await fetch('/api/org?secret=' + encodeURIComponent(orgSecret))
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Pull failed')
    applyOrgSettings(data.settings)
  }

  function handleOrgDisconnect() {
    setOrgId(null); setOrgName(''); setOrgSecret('')
  }

  // ── DB cache helpers ─────────────────────────────────────────────────────────

  async function persistToCache(type, payload) {
    if (!orgId) return
    try {
      await fetch('/api/brand-cache', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orgId: orgId, type: type, payload: payload }),
      })
    } catch (_) {}
  }

  async function loadOrgCache(id) {
    if (!id) return
    try {
      const res  = await fetch('/api/brand-cache?orgId=' + id + '&types=mentions,geo,probes,serp')
      if (!res.ok) return
      const data = await res.json()
      if (data.mentions && !mentionsData) {
        setMentionsData(data.mentions)
        localStorage.setItem('bm_results', JSON.stringify(data.mentions))
      }
      if (data.geo && !geoData) {
        setGeoData(data.geo)
        localStorage.setItem('bm_geo', JSON.stringify(data.geo))
      }
      if (data.probes && !probesData) {
        setProbesData(data.probes)
        localStorage.setItem('bm_probes', JSON.stringify(data.probes))
      }
      if (data.serp && !serpData) {
        setSerpData(data.serp)
        localStorage.setItem('bm_serp', JSON.stringify(data.serp))
      }
    } catch (_) {}
  }

  // ── Fetch mentions ────────────────────────────────────────────────────────────

  const fetchMentions = async () => {
    setMentionsLoading(true); setMentionsError(null)
    localStorage.setItem('bm_config', JSON.stringify({ brandName, brandDescription, geoGoals, monitoredDomains, searchTerms, monitoringPeriodDays, sitemapUrl, maxPages }))
    try {
      const res  = await fetch('/api/brand-mentions', { method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ brandName:brandName.trim(), monitoredDomains, searchTerms, monitoringPeriodDays, keys, orgId: orgId || null }) })
      const data = await res.json()
      if (!res.ok || data.error) throw new Error(data.error||'Request failed')
      setMentionsData(data); localStorage.setItem('bm_results', JSON.stringify(data))
    } catch (e) { setMentionsError(e.message) } finally { setMentionsLoading(false) }
  }

  const onGeoResult    = d => { setGeoData(d);    localStorage.setItem('bm_geo',    JSON.stringify(d)); persistToCache('geo',     d) }
  const onProbesResult = d => { setProbesData(d); localStorage.setItem('bm_probes', JSON.stringify(d)); persistToCache('probes',  d) }
  const onSerpResult   = d => { setSerpData(d);   localStorage.setItem('bm_serp',   JSON.stringify(d)); persistToCache('serp',    d) }

  // Data status
  const dataStatus = { mentions:!!mentionsData, geo:!!geoData, probes:!!probesData, serp:!!serpData }
  const hasConfig  = brandName.trim().length >= 2

  // ── URL-driven navigation ─────────────────────────────────────────────────────
  // view: 'landing' | 'config' | 'run' | 'analyse'
  const BASE = '/app/brand-intelligence'
  const navigateTo = useCallback(function(view) {
    if (view === 'config') {
      setConfigView(true); setDataOpen(false)
      router.push(BASE + '?view=config', undefined, { shallow: true })
    } else if (view === 'run') {
      setConfigView(false); setDataOpen(true)
      router.push(BASE + '?view=run', undefined, { shallow: true })
    } else if (view === 'analyse') {
      setConfigView(false); setDataOpen(false)
      router.push(BASE + '?view=analyse', undefined, { shallow: true })
    } else {
      setConfigView(false); setDataOpen(false)
      router.push(BASE, undefined, { shallow: true })
    }
  }, [router])

  // Sync state from URL on initial ready + browser back/forward
  useEffect(function() {
    if (!ready) return
    const v = router.query.view
    if (v === 'config') { setConfigView(true); setDataOpen(false) }
    else if (v === 'run') {
      if (brandName.trim().length >= 2) { setConfigView(false); setDataOpen(true) }
      else { setConfigView(true); setDataOpen(false); router.replace(BASE + '?view=config', undefined, { shallow: true }) }
    } else if (v === 'analyse') {
      if (brandName.trim().length >= 2) { setConfigView(false); setDataOpen(false) }
      else { setConfigView(true); setDataOpen(false); router.replace(BASE + '?view=config', undefined, { shallow: true }) }
    } else {
      setConfigView(false); setDataOpen(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, router.query.view])

  // Open data collection panel (or config view if not configured yet)
  const goCollect = function(tabId) {
    if (!hasConfig) { navigateTo('config'); return }
    setCollectTab(tabId); navigateTo('run')
  }

  // Page filter helpers
  const filterActive       = ['darkfunnel','grounding','citations','pages'].includes(analyzeTab)
  const applyPageFilter    = () => setPageFilter(filterInput.trim())
  const clearPageFilter    = () => { setPageFilter(''); setFilterInput('') }

  if (!ready) return null

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Head>
        <title>Brand Intelligence — ABC Corp</title>
        <meta name="description" content="Unified brand monitoring and GEO analytics: AI citations, SERP AI rankings, brand sentiment, dark funnel signals and page optimization." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://www.abc-corp.com/app/brand-intelligence" />
      </Head>
      <style>{BM_VARS}</style>

      {/* ── Full-page config (new users clicking onboarding CTAs) ── */}
      {configView && (
        <ConfigPage
          onBack={() => navigateTo(hasConfig ? 'analyse' : 'landing')}
          brandName={brandName} setBrandName={setBrandName}
          brandDescription={brandDescription} setBrandDescription={setBrandDescription}
          geoGoals={geoGoals} setGeoGoals={setGeoGoals}
          monitoredDomains={monitoredDomains} setMonitoredDomains={setMonitoredDomains}
          searchTerms={searchTerms} setSearchTerms={setSearchTerms}
          monitoringPeriodDays={monitoringPeriodDays} setMonitoringPeriodDays={setMonitoringPeriodDays}
          sitemapUrl={sitemapUrl} setSitemapUrl={setSitemapUrl}
          maxPages={maxPages} setMaxPages={setMaxPages}
          keys={keys} updateKey={updateKey}
          credFileRef={credFileRef} importCreds={importCreds} credMsg={credMsg}
          orgId={orgId} orgName={orgName} orgSecret={orgSecret}
          onOrgCreated={handleOrgCreated} onOrgConnected={handleOrgConnected}
          onOrgSync={handleOrgSync} onOrgPull={handleOrgPull} onOrgDisconnect={handleOrgDisconnect}
        />
      )}

      {/* ── Onboarding: full-screen when brand not configured ── */}
      {!configView && !hasConfig && (
        <OnboardingPage onOpenConfig={() => navigateTo('config')}/>
      )}

      {/* ── Main app: shown only when configured and not in config view ── */}
      {!configView && hasConfig && (
        <>
          {/* ── Header ── */}
          <header className="border-b border-edge bg-white sticky top-0 z-30">
            {/* Row 1: title + brand chip | data sources + settings gear */}
            <div className="container py-2.5 flex items-center gap-3">
              <Activity size={15} className="text-accent shrink-0"/>
              <span className="text-sm font-bold text-ink leading-none shrink-0">Brand Intelligence</span>

              {/* Brand + domain chip */}
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-accent/8 text-accent border border-accent/20 max-w-[260px] truncate">
                {brandName}
                {monitoredDomains[0] && <span className="text-accent/50 font-normal text-2xs shrink-0">{'· ' + monitoredDomains[0]}</span>}
              </span>

              <div className="ml-auto flex items-center gap-2">
                {/* Data status indicators */}
                <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg bg-surface-alt border border-edge" title="Data collection status: Mentions, Probes, GEO, SERP">
                  {[['mentions','M'],['probes','P'],['geo','G'],['serp','S']].map(function(item) {
                    const k = item[0], abbr = item[1]
                    return (
                      <span key={k} title={k + ' data: ' + (dataStatus[k] ? 'ready' : 'not collected')}
                        className={'text-2xs font-bold w-5 h-5 rounded flex items-center justify-center transition-colors ' + (dataStatus[k] ? 'bg-green-100 text-green-600' : 'bg-surface-alt text-ink-3')}>
                        {abbr}
                      </span>
                    )
                  })}
                </div>

                {/* Data Sources toggle */}
                <button
                  onClick={() => navigateTo(dataOpen ? 'analyse' : 'run')}
                  className={'inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ' + (dataOpen ? 'bg-ink text-white border-ink' : 'text-ink-2 border-edge hover:border-ink-3 hover:text-ink')}>
                  {dataOpen ? <X size={11}/> : <Database size={11}/>}
                  {dataOpen ? 'Close' : 'Data Sources'}
                </button>

                {/* Settings gear */}
                <button
                  onClick={() => navigateTo('config')}
                  title="Brand configuration &amp; API keys"
                  className="p-2 rounded-lg border border-edge text-ink-2 hover:text-accent hover:border-accent/40 transition-colors">
                  <Settings size={14}/>
                </button>
              </div>
            </div>

            {/* Row 2: analytics tabs (default) or data collection tabs */}
            <div className="border-t border-edge">
              <div className="container py-1.5 flex gap-0.5 overflow-x-auto">
                {(dataOpen ? DATA_TABS : ANALYZE_TABS).map(function(tabDef) {
                  const id = tabDef.id, label = tabDef.label, Icon = tabDef.icon
                  const dataKey = tabDef.dataKey, needsData = tabDef.needsData
                  const isActive = dataOpen ? collectTab === id : analyzeTab === id
                  const setTab   = dataOpen
                    ? function() { setCollectTab(id) }
                    : function() { setAnalyzeTab(id) }
                  const hasD = dataKey ? dataStatus[dataKey] : needsData ? dataStatus[needsData] : false
                  return (
                    <button key={id} onClick={setTab}
                      className={'inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg whitespace-nowrap transition-all border relative ' + (isActive ? 'bg-white text-accent shadow-sm border-edge' : 'text-ink-2 border-transparent hover:border-edge hover:text-ink')}>
                      <Icon size={11}/>{label}
                      {(dataKey || needsData) && (
                        <span className={'w-1.5 h-1.5 rounded-full shrink-0 ' + (hasD ? 'bg-green-400' : 'bg-edge-dark')}/>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Row 3: page filter bar (analytics mode, relevant tabs only) */}
            {!dataOpen && filterActive && (
              <div className="border-t border-edge bg-surface-alt px-4 py-2">
                <div className="container flex items-center gap-2 max-w-5xl">
                  <Filter size={11} className="text-ink-3 shrink-0"/>
                  <span className="text-2xs font-semibold text-ink-3 shrink-0">Filter by page</span>
                  <input value={filterInput} onChange={function(e) { setFilterInput(e.target.value) }}
                    onKeyDown={function(e) { e.key === 'Enter' && applyPageFilter() }}
                    placeholder="/blog/adobe-cdp-guide"
                    className="flex-1 border border-edge-dark rounded-lg px-3 py-1 text-xs text-ink placeholder-ink-3 bg-white outline-none focus:border-accent transition font-mono max-w-xs"/>
                  <button onClick={applyPageFilter}
                    className="text-2xs font-semibold text-white bg-accent px-3 py-1 rounded-lg hover:opacity-90 transition-opacity shrink-0">Apply</button>
                  {pageFilter && (
                    <span className="inline-flex items-center gap-1 text-2xs font-semibold text-accent bg-accent/8 border border-accent/20 px-2 py-0.5 rounded-full shrink-0">
                      {pageFilter}<button onClick={clearPageFilter} className="text-accent/60 hover:text-accent ml-0.5"><X size={9}/></button>
                    </span>
                  )}
                </div>
              </div>
            )}
          </header>

          {/* ── Content ── */}
          <main className="flex-1 container py-8 max-w-5xl">

            {/* DATA SOURCES panel */}
            {dataOpen && (
              <>
                <div style={{display:collectTab==='mentions'?'block':'none'}}>
                  <CollectMentions brandName={brandName} monitoredDomains={monitoredDomains} searchTerms={searchTerms} keys={keys} mentionsData={mentionsData}
                    mentionsLoading={mentionsLoading} mentionsError={mentionsError} fetchMentions={fetchMentions} updateKey={updateKey}/>
                </div>
                <div style={{display:collectTab==='geo'    ?'block':'none'}}>
                  <CollectGeo domain={monitoredDomains[0] || ''} sitemapUrl={sitemapUrl} maxPages={maxPages} keys={keys} geoData={geoData} onGeoResult={onGeoResult} orgId={orgId}/>
                </div>
                <div style={{display:collectTab==='probes' ?'block':'none'}}>
                  <CollectProbes brandName={brandName} domain={monitoredDomains[0] || ''} searchTerms={searchTerms} keys={keys} probesData={probesData} onProbesResult={onProbesResult} orgId={orgId}/>
                </div>
                <div style={{display:collectTab==='serp'   ?'block':'none'}}>
                  <SerpResults brandName={brandName.trim()} searchTerms={searchTerms} keys={keys} cachedData={serpData} onResult={onSerpResult} orgId={orgId}/>
                </div>
                <div style={{display:collectTab==='playbook'?'block':'none'}}>
                  <Playbook geoData={geoData} brandName={brandName.trim()}/>
                </div>
              </>
            )}

            {/* ANALYTICS dashboard */}
            {!dataOpen && (
              <>
                <div style={{display:analyzeTab==='darkfunnel'?'block':'none'}}>
                  <AnalyzeDarkFunnel mentionsData={mentionsData} pageFilter={pageFilter} hasConfig={hasConfig}
                    onCollect={() => goCollect('mentions')}
                    brandName={brandName} searchTerms={searchTerms} monitoredDomains={monitoredDomains}/>
                </div>
                <div style={{display:analyzeTab==='sentiment' ?'block':'none'}}>
                  <AnalyzeSentiment mentionsData={mentionsData} hasConfig={hasConfig}
                    onCollect={() => goCollect('mentions')}
                    brandName={brandName} searchTerms={searchTerms} monitoredDomains={monitoredDomains}/>
                </div>
                <div style={{display:analyzeTab==='grounding' ?'block':'none'}}>
                  <AnalyzeGrounding probesData={probesData} serpData={serpData} pageFilter={pageFilter} hasConfig={hasConfig}
                    onCollect={() => goCollect('probes')}/>
                </div>
                <div style={{display:analyzeTab==='citations' ?'block':'none'}}>
                  <AnalyzeCitations probesData={probesData} serpData={serpData} domain={monitoredDomains[0] || ''} pageFilter={pageFilter} hasConfig={hasConfig}
                    onCollect={() => goCollect('probes')}/>
                </div>
                <div style={{display:analyzeTab==='pages'     ?'block':'none'}}>
                  <AnalyzePages geoData={geoData} pageFilter={pageFilter} hasConfig={hasConfig}
                    onCollect={() => goCollect('geo')}/>
                </div>
                <div style={{display:analyzeTab==='analyzer'  ?'block':'none'}}>
                  <AnalyzePageAnalyzer/>
                </div>
              </>
            )}
          </main>

          <footer className="border-t border-edge py-5">
            <div className="container">
              <p className="text-2xs text-ink-3 text-center">
                Built by{' '}
                <a href="https://www.abc-corp.com" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline font-medium">
                  ABC Corp
                </a>
                {' '}· MarTech Solutions Architect, Munich &nbsp;·&nbsp; Open-source GEO analytics
              </p>
            </div>
          </footer>
        </>
      )}
    </div>
  )
}

BrandIntelligence.getLayout = page => page
