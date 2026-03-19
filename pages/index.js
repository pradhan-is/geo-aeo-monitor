import Head from 'next/head'
import CONFIG from '../components/Constants'
import Hero from '../components/HomeMasterLayout/Hero'
import HomeMasterLayout from '../components/HomeMasterLayout'

export default function Home() {
  return (
    <>
      <Head>
        <title>{CONFIG.HOME_PAGE.META_TITLE}</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta name="description" content={CONFIG.HOME_PAGE.META_DESCRIPTION} />
        <meta property="og:image" content={`${CONFIG.HOST_URL}/img/profile.png`} />
        <meta property="og:image:width" content="400" />
        <meta property="og:image:height" content="400" />
        <meta property="og:title" content={CONFIG.HOME_PAGE.META_TITLE} />
        <meta property="og:description" content={CONFIG.HOME_PAGE.META_DESCRIPTION} />
        <meta property="og:type" content={CONFIG.META_OG_TYPE_WEBSITE} />
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME} />
        <meta property="og:url" content={CONFIG.HOST_URL} />
        <meta property="og:locale" content="en_US" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={CONFIG.HOST_URL} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(CONFIG.HOME_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(CONFIG.HOME_FAQ_SCHEMA) }}
        />
      </Head>
      <Hero />
      <HomeMasterLayout />
    </>
  )
}
