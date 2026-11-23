import BlogCard from './BlogCard'

function BlogGrid({ posts }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post, index) => (
        <BlogCard key={post.id} post={post} priority={index === 0} />
      ))}
    </div>
  )
}

export default BlogGrid