/**
 * EventModeler — Web canvas for Event Modelling / DDD
 *
 * Self-contained: the app logic lives in /public/event-modeler-app.html
 * (an adapted port of the VS Code extension's editor.html).
 *
 * To uninstall:
 *   1. Delete this file
 *   2. Delete /public/event-modeler-app.html
 *   3. Remove the webUrl entry from Constants.jsx FRAMEWORKS_LIST
 */

import Head from 'next/head'

export default function EventModelerPage() {
  return (
    <>
      <Head>
        <title>EventModeler — Santosh Pradhan</title>
        <meta name="description" content="Web-based Event Modelling canvas. Map domain events, commands, read models and swimlanes. Export as JSON, Markdown, OpenAPI, or Mermaid." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://www.pradhan.is/app/event-modeler" />
      </Head>

      {/*
        The app is a self-contained vanilla-JS SPA served from /public.
        We iframe it so it has full control of its own DOM, event listeners,
        and scroll/zoom model — exactly as in the VS Code extension.
        Same-origin iframe means localStorage is shared with the parent page.
      */}
      <iframe
        src="/event-modeler-app.html"
        title="EventModeler canvas"
        style={{
          display: 'block',
          width: '100%',
          height: 'calc(100vh - 56px)',
          border: 'none',
        }}
        allow="clipboard-write"
      />
    </>
  )
}
