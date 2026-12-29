import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

interface AdminLoginProps {
    isSubmitting: boolean
    error: string
    onSubmit: (password: string) => void
}

export default function AdminLogin({ isSubmitting, error, onSubmit }: AdminLoginProps) {
    const [password, setPassword] = useState('')

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        onSubmit(password)
    }

    return (
        <main className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center text-text">
            <Link to="/blog" className="mb-8 self-center text-sm underline hover:opacity-70">
                Back to blog
            </Link>
            <section className="rounded-xl border border-border bg-elevated/50 p-6">
                <h1 className="mb-2 text-center text-2xl font-bold">Blog admin</h1>
                <p className="mb-6 text-center text-text/70">Enter the admin password to continue.</p>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <label className="flex flex-col gap-2 font-medium" htmlFor="admin-password">
                        Password
                        <input
                            id="admin-password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            className="rounded-lg border border-border bg-surface px-4 py-3 text-text focus:border-gray-400 focus:outline-none"
                        />
                    </label>
                    {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-lg border border-border bg-elevated px-5 py-3 font-medium hover:brightness-95 disabled:cursor-wait disabled:opacity-60"
                    >
                        {isSubmitting ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>
            </section>
        </main>
    )
}
