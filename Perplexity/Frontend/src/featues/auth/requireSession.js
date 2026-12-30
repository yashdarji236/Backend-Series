import { replace } from 'react-router-dom'
import { store } from '../../app.store'
import { logout, setUser } from './auth.slice'
import { Getme } from './services/auth.api'

export async function requireSession(signal, loadDashboard) {
    const { user, token } = store.getState().auth
    if (user) return null
    // Login and registration both persist a token. Guests can skip the API.
    if (!token) return replace('/login')

    // Download chat code while the server verifies the saved session.
    const [session] = await Promise.all([Getme(signal), loadDashboard()])
    signal.throwIfAborted()
    if (session.status === 401 || session.status === 404) {
        store.dispatch(logout())
        return replace('/login')
    }
    if (!session.data?.user) throw new Error('Unable to restore session')
    store.dispatch(setUser(session.data.user))
    return null
}
