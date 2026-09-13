import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth, googleProvider } from '../firebase'
import { AuthContext } from './AuthContextValue'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => onAuthStateChanged(auth, (nextUser) => {
    setUser(nextUser)
    setLoading(false)
  }), [])

  const register = async ({ firstName, lastName, email, password }) => {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(credential.user, { displayName: `${firstName} ${lastName}`.trim() })
    await sendEmailVerification(credential.user)
    await signOut(auth)
    return credential.user
  }

  const login = async (email, password) => {
    const credential = await signInWithEmailAndPassword(auth, email, password)
    await credential.user.reload()
    if (!credential.user.emailVerified) {
      await signOut(auth)
      const error = new Error('Email verification required')
      error.code = 'auth/email-not-verified'
      error.email = email
      throw error
    }
    return credential.user
  }

  const loginWithGoogle = async () => {
    const credential = await signInWithPopup(auth, googleProvider)
    await credential.user.reload()
    if (!credential.user.emailVerified) {
      await signOut(auth)
      const error = new Error('Email verification required')
      error.code = 'auth/email-not-verified'
      error.email = credential.user.email
      throw error
    }
    return credential.user
  }

  const resendVerification = async (email, password) => {
    const credential = await signInWithEmailAndPassword(auth, email, password)
    await sendEmailVerification(credential.user)
    await signOut(auth)
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      register,
      login,
      loginWithGoogle,
      resendVerification,
      logout: () => signOut(auth),
    }}>
      {children}
    </AuthContext.Provider>
  )
}
