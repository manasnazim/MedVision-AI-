import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

const DISCLAIMER = 'Medvision AI uses advanced AI algorithms for educational and research purposes.\nIt is not a substitute for professional medical advice, diagnosis, or treatment.\nAlways seek the guidance of a qualified healthcare provider with any questions regarding a medical condition.'

function addTextSection(pdf, title, text, state) {
  const pageWidth = pdf.internal.pageSize.getWidth()
  if (state.y > 265) {
    pdf.addPage()
    state.y = 20
  }
  pdf.setFontSize(13)
  pdf.setTextColor(0, 80, 160)
  pdf.text(title, 20, state.y)
  state.y += 7
  pdf.setFontSize(10)
  pdf.setTextColor(60, 60, 60)
  const lines = pdf.splitTextToSize(text || 'Not available', pageWidth - 40)
  pdf.text(lines, 20, state.y)
  state.y += lines.length * 5 + 7
}

async function imageUrlToDataUrl(imageUrl) {
  const response = await fetch(imageUrl)
  if (!response.ok) throw new Error(`Unable to load image: ${response.status}`)
  const blob = await response.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error || new Error('Unable to read image'))
    reader.readAsDataURL(blob)
  })
}

async function addImage(pdf, imageUrl, analysis, state) {
  if (!imageUrl) return
  try {
    const dataUrl = await imageUrlToDataUrl(imageUrl)
    const image = await new Promise((resolve, reject) => {
      const element = new Image()
      element.onload = () => resolve(element)
      element.onerror = () => reject(new Error('Unable to decode image'))
      element.src = dataUrl
    })
    const annotatedCanvas = document.createElement('canvas')
    annotatedCanvas.width = image.width
    annotatedCanvas.height = image.height
    const context = annotatedCanvas.getContext('2d')
    context.drawImage(image, 0, 0)

    const detections = analysis?.detections || []
    const scale = Math.max(image.width, image.height) / 1000
    context.lineWidth = Math.max(3, 4 * scale)
    context.font = `bold ${Math.max(18, 24 * scale)}px Arial`
    detections.forEach((detection, index) => {
      const { x, y, width, height } = detection.bbox
      const color = ['#00d4ff', '#7c3aed', '#10b981', '#f59e0b'][index % 4]
      context.strokeStyle = color
      context.strokeRect(x, y, width, height)

      const label = `${detection.label} (${detection.confidence}%)`
      const textWidth = context.measureText(label).width
      const labelHeight = Math.max(28, 30 * scale)
      const labelY = Math.max(labelHeight, y)
      context.fillStyle = color
      context.fillRect(x, labelY - labelHeight, textWidth + 14, labelHeight)
      context.fillStyle = '#0a0f1e'
      context.fillText(label, x + 7, labelY - labelHeight / 4)
    })

    const annotatedDataUrl = annotatedCanvas.toDataURL('image/png')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const imageWidth = pageWidth - 40
    const imageHeight = (image.height / image.width) * imageWidth
    const displayHeight = Math.min(imageHeight, 105)
    if (state.y + displayHeight > 275) {
      pdf.addPage()
      state.y = 20
    }
    pdf.addImage(annotatedDataUrl, 'PNG', 20, state.y, imageWidth, displayHeight)
    state.y += displayHeight + 10
  } catch (error) {
    console.warn('Could not add X-ray image to PDF:', error)
  }
}

