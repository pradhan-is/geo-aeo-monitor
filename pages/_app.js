import 'bootstrap/dist/css/bootstrap.min.css'

import CONFIG from '../components/Constants'
import Head from 'next/head'
import Nav from '../components/Nav'
import Script from 'next/script'
import Footer from '../components/Footer'

import '../styles/globals.css'
import '../styles/navbar.css'
import '../styles/custom.slick.css'
import '../styles/sidebar.css'
import '../styles/bootstrap-icons.css'

function MyApp({ Component, pageProps }) {
  return (
    <>
      <Script type="text/javascript" src="/js/bootstrap.js"></Script>
      <Script type="text/javascript" src="https://www.googletagmanager.com/gtm.js?id=GTM-T9F3FZW"></Script>
      <Script type="text/javascript" src="/js/gtm.js"></Script>
      <Head>
        <title>{CONFIG.APP_NAME}</title>
        <link href="https://fonts.googleapis.com/css?family=Lora:400,700,400italic,700italic" rel="stylesheet" />
      </Head>
    
      <Nav />
      <main id='hvalabMain'>
        <Component {...pageProps} />
        <Footer/>
      </main>
    </>
  )
}

export default MyApp