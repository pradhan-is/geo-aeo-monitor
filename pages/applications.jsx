import Head from 'next/head'
import Link from 'next/link'
import CONFIG from '../components/Constants'

export default function ApplicationsPage() {
  const apps = CONFIG.STATIC_CONTENT['en']['FRAMEWORKS_LIST']

  return (
    <>
      <Head>
        <title>Applications — Santosh Pradhan</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta
          name="description"
          content="Open-source applications and tools built by Santosh Pradhan — MarTech Solutions Architect in Munich, Germany."
        />
        <meta property="og:title" content="Applications — Santosh Pradhan" />
        <meta
          property="og:description"
          content="Open-source applications and tools built by Santosh Pradhan — MarTech Solutions Architect in Munich, Germany."
        />
        <meta property="og:type" content={CONFIG.META_OG_TYPE_WEBSITE} />
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME} />
        <meta property="og:url" content={`${CONFIG.HOST_URL}/applications`} />
        <meta property="og:locale" content="en_US" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={`${CONFIG.HOST_URL}/applications`} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              "name": "Applications by Santosh Pradhan",
              "description": "Open-source tools and applications built by Santosh Pradhan",
              "author": {
                "@type": "Person",
                "name": "Santosh Pradhan",
                "url": "https://www.pradhan.is"
              },
              "itemListElement": apps.map((app, i) => ({
                "@type": "ListItem",
                "position": i + 1,
                "name": app.service,
                "description": app.desciption,
                "url": app.url || CONFIG.HOST_URL,
              }))
            })
          }}
        />
      </Head>

      <div className="page-header">
        <div className="container">
          <p className="section-label">Open source</p>
          <h1 className="section-title">Applications</h1>
          <p className="section-body">
            Tools and applications built to solve real problems in software architecture and marketing technology.
          </p>
        </div>
      </div>

      <section style={{ padding: 'var(--sp-10) 0' }}>
        <div className="container">
          <div className="row gy-5">
            {apps.map(app => (
              <div key={app.id} className="col-lg-8">
                <div className="app-card">
                  <div className="app-card-header">
                    <span className="app-card-category">{app.category}</span>
                    <h2 className="app-card-title">{app.service}</h2>
                    <p className="app-card-desc">{app.desciption}</p>
                  </div>

                  {app.items && app.items.length > 0 && (
                    <div className="app-card-features">
                      <p className="app-card-features-label">Features</p>
                      <ul className="app-card-feature-list">
                        {app.items.map(item => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {app.url && (
                    <div className="app-card-footer">
                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="app-card-cta"
                      >
                        View on VS Code Marketplace →
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="app-note">
            <p>
              More tools in progress.{' '}
              <a href="mailto:studio@pradhan.is">Get in touch</a> if you'd like to collaborate.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
