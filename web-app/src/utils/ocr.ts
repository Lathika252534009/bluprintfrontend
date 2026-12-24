export type OcrProgressCallback = (status: string, percent: number) => void;

/**
 * Dynamically imports Tesseract.js so OCR engine weight is only downloaded
 * when a user actually captures an image or uploads a scanned PDF.
 */
export async function extractTextFromImage(
  source: File | Blob | HTMLCanvasElement | string,
  onProgress?: OcrProgressCallback
): Promise<string> {
  onProgress?.('Loading OCR engine...', 5);
  const { createWorker } = await import('tesseract.js');

  const worker = await createWorker('eng', 1, {
    logger: (msg) => {
      if (msg.status && typeof msg.progress === 'number') {
        const pct = Math.min(98, Math.max(5, Math.round(msg.progress * 100)));
        onProgress?.(msg.status, pct);
      }
    },
  });

  try {
    const result = await worker.recognize(source);
    onProgress?.('OCR complete', 100);
    return (result.data.text || '').trim();
  } finally {
    await worker.terminate();
  }
}

/**
 * Dynamically imports pdf.js and extracts embedded text first.
 * Falls back to canvas + Tesseract OCR for scanned PDFs (first 3 pages).
 */
export async function extractTextFromPdf(
  file: File,
  onProgress?: OcrProgressCallback
): Promise<string> {
  onProgress?.('Loading PDF reader...', 8);
  const [pdfjsLib, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  let embeddedText = '';
  const totalPages = pdf.numPages;

  for (let p = 1; p <= totalPages; p += 1) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    embeddedText += `${strings.join(' ')}\n`;
    onProgress?.(`Reading PDF page ${p}/${totalPages}...`, Math.round((p / totalPages) * 40));
  }

  const trimmedEmbedded = embeddedText.trim();
  if (trimmedEmbedded.length >= 40) {
    onProgress?.('PDF text extracted', 100);
    return trimmedEmbedded;
  }

  const pagesToOcr = Math.min(totalPages, 3);
  const ocrParts: string[] = [];

  for (let p = 1; p <= pagesToOcr; p += 1) {
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale: 1.6 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    const pageText = await extractTextFromImage(canvas, (status, pct) => {
      const base = Math.round(((p - 1) / pagesToOcr) * 100);
      const scaled = Math.min(99, Math.round(base + pct / pagesToOcr));
      onProgress?.(`OCR page ${p}/${pagesToOcr}: ${status}`, scaled);
    });
    if (pageText) ocrParts.push(pageText);
  }

  onProgress?.('PDF OCR complete', 100);
  return ocrParts.join('\n\n').trim();
}

export async function extractTextFromFile(
  file: File,
  onProgress?: OcrProgressCallback
): Promise<string> {
  const lower = file.name.toLowerCase();
  if (file.type === 'application/pdf' || lower.endsWith('.pdf')) {
    return extractTextFromPdf(file, onProgress);
  }
  if (
    file.type.startsWith('text/') ||
    lower.endsWith('.txt') ||
    lower.endsWith('.md') ||
    lower.endsWith('.csv')
  ) {
    onProgress?.('Reading text file...', 80);
    const text = (await file.text()).trim();
    onProgress?.('Text loaded', 100);
    return text;
  }
  if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|bmp|gif)$/i.test(lower)) {
    return extractTextFromImage(file, onProgress);
  }
  throw new Error('Unsupported file format. Please select a PDF, image (JPG/PNG), or text file.');
}

const COMMON_ENGLISH_WORDS = new Set([
  'the', 'and', 'of', 'to', 'in', 'is', 'for', 'with', 'that', 'are', 'be', 'on', 'or', 'as',
  'by', 'from', 'what', 'explain', 'define', 'describe', 'discuss', 'compare', 'calculate',
  'write', 'list', 'state', 'give', 'how', 'why', 'question', 'marks', 'part', 'unit', 'exam',
  'draw', 'derive', 'solve', 'short', 'notes', 'using', 'between', 'types', 'an', 'at', 'it',
]);

export function isLikelyEnglish(text: string): boolean {
  const cleaned = text.trim();
  if (!cleaned) return false;

  const asciiLetters = (cleaned.match(/[A-Za-z]/g) || []).length;
  const nonAsciiLetters = (cleaned.match(/[^\x00-\x7F]/g) || []).filter((ch) =>
    /\p{L}/u.test(ch)
  ).length;

  if (nonAsciiLetters > asciiLetters * 0.35) {
    return false;
  }

  const words = cleaned.toLowerCase().match(/[a-z]{2,}/g) || [];
  if (words.length < 5) return asciiLetters >= 15;

  const hits = words.filter((w) => COMMON_ENGLISH_WORDS.has(w)).length;
  return hits >= 1 || asciiLetters / Math.max(1, cleaned.replace(/\s+/g, '').length) > 0.55;
}
