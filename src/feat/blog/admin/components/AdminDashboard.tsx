import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
    BlogAdminApiError,
    listAdminPosts,
    pauseAdminPost,
    publishAdminDraft,
    unpauseAdminPost,
} from '../api'
import type { AdminPostStatus, AdminPostSummary } from '../../dto'
import CreateDraftForm from './CreateDraftForm'
import ManageTagsPanel from './ManageTagsPanel'

interface AdminDashboardProps {
    onLogout: () => void
    logoutError: string
}

const STATUS_TABS: { status: AdminPostStatus; label: string }[] = [
    { status: 'DRAFT', label: 'Drafts' },
    { status: 'PUBLISHED', label: 'Published' },
    { status: 'PAUSED', label: 'Paused' },
    { status: 'DELETED', label: 'Deleted' },
]

function formatUpdatedAt(value: string): string {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
        return value
    }
    return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function getStatusActionLabel(status: AdminPostStatus): string {
    if (status === 'DRAFT') return 'Publish'
    if (status === 'PUBLISHED') return 'Pause'
    if (status === 'PAUSED') return 'Unpause'
    return ''
}

function getStatusErrorMessage(error: unknown): string {
    if (error instanceof BlogAdminApiError && error.code === 'post_not_found') {
        return 'This post no longer exists. Refresh the list and try again.'
    }
    if (error instanceof BlogAdminApiError && error.code === 'draft_cannot_be_published') {
        return 'This post is no longer a draft. Refresh the list and try again.'
    }
    if (error instanceof BlogAdminApiError && error.code === 'post_cannot_be_paused') {
        return 'This post cannot be paused in its current state.'
    }
    if (error instanceof BlogAdminApiError && error.code === 'post_cannot_be_unpaused') {
        return 'This post cannot be unpaused in its current state.'
    }
    return 'Could not change the post status. Please try again.'
}

export default function AdminDashboard({ onLogout, logoutError }: AdminDashboardProps) {
    const [activeStatus, setActiveStatus] = useState<AdminPostStatus>('DRAFT')
    const [posts, setPosts] = useState<AdminPostSummary[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)
    const [actionError, setActionError] = useState('')
    const [actioningPostID, setActioningPostID] = useState('')
    const [refreshVersion, setRefreshVersion] = useState(0)
    const [panel, setPanel] = useState<'draft' | 'tags' | null>(null)

    useEffect(() => {
        const controller = new AbortController()
        listAdminPosts(activeStatus, controller.signal)
            .then((result) => {
                if (!controller.signal.aborted) {
                    setPosts(result)
                    setLoadError(false)
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setLoadError(true)
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setIsLoading(false)
                }
            })
        return () => controller.abort()
    }, [activeStatus, refreshVersion])

    function refreshPosts() {
        setIsLoading(true)
        setLoadError(false)
        setRefreshVersion((current) => current + 1)
    }

    function selectStatus(status: AdminPostStatus) {
        setPanel(null)
        setActiveStatus(status)
        setIsLoading(true)
        setLoadError(false)
    }

    async function changePostStatus(post: AdminPostSummary) {
        setActioningPostID(post.id)
        setActionError('')
        try {
            if (post.status === 'DRAFT') {
                await publishAdminDraft(post.id)
            } else if (post.status === 'PUBLISHED') {
                await pauseAdminPost(post.id)
            } else if (post.status === 'PAUSED') {
                await unpauseAdminPost(post.id)
            }
            refreshPosts()
        } catch (error) {
            setActionError(getStatusErrorMessage(error))
        } finally {
            setActioningPostID('')
        }
    }

    function handleDraftCreated() {
        setPanel(null)
        setActiveStatus('DRAFT')
        refreshPosts()
    }

    return (
        <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-6 text-text md:px-8">
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
                <div>
                    <h1 className="text-3xl font-bold">Blog admin</h1>
                    <p className="mt-1 text-sm text-text/70">Manage posts and tags</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                    <Link to="/blog" className="text-sm underline hover:opacity-70">View blog</Link>
                    <button type="button" onClick={onLogout} className="text-sm underline hover:opacity-70">
                        Log out
                    </button>
                </div>
            </header>

            {logoutError && <p role="alert" className="mb-4 text-sm text-red-600 dark:text-red-400">{logoutError}</p>}

            <div className="mb-6 flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={() => setPanel(panel === 'draft' ? null : 'draft')}
                    className="rounded-lg border border-border bg-elevated px-4 py-2 font-medium hover:brightness-95"
                >
                    New draft
                </button>
                <button
                    type="button"
                    onClick={() => setPanel(panel === 'tags' ? null : 'tags')}
                    className="rounded-lg border border-border px-4 py-2 font-medium hover:bg-elevated"
                >
                    Manage tags
                </button>
            </div>

            {panel === 'draft' && (
                <CreateDraftForm onCancel={() => setPanel(null)} onCreated={handleDraftCreated} />
            )}
            {panel === 'tags' && <ManageTagsPanel onClose={() => setPanel(null)} />}

            <section aria-label="Posts by status">
                <div role="tablist" aria-label="Post status" className="mb-5 flex flex-wrap gap-2 border-b border-border">
                    {STATUS_TABS.map((tab) => (
                        <button
                            key={tab.status}
                            type="button"
                            role="tab"
                            aria-selected={activeStatus === tab.status}
                            onClick={() => selectStatus(tab.status)}
                            className={`border-b-2 px-4 py-3 text-sm font-medium ${activeStatus === tab.status ? 'border-text' : 'border-transparent text-text/70 hover:text-text'}`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {actionError && <p role="alert" className="mb-4 text-sm text-red-600 dark:text-red-400">{actionError}</p>}
                {isLoading && <p role="status">Loading posts...</p>}
                {!isLoading && loadError && (
                    <div className="flex flex-wrap items-center gap-3" role="alert">
                        <p>Could not load posts.</p>
                        <button type="button" onClick={refreshPosts} className="underline">Try again</button>
                    </div>
                )}
                {!isLoading && !loadError && posts.length === 0 && <p>No posts in this section.</p>}
                {!isLoading && !loadError && posts.length > 0 && (
                    <ul className="divide-y divide-border rounded-xl border border-border">
                        {posts.map((post) => (
                            <li key={post.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                                <div className="min-w-0">
                                    <h2 className="truncate text-lg font-bold">{post.title}</h2>
                                    <p className="mt-1 break-all text-sm text-text/70">/{post.slug}</p>
                                    {post.excerpt && <p className="mt-2 line-clamp-2 text-sm text-text/80">{post.excerpt}</p>}
                                    <p className="mt-2 text-xs text-text/60">Updated {formatUpdatedAt(post.updated_at)}</p>
                                </div>
                                {post.status !== 'DELETED' && (
                                    <button
                                        type="button"
                                        onClick={() => void changePostStatus(post)}
                                        disabled={actioningPostID === post.id}
                                        className="shrink-0 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-elevated disabled:cursor-wait disabled:opacity-60"
                                    >
                                        {actioningPostID === post.id ? 'Saving...' : getStatusActionLabel(post.status)}
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </section>
            <p className="mt-6 text-sm text-text/60">
                Editing existing post content will be added when the API exposes an admin post detail endpoint.
            </p>
        </main>
    )
}
