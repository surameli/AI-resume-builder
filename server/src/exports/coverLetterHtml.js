/**
 * Cover Letter HTML Renderer + DOCX Builder
 *
 * Cover letters are simpler than resumes — a linear document with:
 *   optional subject line, salutation, body paragraphs, closing, signature.
 *
 * We parse the raw content string stored in the DB and render it as either
 * a styled HTML document (for PDF export) or a Word document (DOCX export).
 */
import { Document, Packer, Paragraph, TextRun, AlignmentType } from 'docx';

// ─── Parse stored content ───────────────────────────────────────────────────────

/**
 * Splits the raw content string into {salutation, paragraphs, closing}.
 * Format stored in DB:  salutation\n\nbody\n\nclosing
 */
const parseCoverLetterContent = (content) => {
  if (!content) return { salutation: '', paragraphs: [], closing: '' };

  const lines = content.split('\n');
  const salutation = lines[0] ?? '';
  const lastLine   = [...lines].reverse().find(l => l.trim()) ?? '';
  const closing    = lastLine !== salutation ? lastLine : '';

  const bodyLines = lines.slice(1, closing ? lines.lastIndexOf(closing) : undefined);
  const bodyText  = bodyLines.join('\n').replace(/^\n+|\n+$/, '');
  const paragraphs = bodyText.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);

  return { salutation, paragraphs, closing };
};

// ─── HTML ───────────────────────────────────────────────────────────────────────

const esc = (s) => (s ?? '').toString()
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const renderCoverLetterHtml = (coverLetter, profile) => {
  const { salutation, paragraphs, closing } = parseCoverLetterContent(coverLetter.content);
  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || '';
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Cover Letter — ${esc(fullName)}</title>
  <style>
    @page { margin: 0; size: A4; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Georgia', serif;
      font-size: 12pt;
      color: #1f2937;
      background: white;
      padding: 72px 80px;
      line-height: 1.7;
    }
    .sender { margin-bottom: 32px; }
    .sender-name { font-size: 16pt; font-weight: bold; color: #111827; margin-bottom: 4px; }
    .sender-info { font-size: 10pt; color: #6b7280; }
    .date { margin-bottom: 28px; font-size: 11pt; color: #374151; }
    .salutation { margin-bottom: 20px; font-size: 12pt; }
    .body-para { margin-bottom: 16px; font-size: 12pt; color: #374151; text-align: justify; }
    .closing-block { margin-top: 32px; }
    .closing { font-size: 12pt; margin-bottom: 48px; }
    .signature { font-size: 12pt; font-weight: bold; color: #111827; }
  </style>
</head>
<body>
  <!-- Sender info -->
  <div class="sender">
    <div class="sender-name">${esc(fullName)}</div>
    <div class="sender-info">
      ${[profile?.email, profile?.phone, profile?.location].filter(Boolean).map(esc).join('  ·  ')}
    </div>
  </div>

  <div class="date">${esc(today)}</div>

  <div class="salutation">${esc(salutation)}</div>

  ${paragraphs.map(p => `<p class="body-para">${esc(p)}</p>`).join('\n  ')}

  <div class="closing-block">
    <div class="closing">${esc(closing)}</div>
    <div class="signature">${esc(fullName)}</div>
  </div>
</body>
</html>`;
};

// ─── DOCX ───────────────────────────────────────────────────────────────────────

export const buildCoverLetterDocx = async (coverLetter, profile) => {
  const { salutation, paragraphs, closing } = parseCoverLetterContent(coverLetter.content);
  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || '';
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const spacer = (before = 100) => new Paragraph({ text: '', spacing: { before, after: 0 } });

  const doc = new Document({
    creator: 'CareerCraft AI',
    title:   coverLetter.title ?? 'Cover Letter',
    sections: [{
      properties: {
        page: { margin: { top: 1080, bottom: 1080, left: 1152, right: 1152 } },
      },
      children: [
        // Sender name
        new Paragraph({
          children: [new TextRun({ text: fullName, bold: true, size: 32, color: '111827' })],
          spacing: { after: 40 },
        }),
        // Contact info
        ...([[profile?.email, profile?.phone, profile?.location].filter(Boolean)].map(contacts =>
          new Paragraph({
            children: [new TextRun({ text: contacts.join('  ·  '), size: 20, color: '6B7280' })],
            spacing: { after: 40 },
          })
        )),
        spacer(240),
        // Date
        new Paragraph({
          children: [new TextRun({ text: today, size: 22, color: '374151' })],
          spacing: { after: 240 },
        }),
        // Salutation
        new Paragraph({
          children: [new TextRun({ text: salutation, size: 24, color: '1F2937' })],
          spacing: { after: 160 },
        }),
        // Body paragraphs
        ...paragraphs.map(para => new Paragraph({
          children: [new TextRun({ text: para, size: 24, color: '374151' })],
          spacing: { after: 160 },
          alignment: AlignmentType.JUSTIFIED,
        })),
        spacer(320),
        // Closing
        new Paragraph({
          children: [new TextRun({ text: closing, size: 24, color: '1F2937' })],
          spacing: { after: 480 },
        }),
        // Signature
        new Paragraph({
          children: [new TextRun({ text: fullName, bold: true, size: 24, color: '111827' })],
        }),
      ],
    }],
  });

  return Packer.toBuffer(doc);
};
