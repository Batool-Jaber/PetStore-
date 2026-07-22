import { createContext, useState, useEffect } from 'react'
import { getCurrentUser, loginUser, logoutUser } from '../services/authService'

export const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

const checkAuth = async () => {
  try {
    const currentUser = await getCurrentUser()
    setUser(currentUser)
    return currentUser
  } catch (error) {
    setUser(null)
    return null
  } finally {
    setLoading(false)
  }
}

const login = async (credentials) => {
  await loginUser(credentials)
  return await checkAuth()
}

  useEffect(() => {
    checkAuth()
  }, [])


  const logout = async () => {
    await logoutUser()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
