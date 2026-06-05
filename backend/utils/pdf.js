const PDFDocument = require('pdfkit');

function generatePDFReport(report, res) {
  // Initialize PDF Document
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  // Pipe the PDF directly to Express response stream
  doc.pipe(res);

  // Styling Palette
  const darkSlate = '#0F172A';
  const textGray = '#475569';
  const primaryBlue = '#2563EB';
  const successGreen = '#16A34A';
  const alertRed = '#DC2626';
  const warningYellow = '#CA8A04';
  const lightBg = '#F8FAFC';

  // --- HEADER SECTION ---
  doc.rect(0, 0, 612, 120).fill(darkSlate);
  
  doc.fillColor('#FFFFFF')
     .fontSize(26)
     .font('Helvetica-Bold')
     .text('TRUTHLENS AI DETECTOR', 50, 40);

  doc.fillColor('#94A3B8')
     .fontSize(10)
     .font('Helvetica')
     .text('ACADEMIC INTEGRITY & AI CONTENT ANALYSIS REPORT', 50, 75);

  doc.fillColor('#94A3B8')
     .fontSize(8)
     .text(`Report ID: ${report.id}`, 350, 75, { align: 'right', width: 210 });

  // Move down to content
  doc.y = 150;

  // --- REPORT METADATA ---
  doc.fillColor(darkSlate)
     .fontSize(16)
     .font('Helvetica-Bold')
     .text('Analysis Summary', 50, doc.y);

  doc.strokeColor('#E2E8F0')
     .lineWidth(1)
     .moveTo(50, doc.y + 5)
     .lineTo(562, doc.y + 5)
     .stroke();

  doc.y += 18;

  // Metadata Grid
  const gridY = doc.y;
  doc.rect(50, gridY, 512, 65).fill(lightBg);

  doc.fillColor(textGray).fontSize(9).font('Helvetica');
  doc.text('Document Title:', 65, gridY + 12);
  doc.fillColor(darkSlate).font('Helvetica-Bold').text(report.title, 150, gridY + 12);

  doc.fillColor(textGray).font('Helvetica').text('Scan Date:', 65, gridY + 28);
  doc.fillColor(darkSlate).font('Helvetica-Bold').text(new Date(report.created_at).toLocaleString(), 150, gridY + 28);

  doc.fillColor(textGray).font('Helvetica').text('Word Count:', 65, gridY + 44);
  doc.fillColor(darkSlate).font('Helvetica-Bold').text(`${report.total_words} words`, 150, gridY + 44);

  doc.fillColor(textGray).font('Helvetica').text('Reading Time:', 360, gridY + 28);
  doc.fillColor(darkSlate).font('Helvetica-Bold').text(`${report.reading_time} min`, 440, gridY + 28);

  doc.fillColor(textGray).font('Helvetica').text('Complexity:', 360, gridY + 44);
  doc.fillColor(darkSlate).font('Helvetica-Bold').text(`${report.complexity_score}/100`, 440, gridY + 44);

  doc.y = gridY + 95;

  // --- SCORE METRICS DASHBOARD ---
  doc.fillColor(darkSlate)
     .fontSize(16)
     .font('Helvetica-Bold')
     .text('Analysis Results', 50, doc.y);

  doc.strokeColor('#E2E8F0')
     .moveTo(50, doc.y + 5)
     .lineTo(562, doc.y + 5)
     .stroke();

  doc.y += 20;

  // Render Metric Blocks (3 columns)
  const blockY = doc.y;
  const blockW = 160;
  const blockH = 80;

  // Block 1: AI Probability
  doc.rect(50, blockY, blockW, blockH).fill(lightBg);
  doc.fillColor(alertRed).fontSize(28).font('Helvetica-Bold').text(`${report.ai_score}%`, 50, blockY + 15, { width: blockW, align: 'center' });
  doc.fillColor(textGray).fontSize(10).font('Helvetica').text('AI Generated', 50, blockY + 50, { width: blockW, align: 'center' });

  // Block 2: Human Probability
  doc.rect(226, blockY, blockW, blockH).fill(lightBg);
  doc.fillColor(successGreen).fontSize(28).font('Helvetica-Bold').text(`${report.human_score}%`, 226, blockY + 15, { width: blockW, align: 'center' });
  doc.fillColor(textGray).fontSize(10).font('Helvetica').text('Human Written', 226, blockY + 50, { width: blockW, align: 'center' });

  // Block 3: Confidence Score
  doc.rect(402, blockY, blockW, blockH).fill(lightBg);
  doc.fillColor(primaryBlue).fontSize(28).font('Helvetica-Bold').text(`${report.confidence_score}%`, 402, blockY + 15, { width: blockW, align: 'center' });
  doc.fillColor(textGray).fontSize(10).font('Helvetica').text('Confidence Score', 402, blockY + 50, { width: blockW, align: 'center' });

  doc.y = blockY + 110;

  // --- SENTENCE BREAKDOWN ---
  doc.fillColor(darkSlate)
     .fontSize(14)
     .font('Helvetica-Bold')
     .text('Sentence-Level Analysis', 50, doc.y);

  doc.strokeColor('#E2E8F0')
     .moveTo(50, doc.y + 5)
     .lineTo(562, doc.y + 5)
     .stroke();

  doc.y += 18;

  // Statistics
  const statY = doc.y;
  doc.fillColor(textGray).fontSize(10).font('Helvetica').text(`Total Evaluated Sentences: ${report.ai_sentences + report.human_sentences}`, 55, statY);
  doc.fillColor(alertRed).text(`AI-Generated Sentences: ${report.ai_sentences}`, 55, statY + 18);
  doc.fillColor(successGreen).text(`Human-Written Sentences: ${report.human_sentences}`, 300, statY + 18);

  doc.y = statY + 45;

  // --- TEXT PREVIEW WITH VERDICT ---
  doc.fillColor(darkSlate)
     .fontSize(14)
     .font('Helvetica-Bold')
     .text('Document Content Preview & Highlights', 50, doc.y);

  doc.strokeColor('#E2E8F0')
     .moveTo(50, doc.y + 5)
     .lineTo(562, doc.y + 5)
     .stroke();

  doc.y += 18;

  // Text container
  const textPreviewY = doc.y;
  doc.rect(50, textPreviewY, 512, 160).strokeColor('#CBD5E1').lineWidth(1).stroke();
  doc.rect(50, textPreviewY, 512, 160).fill('#FCFDFE');

  // Truncate text content to fit within box nicely
  let previewText = report.text_content;
  if (previewText.length > 500) {
    previewText = previewText.substring(0, 480) + '...\n\n[Content truncated for report length. Full sentence analysis is stored online.]';
  }

  doc.fillColor(darkSlate)
     .fontSize(9)
     .font('Helvetica')
     .text(previewText, 65, textPreviewY + 15, { width: 482, height: 130, lineGap: 4 });

  doc.y = textPreviewY + 190;

  // --- FOOTER NOTE ---
  doc.fillColor('#94A3B8')
     .fontSize(8)
     .font('Helvetica')
     .text('This report was automatically generated by TruthLens AI Detector. The metrics provided reflect structural patterns, vocabulary distribution, and perplexity/burstiness estimates. These findings should serve as a diagnostic aid rather than an absolute proof.', 50, doc.y, { align: 'center', width: 512 });

  // Finalize document
  doc.end();
}

module.exports = {
  generatePDFReport
};
