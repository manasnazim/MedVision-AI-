import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'

const cloudinaryCloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const cloudinaryUploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

async function uploadAnalysisImage(file, userId) {
  if (!cloudinaryCloudName || !cloudinaryUploadPreset) {
    throw new Error('Cloudinary is not configured')
  }

  const uploadData = new FormData()
  uploadData.append('file', file)
  uploadData.append('upload_preset', cloudinaryUploadPreset)
  uploadData.append('folder', `medvision/analysis-images/${userId}`)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/image/upload`,
    { method: 'POST', body: uploadData },
  )
  if (!response.ok) {
    const details = await response.text()
    throw new Error(`Analysis image upload failed: ${details}`)
  }
  const uploadedImage = await response.json()
  return uploadedImage.secure_url
}

async function uploadReportPdf(pdfBlob, userId) {
  if (!cloudinaryCloudName || !cloudinaryUploadPreset) {
    throw new Error('Cloudinary is not configured')
  }
  const uploadData = new FormData()
  uploadData.append('file', pdfBlob, 'MedVision_AI_Report.pdf')
  uploadData.append('upload_preset', cloudinaryUploadPreset)
  uploadData.append('folder', `medvision/reports/${userId}`)
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/raw/upload`,
    { method: 'POST', body: uploadData },
  )
  if (!response.ok) {
    const details = await response.text()
    throw new Error(`Report upload failed: ${details}`)
  }
  const uploadedReport = await response.json()
  return uploadedReport.secure_url
}

export async function saveAnalysisRecord({ userId, userName, file, analysis, report, pdfBlob, analyzedAt }) {
  const imageUrl = await uploadAnalysisImage(file, userId)
  const pdfUrl = await uploadReportPdf(pdfBlob, userId)
  const records = collection(db, 'users', userId, 'records')
  const record = {
    imageUrl,
    fileName: file.name,
    userName,
    analysis,
    report,
    pdfUrl,
    analyzedAt,
    createdAt: serverTimestamp(),
  }
  const savedRecord = await addDoc(records, record)
  return { id: savedRecord.id, ...record }
}

export async function getAnalysisRecords(userId) {
  const records = collection(db, 'users', userId, 'records')
  const snapshot = await getDocs(records)
  return snapshot.docs
    .map((record) => ({ id: record.id, ...record.data() }))
    .sort((first, second) => new Date(second.analyzedAt || 0) - new Date(first.analyzedAt || 0))
}

export async function deleteAnalysisRecord(userId, recordId) {
  await deleteDoc(doc(db, 'users', userId, 'records', recordId))
}
