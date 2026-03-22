import Link from 'next/link'
import BlogThumbnail from '../Blog/BlogThumbnail'

const Writing = ({ posts = [] }) => {
  if (!posts.length) return null

  return (
    <section className="py-20 border-b border-edge">
      <div className="container">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="section-label">Writing</p>
            <h2 className="text-3xl font-semibold text-ink">From the blog</h2>
          </div>
          <Link href="/blogs">
            <a className="text-sm text-accent hover:text-accent-dark transition-colors shrink-0">
              All posts →
            </a>
          </Link>
        </div>

        {/* Horizontal scroll slider */}
        <style>{`.writing-scroll::-webkit-scrollbar { display: none; }`}</style>
        <div
          className="writing-scroll flex gap-5 overflow-x-auto pb-4 -mx-5 px-5"
          style={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >

          {posts.map(post => (
            <Link key={post.slug} href={`/blogs/${post.slug}`}>
              <a
                className="group block shrink-0 rounded-xl border border-edge hover:border-edge-dark hover:shadow-card-hover transition-all overflow-hidden"
                style={{ width: '280px', scrollSnapAlign: 'start' }}
              >
                {/* Thumbnail */}
                <div className="w-full overflow-hidden" style={{ height: '160px' }}>
                  <BlogThumbnail category={post.category} slug={post.slug} />
                </div>

                {/* Content */}
                <div className="p-5">
                  {post.category && (
                    <p className="text-2xs font-bold uppercase tracking-[0.1em] text-accent mb-1.5">
                      {post.category}
                    </p>
                  )}
                  <h3 className="text-sm font-semibold text-ink leading-snug mb-2 group-hover:text-accent transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  {post.description && (
                    <p className="text-xs text-ink-2 leading-relaxed line-clamp-2 mb-3">
                      {post.description}
                    </p>
                  )}
                  {post.date && (
                    <p className="text-2xs text-ink-3">{post.date}</p>
                  )}
                </div>
              </a>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Writing
