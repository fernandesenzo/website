import { BLOG_API_URL } from '../api'
import type {
    AdminPostStatus,
    AdminPostsResponse,
    AdminTagsResponse,
    CreateDraftRequest,
    CreateTagRequest,
    CreateTagResponse,
} from '../dto'

interface ErrorResponse {
    error?: string
}

export class BlogAdminApiError extends Error {
    readonly status: number
    readonly code: string

    constructor(status: number, code: string) {
        super(code)
        this.name = 'BlogAdminApiError'
        this.status = status
        this.code = code
    }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    if (!BLOG_API_URL) {
        throw new Error('VITE_BLOG_API_URL is not configured')
    }

    const headers = new Headers(init.headers)
    const response = await fetch(`${BLOG_API_URL}${path}`, {
        ...init,
        credentials: 'include',
        headers,
    })

    if (!response.ok) {
        let code = 'request_failed'
        try {
            const body = await response.json() as ErrorResponse
            if (body.error) {
                code = body.error
            }
        } catch {
            // The server may return an empty or non-JSON error response.
        }
        throw new BlogAdminApiError(response.status, code)
    }

    if (response.status === 204) {
        return undefined as T
    }
    return await response.json() as T
}

export function checkAdminSession(signal?: AbortSignal): Promise<{ user: { id: number } }> {
    return request('/auth/session', { signal })
}

export function loginToAdmin(password: string): Promise<{ user: { id: number } }> {
    return request('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
    })
}

export function logoutFromAdmin(): Promise<{ logged_out: boolean }> {
    return request('/auth/logout', { method: 'POST' })
}

export async function listAdminPosts(status: AdminPostStatus, signal?: AbortSignal) {
    const params = new URLSearchParams({ status, limit: '100' })
    const response = await request<AdminPostsResponse>(`/admin/posts?${params.toString()}`, { signal })
    return response.posts
}

export async function listAdminTags(signal?: AbortSignal) {
    const response = await request<AdminTagsResponse>('/tags', { signal })
    return response.tags
}

export function createAdminDraft(input: CreateDraftRequest) {
    return request<{ post: unknown }>('/admin/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
    })
}

export function createAdminTag(input: CreateTagRequest): Promise<CreateTagResponse> {
    return request('/admin/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
    })
}

export function publishAdminDraft(postID: string): Promise<void> {
    return request(`/admin/posts/${encodeURIComponent(postID)}/publish`, { method: 'POST' })
}

export function pauseAdminPost(postID: string): Promise<void> {
    return request(`/admin/posts/${encodeURIComponent(postID)}/pause`, { method: 'POST' })
}

export function unpauseAdminPost(postID: string): Promise<void> {
    return request(`/admin/posts/${encodeURIComponent(postID)}/unpause`, { method: 'POST' })
}
