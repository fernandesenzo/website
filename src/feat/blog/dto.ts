export interface BlogTag {
    id: string
    slug: string
    name: string
    description: string
}

export interface BlogPostSummary {
    id: string
    slug: string
    title: string
    excerpt: string
    published_at: string | null
    tags: BlogTag[]
}

export interface BlogPost extends BlogPostSummary {
    content: string
}

export interface BlogPostsResponse {
    posts: BlogPostSummary[]
}

export interface BlogPostResponse {
    post: BlogPost
}

export type AdminPostStatus = 'DRAFT' | 'PUBLISHED' | 'PAUSED' | 'DELETED'

export interface AdminPostSummary {
    id: string
    slug: string
    title: string
    excerpt: string
    status: AdminPostStatus
    created_at: string
    updated_at: string
    published_at: string | null
}

export interface AdminPostsResponse {
    posts: AdminPostSummary[]
}

export interface AdminTagsResponse {
    tags: BlogTag[]
}

export interface CreateDraftRequest {
    slug: string
    title: string
    excerpt: string
    content: string
}

export interface CreateTagRequest {
    slug: string
    name: string
    description: string
}

export interface CreateTagResponse {
    tag: BlogTag
}
