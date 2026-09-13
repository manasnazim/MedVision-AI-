import { useEffect, useState } from 'react'
import { updateProfile, sendPasswordResetEmail } from 'firebase/auth'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { auth } from '../firebase'

const cloudinaryCloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const cloudinaryUploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

export default function ProfilePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.displayName || '')
  const [photo, setPhoto] = useState(user?.photoURL || '')
  const [photoFile, setPhotoFile] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) navigate('/login')
  }, [user, navigate])

  if (!user) return null

  const saveProfile = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setSaving(true)
    try {
      let photoUrl = user.photoURL || ''
      if (photoFile) {
        if (!cloudinaryCloudName || !cloudinaryUploadPreset) {
          throw new Error('Cloudinary is not configured')
        }
        const uploadData = new FormData()
        uploadData.append('file', photoFile)
        uploadData.append('upload_preset', cloudinaryUploadPreset)
        uploadData.append('folder', `medvision/profile-photos/${user.uid}`)
        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/image/upload`,
          { method: 'POST', body: uploadData },
        )
        if (!response.ok) throw new Error('Cloudinary upload failed')
        const uploadedPhoto = await response.json()
        photoUrl = uploadedPhoto.secure_url
      }
      await updateProfile(user, { displayName: name.trim(), photoURL: photoUrl })
      setPhoto(photoUrl)
      setPhotoFile(null)
      setMessage('Profile updated successfully')
    } catch (saveError) {
      setError(saveError.message === 'Cloudinary is not configured'
        ? 'Cloudinary upload is not configured. Add the Cloudinary environment variables.'
        : 'Unable to update your profile. Please try again')
    } finally {
      setSaving(false)
    }
  }

  const selectPhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Profile photo must be smaller than 5 MB')
      return
    }
    setError('')
    setPhotoFile(file)
    const reader = new FileReader()
    reader.onload = () => setPhoto(String(reader.result))
    reader.readAsDataURL(file)
  }

  const resetPassword = async () => {
    await sendPasswordResetEmail(auth, user.email)
    setMessage('Password reset email sent')
  }

  return (
    <main className="profile-page container">
      <div className="profile-card glass-panel">
        <h1>Edit profile</h1>
        <form className="auth-form" onSubmit={saveProfile}>
          <div className="profile-avatar">
            {photo ? <img src={photo} alt="Profile" /> : name.charAt(0).toUpperCase() || '?'}
          </div>
          <label className="btn-secondary photo-picker">Choose profile photo<input type="file" accept="image/*" onChange={selectPhoto} /></label>
          <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>Email<input value={user.email || ''} readOnly /></label>
          <button className="btn-primary auth-submit" disabled={saving}>
            {saving ? 'Uploading photo...' : 'Save changes'}
          </button>
        </form>
        <button className="btn-secondary auth-submit" onClick={resetPassword}>Reset password</button>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {message && <p className="profile-message">{message}</p>}
      </div>
    </main>
  )
}
