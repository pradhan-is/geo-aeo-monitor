/**
 * Pre-build script: generates public/search-index.json
 * Reads all MDX files from every posts directory, strips markup,
 * and writes a flat JSON array for Fuse.js client-side search.
 *
 * Run automatically via package.json "prebuild" and "predev".
 */

const fs   = require('fs')
const path = require('path')
const matter = require('gray-matter')

// Each entry: [directory, url prefix, category label]
const SOURCES = [
  ['posts', '/blogs', null],
]

/** Strip HTML tags and condense whitespace */
function stripMarkup(str = '') {
  return str
    .replace(/<[^>]+>/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]+`/g, ' ')
    .replace(/#{1,6}\s/g, '')
    .replace(/[*_~]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

const index = []

for (const [dir, urlPrefix, forcedCategory] of SOURCES) {
  const dirPath = path.join(process.cwd(), dir)
  if (!fs.existsSync(dirPath)) continue

  const files = fs.readdirSync(dirPath).filter(f => f.endsWith('.mdx') || f.endsWith('.md'))

  for (const file of files) {
    const raw = fs.readFileSync(path.join(dirPath, file), 'utf-8')
    const { data: fm, content } = matter(raw)

    const slug = file.replace(/\.(mdx|md)$/, '')
    const category = forcedCategory || fm.category || ''
    const tags = Array.isArray(fm.tags) ? fm.tags : (fm.tags ? [fm.tags] : [])

    // Take first ~800 chars of stripped content for search weight
    const contentSnippet = stripMarkup(content).slice(0, 800)

    index.push({
      slug,
      url:         `${urlPrefix}/${slug}`,
      title:       fm.title       || '',
      description: fm.description || '',
      category,
      tags,
      author:      fm.authorId    || '',
      date:        fm.date        || '',
      keywords:    fm.metaKeywords || '',
      content:     contentSnippet,
      thumbnailUrl:    fm.thumbnailUrl    || '',
      thumbnailUrlAlt: fm.thumbnailUrlAlt || '',
    })
  }
}

// Sort by date descending (same as page listings)
index.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))

const outPath = path.join(process.cwd(), 'public', 'search-index.json')
fs.writeFileSync(outPath, JSON.stringify(index))
console.log(`[search-index] wrote ${index.length} documents → ${outPath}`)
