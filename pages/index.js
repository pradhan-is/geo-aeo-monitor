import Head from 'next/head'
import CONFIG from '../components/Constants'
import Hero from '../components/HomeMasterLayout/Hero'
import HomeMasterLayout from '../components/HomeMasterLayout'
import { useState, useEffect } from "react"
import useLocalStorage from "../components/LocalStorage"

export default function Home({ posts, popularArticles }) {
  const [localFullName, setLocalFullName] = useLocalStorage("fullName", "")
  const [localInterest, setLocalInterest] = useLocalStorage("interest", "")
  const [userFullName, setUserFullName] = useState();
  const [userInterest, setUserInterest] = useState();

  useEffect(() => {
    setUserFullName(localFullName);
    setUserInterest(localInterest);
  }, [localFullName, localInterest])

  // When user submits the form, save the favorite number to the local storage
  const saveToLocalStorage = e => {
    e.preventDefault()
    setLocalFullName(userFullName)
    setLocalInterest(userInterest ? userInterest : 'martech')
  }

  return (
    <>
      <Head>
        <title>{CONFIG.HOME_PAGE.META_TITLE}</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta name="description" content={CONFIG.HOME_PAGE.META_DESCRIPTION}></meta>
        <meta property="og:image" content="https://www.pradhan.is/img/profile.png"></meta>
        <meta property="og:title" content={CONFIG.HOME_PAGE.META_TITLE}></meta>
        <meta property="og:description" content={CONFIG.HOME_PAGE.META_DESCRIPTION}></meta>
        <meta property="og:type" content={CONFIG.META_OG_TYPE_WEBSITE}></meta>
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME}></meta>
        <meta property="og:url" content={CONFIG.HOST_URL}></meta>
        <meta name="robots" content="index, follow"></meta>
        <meta property="og:locale" content="en_US"></meta>
        <link rel="canonical" href={CONFIG.HOST_URL}></link>
        <script type="application/ld+json">
          {JSON.stringify(CONFIG.HOME_SCHEMA)}
        </script>
      </Head>
      < Hero 
        userFullName={userFullName} 
        userInterest={userInterest}
        saveToLocalStorage={saveToLocalStorage} 
        localFullName={localFullName}
        localInterest={localInterest}
        setUserFullName={setUserFullName} 
        setUserInterest={setUserInterest} />
      < HomeMasterLayout userFullName={userFullName} userInterest={userInterest} />
    </>
  )
}