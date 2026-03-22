import CONFIG from '../../Constants'

const CTA = () => {
  const email = CONFIG.CONTACT_EMAIL_1

  return (
    <section className="py-20 border-b border-edge">
      <div className="container">
        <div className="max-w-2xl">
          <p className="section-label">Work together</p>
          <h2 className="text-3xl font-semibold text-ink mb-4">
            Ready to improve your MarTech stack?
          </h2>
          <p className="text-base text-ink-2 leading-relaxed mb-8">
            Whether you need a CDP architecture review, a MarTech stack audit, or a vendor-neutral strategy partner — the best way to find out if we&apos;re a good fit is a short conversation.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2 bg-accent text-white text-sm font-medium px-6 py-3 rounded-lg hover:bg-accent-dark transition-colors"
            >
              Start a conversation →
            </a>
            <a
              href="https://www.linkedin.com/in/pradhan-is"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 border border-edge-dark text-sm font-medium text-ink-2 px-6 py-3 rounded-lg hover:border-ink hover:text-ink transition-colors"
            >
              Connect on LinkedIn
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CTA
