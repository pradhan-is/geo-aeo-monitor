/**
 * SERP Results API — stateless, no auth, no DB.
 * Fetches Google search results via SearchAPI.io for each search term.
 * Returns enriched data: organic, AI overview, answer box, knowledge graph,
 * related questions, related searches, and raw response for the JSON viewer.
 */

import { getServerClient } from '../../lib/supabase-server'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { searchTerms = [], keys = {}, orgId = null } = req.body || {}
  const apiKey = keys?.searchapi || ''

  if (!apiKey) {
    return res.status(400).json({ error: 'SearchAPI key required. Add it in API Keys.', code: 'NO_TOKEN' })
  }
  if (!searchTerms.length) {
    return res.status(400).json({ error: 'At least one search term is required.' })
  }

  const terms   = []
  const organic = []   // flat list kept for backward-compat CSV export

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

        // ── Organic results ──────────────────────────────────────────────
        const organicRows = (data.organic_results || []).map((item, i) => ({
          searchTerm:    term,
          position:      item.position       || i + 1,
          title:         item.title          || '',
          link:          item.link           || '',
          displayedLink: item.displayed_link || item.link || '',
          snippet:       item.snippet        || '',
          sitelinks:     item.sitelinks      || [],
          richSnippet:   item.rich_snippet   || null,
          date:          item.date           || null,
        }))

        // ── AI Overview / SGE ────────────────────────────────────────────
        let aiOverview = null
        if (data.ai_overview) {
          const ao = data.ai_overview
          aiOverview = {
            text:       typeof ao === 'string' ? ao : (ao.text || null),
            blocks:     ao.blocks || [],
            references: (ao.references || ao.cited_links || []).map(ref => ({
              title:   ref.title   || ref.source || '',
              link:    ref.link    || ref.url    || '',
              snippet: ref.snippet || '',
            })),
            followUpQuestions: ao.follow_up_questions || [],
          }
        }

        // ── Answer box / Featured snippet ────────────────────────────────
        let answerBox = null
        if (data.answer_box) {
          const ab = data.answer_box
          answerBox = {
            type:   ab.type   || 'answer',
            title:  ab.title  || '',
            answer: ab.answer || ab.snippet || ab.result || '',
            link:   ab.link   || '',
            source: ab.source || '',
            list:   ab.list   || [],
          }
        }

        // ── Knowledge graph ──────────────────────────────────────────────
        let knowledgeGraph = null
        if (data.knowledge_graph) {
          const kg = data.knowledge_graph
          knowledgeGraph = {
            title:       kg.title       || '',
            type:        kg.type        || kg.entity_type || '',
            description: kg.description || '',
            website:     kg.website     || '',
            image:       kg.image?.url  || kg.thumbnail   || '',
            attributes:  kg.attributes  || kg.known_attributes || {},
            profiles:    kg.profiles    || [],
          }
        }

        // ── People Also Ask ──────────────────────────────────────────────
        const relatedQuestions = (data.related_questions || []).map(q => ({
          question: q.question || '',
          snippet:  q.snippet  || q.answer || '',
          link:     q.link     || '',
          title:    q.title    || '',
        }))

        // ── Related searches ─────────────────────────────────────────────
        const relatedSearches = (data.related_searches || [])
          .map(s => typeof s === 'string' ? s : (s.query || s.text || ''))
          .filter(Boolean)

        // ── Ads ──────────────────────────────────────────────────────────
        const ads = (data.ads || []).map(a => ({
          position:      a.position      || 0,
          title:         a.title         || '',
          link:          a.link          || '',
          snippet:       a.snippet       || '',
          displayedLink: a.displayed_link || '',
        }))

        organic.push(...organicRows)
        terms.push({
          searchTerm:       term,
          organic:          organicRows,
          aiOverview,
          answerBox,
          knowledgeGraph,
          relatedQuestions,
          relatedSearches,
          ads,
          totalResults:     data.search_information?.total_results || null,
          timeTaken:        data.search_information?.time_taken_displayed || null,
          _raw:             data,
        })
      } catch (err) {
        terms.push({ searchTerm: term, error: err.message })
      }
    })
  )

  const responsePayload = {
    terms:      terms.filter(t => !t.error),
    errors:     terms.filter(t => t.error),
    results:    organic,       // kept for backward-compat CSV export
    searchTerms,
    fetchedAt:  new Date().toISOString(),
  }

  if (orgId) {
    try {
      const db = getServerClient()
      if (db) {
        const runDate      = responsePayload.fetchedAt.slice(0, 10)
        const mentionCount = organic.length
        const aiOvCount    = responsePayload.terms.filter(t => t.aiOverview).length

        const termsForDb = responsePayload.terms.map(t => {
          const { _raw, ...rest } = t
          return rest
        })

        await db.from('brand_serp_runs').upsert({
          org_id:            orgId,
          run_date:          runDate,
          terms:             termsForDb,
          mention_count:     mentionCount,
          ai_overview_count: aiOvCount,
          search_terms:      searchTerms,
        }, { onConflict: 'org_id,run_date' })

        // Query all runs for trend data and merge into response
        const { data: allRuns } = await db
          .from('brand_serp_runs')
          .select('run_date, mention_count, ai_overview_count')
          .eq('org_id', orgId)
          .order('run_date', { ascending: true })
          .limit(90)

        const trend = (allRuns || []).map(r => ({
          run_date:          r.run_date,
          mention_count:     r.mention_count,
          ai_overview_count: r.ai_overview_count,
        }))

        return res.status(200).json({ ...responsePayload, trend })
      }
    } catch (_) {}
  }

  return res.status(200).json({ ...responsePayload, trend: [] })
}
