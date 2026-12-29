import { useCallback, useEffect, useRef, useState } from 'react'
import { listPublishedPosts, searchPublishedPosts } from '../api'
import type { BlogPostSummary } from '../dto'

export function useBlogPosts() {
    const [posts, setPosts] = useState<BlogPostSummary[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [hasError, setHasError] = useState(false)
    const activeRequest = useRef<AbortController | null>(null)

    useEffect(() => {
        const controller = new AbortController()
        activeRequest.current = controller

        listPublishedPosts(controller.signal)
            .then((results) => {
                if (!controller.signal.aborted) {
                    setPosts(results)
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setHasError(true)
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setIsLoading(false)
                }
            })

        return () => activeRequest.current?.abort()
    }, [])

    const loadPosts = useCallback(async (keywords = '') => {
        activeRequest.current?.abort()

        const controller = new AbortController()
        activeRequest.current = controller
        setPosts([])
        setHasError(false)
        setIsLoading(true)

        try {
            const results = keywords
                ? await searchPublishedPosts(keywords, controller.signal)
                : await listPublishedPosts(controller.signal)

            if (!controller.signal.aborted) {
                setPosts(results)
            }
        } catch {
            if (!controller.signal.aborted) {
                setHasError(true)
            }
        } finally {
            if (!controller.signal.aborted) {
                setIsLoading(false)
            }
        }
    }, [])

    return { posts, isLoading, hasError, loadPosts }
}
