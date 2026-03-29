import Head from 'next/head'
import CONFIG from '../components/Constants'

export default function ApplicationsPage() {
  const apps = CONFIG.STATIC_CONTENT['en']['FRAMEWORKS_LIST']

  return (
    <>
      <Head>
        <title>Products — Santosh Pradhan</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta name="description" content="Open-source tools built by Santosh Pradhan — Brand Intelligence (GEO analytics, AI citations, brand monitoring) and EventModeler (VS Code event-storming canvas)." />
        <meta property="og:title" content="Products — Santosh Pradhan" />
        <meta property="og:description" content="Brand Intelligence and EventModeler — open-source MarTech tools built by Santosh Pradhan." />
        <meta property="og:type" content={CONFIG.META_OG_TYPE_WEBSITE} />
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME} />
        <meta property="og:url" content={`${CONFIG.HOST_URL}/products`} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={`${CONFIG.HOST_URL}/products`} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'ItemList',
              name: 'Applications by Santosh Pradhan',
              description: 'Open-source tools and applications built by Santosh Pradhan',
              author: { '@type': 'Person', name: 'Santosh Pradhan', url: 'https://www.pradhan.is' },
              itemListElement: apps.map((app, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: app.service,
                description: app.desciption,
                url: app.url || (app.webUrl ? CONFIG.HOST_URL + app.webUrl : CONFIG.HOST_URL),
              })),
            }),
          }}
        />
      </Head>

      <div className="py-14 border-b border-edge">
        <div className="container">
          <p className="section-label">Open source</p>
          <h1 className="text-3xl font-semibold text-ink mb-3">Products</h1>
          <p className="text-sm text-ink-2 max-w-lg leading-relaxed">
            Tools and applications built to solve real problems in software architecture and marketing technology.
          </p>
        </div>
      </div>

      <div className="container py-16">
        <div className="space-y-8 max-w-3xl">
          {apps.map(app => (
            <div key={app.id} className="border border-edge rounded-xl p-8 hover:shadow-card-hover transition-all">
              <p className="text-2xs font-bold uppercase tracking-[0.1em] text-accent mb-2">{app.category}</p>
              <h2 className="text-xl font-semibold text-ink mb-2">{app.service}</h2>
              <p className="text-sm text-ink-2 leading-relaxed mb-5">{app.desciption}</p>

              {app.items && app.items.length > 0 && (
                <div className="mb-5">
                  <p className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-3">Features</p>
                  <ul className="space-y-2">
                    {app.items.map(item => (
                      <li key={item} className="flex items-start gap-2 text-sm text-ink-2">
                        <span className="text-accent shrink-0 mt-0.5">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-center gap-4 flex-wrap">
                {app.webUrl && (
                  <a
                    href={app.webUrl}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-dark transition-colors"
                  >
                    Open Web App →
                  </a>
                )}
                {app.url && (
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-ink transition-colors"
                  >
                    VS Code Marketplace ↗
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-12 text-sm text-ink-2">
          More tools in progress.{' '}
          <a href="mailto:studio@pradhan.is" className="text-accent hover:underline">
            Get in touch
          </a>{' '}
          if you&apos;d like to collaborate.
        </p>
      </div>
    </>
  )
}
