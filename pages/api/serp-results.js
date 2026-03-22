/**
 * SERP Results API — stateless, no auth, no DB.
 * Fetches Google search results via SearchAPI.io for each search term.
 */

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { searchTerms = [], keys = {} } = req.body || {}
  const apiKey = keys?.searchapi || ''

  if (!apiKey) {
    return res.status(400).json({
      error: 'SearchAPI key required. Add it in API Keys.',
      code: 'NO_TOKEN',
    })
  }

  if (!searchTerms.length) {
    return res.status(400).json({ error: 'At least one search term is required.' })
  }

  const allResults = []

  await Promise.allSettled(
    searchTerms.map(async (term) => {
      try {
        const url = new URL('https://www.searchapi.io/api/v1/search')
        url.searchParams.set('engine',  'google')
        url.searchParams.set('q',       term)
        url.searchParams.set('api_key', apiKey)
        url.searchParams.set('num',     '10')

        const r = await fetch(url.toString(), {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(15000),
        })
        if (!r.ok) {
          const errText = await r.text()
          throw new Error(`SearchAPI ${r.status}: ${errText.slice(0, 120)}`)
        }
        const data = await r.json()
        const organic = (data.organic_results || []).map((item, i) => ({
          searchTerm:    term,
          position:      item.position || i + 1,
          title:         item.title    || '',
          link:          item.link     || '',
          displayedLink: item.displayed_link || item.link || '',
          snippet:       item.snippet  || '',
        }))
        allResults.push(...organic)
      } catch (err) {
        allResults.push({ searchTerm: term, error: err.message })
      }
    })
  )

  return res.status(200).json({
    results: allResults.filter(r => !r.error),
    errors:  allResults.filter(r => r.error),
    searchTerms,
    fetchedAt: new Date().toISOString(),
  })
}
