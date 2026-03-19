import { useState, useCallback } from 'react'
import Head from 'next/head'
import { CATEGORIES, TOOLS, formatStars, getLicenseColor } from '../data/openSourceTools'

export default function OpenSourceMartech() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [stack, setStack] = useState([])
  const [dragOver, setDragOver] = useState(false)

  const filtered = TOOLS.filter(t => {
    const matchCat = activeCategory === 'All' || t.category === activeCategory
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.tags.some(tag => tag.includes(q))
    return matchCat && matchSearch
  })

  const stackTools = TOOLS.filter(t => stack.includes(t.id))

  const addToStack = useCallback((id) => {
    setStack(prev => prev.includes(id) ? prev : [...prev, id])
  }, [])

  const removeFromStack = useCallback((id) => {
    setStack(prev => prev.filter(x => x !== id))
  }, [])

  const copyStack = () => {
    const lines = stackTools.map(t => `${t.category}: ${t.name} — ${t.url}`)
    navigator.clipboard.writeText(lines.join('\n'))
      .then(() => alert('Stack copied to clipboard!'))
      .catch(() => alert(lines.join('\n')))
  }

  const onDragStart = (e, id) => {
    e.dataTransfer.setData('toolId', id)
    e.dataTransfer.effectAllowed = 'copy'
  }

  const onDrop = (e) => {
    e.preventDefault()
    const id = e.dataTransfer.getData('toolId')
    if (id) addToStack(id)
    setDragOver(false)
  }

  const stackByCategory = CATEGORIES.reduce((acc, cat) => {
    const tools = stackTools.filter(t => t.category === cat.id)
    if (tools.length) acc[cat.id] = { label: cat.full, tools }
    return acc
  }, {})

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Open Source MarTech Stack Builder',
    description: 'A curated list of open source marketing technology tools.',
    author: { '@type': 'Person', name: 'Santosh Pradhan', url: 'https://pradhan.is' },
    numberOfItems: TOOLS.length,
    itemListElement: TOOLS.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      url: t.url,
      description: t.description,
    })),
  }

  return (
    <>
      <Head>
        <title>Open Source MarTech Stack Builder | pradhan.is</title>
        <meta name="description" content={`${TOOLS.length} open source marketing technology tools — search, filter, and build your stack visually.`} />
        <meta property="og:title" content="Open Source MarTech Stack Builder" />
        <meta property="og:description" content={`Curated by Santosh Pradhan — ${TOOLS.length} open source tools to build a privacy-first MarTech stack.`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </Head>

      {/* Page header */}
      <div className="py-14 border-b border-edge">
        <div className="container">
          <p className="section-label">Open Source</p>
          <h1 className="text-3xl font-semibold text-ink mb-3">MarTech Stack Builder</h1>
          <p className="text-sm text-ink-2 max-w-xl leading-relaxed">
            {TOOLS.length} open source tools across every layer of the modern MarTech stack.
            Search, filter by category, and drag tools to build your stack.
          </p>
        </div>
      </div>

      <div className="container py-10 pb-20">

        {/* Search + filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <input
            type="search"
            className="flex-1 max-w-sm border border-edge-dark rounded-lg px-4 py-2.5 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
            placeholder="Search tools, tags…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Search open source MarTech tools"
          />
          <div className="flex flex-wrap gap-2">
            {['All', ...CATEGORIES.map(c => c.id)].map(cat => (
              <button
                key={cat}
                title={CATEGORIES.find(c => c.id === cat)?.full}
                className={`text-xs px-3 py-1.5 rounded-full border font-medium transition ${
                  activeCategory === cat
                    ? 'bg-accent text-white border-accent'
                    : 'border-edge-dark text-ink-2 hover:border-ink hover:text-ink'
                }`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat === 'All' ? 'All' : CATEGORIES.find(c => c.id === cat)?.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">

          {/* Tool catalog */}
          <div>
            <p className="text-xs text-ink-3 mb-5">
              {filtered.length} tool{filtered.length !== 1 ? 's' : ''}
              {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
              {search ? ` matching "${search}"` : ''}
            </p>

            {filtered.length === 0 && (
              <p className="text-sm text-ink-3 py-8">No tools match. Try a different search or category.</p>
            )}

            <div className="space-y-4">
              {filtered.map(tool => {
                const inStack = stack.includes(tool.id)
                return (
                  <div
                    key={tool.id}
                    draggable
                    onDragStart={e => onDragStart(e, tool.id)}
                    className={`border rounded-lg p-5 cursor-grab active:cursor-grabbing transition-all hover:shadow-card-hover ${
                      inStack
                        ? 'border-accent bg-blue-50/30'
                        : 'border-edge hover:border-edge-dark'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <span className="text-2xs font-bold uppercase tracking-[0.1em] text-accent">
                          {tool.category}
                        </span>
                        <h3 className="text-sm font-semibold text-ink mt-0.5">{tool.name}</h3>
                      </div>
                      <button
                        onClick={() => inStack ? removeFromStack(tool.id) : addToStack(tool.id)}
                        aria-label={inStack ? `Remove ${tool.name}` : `Add ${tool.name}`}
                        className={`flex-shrink-0 w-8 h-8 rounded-full border text-sm font-medium flex items-center justify-center transition-all ${
                          inStack
                            ? 'bg-accent border-accent text-white'
                            : 'border-edge-dark text-ink-2 hover:border-accent hover:text-accent'
                        }`}
                      >
                        {inStack ? '✓' : '+'}
                      </button>
                    </div>

                    <p className="text-xs text-ink-2 leading-relaxed mb-3">{tool.description}</p>

                    <div className="flex items-center flex-wrap gap-3">
                      <span
                        className="text-2xs font-semibold border rounded px-1.5 py-0.5"
                        style={{ borderColor: getLicenseColor(tool.license), color: getLicenseColor(tool.license) }}
                      >
                        {tool.license}
                      </span>
                      <span className="text-xs text-ink-3">★ {formatStars(tool.stars)}</span>
                      <a
                        href={tool.github}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-xs text-accent hover:underline ml-auto"
                        onClick={e => e.stopPropagation()}
                      >
                        GitHub ↗
                      </a>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {tool.tags.map(tag => (
                        <span key={tag} className="text-2xs text-ink-3 bg-surface-alt border border-edge rounded px-2 py-0.5">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Stack builder */}
          <div className="sticky top-20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-ink">Your Stack</h2>
              {stackTools.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-3">{stackTools.length} tool{stackTools.length !== 1 ? 's' : ''}</span>
                  <button
                    onClick={copyStack}
                    className="text-xs border border-edge-dark rounded px-2.5 py-1 text-ink-2 hover:border-accent hover:text-accent transition"
                  >
                    Copy
                  </button>
                  <button
                    onClick={() => setStack([])}
                    className="text-xs border border-edge-dark rounded px-2.5 py-1 text-ink-2 hover:border-red-400 hover:text-red-500 transition"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            <div
              className={`min-h-64 border-2 border-dashed rounded-lg p-4 transition-all ${
                dragOver
                  ? 'border-accent bg-blue-50/30'
                  : 'border-edge-dark'
              }`}
              onDrop={onDrop}
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
            >
              {stackTools.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-center">
                  <span className="text-2xl text-edge-dark mb-3">⊕</span>
                  <p className="text-xs text-ink-3 max-w-[180px] leading-relaxed">
                    Drag tools here or tap <strong>+</strong> to build your stack
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {Object.entries(stackByCategory).map(([catId, { label, tools }]) => (
                    <div key={catId}>
                      <p className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-2">{label}</p>
                      <div className="space-y-1.5">
                        {tools.map(tool => (
                          <div
                            key={tool.id}
                            className="flex items-center justify-between bg-surface-alt border border-edge rounded px-3 py-2"
                          >
                            <span className="text-xs font-medium text-ink">{tool.name}</span>
                            <button
                              onClick={() => removeFromStack(tool.id)}
                              aria-label={`Remove ${tool.name}`}
                              className="text-ink-3 hover:text-red-500 transition text-base leading-none ml-2"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {stackTools.length > 0 && (
              <p className="mt-4 text-xs text-ink-2 leading-relaxed bg-surface-alt border border-edge rounded-lg p-4">
                Your stack covers <strong>{Object.keys(stackByCategory).length}</strong> layer
                {Object.keys(stackByCategory).length !== 1 ? 's' : ''} —{' '}
                {Object.keys(stackByCategory).join(', ')}.
              </p>
            )}
          </div>

        </div>
      </div>
    </>
  )
}
