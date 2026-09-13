import jsPDF from 'jspdf'

export function createReportPdf({ fileName, analysis, report, generatedAt }) {
  const pdf = new jsPDF('p', 'mm', 'a4')
  const pageWidth = pdf.internal.pageSize.getWidth()
  let y = 20

  const writeSection = (title, text) => {
    if (y > 265) {
      pdf.addPage()
      y = 20
    }
    pdf.setFontSize(13)
    pdf.setTextColor(0, 80, 160)
    pdf.text(title, 20, y)
    y += 7
    pdf.setFontSize(10)
    pdf.setTextColor(60, 60, 60)
    const lines = pdf.splitTextToSize(text || 'Not available', pageWidth - 40)
    pdf.text(lines, 20, y)
    y += lines.length * 5 + 7
  }

  pdf.setFontSize(20)
  pdf.setTextColor(0, 100, 180)
  pdf.text('MedVision AI - Diagnostic Report', pageWidth / 2, y, { align: 'center' })
  y += 10
  pdf.setFontSize(10)
  pdf.setTextColor(100, 100, 100)
  pdf.text(`Image: ${fileName}`, 20, y)
  y += 5
  pdf.text(`Analyzed: ${generatedAt.toLocaleString()}`, 20, y)
  y += 10

  const detections = analysis?.detections || []
  writeSection(
    'Detection Results',
    detections.length
      ? detections.map((item, index) =>
        `${index + 1}. ${item.label} - ${item.bodyPart || 'Unknown body part'} (Confidence: ${item.confidence}%)`,
      ).join('\n')
      : 'No detections reported.',
  )

  if (report?.english) {
    writeSection('Summary', report.english.summary)
    writeSection('Findings', report.english.findings?.map((finding, index) => `${index + 1}. ${finding}`).join('\n'))
    writeSection('Recommendation', report.english.recommendation)
  }

  return pdf.output('blob')
}
