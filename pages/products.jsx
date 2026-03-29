import Head from 'next/head'
import CONFIG from '../components/Constants'

export default function ApplicationsPage() {
  const apps = CONFIG.STATIC_CONTENT['en']['FRAMEWORKS_LIST']
  const HOST = CONFIG.HOST_URL

  // One SoftwareApplication node per tool — more precise than ItemList for AI and Google Rich Results
  const schemas = apps.map(app => ({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': app.webUrl ? HOST + app.webUrl + '#app' : HOST + '/products#' + app.id,
    name: app.service,
    description: app.desciption,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: app.url || (app.webUrl ? HOST + app.webUrl : HOST + '/products'),
    downloadUrl: app.url || undefined,
    featureList: (app.items || []).join(', '),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/InStock' },
    author: {
      '@type': 'Person',
      name: 'Santosh Pradhan',
      url: HOST,
      jobTitle: 'MarTech Solutions Architect',
      worksFor: { '@type': 'Organization', name: 'ZEISS Group' },
    },
    creator: { '@type': 'Person', name: 'Santosh Pradhan', url: HOST },
  }))

  return (
    <>
      <Head>
        <title>Products &amp; Tools — Santosh Pradhan | MarTech Solutions Architect</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta
          name="description"
          content="Open-source MarTech tools by Santosh Pradhan: Brand Intelligence (GEO analytics, AI citation tracking, SERP AI monitoring) and EventModeler (VS Code event-storming canvas for DDD teams)."
        />
        <meta name="keywords" content="brand intelligence tool, GEO analytics, AI citation tracking, MarTech tools, EventModeler, VS Code event storming, open source MarTech, Santosh Pradhan tools" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={HOST + '/products'} />

        <meta property="og:type" content={CONFIG.META_OG_TYPE_WEBSITE} />
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME} />
        <meta property="og:url" content={HOST + '/products'} />
        <meta property="og:locale" content="en_US" />
        <meta property="og:title" content="Products &amp; Tools — Santosh Pradhan" />
        <meta property="og:description" content="Brand Intelligence and EventModeler — open-source MarTech tools built by Santosh Pradhan, MarTech Solutions Architect in Munich." />
        <meta property="og:image" content={HOST + '/img/profile.png'} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Products by Santosh Pradhan — MarTech Solutions Architect, Munich" />

        {/* Twitter / X card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@ipradhansk" />
        <meta name="twitter:creator" content="@ipradhansk" />
        <meta name="twitter:title" content="Products &amp; Tools — Santosh Pradhan" />
        <meta name="twitter:description" content="Brand Intelligence and EventModeler — open-source MarTech tools built by Santosh Pradhan, MarTech Solutions Architect in Munich." />
        <meta name="twitter:image" content={HOST + '/img/profile.png'} />

        {/* BreadcrumbList */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: HOST },
              { '@type': 'ListItem', position: 2, name: 'Products', item: HOST + '/products' },
            ],
          }) }}
        />

        {schemas.map((s, i) => (
          <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
        ))}
      </Head>

      <div className="py-14 border-b border-edge">
        <div className="container">
          <p className="section-label">Open source</p>
          <h1 className="text-3xl font-semibold text-ink mb-3">Products</h1>
          <p className="text-sm text-ink-2 max-w-lg leading-relaxed">
            Tools built to solve real problems in marketing technology — free to use, no account required.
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
