import { useState, useEffect } from 'react'
import { X, Key, Check, ExternalLink } from 'lucide-react'

const KEY_SECTIONS = [
  {
    title: 'GEO & Intelligence',
    fields: [
      { key: 'firecrawl',  label: 'Firecrawl',   description: 'Required for GEO Analysis — crawls your site pages', type: 'password', link: 'https://www.firecrawl.dev' },
      { key: 'searchapi',  label: 'SearchAPI.io', description: 'Google SERP + Google News — brand mentions & site URL coverage', type: 'password', link: 'https://www.searchapi.io' },
    ],
  },
  {
    title: 'Free AI Probes',
    note: 'No cost — generous free tiers. Best starting point for AI brand visibility.',
    fields: [
      { key: 'groq',         label: 'Groq',         description: 'LLaMA 3.3 70B — 14,400 req/day free. Tests brand knowledge from open-weight model training data.',         type: 'password', link: 'https://console.groq.com/keys',            badge: 'Free' },
      { key: 'tavily',       label: 'Tavily AI',     description: 'AI-native search — 1,000 searches/month free. Returns AI-synthesised answer + cited source URLs per query.', type: 'password', link: 'https://app.tavily.com/home',             badge: 'Free' },
      { key: 'brave_search', label: 'Brave Search',  description: 'Web search — 2,000 req/month free. Checks brand domain ranking across organic results per query.',           type: 'password', link: 'https://api.search.brave.com/register',    badge: 'Free' },
      { key: 'you_com',      label: 'You.com',       description: 'AI-enhanced search — free tier. Returns AI snippets and ranked web hits with source URLs.',                  type: 'password', link: 'https://api.you.com/',                    badge: 'Free' },
    ],
  },
  {
    title: 'AI Engines (Brand Probes)',
    fields: [
      { key: 'perplexity', label: 'Perplexity',  description: 'Live web citations & brand visibility',             type: 'password', link: 'https://www.perplexity.ai/settings/api' },
      { key: 'openai',     label: 'OpenAI',       description: 'ChatGPT brand probe (GPT-4o mini)',                 type: 'password', link: 'https://platform.openai.com/api-keys' },
      { key: 'anthropic',  label: 'Anthropic',    description: 'Claude brand probe (claude-haiku)',                 type: 'password', link: 'https://console.anthropic.com/settings/keys' },
      { key: 'gemini',     label: 'Google Gemini',description: 'Gemini brand probe (gemini-2.0-flash)',             type: 'password', link: 'https://makersuite.google.com/app/apikey' },
    ],
  },
  {
    title: 'News & Media',
    fields: [
      { key: 'newsapi',     label: 'NewsAPI',      description: 'Global news articles',       type: 'password', link: 'https://newsapi.org/register' },
      { key: 'currentsapi', label: 'Currents API', description: 'Real-time news search',      type: 'password', link: 'https://currentsapi.services/en/register' },
      { key: 'thenewsapi',  label: 'TheNewsAPI',   description: 'News aggregator',            type: 'password', link: 'https://www.thenewsapi.com/register' },
    ],
  },
  {
    title: 'Social Listening',
    fields: [
      { key: 'reddit_subreddit',      label: 'Reddit Subreddit',     description: 'Optional: limit Reddit to one community', type: 'text' },
      { key: 'brand24',               label: 'Brand24',              description: 'Social listening platform',               type: 'password', link: 'https://brand24.com' },
      { key: 'mention_token',         label: 'Mention.com Token',    description: 'Mention.com access token',                type: 'password', link: 'https://app.mention.com' },
      { key: 'mention_account_id',    label: 'Mention Account ID',   description: 'Your Mention.com account ID',             type: 'text' },
      { key: 'brandwatch_token',      label: 'Brandwatch Token',     description: 'Enterprise social analytics',             type: 'password', link: 'https://www.brandwatch.com' },
      { key: 'brandwatch_project_id', label: 'Brandwatch Project ID',description: 'Brandwatch project identifier',           type: 'text' },
      { key: 'meltwater',             label: 'Meltwater',            description: 'Media intelligence platform',             type: 'password', link: 'https://www.meltwater.com' },
      { key: 'cision',                label: 'Cision',               description: 'PR & media monitoring',                   type: 'password', link: 'https://www.cision.com' },
    ],
  },
]

