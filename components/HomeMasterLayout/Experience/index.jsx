import { useState } from 'react'
import CONFIG from '../../Constants'

const Experience = () => {
  const [expanded, setExpanded] = useState(false)
  const jobs = CONFIG.EXPERIENCE

  return (
    <section className="py-20 border-b border-edge">
      <div className="container">
        <p className="section-label">Experience</p>
        <h2 className="text-3xl font-semibold text-ink mb-12">
          Enterprise experience across three continents
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-12 items-start">

          {/* Timeline
              All items are rendered in the DOM so crawlers see the full content.
              Items beyond index 1 receive a CSS class that hides them visually
              until the user expands — no content is ever removed from the HTML. */}
          <div>
            {jobs.map((job, idx) => (
              <div
                key={job.id}
                className={`relative pl-6 border-l-2 border-edge ${idx < jobs.length - 1 ? 'pb-10' : ''} ${!expanded && idx >= 2 ? 'hidden' : ''}`}
              >
                {/* dot */}
                <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-accent block" />

                <p className="text-xs text-ink-3 mb-0.5">{job.period} · {job.location}</p>
                <p className="text-base font-semibold text-ink leading-snug">{job.title}</p>
                {job.linkedin ? (
                  <a
                    href={job.linkedin}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-sm text-ink-2 hover:text-accent transition-colors inline-block mb-2"
                  >
                    {job.company} ↗
                  </a>
                ) : (
                  <p className="text-sm text-ink-2 mb-2">{job.company}</p>
                )}
                {job.bullets && job.bullets.length > 0 && (
                  <ul className="space-y-1">
                    {job.bullets.map(b => (
                      <li key={b} className="text-sm text-ink-3 flex items-start gap-2">
                        <span className="mt-1.5 w-1 h-1 rounded-full bg-edge-dark shrink-0" />
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            {/* Toggle button — sits after the visible entries */}
            <button
              onClick={() => setExpanded(prev => !prev)}
              className="mt-6 text-sm text-accent hover:text-accent-dark font-medium transition-colors flex items-center gap-1.5"
            >
              {expanded
                ? 'Show less'
                : `+ ${jobs.length - 2} earlier roles`}
            </button>
          </div>

          {/* Sidebar — certifications, condensed */}
          <div className="sticky top-20 bg-surface-alt border border-edge rounded-xl p-6">
            <p className="text-2xs font-bold uppercase tracking-[0.1em] text-accent mb-4">
              Certifications
            </p>
            <p className="text-sm text-ink leading-relaxed mb-5">
              Salesforce Certified <strong>Application Architect</strong>, <strong>System Architect</strong>, and <strong>Marketing Cloud Consultant</strong> — with specialist credentials across Marketing Cloud, platform development, and enterprise advisory.
            </p>
            <p className="text-xs text-ink-3 leading-relaxed">
              15+ active Salesforce certifications spanning architecture, marketing automation, and consulting.
            </p>
            <div className="border-t border-edge pt-4 mt-5">
              <p className="text-xs text-ink-2 font-medium">
                🏆 {CONFIG.STATIC_CONTENT.en.RECOGNITIONS[0]}
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default Experience
