import { useState } from 'react'
import BlogPostCard from '../feat/blog/components/BlogPostCard'
import BlogSearch from '../feat/blog/components/BlogSearch'
import { useBlogPosts } from '../feat/blog/hooks/useBlogPosts'

export default function Blog() {
    const [searchInput, setSearchInput] = useState('')
    const { posts, isLoading, hasError, loadPosts } = useBlogPosts()

    function handleSearch() {
        void loadPosts(searchInput.trim())
    }

    function handleClear() {
        setSearchInput('')
        void loadPosts()
    }

    return (
        <section className="mx-auto w-full max-w-6xl text-text">
            <h1 className="mb-6 text-center text-3xl font-bold">Blog</h1>

            <BlogSearch
                value={searchInput}
                isLoading={isLoading}
                onChange={setSearchInput}
                onSearch={handleSearch}
                onClear={handleClear}
            />

            {isLoading && <p role="status">Loading posts...</p>}
            {!isLoading && hasError && (
                <p role="alert">Could not load posts. Please try again.</p>
            )}
            {!isLoading && !hasError && posts.length === 0 && (
                <p>No posts found.</p>
            )}
            {!isLoading && !hasError && posts.length > 0 && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {posts.map((post) => (
                        <BlogPostCard key={post.id} post={post} />
                    ))}
                </div>
            )}
        </section>
    )
}
