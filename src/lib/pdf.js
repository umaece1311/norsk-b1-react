import { jsPDF } from 'jspdf'

// Exports a list of { q, a } question/answer pairs to a simple text PDF.
export function downloadQAPdf(questions, { title = 'Norsk B1 — Favourites', filename = 'favourites.pdf' } = {}) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 48
  const maxWidth = pageWidth - margin * 2
  let y = margin

  function ensureSpace(lineHeight) {
    if (y + lineHeight > pageHeight - margin) {
      doc.addPage()
      y = margin
    }
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text(title, margin, y)
  y += 28

  questions.forEach((item, idx) => {
    ensureSpace(20)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    const qLines = doc.splitTextToSize(`${idx + 1}. ${item.q}`, maxWidth)
    qLines.forEach(line => {
      ensureSpace(16)
      doc.text(line, margin, y)
      y += 16
    })

    if (item.a) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      const aLines = doc.splitTextToSize(item.a, maxWidth - 14)
      aLines.forEach(line => {
        ensureSpace(14)
        doc.text(line, margin + 14, y)
        y += 14
      })
    }

    y += 12
  })

  doc.save(filename)
}
