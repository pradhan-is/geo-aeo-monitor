import { useState } from 'react'
import CONFIG from '../../Constants'

const FAQItem = ({ q, a, isOpen, onToggle }) => (
  <div className="border-b border-edge last:border-0">
    <button
      onClick={onToggle}
      className="w-full flex items-start justify-between gap-4 py-5 text-left group"
      aria-expanded={isOpen}
    >
      <span className={`text-sm font-medium leading-snug transition-colors ${isOpen ? 'text-ink' : 'text-ink-2 group-hover:text-ink'}`}>
        {q}
      </span>
      <span className={`shrink-0 mt-0.5 text-ink-3 transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <line x1="7" y1="1" x2="7" y2="13" />
          <line x1="1" y1="7" x2="13" y2="7" />
        </svg>
      </span>
    </button>
    <div className={`overflow-hidden transition-all duration-200 ${isOpen ? 'max-h-96 pb-5' : 'max-h-0'}`}>
      <p className="text-sm text-ink-2 leading-7">{a}</p>
    </div>
  </div>
)

const FAQ = () => {
  const faqs = CONFIG.HOME_FAQ_VISIBLE
  const [openIndex, setOpenIndex] = useState(null)

  const toggle = i => setOpenIndex(prev => prev === i ? null : i)

  return (
    <section className="py-20 bg-surface-alt border-b border-edge">
      <div className="container">
        <p className="section-label">FAQ</p>
        <h2 className="text-3xl font-semibold text-ink mb-3">
          Common questions on MarTech &amp; CDP
        </h2>
        <p className="text-sm text-ink-2 mb-12 max-w-2xl leading-relaxed">
          Questions that enterprise buyers, marketing leaders, and technology teams regularly ask — answered directly.
        </p>

        <div className="max-w-3xl">
          {faqs.map((item, i) => (
            <FAQItem
              key={i}
              q={item.q}
              a={item.a}
              isOpen={openIndex === i}
              onToggle={() => toggle(i)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FAQ