async function addUrduSection(pdf, report, state) {
  if (!report?.urdu) return

  const urduContainer = document.createElement('div')
  urduContainer.style.position = 'fixed'
  urduContainer.style.left = '-10000px'
  urduContainer.style.width = '800px'
  urduContainer.style.padding = '20px'
  urduContainer.style.backgroundColor = 'white'
  urduContainer.style.fontFamily = '"Arabic Typesetting", "Segoe UI", sans-serif'
  urduContainer.style.lineHeight = '1.6'
  urduContainer.style.direction = 'rtl'
  urduContainer.innerHTML = `
    <h2 style="color: #0050a0; font-size: 18px; margin-bottom: 12px; text-align: right;">رپورٹ تشخیص (اردو)</h2>
    <h3 style="color: #333; font-size: 13px; margin: 10px 0 6px; text-align: right;">خلاصہ:</h3>
    <p style="color: #3c3c3c; font-size: 11px; text-align: right; margin: 0;">${report.urdu.summary || ''}</p>
    <h3 style="color: #333; font-size: 13px; margin: 10px 0 6px; text-align: right;">تلاشیں:</h3>
    ${(report.urdu.findings || []).map((finding, index) => `<p style="color: #3c3c3c; font-size: 11px; text-align: right; margin: 6px 0;">${index + 1}. ${finding}</p>`).join('')}
    <h3 style="color: #333; font-size: 13px; margin: 10px 0 6px; text-align: right;">سفارش:</h3>
    <p style="color: #3c3c3c; font-size: 11px; text-align: right; margin: 0;">${report.urdu.recommendation || ''}</p>
  `
  document.body.appendChild(urduContainer)

  try {
    const canvas = await html2canvas(urduContainer, { backgroundColor: '#ffffff', scale: 2, logging: false })
    const imageWidth = pdf.internal.pageSize.getWidth() - 40
    const imageHeight = (canvas.height / canvas.width) * imageWidth
    if (state.y + imageHeight > 275) {
      pdf.addPage()
      state.y = 20
    }
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 20, state.y, imageWidth, imageHeight)
    state.y += imageHeight + 10
  } finally {
    document.body.removeChild(urduContainer)
  }
}

export async function createReportPdf({
  fileName,
  imageUrl,
  analysis,
  report,
  generatedAt,
  userName = 'User',
}) {
  const pdf = new jsPDF('p', 'mm', 'a4')
  const pageWidth = pdf.internal.pageSize.getWidth()
  const state = { y: 20 }

  pdf.setFontSize(20)
  pdf.setTextColor(0, 100, 180)
  pdf.text('MedVision AI - Diagnostic Report', pageWidth / 2, state.y, { align: 'center' })
  state.y += 10
  pdf.setFontSize(10)
  pdf.setTextColor(100, 100, 100)
  pdf.text(`Patient/User: ${userName}`, 20, state.y)
  state.y += 5
  pdf.text(`Image: ${fileName}`, 20, state.y)
  state.y += 5
  pdf.text(`Analyzed: ${generatedAt.toLocaleString()}`, 20, state.y)
  state.y += 10

  await addImage(pdf, imageUrl, analysis, state)

  const detections = analysis?.detections || []
  addTextSection(
    pdf,
    'Detection Results',
    detections.length
      ? detections.map((item, index) => `${index + 1}. ${item.label} - ${item.bodyPart || 'Unknown body part'} (Confidence: ${item.confidence}%)`).join('\n')
      : 'No detections reported.',
    state,
  )

  if (report?.english) {
    addTextSection(pdf, 'Diagnostic Report (English)', report.english.summary, state)
    addTextSection(pdf, 'Findings', report.english.findings?.map((finding, index) => `${index + 1}. ${finding}`).join('\n'), state)
    addTextSection(pdf, 'Recommendation', report.english.recommendation, state)
  }

  await addUrduSection(pdf, report, state)
  addTextSection(pdf, 'Disclaimer :', DISCLAIMER, state)

  const totalPages = pdf.internal.getNumberOfPages()
  for (let page = 1; page <= totalPages; page++) {
    pdf.setPage(page)
    pdf.setFontSize(8)
    pdf.setTextColor(150, 150, 150)
    pdf.text('MedVision AI CDSS - Clinical Decision Support System', pageWidth / 2, 290, { align: 'center' })
  }

  return pdf.output('blob')
}
