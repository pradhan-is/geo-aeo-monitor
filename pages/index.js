import Head from 'next/head'
import About from '../components/About'
import Values from '../components/Values'
import Timeline from '../components/Timeline'
import CONFIG from '../components/Constants'
import Link from 'next/link'
import { useState } from "react"
import useLocalStorage from "../components/LocalStorage"
import Hero from '../components/Hero'

export default function Home({ posts, popularArticles }) {
  

  return (
    <>
      <Head>
        <title>{CONFIG.HOME_PAGE.META_TITLE}</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta name="description" content={CONFIG.HOME_PAGE.META_DESCRIPTION}></meta>
        <meta property="og:image" content="https://www.skp.is/img/profile.png"></meta>
        <meta property="og:title" content={CONFIG.HOME_PAGE.META_TITLE}></meta>
        <meta property="og:description" content={CONFIG.HOME_PAGE.META_DESCRIPTION}></meta>
        <meta property="og:type" content={CONFIG.META_OG_TYPE_WEBSITE}></meta>
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME}></meta>
        <meta property="og:url" content={CONFIG.HOST_URL}></meta>
        <meta name="robots" content="index, follow"></meta>
        <meta property="og:locale" content="en_US"></meta>
        <link rel="canonical" href={CONFIG.HOST_URL}></link>
      </Head>
    < Hero />
    {/* <About />
    <Values />
    <Timeline /> */}
    </>
  )
}