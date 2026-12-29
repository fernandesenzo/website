import { Link } from 'react-router-dom'
import type { BlogPostSummary } from '../dto'
import { formatPublishedAt } from '../format'

interface BlogPostCardProps {
    post: BlogPostSummary
}

export default function BlogPostCard({ post }: BlogPostCardProps) {
    const publishedAt = post.published_at ? formatPublishedAt(post.published_at) : ''

    return (
        <Link to={`/blog/posts/${encodeURIComponent(post.slug)}`} className="group h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text">
            <article className="flex h-full flex-col gap-4 rounded-xl border border-border bg-elevated/50 p-5 text-text transition-colors hover:border-text/60">
                <h2 className="text-xl font-bold leading-snug group-hover:underline">{post.title}</h2>
                {post.tags.length > 0 && (
                    <ul className="flex flex-wrap gap-2" aria-label="Post tags">
                        {post.tags.map((tag) => (
                            <li
                                key={tag.id}
                                className="rounded-full border border-border px-3 py-1 text-sm"
                            >
                                {tag.name}
                            </li>
                        ))}
                    </ul>
                )}
                <p className="leading-7 text-text/80">{post.excerpt}</p>
                {post.published_at && publishedAt && (
                    <time
                        dateTime={post.published_at}
                        className="mt-auto self-end text-xs text-text/60"
                    >
                        Published at {publishedAt}
                    </time>
                )}
            </article>
        </Link>
    )
}
