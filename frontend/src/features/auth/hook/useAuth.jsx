import { useDispatch } from "react-redux";
import { useCallback, useMemo } from "react";
import { register, login, logout, getMe } from "../service/auth.api";
import { setUser, setLoading, setError } from "../auth.slice";

function getErrorMessage(error, fallback) {
    const message = error.response?.data?.message;

    if (Array.isArray(message)) {
        return message.map((item) => item.msg || item.message).filter(Boolean).join(", ") || fallback;
    }

    return message || fallback;
}


export function useAuth() {


    const dispatch = useDispatch()

    const handleRegister = useCallback(async function handleRegister({ email, username, password }) {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            const data = await register({ email, username, password })
            return data
        } catch (error) {
            dispatch(setError(getErrorMessage(error, "Registration failed")))
            return null
        } finally {
            dispatch(setLoading(false))
        }
    }, [ dispatch ])

    const handleLogin = useCallback(async function handleLogin({ email, password }) {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            const data = await login({ email, password })
            dispatch(setUser(data.user))
            return true
        } catch (err) {
            dispatch(setError(getErrorMessage(err, "Login failed")))
            return false
        } finally {
            dispatch(setLoading(false))
        }
    }, [ dispatch ])

    const handleGetMe = useCallback(async function handleGetMe() {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            const data = await getMe()
            dispatch(setUser(data.user))
        } catch (err) {
            dispatch(setUser(null))
            if (err.response?.status !== 401) {
                dispatch(setError(getErrorMessage(err, "Failed to fetch user data")))
            }
        } finally {
            dispatch(setLoading(false))
        }
    }, [ dispatch ])

    const handleLogout = useCallback(async function handleLogout() {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            await logout()
            dispatch(setUser(null))
            return true
        } catch (err) {
            dispatch(setError(getErrorMessage(err, "Logout failed")))
            return false
        } finally {
            dispatch(setLoading(false))
        }
    }, [ dispatch ])

    return useMemo(() => ({
        handleRegister,
        handleLogin,
        handleGetMe,
        handleLogout,
    }), [ handleRegister, handleLogin, handleGetMe, handleLogout ])

}
