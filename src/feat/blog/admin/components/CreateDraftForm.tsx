import { useState, type FormEvent } from 'react'
import { BlogAdminApiError, createAdminDraft } from '../api'
import type { CreateDraftRequest } from '../../dto'

interface CreateDraftFormProps {
    onCancel: () => void
    onCreated: () => void
}

function getErrorMessage(error: unknown): string {
    if (!(error instanceof BlogAdminApiError)) {
        return 'Could not create the draft. Please try again.'
    }

    const messages: Record<string, string> = {
        slug_required: 'Enter a post slug.',
        slug_too_long: 'The slug must be 100 characters or fewer.',
        slug_already_exists: 'That slug is already in use.',
        title_required: 'Enter a post title.',
        title_too_long: 'The title must be 100 characters or fewer.',
        excerpt_too_long: 'The excerpt must be 300 characters or fewer.',
        content_too_long: 'The content must be 50,000 characters or fewer.',
    }
    return messages[error.code] ?? 'Could not create the draft. Please try again.'
}

export default function CreateDraftForm({ onCancel, onCreated }: CreateDraftFormProps) {
    const [form, setForm] = useState<CreateDraftRequest>({ slug: '', title: '', excerpt: '', content: '' })
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')

    function updateField(field: keyof CreateDraftRequest, value: string) {
        setForm((current) => ({ ...current, [field]: value }))
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsSaving(true)
        setError('')
        try {
            await createAdminDraft(form)
            onCreated()
        } catch (requestError) {
            setError(getErrorMessage(requestError))
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section className="mb-6 rounded-xl border border-border bg-elevated/50 p-5 text-text">
            <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold">New draft</h2>
                <button type="button" onClick={onCancel} className="text-sm underline hover:opacity-70">
                    Close
                </button>
            </div>
            <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
                <label className="flex flex-col gap-2 font-medium">
                    Slug
                    <input
                        required
                        maxLength={100}
                        value={form.slug}
                        onChange={(event) => updateField('slug', event.target.value)}
                        className="rounded-lg border border-border bg-surface px-4 py-2 font-normal"
                    />
                </label>
                <label className="flex flex-col gap-2 font-medium">
                    Title
                    <input
                        required
                        maxLength={100}
                        value={form.title}
                        onChange={(event) => updateField('title', event.target.value)}
                        className="rounded-lg border border-border bg-surface px-4 py-2 font-normal"
                    />
                </label>
                <label className="flex flex-col gap-2 font-medium">
                    Excerpt
                    <textarea
                        maxLength={300}
                        rows={3}
                        value={form.excerpt}
                        onChange={(event) => updateField('excerpt', event.target.value)}
                        className="rounded-lg border border-border bg-surface px-4 py-2 font-normal"
                    />
                </label>
                <label className="flex flex-col gap-2 font-medium">
                    Content
                    <textarea
                        maxLength={50000}
                        rows={10}
                        value={form.content}
                        onChange={(event) => updateField('content', event.target.value)}
                        className="rounded-lg border border-border bg-surface px-4 py-2 font-normal"
                    />
                </label>
                {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                <div className="flex flex-wrap gap-3">
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded-lg border border-border bg-elevated px-5 py-2 font-medium hover:brightness-95 disabled:cursor-wait disabled:opacity-60"
                    >
                        {isSaving ? 'Saving...' : 'Save draft'}
                    </button>
                    <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2 underline hover:opacity-70">
                        Cancel
                    </button>
                </div>
            </form>
        </section>
    )
}
