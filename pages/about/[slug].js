import Head from 'next/head'
import { serialize } from 'next-mdx-remote/serialize'
import { MDXRemote } from 'next-mdx-remote'
import { useRouter } from 'next/router';
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import SyntaxHighlighter from 'react-syntax-highlighter'
import BlogSidebar from '../../components/BlogSidebar.jsx'
import CONFIG from '../../components/Constants.jsx'
import AUTHORS from '../../components/Authors.jsx'
import H2 from '../../components/Blog/H2.jsx'

export const getStaticPaths = async () => {
    const files = fs.readdirSync(path.join('posts'))
  
    const paths = files.map(filename => ({
      params: {
        slug: filename.replace('.mdx', '')
      }
    }))
  
    return {
      paths,
      fallback: false
    }
  }

  export const getStaticProps = async ({ params: { slug } }) => {
    const markdownWithMeta = fs.readFileSync(path.join('posts',
      slug + '.mdx'), 'utf-8')
    
    const files = fs.readdirSync(path.join('posts'))
    const posts = files.map(filename => {
      const markdownWithMeta = fs.readFileSync(path.join('posts', filename), 'utf-8')
      const { data: frontMatter } = matter(markdownWithMeta)
  
      return {
        frontMatter,
        slug: filename.split('.')[0]
      }
    })

    const { data: frontMatter, content } = matter(markdownWithMeta)
    const mdxSource = await serialize(content)
  
    return {
      props: {
        frontMatter,
        slug,
        mdxSource,
        posts
      }
    }
}

const PostPage = ({ frontMatter: {
   title, metaTitle, thumbnailUrl, thumbnailUrlAlt, imgType, metaDescription, metaKeywords,
   tags, category,
   publishedTime, modifiedTime, updatedTime, date, authorId
  }, mdxSource, posts, path }) => {
    const router = useRouter();
    const author = AUTHORS[authorId];
    
    return (
      <>
        <Head>
          <title>{title}</title>
          <meta name="viewport" content="initial-scale=1.0, width=device-width" />
          <meta name="description" content={metaDescription}></meta>
          <meta name="keywords" content={metaKeywords}></meta>
          <meta property="og:image" content={thumbnailUrl ? `https://www.pradhan.is${thumbnailUrl}` : 'https://www.pradhan.is/img/og-default.jpg'}></meta>
          <meta property="og:image:secure_url" content={thumbnailUrl ? `https://www.pradhan.is${thumbnailUrl}` : 'https://www.pradhan.is/img/og-default.jpg'}></meta>
          <meta property="og:image:width" content="1200"></meta>
          <meta property="og:image:height" content="630"></meta>
          {tags.map(tag => {
            return <meta key={tag} property="article:tag" content={tag}></meta>
          })}
          <meta property="og:image:alt" content={thumbnailUrlAlt}></meta>
          <meta property="og:image:type" content={imgType}></meta>
          <meta property="og:title" content={metaTitle}></meta>
          <meta property="og:description" content={metaDescription}></meta>
          <meta property="og:type" content={CONFIG.META_OG_TYPE_ARTICLE}></meta>
          <meta property="og:site_name" content={CONFIG.META_OG_SITENAME}></meta>
          <meta property="og:url" content={`${CONFIG.HOST_URL}/blog`}></meta>
          <meta property="og:locale" content="en_US"></meta>
          <meta property="article:section" content={category}></meta>
          <meta property="article:publisher" content="https://www.linkedin.com/in/pradhan-is/"></meta>
          
          <meta property="article:published_time" content={publishedTime}></meta>
          <meta property="article:modified_time" content={modifiedTime}></meta>
          <meta property="og:updated_time" content={updatedTime}></meta>
          <meta name="robots" content="index, follow"></meta>
          <link rel="canonical" href={`https://www.pradhan.is${router.asPath}`}></link>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Article",
                "headline": title,
                "description": metaDescription,
                "image": thumbnailUrl ? `https://www.pradhan.is${thumbnailUrl}` : 'https://www.pradhan.is/img/og-default.jpg',
                "datePublished": publishedTime,
                "dateModified": modifiedTime || updatedTime,
                "author": {
                  "@type": "Person",
                  "name": "Santosh Pradhan",
                  "url": "https://www.pradhan.is",
                  "jobTitle": "MarTech Solutions Architect"
                },
                "publisher": {
                  "@type": "Person",
                  "name": "Santosh Pradhan",
                  "url": "https://www.pradhan.is"
                },
                "url": `https://www.pradhan.is${router.asPath}`,
                "mainEntityOfPage": `https://www.pradhan.is${router.asPath}`
              })
            }}
          />
        </Head>
        <section id="blog" className="blog blog-section">
      <div className="container" data-aos="fade-up">
        <div className="row">
          <div className="col-lg-8 entries">
            <article className="entry entry-single">
              <div className="entry-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbnailUrl} alt="" className="img-fluid" />
              </div>

              <h1 className="entry-title">{title}</h1>

              <div className="entry-meta">
                <ul>
                  <li className="d-flex align-items-center"><i className="bi bi-person"></i>{author.name}</li>
                  <li className="d-flex align-items-center"><i className="bi bi-clock"></i>{date}</li>
                  {/* <li className="d-flex align-items-center"><i className="bi bi-chat-dots"></i> <a href="blog-single.html">12 Comments</a></li> */}
                </ul>
              </div>

              <div className="entry-content">
                <MDXRemote {...mdxSource} components={{ H2 }} />
              </div>

              <div className="entry-footer">
                <i className="bi bi-folder"></i>
                <ul className="cats">
                  <li><a href="#">{category}</a></li>
                </ul>

                {/* <i className="bi bi-tags"></i>
                <ul className="tags">
                  <li><a href="#">Creative</a></li>
                  <li><a href="#">Tips</a></li>
                  <li><a href="#">Marketing</a></li>
                </ul> */}
              </div>

            </article>

            <div className="blog-author d-flex align-items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={author.thumnail} alt="" className="img-fluid" />
              <div>
                <h4>{author.name}</h4>
                <div className="social-links">
                  <a href={author.linkedin} target="_blank" rel="noreferrer"><i className="biu bi-linkedin"></i></a>
                  <a href={author.twitter} target="_blank" rel="noreferrer"><i className="bi bi-twitter"></i></a>
                  <a href={author.facebook} target="_blank" rel="noreferrer"><i className="bi bi-facebook"></i></a>
                  <a href={author.instagram} target="_blank" rel="noreferrer"><i className="biu bi-instagram"></i></a>
                </div>
                <p>
                  Know more about me
                </p>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <BlogSidebar posts={posts} />
          </div>
        </div>

      </div>
    </section>
      </>
    )
  }

export default PostPage