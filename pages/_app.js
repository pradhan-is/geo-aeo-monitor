import CONFIG from '../components/Constants'
import Head from 'next/head'
import Nav from '../components/Nav'
import Script from 'next/script'
import Footer from '../components/Footer'

import '../styles/globals.css'

function MyApp({ Component, pageProps }) {
  const getLayout = Component.getLayout

  if (getLayout) {
    return (
      <>
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-T9F3FZW"
          strategy="afterInteractive"
        />
        <Script src="/js/gtm.js" strategy="afterInteractive" />
        <Head>
          <title>{CONFIG.APP_NAME}</title>
          <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        </Head>
        {getLayout(<Component {...pageProps} />)}
      </>
    )
  }

  return (
    <>
      <Script
        src="https://www.googletagmanager.com/gtm.js?id=GTM-T9F3FZW"
        strategy="afterInteractive"
      />
      <Script src="/js/gtm.js" strategy="afterInteractive" />
      <Head>
        <title>{CONFIG.APP_NAME}</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <Nav />
      <main>
        <Component {...pageProps} />
      </main>
      <Footer />
    </>
  )
}

export default MyApp
