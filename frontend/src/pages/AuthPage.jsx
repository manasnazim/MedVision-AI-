import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { Loader2, MailCheck } from 'lucide-react'
import { useAuth } from '../context/useAuth'

function VerificationScreen({ email, onLogin }) {
  return (
    <div className="auth-card">
      <MailCheck size={46} className="auth-icon" />
      <h1>Verify your email</h1>
      <p className="auth-copy">
        We have sent you a verification email to <strong>{email}</strong>. Please verify it and log in.
      </p>
      <button className="btn-primary auth-submit" onClick={onLogin}>Login</button>
    </div>
  )
}

export default function AuthPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { login, loginWithGoogle, register } = useAuth()
  const isSignup = location.pathname === '/signup'
  const verificationEmail = location.state?.verificationEmail
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (location.pathname === '/verify') {
    return (
      <main className="auth-page">
        <VerificationScreen
          email={verificationEmail || 'your email address'}
          onLogin={() => navigate('/login')}
        />
      </main>
    )
  }

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (isSignup && form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }
    setBusy(true)
    try {
      if (isSignup) {
        await register(form)
        navigate('/verify', { state: { verificationEmail: form.email } })
      } else {
        await login(form.email, form.password)
        navigate('/')
      }
    } catch (authError) {
      if (authError.code === 'auth/email-not-verified') {
        navigate('/verify', { state: { verificationEmail: authError.email || form.email } })
      } else if (authError.code === 'auth/email-already-in-use') {
        setError('User already exists. Please sign in')
      } else {
        setError('Email or password is incorrect')
      }
    } finally {
      setBusy(false)
    }
  }

  const googleLogin = async () => {
    setError('')
    setBusy(true)
    try {
      await loginWithGoogle()
      navigate('/')
    } catch (authError) {
      if (authError.code === 'auth/email-not-verified') {
        navigate('/verify', { state: { verificationEmail: authError.email } })
      } else if (authError.code !== 'auth/popup-closed-by-user') {
        setError('Email or password is incorrect')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-copy">{isSignup ? 'Join MedVision AI today.' : 'Sign in to continue to MedVision AI.'}</p>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <form onSubmit={submit} className="auth-form">
          {isSignup && (
            <div className="auth-row">
              <label>First name<input name="firstName" required value={form.firstName} onChange={update} /></label>
              <label>Last name<input name="lastName" required value={form.lastName} onChange={update} /></label>
            </div>
          )}
          <label>Email<input type="email" name="email" required value={form.email} onChange={update} /></label>
          <label>Password<input type="password" name="password" required value={form.password} onChange={update} /></label>
          {isSignup && <label>Confirm password<input type="password" name="confirmPassword" required value={form.confirmPassword} onChange={update} /></label>}
          <button className="btn-primary auth-submit" disabled={busy}>
            {busy ? <Loader2 className="spin" size={18} /> : isSignup ? 'Sign Up' : 'Login'}
          </button>
        </form>
        <div className="auth-divider"><span>or</span></div>
        <button className="btn-secondary auth-submit google-button" onClick={googleLogin} disabled={busy}>
          Continue with Google
        </button>
        <p className="auth-switch">
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Login' : 'Sign Up Now'}</Link>
        </p>
      </div>
    </main>
  )
}
