import type { BlogPost, BlogPostResponse, BlogPostsResponse, BlogPostSummary } from './dto'

export const BLOG_API_URL = import.meta.env.VITE_BLOG_API_URL as string
const POSTS_LIMIT = 100

export class BlogApiError extends Error {
    readonly status: number

    constructor(status: number) {
        super(`Blog API returned ${status}`)
        this.name = 'BlogApiError'
        this.status = status
    }
}

async function fetchJSON<T>(path: string, signal?: AbortSignal): Promise<T> {
    if (!BLOG_API_URL) {
        throw new Error('VITE_BLOG_API_URL is not configured')
    }

    const response = await fetch(`${BLOG_API_URL}${path}`, { signal })
    if (!response.ok) {
        throw new BlogApiError(response.status)
    }

    return await response.json() as T
}

export async function listPublishedPosts(signal?: AbortSignal): Promise<BlogPostSummary[]> {
    const params = new URLSearchParams({ limit: String(POSTS_LIMIT) })
    const response = await fetchJSON<BlogPostsResponse>(`/posts?${params.toString()}`, signal)
    return response.posts
}

export async function searchPublishedPosts(keywords: string, signal?: AbortSignal): Promise<BlogPostSummary[]> {
    const params = new URLSearchParams({
        keywords,
        limit: String(POSTS_LIMIT),
    })
    const response = await fetchJSON<BlogPostsResponse>(`/posts/search?${params.toString()}`, signal)
    return response.posts
}

export async function getPublishedPost(slug: string, signal?: AbortSignal): Promise<BlogPost> {
    const response = await fetchJSON<BlogPostResponse>(`/posts/${encodeURIComponent(slug)}`, signal)
    return response.post
}
