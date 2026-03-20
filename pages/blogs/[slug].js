import Head from 'next/head'
import { serialize } from 'next-mdx-remote/serialize'
import { MDXRemote } from 'next-mdx-remote'
import { useRouter } from 'next/router'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import SyntaxHighlighter from 'react-syntax-highlighter'
import Link from 'next/link'
import Image from 'next/image'
import CONFIG from '../../components/Constants'
import AUTHORS from '../../components/Authors'
import H2 from '../../components/Blog/H2'

export const getStaticPaths = async () => {
  const files = fs.readdirSync(path.join('posts'))
  const paths = files
    .filter(f => f.endsWith('.mdx') || f.endsWith('.md'))
    .map(filename => ({
      params: { slug: filename.replace(/\.(mdx|md)$/, '') }
    }))
  return { paths, fallback: false }
}

export const getStaticProps = async ({ params: { slug } }) => {
  const files = fs.readdirSync(path.join('posts'))
  const posts = files
    .filter(f => f.endsWith('.mdx') || f.endsWith('.md'))
    .map(filename => {
      const raw = fs.readFileSync(path.join('posts', filename), 'utf-8')
      const { data: frontMatter } = matter(raw)
      return { frontMatter, slug: filename.split('.')[0] }
    })

  const filename = files.find(f => f.startsWith(slug + '.'))
  const markdownWithMeta = fs.readFileSync(path.join('posts', filename), 'utf-8')
  const { data: frontMatter, content } = matter(markdownWithMeta)
  const mdxSource = await serialize(content)

  return { props: { frontMatter, slug, mdxSource, posts } }
}

const PostPage = ({
  frontMatter: {
    title, metaTitle, thumbnailUrl, thumbnailUrlAlt, imgType, metaDescription, metaKeywords,
    tags, category, publishedTime, modifiedTime, updatedTime, date, authorId,
  },
  mdxSource,
  posts,
}) => {
  const router = useRouter()
  const author = AUTHORS[authorId]

  return (
    <>
      <Head>
        <title>{metaTitle || title}</title>
        <meta name="description" content={metaDescription} />
        <meta name="keywords" content={metaKeywords} />
        <meta property="og:image" content={thumbnailUrl ? `https://www.pradhan.is${thumbnailUrl}` : 'https://www.pradhan.is/img/og-default.jpg'} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        {Array.isArray(tags) && tags.map(tag => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}
        <meta property="og:image:alt" content={thumbnailUrlAlt} />
        <meta property="og:image:type" content={imgType} />
        <meta property="og:title" content={metaTitle || title} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:type" content={CONFIG.META_OG_TYPE_ARTICLE} />
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME} />
        <meta property="og:url" content={`${CONFIG.HOST_URL}${router.asPath}`} />
        <meta property="og:locale" content="en_US" />
        <meta property="article:section" content={category} />
        <meta property="article:publisher" content="https://www.linkedin.com/in/pradhan-is/" />
        <meta property="article:published_time" content={publishedTime} />
        <meta property="article:modified_time" content={modifiedTime} />
        <meta property="og:updated_time" content={updatedTime} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={`https://www.pradhan.is${router.asPath}`} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: title,
              description: metaDescription,
              image: thumbnailUrl ? `https://www.pradhan.is${thumbnailUrl}` : 'https://www.pradhan.is/img/og-default.jpg',
              datePublished: publishedTime,
              dateModified: modifiedTime || updatedTime,
              author: {
                '@type': 'Person',
                name: 'Santosh Pradhan',
                url: 'https://www.pradhan.is',
                jobTitle: 'MarTech Solutions Architect',
              },
              publisher: {
                '@type': 'Person',
                name: 'Santosh Pradhan',
                url: 'https://www.pradhan.is',
              },
              url: `https://www.pradhan.is${router.asPath}`,
              mainEntityOfPage: `https://www.pradhan.is${router.asPath}`,
            }),
          }}
        />
      </Head>

      <div className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-12 items-start">

          {/* Article */}
          <article>
            {thumbnailUrl && (
              <div className="relative w-full mb-8 rounded-lg overflow-hidden" style={{ height: '400px' }}>
                <Image
                  src={thumbnailUrl}
                  alt={thumbnailUrlAlt || ''}
                  layout="fill"
                  objectFit="cover"
                />
              </div>
            )}

            {/* Category breadcrumb */}
            {category && (
              <Link href="/blogs">
                <a className="text-2xs font-bold uppercase tracking-[0.1em] text-accent hover:text-accent-dark transition-colors">
                  ← Blogs / {category}
                </a>
              </Link>
            )}

            <h1 className="text-3xl md:text-4xl font-semibold text-ink mt-3 mb-4 leading-tight">
              {title}
            </h1>

            {/* Meta */}
            <div className="flex items-center gap-3 text-xs text-ink-3 mb-8 pb-8 border-b border-edge">
              {author && <span>{author.name}</span>}
              {author && <span>·</span>}
              {date && <span>{date}</span>}
            </div>

            <div className="entry-content">
              <MDXRemote {...mdxSource} components={{ H2, SyntaxHighlighter }} />
            </div>

            {/* Author card */}
            {author && (
              <div className="mt-12 pt-8 border-t border-edge flex items-start gap-5">
                {author.thumnail && (
                  <div className="relative w-14 h-14 rounded-full overflow-hidden shrink-0">
                    <Image
                      src={author.thumnail}
                      alt={author.name}
                      layout="fill"
                      objectFit="cover"
                    />
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-ink mb-0.5">{author.name}</p>
                  <p className="text-xs text-ink-2 mb-2">MarTech Solutions Architect · Munich</p>
                  <div className="flex gap-3">
                    {author.linkedin && (
                      <a href={author.linkedin} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline">LinkedIn</a>
                    )}
                    {author.twitter && (
                      <a href={author.twitter} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline">Twitter</a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </article>

          {/* Sidebar */}
          <div className="hidden lg:block sticky top-20">
            <p className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-4">More posts</p>
            <ul className="space-y-4">
              {posts.slice(0, 6).map((p, i) => (
                <li key={i}>
                  <Link href={`/blogs/${p.slug}`}>
                    <a className="block group">
                      <p className="text-xs text-accent mb-0.5">{p.frontMatter.category}</p>
                      <p className="text-sm text-ink group-hover:text-accent transition-colors leading-snug">
                        {p.frontMatter.title}
                      </p>
                    </a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>
    </>
  )
}

export default PostPage
