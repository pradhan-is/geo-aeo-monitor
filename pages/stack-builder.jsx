import { useState, useMemo, useCallback, useRef } from 'react'
import Head from 'next/head'
import { LAYER_GROUPS, TOOLS } from '../data/martech-tools'
import CONFIG from '../components/Constants'

// ─── colour maps ──────────────────────────────────────────────────────────────
const GROUP_COLORS = {
  indigo: {
    border: 'border-indigo-200',
    bg: 'bg-indigo-50',
    label: 'text-indigo-700',
    header: 'bg-indigo-600',
    headerText: 'text-white',
    dropActive: 'border-indigo-400 bg-indigo-50',
    chipBg: 'bg-indigo-100 text-indigo-800',
  },
  blue: {
    border: 'border-blue-200',
    bg: 'bg-blue-50',
    label: 'text-blue-700',
    header: 'bg-blue-600',
    headerText: 'text-white',
    dropActive: 'border-blue-400 bg-blue-50',
    chipBg: 'bg-blue-100 text-blue-800',
  },
  emerald: {
    border: 'border-emerald-200',
    bg: 'bg-emerald-50',
    label: 'text-emerald-700',
    header: 'bg-emerald-600',
    headerText: 'text-white',
    dropActive: 'border-emerald-400 bg-emerald-50',
    chipBg: 'bg-emerald-100 text-emerald-800',
  },
  amber: {
    border: 'border-amber-200',
    bg: 'bg-amber-50',
    label: 'text-amber-700',
    header: 'bg-amber-500',
    headerText: 'text-white',
    dropActive: 'border-amber-400 bg-amber-50',
    chipBg: 'bg-amber-100 text-amber-800',
  },
  slate: {
    border: 'border-slate-200',
    bg: 'bg-slate-50',
    label: 'text-slate-700',
    header: 'bg-slate-600',
    headerText: 'text-white',
    dropActive: 'border-slate-400 bg-slate-50',
    chipBg: 'bg-slate-200 text-slate-800',
  },
}

// ─── flatten all sublayers once ───────────────────────────────────────────────
const ALL_SUBLAYERS = LAYER_GROUPS.flatMap(g =>
  g.sublayers.map(sl => ({ ...sl, groupId: g.id, groupColor: g.color }))
)

// ─── build initial stack state ────────────────────────────────────────────────
const EMPTY_STACK = ALL_SUBLAYERS.reduce((acc, sl) => {
  acc[sl.id] = []
  return acc
}, {})

// ─── tool lookup map ──────────────────────────────────────────────────────────
const TOOL_MAP = Object.fromEntries(TOOLS.map(t => [t.id, t]))

// ─── filter group labels ──────────────────────────────────────────────────────
const FILTER_GROUPS = [
  { id: 'all', label: 'All' },
  ...LAYER_GROUPS.map(g => ({ id: g.id, label: g.label })),
]

// ─── ToolChip ─────────────────────────────────────────────────────────────────
function ToolChip({ toolId, chipBg, onRemove }) {
  const tool = TOOL_MAP[toolId]
  if (!tool) return null
  return (
    <span
      className={`inline-flex items-center gap-1 text-2xs font-medium rounded px-1.5 py-0.5 ${chipBg}`}
    >
      {tool.name}
      <button
        onClick={() => onRemove(toolId)}
        aria-label={`Remove ${tool.name}`}
        className="opacity-60 hover:opacity-100 transition leading-none text-xs font-bold"
      >
        ×
      </button>
    </span>
  )
}

