import { useEffect, useState } from 'react'
import { BlogApiError, getPublishedPost } from '../api'
import type { BlogPost } from '../dto'

type BlogPostLoadState =
    | { slug: string; status: 'loading' }
    | { slug: string; status: 'loaded'; post: BlogPost }
    | { slug: string; status: 'not-found' }
    | { slug: string; status: 'error' }

export function useBlogPost(slug: string) {
    const [result, setResult] = useState<BlogPostLoadState>({ slug: '', status: 'loading' })

    useEffect(() => {
        const controller = new AbortController()
        getPublishedPost(slug, controller.signal)
            .then((post) => {
                if (!controller.signal.aborted) {
                    setResult({ slug, status: 'loaded', post })
                }
            })
            .catch((error: unknown) => {
                if (controller.signal.aborted) return
                if (error instanceof BlogApiError && error.status === 404) {
                    setResult({ slug, status: 'not-found' })
                    return
                }
                setResult({ slug, status: 'error' })
            })
        return () => controller.abort()
    }, [slug])

    if (result.slug !== slug) {
        return { status: 'loading' as const }
    }
    return result
}
