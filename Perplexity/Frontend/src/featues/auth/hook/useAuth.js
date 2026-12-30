import { useDispatch } from 'react-redux'
import { register, login, Logout } from '../services/auth.api'
import { setUser, setLoading, setError, logout } from '../auth.slice'


export function useAuth() {
    const dispatch = useDispatch()

    async function registerUser({ username, email, password }) {
        try {
            dispatch(setLoading(true))
            const data = await register({ username, email, password })
            if (data.success) {
                dispatch(setUser(data.data.user))
            }
            return data

        } catch (err) {
            dispatch(setError(err.message ? err.message : 'Registration failed'))
            return { success: false, message: err.message || 'Registration failed' }
        } finally {
            dispatch(setLoading(false))
        }
    }

    async function loginUser({ email, password }) {
        try {
            dispatch(setLoading(true))
            const data = await login({ email, password })
            if (data.success) {
                dispatch(setUser(data.data.user))
            }
            return data
        } catch (err) {
            dispatch(setError(err.message ? err.message : 'Login failed'))
            return { success: false, message: err.message || 'Login failed' }
        } finally {
            dispatch(setLoading(false))
        }
    }
    async function logoutUser() {
        try {
            dispatch(setLoading(true))
            const data = await Logout()
            if (data.success) {
                dispatch(logout())
            }
            return data
        } catch (err) {
            dispatch(setError(err.message ? err.message : 'Failed to logout'))
            return { success: false, message: err.message || 'Failed to logout' }
        }
        finally {
            dispatch(setLoading(false))
        }
    }
    return { registerUser, loginUser, logoutUser }
}
