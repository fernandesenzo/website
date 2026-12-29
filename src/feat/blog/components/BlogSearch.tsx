import type { FormEvent } from 'react'

interface BlogSearchProps {
    value: string
    isLoading: boolean
    onChange: (value: string) => void
    onSearch: () => void
    onClear: () => void
}

export default function BlogSearch({ value, isLoading, onChange, onSearch, onClear }: BlogSearchProps) {
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        onSearch()
    }

    return (
        <form onSubmit={handleSubmit} className="mb-8 flex w-full flex-col gap-3 sm:flex-row">
            <label htmlFor="blog-search" className="sr-only">
                Search blog posts
            </label>
            <input
                id="blog-search"
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder="Search posts by keyword"
                className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-4 py-3 text-text placeholder:text-gray-400 focus:border-gray-400 focus:outline-none"
            />
            <button
                type="submit"
                disabled={isLoading}
                className="rounded-lg border border-border bg-elevated px-5 py-3 font-medium text-text hover:brightness-95 disabled:cursor-wait disabled:opacity-60"
            >
                Search
            </button>
            {value && (
                <button
                    type="button"
                    onClick={onClear}
                    disabled={isLoading}
                    className="rounded-lg px-4 py-3 text-text underline hover:opacity-70 disabled:cursor-wait disabled:opacity-60"
                >
                    Clear
                </button>
            )}
        </form>
    )
}
