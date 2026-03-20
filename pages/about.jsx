import Head from 'next/head'
import Image from 'next/image'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import Link from 'next/link'
import CONFIG from '../components/Constants'
import BlogSidebar from '../components/BlogSidebar'
import { useState } from 'react'
import AUTHORS from '../components/Authors'

export default function BlogPage({ posts, popularArticles }) {
  const [category, setCategory] = useState('');
  const [displayPosts, setDisplayPosts] = useState(posts);
  let mapCatCount = {};
  
  posts.map((post, index) => {
    const catname = post.frontMatter.category;
    if(!mapCatCount[catname]){
      mapCatCount[catname] = 1;
    }else{
      mapCatCount[catname] = mapCatCount[catname] + 1;
    }
  });
  const changeCategory = (category) => {
    setCategory(category);
    if(category == null || category == '' || !category){
      setDisplayPosts(posts);
      return;
    }
    setDisplayPosts(
      posts.filter((post) => {
        return post.frontMatter.category == category;
      })
    );
  }
  
  return (
    <>
    <Head>
      <title>{CONFIG.BLOGS_PAGE.META_TITLE}</title>
      <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      <meta name="description" content={CONFIG.BLOGS_PAGE.META_DESCRIPTION}></meta>
      <meta property="og:image" content="https://www.pradhan.is/img/values-1.png"></meta>
      <meta property="og:title" content={CONFIG.BLOGS_PAGE.META_TITLE}></meta>
      <meta property="og:description" content={CONFIG.BLOGS_PAGE.META_DESCRIPTION}></meta>
      <meta property="og:type" content={CONFIG.META_OG_TYPE_WEBSITE}></meta>
      <meta property="og:site_name" content={CONFIG.META_OG_SITENAME}></meta>
      <meta property="og:url" content={`${CONFIG.HOST_URL}/architecture`}></meta>
      <meta property="og:locale" content="en_US"></meta>
      <meta name="robots" content="index, follow"></meta>
      <link rel="canonical" href={CONFIG.HOST_URL}></link>
    </Head>
    <section id="blog" className="blog blog-section">
      <div className="container" data-aos="fade-up">

        <div className="row">

          <div className="col-lg-8 entries">
            {category ? <span className='blog-category'>
              <span className='blog-category-name'>{category}</span>
              <span className='blog-category-clear' onClick={() => changeCategory('')}>x</span>
            </span>
            : <></>}

          {displayPosts.map((post, index) => (
            <Link href={'/architecture/' + post.slug} passHref key={index}>
            <article className="entry" key={index}>

              <div className="entry-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={post.frontMatter.thumbnailUrl} alt="" className="img-fluid" />
              </div>

              <h2 className="entry-title">
                <a href={'/architecture/' + post.slug}>{post.frontMatter.title}</a>
              </h2>

              <div className="entry-meta">
                <ul>
                  <li className="d-flex align-items-center"><i className="bi bi-person"></i> {AUTHORS[post.frontMatter.authorId]["name"]}</li>
                  <li className="d-flex align-items-center"><i className="bi bi-clock"></i> {post.frontMatter.date}</li>
                  {/* <li className="d-flex align-items-center"><i className="bi bi-chat-dots"></i> <a href="blog-single.html">12 Comments</a></li> */}
                </ul>
              </div>

              <div className="entry-content">
                <p>
                {post.frontMatter.description}<br/><br/>
                {post.frontMatter.descriptionLine2}
                </p>
                <div className="read-more">
                  <a href={'/architecture/' + post.slug}>Read More</a>
                </div>
              </div>

            </article>
            </Link>
            ))}

            <div className="blog-pagination">
              {/* <ul className="justify-content-center">
                <li><a href="#">1</a></li>
                <li className="active"><a href="#">2</a></li>
                <li><a href="#">3</a></li>
              </ul> */}
            </div>

          </div>

          <div className="col-lg-4">
          <div className="sidebar">

            {/* <h3 className="sidebar-title">Search</h3>
            <div className="sidebar-item search-form">
            <form action="">
                <input type="text" />
                <button type="submit"><i className="bi bi-search"></i></button>
            </form>
            </div> */}

            <h3 className="sidebar-title">Categories</h3>
            <div className="sidebar-item categories">
            <ul>
                {Object.values(CONFIG.CATEGORY_NAMES).map((category, index) => {
                return <li key={index} onClick={() => changeCategory(category)}><a href="#">{category} 
                <span>({mapCatCount[category]})</span></a></li>
                })}
            </ul>
            </div>

            {/* <h3 className="sidebar-title">Recent Posts</h3> */}
            <div className="sidebar-item recent-posts">
            {/* <div className="post-item clearfix">
                <img src="assets/img/blog/blog-recent-1.jpg" alt="" />
                <h4><a href="blog-single.html">Nihil blanditiis at in nihil autem</a></h4>
                
            </div>

            <div className="post-item clearfix">
                <img src="assets/img/blog/blog-recent-2.jpg" alt="" />
                <h4><a href="blog-single.html">Quidem autem et impedit</a></h4>
                
            </div>

            <div className="post-item clearfix">
                <img src="assets/img/blog/blog-recent-5.jpg" alt="" />
                <h4><a href="blog-single.html">Et dolores corrupti quae illo quod dolor</a></h4>
                
            </div> */}

            </div>

            {/* <h3 className="sidebar-title">Tags</h3>
            <div className="sidebar-item tags">
            <ul>
                <li><a href="#">App</a></li>
                <li><a href="#">IT</a></li>
                <li><a href="#">Business</a></li>
                <li><a href="#">Mac</a></li>
                <li><a href="#">Design</a></li>
                <li><a href="#">Office</a></li>
                <li><a href="#">Creative</a></li>
                <li><a href="#">Studio</a></li>
                <li><a href="#">Smart</a></li>
                <li><a href="#">Tips</a></li>
                <li><a href="#">Marketing</a></li>
            </ul>
            </div> */}

            </div>
          </div>

        </div>

      </div>
    </section>
    </>
  )
}

export const getStaticProps = async () => {
  const files = fs.readdirSync(path.join('posts'))
  const posts = files.map(filename => {
    const markdownWithMeta = fs.readFileSync(path.join('posts', filename), 'utf-8')
    const { data: frontMatter } = matter(markdownWithMeta)
    return {
      frontMatter,
      slug: filename.split('.')[0]
    }
  })

  const popularArticles = files.map(filename => {
    const markdownWithMeta = fs.readFileSync(path.join('posts', filename), 'utf-8')
    const { data: frontMatter } = matter(markdownWithMeta)
    if(frontMatter.isHomeSlider == 'yes'){
      return {
        frontMatter,
        slug: filename.split('.')[0]
      }
    }else{
      return null;
    }
  })

  return {
    props: {
      posts,
      popularArticles
    }
  }
}