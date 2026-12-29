import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminDashboard from '../feat/blog/admin/components/AdminDashboard'
import AdminLogin from '../feat/blog/admin/components/AdminLogin'
import { BlogAdminApiError, checkAdminSession, loginToAdmin, logoutFromAdmin } from '../feat/blog/admin/api'

type AccessState = 'checking' | 'signed-out' | 'signed-in' | 'unavailable'

export default function BlogAdmin() {
    const [accessState, setAccessState] = useState<AccessState>('checking')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [loginError, setLoginError] = useState('')
    const [logoutError, setLogoutError] = useState('')

    useEffect(() => {
        const controller = new AbortController()
        checkAdminSession(controller.signal)
            .then(() => {
                if (!controller.signal.aborted) {
                    setAccessState('signed-in')
                }
            })
            .catch((error: unknown) => {
                if (controller.signal.aborted) return
                if (error instanceof BlogAdminApiError && error.status === 401) {
                    setAccessState('signed-out')
                    return
                }
                setAccessState('unavailable')
            })
        return () => controller.abort()
    }, [])

    async function handleLogin(password: string) {
        setIsSubmitting(true)
        setLoginError('')
        try {
            await loginToAdmin(password)
            setAccessState('signed-in')
        } catch (error) {
            if (error instanceof BlogAdminApiError && error.code === 'wrong_password') {
                setLoginError('That password did not match.')
            } else {
                setLoginError('Could not sign in. Please try again.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleLogout() {
        setLogoutError('')
        try {
            await logoutFromAdmin()
            setAccessState('signed-out')
        } catch {
            setLogoutError('Could not log out. Please try again.')
        }
    }

    if (accessState === 'checking') {
        return <main className="mx-auto flex min-h-[70vh] max-w-6xl items-center justify-center text-text" role="status">Checking session...</main>
    }

    if (accessState === 'unavailable') {
        return (
            <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center gap-4 px-4 text-center text-text">
                <h1 className="text-2xl font-bold">Blog admin is unavailable</h1>
                <p>Could not reach the blog API. Check your connection and refresh this page.</p>
                <Link to="/blog" className="underline hover:opacity-70">Back to blog</Link>
            </main>
        )
    }

    if (accessState === 'signed-out') {
        return <AdminLogin isSubmitting={isSubmitting} error={loginError} onSubmit={(password) => void handleLogin(password)} />
    }

    return <AdminDashboard onLogout={() => void handleLogout()} logoutError={logoutError} />
}