// Flat list for configured-count calculation
const ALL_FIELDS = KEY_SECTIONS.flatMap(s => s.fields)

export default function SettingsPanel({ onClose }) {
  const [keys,  setKeys]  = useState({})
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try { setKeys(JSON.parse(localStorage.getItem('bm_keys') || '{}')) } catch {}
  }, [])

  const save = () => {
    localStorage.setItem('bm_keys', JSON.stringify(keys))
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const configuredCount = ALL_FIELDS.filter(f => keys[f.key]?.trim()).length

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/30 z-40"
        style={{ backdropFilter: 'blur(2px)' }}
      />

      {/* Panel — uses site font/colours via Tailwind */}
      <div className="fixed top-0 right-0 bottom-0 w-[420px] max-w-full bg-surface border-l border-edge z-50 flex flex-col shadow-card-hover">

        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-edge shrink-0">
          <Key size={15} className="text-accent" />
          <span className="text-sm font-semibold text-ink flex-1">API Keys</span>
          {configuredCount > 0 && (
            <span className="text-2xs font-bold bg-accent text-white rounded-full px-2.5 py-0.5">
              {configuredCount} configured
            </span>
          )}
          <button onClick={onClose} className="text-ink-3 hover:text-ink transition-colors p-1 -mr-1">
            <X size={17} />
          </button>
        </div>

        {/* Info note */}
        <div className="mx-5 mt-4 px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 leading-relaxed shrink-0">
          Keys are stored only in your browser (localStorage) and sent only when fetching mentions — never stored server-side.
          Reddit, Hacker News and GDELT are always free with no key required.
        </div>

        {/* Fields */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {KEY_SECTIONS.map(section => (
            <div key={section.title}>
              <div className="flex items-center gap-2 mb-3 pb-1.5 border-b border-edge">
                <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 flex-1">
                  {section.title}
                </p>
                {section.note && (
                  <span className="text-2xs text-green-600 font-medium">{section.note}</span>
                )}
              </div>
              <div className="space-y-4">
                {section.fields.map(field => {
                  const val    = keys[field.key] || ''
                  const hasVal = val.trim().length > 0
                  return (
                    <div key={field.key}>
                      <div className="flex items-center gap-1.5 mb-1">
                        <label className="text-xs font-semibold text-ink">{field.label}</label>
                        {field.badge && (
                          <span className="text-2xs font-bold px-1.5 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-200">
                            {field.badge}
                          </span>
                        )}
                        {hasVal && <Check size={11} className="text-green-500" />}
                        {field.link && (
                          <a
                            href={field.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-auto inline-flex items-center gap-1 text-2xs text-accent hover:underline"
                          >
                            Get key <ExternalLink size={9} />
                          </a>
                        )}
                      </div>
                      <p className="text-2xs text-ink-3 mb-1.5 leading-relaxed">{field.description}</p>
                      <input
                        type={field.type}
                        value={val}
                        onChange={e => setKeys(k => ({ ...k, [field.key]: e.target.value }))}
                        placeholder={field.type === 'password' ? '••••••••••••••••' : field.label}
                        className="w-full border border-edge-dark rounded-lg px-3.5 py-2 text-sm text-ink placeholder-ink-3 bg-surface-alt outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
                        style={field.type === 'password' ? { fontFamily: 'monospace' } : {}}
                      />
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-edge shrink-0">
          <button
            onClick={save}
            className="w-full inline-flex items-center justify-center gap-2 bg-accent text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:opacity-90 transition-opacity"
          >
            {saved ? <><Check size={14} />Saved</> : 'Save API Keys'}
          </button>
        </div>
      </div>
    </>
  )
}
