import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import Login from './featues/auth/pages/login.jsx'
import { requireSession } from './featues/auth/requireSession.js'

const Register = lazy(() => import('./featues/auth/pages/register.jsx'))
const VerifyEmail = lazy(() => import('./featues/auth/pages/verify.jsx'))
const loadDashboard = () => import('./featues/chat/pages/dashboard.jsx')
const Dashboard = lazy(loadDashboard)

const pending = (
    <div role="status" className="min-h-screen bg-[#191a1a] text-white flex items-center justify-center">
        Loading AskNova…
    </div>
)

export const router = createBrowserRouter([
    { path: 'login', element: <Login /> },
    { path: 'register', element: <Suspense fallback={pending}><Register /></Suspense> },
    { path: 'verify', element: <Suspense fallback={pending}><VerifyEmail /></Suspense> },
    {
        path: '/',
        loader: ({ request }) => requireSession(request.signal, loadDashboard),
        hydrateFallbackElement: pending,
        element: <Suspense fallback={pending}><Dashboard /></Suspense>,
        errorElement: (
            <div role="alert" className="min-h-screen bg-[#191a1a] text-white flex flex-col gap-4 items-center justify-center">
                Couldn’t open AskNova.
                <a className="underline" href="/">Try again</a>
                <a className="underline" href="/login">Sign in</a>
            </div>
        )
    },
    { path: 'dashboard', element: <Navigate to="/" replace /> }
])
