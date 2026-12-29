import { useEffect, useState, type FormEvent } from 'react'
import { BlogAdminApiError, createAdminTag, listAdminTags } from '../api'
import type { BlogTag, CreateTagRequest } from '../../dto'

interface ManageTagsPanelProps {
    onClose: () => void
}

function getErrorMessage(error: unknown): string {
    if (error instanceof BlogAdminApiError && error.code === 'slug_already_exists') {
        return 'A tag with this slug already exists.'
    }
    if (error instanceof BlogAdminApiError && error.code === 'slug_required') {
        return 'Enter a tag slug.'
    }
    if (error instanceof BlogAdminApiError && error.code === 'slug_too_long') {
        return 'The slug must be 100 characters or fewer.'
    }
    if (error instanceof BlogAdminApiError && error.code === 'name_required') {
        return 'Enter a tag name.'
    }
    if (error instanceof BlogAdminApiError && error.code === 'name_too_long') {
        return 'The name must be 100 characters or fewer.'
    }
    return 'Could not save the tag. Please try again.'
}

export default function ManageTagsPanel({ onClose }: ManageTagsPanelProps) {
    const [tags, setTags] = useState<BlogTag[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')
    const [form, setForm] = useState<CreateTagRequest>({ slug: '', name: '', description: '' })
    const [refreshVersion, setRefreshVersion] = useState(0)

    useEffect(() => {
        const controller = new AbortController()
        listAdminTags(controller.signal)
            .then((result) => {
                if (!controller.signal.aborted) {
                    setTags(result)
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
    }, [refreshVersion])

    function updateField(field: keyof CreateTagRequest, value: string) {
        setForm((current) => ({ ...current, [field]: value }))
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setIsSaving(true)
        setError('')
        try {
            await createAdminTag(form)
            setForm({ slug: '', name: '', description: '' })
            setRefreshVersion((current) => current + 1)
        } catch (requestError) {
            setError(getErrorMessage(requestError))
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section className="mb-6 rounded-xl border border-border bg-elevated/50 p-5 text-text">
            <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold">Manage tags</h2>
                <button type="button" onClick={onClose} className="text-sm underline hover:opacity-70">
                    Close
                </button>
            </div>

            <form onSubmit={(event) => void handleSubmit(event)} className="mb-6 grid gap-3 sm:grid-cols-3">
                <label className="flex flex-col gap-2 text-sm font-medium">
                    Slug
                    <input
                        required
                        maxLength={100}
                        value={form.slug}
                        onChange={(event) => updateField('slug', event.target.value)}
                        className="rounded-lg border border-border bg-surface px-3 py-2 text-base font-normal"
                    />
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium">
                    Name
                    <input
                        required
                        maxLength={100}
                        value={form.name}
                        onChange={(event) => updateField('name', event.target.value)}
                        className="rounded-lg border border-border bg-surface px-3 py-2 text-base font-normal"
                    />
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium">
                    Description
                    <input
                        value={form.description}
                        onChange={(event) => updateField('description', event.target.value)}
                        className="rounded-lg border border-border bg-surface px-3 py-2 text-base font-normal"
                    />
                </label>
                <div className="sm:col-span-3">
                    {error && <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded-lg border border-border bg-elevated px-5 py-2 font-medium hover:brightness-95 disabled:cursor-wait disabled:opacity-60"
                    >
                        {isSaving ? 'Saving...' : 'Create tag'}
                    </button>
                </div>
            </form>

            <h3 className="mb-3 font-bold">Existing tags</h3>
            {isLoading && <p role="status">Loading tags...</p>}
            {!isLoading && loadError && <p role="alert">Could not load tags.</p>}
            {!isLoading && !loadError && tags.length === 0 && <p>No tags yet.</p>}
            {!isLoading && !loadError && tags.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                        <li key={tag.id} className="rounded-full border border-border px-3 py-1 text-sm">
                            {tag.name} <span className="text-text/60">({tag.slug})</span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}
