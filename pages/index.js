import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import Head from 'next/head'
import CONFIG from '../components/Constants'
import Hero from '../components/HomeMasterLayout/Hero'
import HomeMasterLayout from '../components/HomeMasterLayout'

export const getStaticProps = async () => {
  const dir = path.join(process.cwd(), 'posts')
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.mdx') || f.endsWith('.md'))

  const posts = files
    .map(filename => {
      const raw = fs.readFileSync(path.join(dir, filename), 'utf-8')
      const { data } = matter(raw)
      return {
        slug:        filename.replace(/\.(mdx|md)$/, ''),
        title:       data.title || '',
        description: data.description || '',
        category:    data.category || '',
        date:        data.date || '',
        isHomeSlider: data.isHomeSlider || 'no',
      }
    })
    .filter(p => p.isHomeSlider === 'yes')
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))

  return { props: { posts } }
}

export default function Home({ posts = [] }) {
  return (
    <>
      <Head>
        <title>{CONFIG.HOME_PAGE.META_TITLE}</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta name="description" content={CONFIG.HOME_PAGE.META_DESCRIPTION} />
        <meta name="keywords" content="MarTech Solutions Architect, Customer Data Platform, CDP, Salesforce Marketing Cloud, Adobe Experience Platform, MarTech stack audit, first-party data strategy, identity resolution, omnichannel marketing, marketing automation, MarTech consultant Munich" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={CONFIG.HOST_URL} />

        {/* Open Graph */}
        <meta property="og:type" content={CONFIG.META_OG_TYPE_WEBSITE} />
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME} />
        <meta property="og:url" content={CONFIG.HOST_URL} />
        <meta property="og:locale" content="en_US" />
        <meta property="og:title" content={CONFIG.HOME_PAGE.META_TITLE} />
        <meta property="og:description" content={CONFIG.HOME_PAGE.META_DESCRIPTION} />
        <meta property="og:image" content={`${CONFIG.HOST_URL}/img/profile.jpeg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Santosh Pradhan — MarTech Solutions Architect, Munich" />

        {/* Twitter / X card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@ipradhansk" />
        <meta name="twitter:creator" content="@ipradhansk" />
        <meta name="twitter:title" content={CONFIG.HOME_PAGE.META_TITLE} />
        <meta name="twitter:description" content={CONFIG.HOME_PAGE.META_DESCRIPTION} />
        <meta name="twitter:image" content={`${CONFIG.HOST_URL}/img/profile.jpeg`} />

        {/* Structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(CONFIG.HOME_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(CONFIG.HOME_FAQ_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(CONFIG.HOME_WEBSITE_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(CONFIG.HOME_ORGANIZATION_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Site Navigation',
            itemListElement: [
              { '@type': 'SiteNavigationElement', position: 1, name: 'Blogs', url: CONFIG.HOST_URL + '/blogs' },
              { '@type': 'SiteNavigationElement', position: 2, name: 'Products', url: CONFIG.HOST_URL + '/products' },
              { '@type': 'SiteNavigationElement', position: 3, name: 'MarTech Stack Builder', url: CONFIG.HOST_URL + '/stack-builder' },
            ],
          }) }}
        />
      </Head>
      <Hero />
      <HomeMasterLayout posts={posts} />
    </>
  )
}
