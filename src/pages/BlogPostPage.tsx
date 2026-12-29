import { Link, useParams } from 'react-router-dom'
import { formatPublishedAt } from '../feat/blog/format'
import { useBlogPost } from '../feat/blog/hooks/useBlogPost'

export default function BlogPostPage() {
    const { slug = '' } = useParams()
    const result = useBlogPost(slug)
    const publishedAt = result.status === 'loaded' && result.post.published_at
        ? formatPublishedAt(result.post.published_at)
        : ''

    return (
        <main className="mx-auto w-full max-w-3xl text-text">
            <Link to="/blog" className="mb-8 inline-block text-sm underline hover:opacity-70">
                Back to blog
            </Link>

            {result.status === 'loading' && <p role="status">Loading post...</p>}
            {result.status === 'not-found' && (
                <section className="text-center">
                    <h1 className="mb-3 text-2xl font-bold">Post not found</h1>
                    <p>This post may be unavailable or no longer published.</p>
                </section>
            )}
            {result.status === 'error' && (
                <p role="alert">Could not load this post. Please try again.</p>
            )}
            {result.status === 'loaded' && (
                <article>
                    <header className="mb-8">
                        <h1 className="mb-4 text-3xl font-bold leading-tight md:text-4xl">
                            {result.post.title}
                        </h1>
                        <p className="mb-5 text-lg leading-8 text-text/80">{result.post.excerpt}</p>
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            {result.post.tags.length > 0 && (
                                <ul className="flex flex-wrap gap-2" aria-label="Post tags">
                                    {result.post.tags.map((tag) => (
                                        <li key={tag.id} className="rounded-full border border-border px-3 py-1 text-sm">
                                            {tag.name}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {result.post.published_at && publishedAt && (
                                <time dateTime={result.post.published_at} className="ml-auto text-sm text-text/60">
                                    Published at {publishedAt}
                                </time>
                            )}
                        </div>
                    </header>
                    <div className="whitespace-pre-wrap break-words leading-8">
                        {result.post.content}
                    </div>
                </article>
            )}
        </main>
    )
}