// ─── DropZone ─────────────────────────────────────────────────────────────────
function DropZone({ layerId, label, groupColor, stack, onDrop, onRemove, draggingTool }) {
  const [dropState, setDropState] = useState('idle') // 'idle' | 'valid' | 'invalid'
  const c = GROUP_COLORS[groupColor]
  const toolIds = stack[layerId] || []
  const dragCounterRef = useRef(0)

  const isValid = draggingTool ? draggingTool.layers.includes(layerId) : null

  const handleDragEnter = useCallback((e) => {
    e.preventDefault()
    dragCounterRef.current += 1
    if (dragCounterRef.current === 1) {
      setDropState(isValid ? 'valid' : 'invalid')
    }
  }, [isValid])

  const handleDragLeave = useCallback(() => {
    dragCounterRef.current -= 1
    if (dragCounterRef.current === 0) {
      setDropState('idle')
    }
  }, [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = isValid ? 'copy' : 'none'
  }, [isValid])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    dragCounterRef.current = 0
    setDropState('idle')
    onDrop(layerId)
  }, [layerId, onDrop])

  let zoneClass = `min-h-[80px] rounded border-2 border-dashed p-2 flex flex-wrap gap-1.5 content-start transition-all duration-150 `
  if (dropState === 'valid') {
    zoneClass += c.dropActive
  } else if (dropState === 'invalid') {
    zoneClass += 'border-red-300 bg-red-50'
  } else {
    zoneClass += `${c.border} ${toolIds.length ? c.bg : 'bg-transparent'}`
  }

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <p className={`text-2xs font-semibold uppercase tracking-wide ${c.label}`}>{label}</p>
      )}
      <div
        className={zoneClass}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {toolIds.length === 0 ? (
          <span className="text-2xs text-ink-3 self-center w-full text-center py-1 pointer-events-none select-none">
            drop here
          </span>
        ) : (
          toolIds.map(id => (
            <ToolChip key={id} toolId={id} chipBg={c.chipBg} onRemove={onRemove} />
          ))
        )}
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function MarTechStackBuilder() {
  const [search, setSearch] = useState('')
  const [activeGroup, setActiveGroup] = useState('all')
  const [filterOSS, setFilterOSS] = useState(false)
  const [filterMACH, setFilterMACH] = useState(false)
  const [stack, setStack] = useState(EMPTY_STACK)
  const [draggingTool, setDraggingTool] = useState(null)
  const [copied, setCopied] = useState(false)

  // ── filtered tool list ──────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return TOOLS.filter(t => {
      if (filterOSS && !t.isOpenSource) return false
      if (filterMACH && !t.isMACH) return false
      if (activeGroup !== 'all') {
        const groupSublayerIds = LAYER_GROUPS.find(g => g.id === activeGroup)?.sublayers.map(s => s.id) ?? []
        if (!t.layers.some(l => groupSublayerIds.includes(l))) return false
      }
      if (q) {
        return (
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some(tag => tag.toLowerCase().includes(q))
        )
      }
      return true
    })
  }, [search, activeGroup, filterOSS, filterMACH])

  // ── all tool IDs currently in stack ────────────────────────────────────────
  const stackedIds = useMemo(
    () => new Set(Object.values(stack).flat()),
    [stack]
  )

  const totalStackCount = stackedIds.size

  // ── drag handlers ───────────────────────────────────────────────────────────
  const handleDragStart = useCallback((e, tool) => {
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('toolId', tool.id)
    setDraggingTool(tool)
  }, [])

  const handleDragEnd = useCallback(() => {
    setDraggingTool(null)
  }, [])

  // ── drop onto a zone ────────────────────────────────────────────────────────
  const handleDrop = useCallback((layerId) => {
    if (!draggingTool) return
    if (!draggingTool.layers.includes(layerId)) return
    setStack(prev => {
      const existing = prev[layerId] || []
      if (existing.includes(draggingTool.id)) return prev
      return { ...prev, [layerId]: [...existing, draggingTool.id] }
    })
  }, [draggingTool])

  // ── quick-add (+ button) — adds to first matching layer zone ───────────────
  const handleQuickAdd = useCallback((tool) => {
    if (stackedIds.has(tool.id)) {
      // remove from all layers
      setStack(prev => {
        const next = { ...prev }
        for (const key of Object.keys(next)) {
          next[key] = next[key].filter(id => id !== tool.id)
        }
        return next
      })
      return
    }
    // add to first matching layer
    const firstLayer = ALL_SUBLAYERS.find(sl => tool.layers.includes(sl.id))
    if (!firstLayer) return
    setStack(prev => {
      const existing = prev[firstLayer.id] || []
      if (existing.includes(tool.id)) return prev
      return { ...prev, [firstLayer.id]: [...existing, tool.id] }
    })
  }, [stackedIds])

  // ── remove from stack ───────────────────────────────────────────────────────
  const handleRemove = useCallback((toolId) => {
    setStack(prev => {
      const next = { ...prev }
      for (const key of Object.keys(next)) {
        next[key] = next[key].filter(id => id !== toolId)
      }
      return next
    })
  }, [])

  // ── clear all ───────────────────────────────────────────────────────────────
  const handleClearAll = useCallback(() => {
    setStack(EMPTY_STACK)
  }, [])

  // ── export / copy ───────────────────────────────────────────────────────────
  const handleExport = useCallback(() => {
    const lines = ['MarTech Stack — pradhan.is Stack Builder', '']
    for (const group of LAYER_GROUPS) {
      const groupLines = []
      for (const sl of group.sublayers) {
        const ids = stack[sl.id] || []
        if (ids.length) {
          const names = ids.map(id => TOOL_MAP[id]?.name).filter(Boolean).join(', ')
          groupLines.push(`  ${sl.label}: ${names}`)
        }
      }
      if (groupLines.length) {
        lines.push(group.label.toUpperCase())
        lines.push(...groupLines)
        lines.push('')
      }
    }
    const text = lines.join('\n').trim()
    navigator.clipboard.writeText(text)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {
        // fallback
        const ta = document.createElement('textarea')
        ta.value = text
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
  }, [stack])

  // ── schema ──────────────────────────────────────────────────────────────────
  const HOST = CONFIG.HOST_URL
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': HOST + '/stack-builder#app',
    name: 'MarTech Stack Builder',
    description: 'Interactive tool for designing enterprise MarTech stacks. Browse ' + TOOLS.length + '+ platforms across Experience, Orchestration, Content, Customer Context, and Data Foundation layers — drag tools onto the canvas to build your architecture.',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: HOST + '/stack-builder',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/InStock' },
    author: {
      '@type': 'Person',
      name: 'Santosh Pradhan',
      url: HOST,
      jobTitle: 'MarTech Solutions Architect',
    },
    about: {
      '@type': 'Thing',
      name: 'MarTech Stack',
      description: 'Marketing technology stack covering CDP, CRM, automation, analytics, content, and data infrastructure.',
    },
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is a MarTech stack?',
        acceptedAnswer: { '@type': 'Answer', text: 'A MarTech stack is the collection of software tools a marketing team uses to plan, execute, and measure campaigns — including CRM, CDP, marketing automation, analytics, content management, and advertising platforms.' },
      },
      {
        '@type': 'Question',
        name: 'How many MarTech tools are in the stack builder?',
        acceptedAnswer: { '@type': 'Answer', text: 'The MarTech Stack Builder by Santosh Pradhan covers ' + TOOLS.length + '+ tools and platforms organised across five layers: Experience, Orchestration, Content, Customer Context, and Data Foundation.' },
      },
      {
        '@type': 'Question',
        name: 'How do I design my MarTech stack architecture?',
        acceptedAnswer: { '@type': 'Answer', text: 'Use the MarTech Stack Builder at pradhan.is/stack-builder to browse platforms by layer, drag tools onto the canvas, and visualise your stack. The tool is free and requires no account.' },
      },
    ],
  }

  return (
    <>
      <Head>
        <title>MarTech Stack Builder — Design Your Enterprise MarTech Architecture | Santosh Pradhan</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta
          name="description"
          content={'Browse ' + TOOLS.length + '+ MarTech tools and design your enterprise stack across CDP, CRM, automation, analytics, content, and data layers. Free interactive canvas by Santosh Pradhan.'}
        />
        <meta name="keywords" content="MarTech stack builder, enterprise MarTech architecture, CDP tools, marketing automation platforms, MarTech landscape, Santosh Pradhan, MarTech consultant Munich" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={HOST + '/stack-builder'} />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME} />
        <meta property="og:url" content={HOST + '/stack-builder'} />
        <meta property="og:locale" content="en_US" />
        <meta property="og:title" content={'MarTech Stack Builder — ' + TOOLS.length + '+ Tools | Santosh Pradhan'} />
        <meta property="og:description" content="Interactive canvas for designing enterprise MarTech stacks. Browse CDPs, CRMs, automation platforms, analytics tools, and more — organised by architectural layer." />
        <meta property="og:image" content={HOST + '/img/profile.png'} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="MarTech Stack Builder by Santosh Pradhan" />

        {/* Twitter / X card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@ipradhansk" />
        <meta name="twitter:creator" content="@ipradhansk" />
        <meta name="twitter:title" content={'MarTech Stack Builder — ' + TOOLS.length + '+ Tools | Santosh Pradhan'} />
        <meta name="twitter:description" content="Interactive canvas for designing enterprise MarTech stacks. Browse CDPs, CRMs, automation platforms, analytics tools, and more — organised by architectural layer." />
        <meta name="twitter:image" content={HOST + '/img/profile.png'} />

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: HOST },
            { '@type': 'ListItem', position: 2, name: 'MarTech Stack Builder', item: HOST + '/stack-builder' },
          ],
        }) }} />
      </Head>

      {/* Page header */}
      <div className="py-14 border-b border-edge">
        <div className="container">
          <p className="section-label">Tools &amp; Platforms</p>
          <h1 className="text-3xl font-semibold text-ink mb-3">MarTech Stack Builder</h1>
          <p className="text-sm text-ink-2 max-w-xl leading-relaxed">
            Browse {TOOLS.length}+ platforms across every layer of the modern MarTech stack.
            Drag tools onto the canvas to design your stack architecture.
          </p>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="container py-8 pb-20">
        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* ── Canvas (right on desktop, top on mobile) ────────────────── */}
          <div className="w-full lg:flex-1 order-1 lg:order-2">
            {/* Canvas header */}
            <div className="flex items-center justify-between mb-4 gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-ink">Your Stack</h2>
                {totalStackCount > 0 && (
                  <span className="text-2xs text-white bg-accent rounded-full px-2 py-0.5 font-medium">
                    {totalStackCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExport}
                  disabled={totalStackCount === 0}
                  className="text-xs border border-edge-dark rounded px-3 py-1.5 text-ink-2 hover:border-accent hover:text-accent transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {copied ? 'Copied!' : 'Export'}
                </button>
                <button
                  onClick={handleClearAll}
                  disabled={totalStackCount === 0}
                  className="text-xs border border-edge-dark rounded px-3 py-1.5 text-ink-2 hover:border-red-400 hover:text-red-500 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* Layer groups */}
            <div className="space-y-3">
              {LAYER_GROUPS.map(group => {
                const c = GROUP_COLORS[group.color]
                return (
                  <div key={group.id} className={`rounded-lg border ${c.border} overflow-hidden`}>
                    {/* Group header */}
                    <div className={`${c.header} px-4 py-2 flex items-baseline justify-between`}>
                      <span className={`text-xs font-semibold ${c.headerText}`}>{group.label}</span>
                      <span className={`text-2xs ${c.headerText} opacity-75`}>{group.description}</span>
                    </div>

                    {/* Sublayers */}
                    <div className={`${c.bg} p-3`}>
                      {group.id === 'experience' ? (
                        // 2×4 grid for experience sublayers
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {group.sublayers.map(sl => (
                            <DropZone
                              key={sl.id}
                              layerId={sl.id}
                              label={sl.label}
                              groupColor={group.color}
                              stack={stack}
                              onDrop={handleDrop}
                              onRemove={handleRemove}
                              draggingTool={draggingTool}
                            />
                          ))}
                        </div>
                      ) : group.id === 'customer-context' ? (
                        // Two side-by-side zones
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {group.sublayers.map(sl => (
                            <DropZone
                              key={sl.id}
                              layerId={sl.id}
                              label={sl.label}
                              groupColor={group.color}
                              stack={stack}
                              onDrop={handleDrop}
                              onRemove={handleRemove}
                              draggingTool={draggingTool}
                            />
                          ))}
                        </div>
                      ) : (
                        // Single wide drop zone
                        group.sublayers.map(sl => (
                          <DropZone
                            key={sl.id}
                            layerId={sl.id}
                            label={null}
                            groupColor={group.color}
                            stack={stack}
                            onDrop={handleDrop}
                            onRemove={handleRemove}
                            draggingTool={draggingTool}
                          />
                        ))
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {totalStackCount === 0 && (
              <p className="mt-3 text-xs text-ink-3 text-center py-2">
                Drag tools from the catalog or tap <strong>+</strong> to add them to your stack.
              </p>
            )}
          </div>

          {/* ── Tool Catalog (left on desktop, bottom on mobile) ─────────── */}
          <div className="w-full lg:w-[380px] lg:flex-none order-2 lg:order-1 lg:sticky lg:top-20">

            {/* Search */}
            <div className="mb-3">
              <input
                type="search"
                className="w-full border border-edge-dark rounded-lg px-4 py-2.5 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
                placeholder="Search tools, tags, vendors…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                aria-label="Search MarTech tools"
              />
            </div>

            {/* Layer filter pills */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {FILTER_GROUPS.map(fg => (
                <button
                  key={fg.id}
                  onClick={() => setActiveGroup(fg.id)}
                  className={`text-2xs px-2.5 py-1 rounded-full border font-medium transition ${
                    activeGroup === fg.id
                      ? 'bg-accent text-white border-accent'
                      : 'border-edge-dark text-ink-2 hover:border-ink hover:text-ink'
                  }`}
                >
                  {fg.label}
                </button>
              ))}
            </div>

            {/* OSS / MACH toggles */}
            <div className="flex gap-2 mb-3">
              <button
                onClick={() => setFilterOSS(v => !v)}
                className={`text-2xs px-2.5 py-1 rounded border font-medium transition ${
                  filterOSS
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'border-edge-dark text-ink-2 hover:border-emerald-500 hover:text-emerald-600'
                }`}
              >
                Open Source
              </button>
              <button
                onClick={() => setFilterMACH(v => !v)}
                className={`text-2xs px-2.5 py-1 rounded border font-medium transition ${
                  filterMACH
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'border-edge-dark text-ink-2 hover:border-purple-500 hover:text-purple-600'
                }`}
              >
                MACH Alliance
              </button>
            </div>

            {/* Result count */}
            <p className="text-2xs text-ink-3 mb-3">
              {filtered.length} tool{filtered.length !== 1 ? 's' : ''}
              {activeGroup !== 'all' ? ` in ${FILTER_GROUPS.find(g => g.id === activeGroup)?.label}` : ''}
              {search ? ` matching "${search}"` : ''}
              {filterOSS ? ' · OSS only' : ''}
              {filterMACH ? ' · MACH only' : ''}
            </p>

            {/* Scrollable tool list */}
            <div className="overflow-y-auto max-h-[72vh] space-y-1.5 pr-0.5">
              {filtered.length === 0 && (
                <p className="text-sm text-ink-3 py-6 text-center">
                  No tools match. Try a different search or filter.
                </p>
              )}

              {filtered.map(tool => {
                const inStack = stackedIds.has(tool.id)
                return (
                  <div
                    key={tool.id}
                    draggable
                    onDragStart={e => handleDragStart(e, tool)}
                    onDragEnd={handleDragEnd}
                    className={`flex items-start gap-2 border rounded-lg px-3 py-2.5 cursor-grab active:cursor-grabbing transition-all ${
                      inStack
                        ? 'border-accent bg-blue-50/40'
                        : 'border-edge hover:border-edge-dark hover:shadow-sm'
                    }`}
                  >
                    {/* Drag handle */}
                    <span className="text-ink-3 text-base leading-none mt-0.5 select-none flex-shrink-0">
                      ⠿
                    </span>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <span className="text-sm font-semibold text-ink leading-snug line-clamp-1">
                          {tool.name}
                        </span>
                        <button
                          onClick={() => handleQuickAdd(tool)}
                          aria-label={inStack ? `Remove ${tool.name}` : `Add ${tool.name}`}
                          className={`flex-shrink-0 w-6 h-6 rounded-full border text-xs font-bold flex items-center justify-center transition-all mt-0.5 ${
                            inStack
                              ? 'bg-accent border-accent text-white'
                              : 'border-edge-dark text-ink-2 hover:border-accent hover:text-accent'
                          }`}
                        >
                          {inStack ? '✓' : '+'}
                        </button>
                      </div>

                      <p className="text-xs text-ink-2 leading-relaxed line-clamp-2 mt-0.5">
                        {tool.description}
                      </p>

                      <div className="flex items-center flex-wrap gap-1.5 mt-1.5">
                        {tool.isOpenSource && (
                          <span className="text-2xs font-semibold border border-emerald-400 text-emerald-600 rounded px-1.5 py-0.5">
                            OSS
                          </span>
                        )}
                        {tool.isMACH && (
                          <span className="text-2xs font-semibold border border-purple-400 text-purple-600 rounded px-1.5 py-0.5">
                            MACH
                          </span>
                        )}
                        {tool.tags.map(tag => (
                          <span
                            key={tag}
                            className="text-2xs text-ink-3 bg-surface-alt border border-edge rounded px-1.5 py-0.5"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

        </div>
      </div>
    </>
  )
}
