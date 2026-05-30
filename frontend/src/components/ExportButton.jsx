import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export default function ExportButton({ results, report, imageUrl }) {
  const [exporting, setExporting] = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pageWidth = pdf.internal.pageSize.getWidth()

      // Title
      pdf.setFontSize(20)
      pdf.setTextColor(0, 100, 180)
      pdf.text('MedVision AI — Diagnostic Report', pageWidth / 2, 20, { align: 'center' })

      pdf.setFontSize(10)
      pdf.setTextColor(100, 100, 100)
      pdf.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, 28, { align: 'center' })

      // Line separator
      pdf.setDrawColor(0, 212, 255)
      pdf.setLineWidth(0.5)
      pdf.line(20, 32, pageWidth - 20, 32)

      // Image
      let yPos = 40
      if (imageUrl) {
        try {
          const canvas = document.querySelector('.viewer-canvas canvas') || document.querySelector('.viewer-canvas img')
          if (canvas) {
            const imgCanvas = await html2canvas(canvas, { backgroundColor: '#000' })
            const imgData = imgCanvas.toDataURL('image/png')
            const imgWidth = pageWidth - 40
            const imgHeight = (imgCanvas.height / imgCanvas.width) * imgWidth
            pdf.addImage(imgData, 'PNG', 20, yPos, imgWidth, Math.min(imgHeight, 100))
            yPos += Math.min(imgHeight, 100) + 10
          }
        } catch (e) {
          console.warn('Could not capture image for PDF', e)
        }
      }

      // Detection Results
      if (results && results.detections.length > 0) {
        pdf.setFontSize(14)
        pdf.setTextColor(0, 80, 160)
        pdf.text('Detection Results', 20, yPos)
        yPos += 8

        results.detections.forEach((det, i) => {
          pdf.setFontSize(11)
          pdf.setTextColor(40, 40, 40)
          pdf.text(`${i + 1}. ${det.label} — ${det.bodyPart} (Confidence: ${det.confidence}%)`, 24, yPos)
          yPos += 7
        })
        yPos += 5
      }

      // English Report
      if (report) {
        pdf.setFontSize(14)
        pdf.setTextColor(0, 80, 160)
        pdf.text('Diagnostic Report (English)', 20, yPos)
        yPos += 8

        pdf.setFontSize(10)
        pdf.setTextColor(60, 60, 60)

        const summaryLines = pdf.splitTextToSize(`Summary: ${report.english.summary}`, pageWidth - 40)
        pdf.text(summaryLines, 20, yPos)
        yPos += summaryLines.length * 5 + 4

        report.english.findings.forEach((f, i) => {
          const lines = pdf.splitTextToSize(`Finding ${i + 1}: ${f}`, pageWidth - 40)
          if (yPos + lines.length * 5 > 270) {
            pdf.addPage()
            yPos = 20
          }
          pdf.text(lines, 20, yPos)
          yPos += lines.length * 5 + 3
        })

        const recLines = pdf.splitTextToSize(`Recommendation: ${report.english.recommendation}`, pageWidth - 40)
        if (yPos + recLines.length * 5 > 270) {
          pdf.addPage()
          yPos = 20
        }
        pdf.text(recLines, 20, yPos)
        yPos += recLines.length * 5 + 10
      }

      // Urdu Report - Render as HTML content then convert to image for proper Unicode support
      if (report && report.urdu) {
        if (yPos > 250) {
          pdf.addPage()
          yPos = 20
        }

        // Create a temporary container for Urdu content
        const urduContainer = document.createElement('div')
        urduContainer.style.position = 'fixed'
        urduContainer.style.left = '-10000px'
        urduContainer.style.width = '800px'
        urduContainer.style.padding = '20px'
        urduContainer.style.backgroundColor = 'white'
        urduContainer.style.fontFamily = '"Arabic Typesetting", "Segoe UI", sans-serif'
        urduContainer.style.lineHeight = '1.6'
        urduContainer.style.direction = 'rtl'

        let urduHtml = `
          <h2 style="color: #0050a0; font-size: 18px; margin-bottom: 12px; text-align: right;">رپورٹ تشخیص (اردو)</h2>
          
          <h3 style="color: #333; font-size: 13px; margin-top: 10px; margin-bottom: 6px; text-align: right;">خلاصہ:</h3>
          <p style="color: #3c3c3c; font-size: 11px; text-align: right; margin: 0;">${report.urdu.summary}</p>
          
          <h3 style="color: #333; font-size: 13px; margin-top: 10px; margin-bottom: 6px; text-align: right;">تلاشیں:</h3>
        `

        report.urdu.findings.forEach((finding, i) => {
          urduHtml += `<p style="color: #3c3c3c; font-size: 11px; text-align: right; margin: 6px 0;">${i + 1}. ${finding}</p>`
        })

        urduHtml += `
          <h3 style="color: #333; font-size: 13px; margin-top: 10px; margin-bottom: 6px; text-align: right;">سفارش:</h3>
          <p style="color: #3c3c3c; font-size: 11px; text-align: right; margin: 0;">${report.urdu.recommendation}</p>
        `

        urduContainer.innerHTML = urduHtml
        document.body.appendChild(urduContainer)

        try {
          const urduCanvas = await html2canvas(urduContainer, {
            backgroundColor: '#ffffff',
            scale: 2,
            logging: false
          })
          const urduImgData = urduCanvas.toDataURL('image/png')
          const urduImgWidth = pageWidth - 40
          const urduImgHeight = (urduCanvas.height / urduCanvas.width) * urduImgWidth

          if (yPos + urduImgHeight > 270) {
            pdf.addPage()
            yPos = 20
          }

          pdf.addImage(urduImgData, 'PNG', 20, yPos, urduImgWidth, urduImgHeight)
        } catch (e) {
          console.error('Could not render Urdu report:', e)
        } finally {
          document.body.removeChild(urduContainer)
        }
      }

      // Footer on all pages
      const totalPages = pdf.internal.getNumberOfPages()
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i)
        pdf.setFontSize(8)
        pdf.setTextColor(150, 150, 150)
        pdf.text('MedVision AI CDSS — Clinical Decision Support System', pageWidth / 2, 290, { align: 'center' })
      }

      pdf.save('MedVision_AI_Report.pdf')
    } catch (error) {
      console.error('PDF export failed:', error)
      alert('Failed to export PDF. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="export-actions">
      <button
        className="export-btn btn-primary"
        onClick={handleExport}
        disabled={exporting || !results}
        style={{ flex: 1 }}
      >
        {exporting ? (
          <><Loader2 size={18} className="spin" /> Generating PDF...</>
        ) : (
          <><Download size={18} /> Export PDF Report</>
        )}
      </button>
    </div>
  )
}
