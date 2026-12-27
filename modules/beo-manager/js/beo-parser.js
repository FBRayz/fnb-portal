const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const PDFJS_WORKER_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
const GEMINI_API_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(reader.error || new Error('Gagal membaca file.'));
    reader.readAsDataURL(file);
  });
}

async function extractBEOWithGeminiAI(file, apiKey, onProgress) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('API Key Gemini belum diisi.');
  }

  if (onProgress) onProgress('Mengonversi file BEO untuk dibaca AI...');
  const base64Data = await fileToBase64(file);
  const mimeType = file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');

  const prompt = [
    'Baca dokumen BEO (Banquet Event Order) hotel ini dengan teliti.',
    'Ekstrak data penting untuk tim F&B Service ke dalam format JSON sesuai schema.',
    'Jika suatu informasi tidak tertulis di dokumen, isi dengan string kosong "" atau array kosong [].',
    'Jangan mengarang data yang tidak ada di dokumen.',
    'Untuk tanggal event, ubah ke format YYYY-MM-DD jika memungkinkan.',
    'Untuk daftar menu coffeeBreakMenus, mainMenus, dan stallMenus, pisahkan setiap item makanan/minuman menjadi elemen array sendiri (bersihkan tanda strip/nomor di awal).',
    'Pisahkan menu yang berada di bagian Stall / Food Stall / Live Cooking / Gubukan ke dalam array "stallMenus" (jangan duplikasi ke mainMenus atau coffeeBreakMenus).',
    'PENTING: Jangan tulis jumlah pax / porsi / orang di dalam coffeeBreakMenus, mainMenus, atau stallMenus (contoh: tulis "Ronde" saja, BUKAN "Ronde 100 Pax"; tulis "Mini Kebab" saja, BUKAN "Mini Kebab 50 Pax"). Jangan pindahkan jumlah pax menu tersebut ke kolom "remark".',
    'Untuk bagian "remark", pisahkan setiap poin catatan menjadi baris baru (\\n) tanpa tanda strip atau nomor di awal agar mudah ditampilkan sebagai list.',
    'Untuk bagian "totalPrice" (Harga Event terpisah): jika event bertipe Wedding ambil dari "Total Wedding Package"; jika event bertipe Meeting ambil dari "Total Revenue"; selain itu ambil total harga paket jika tertulis (contoh: 57.000.000).',
    'Untuk bagian "pricePayment" (Payment Status), format HARUS persis 5 baris terpisah dari totalPrice (ambil murni dari bagian Payment Status di BEO, kosongkan nilai jika tidak tertulis):',
    'Deposit Received : Yes atau No (atau kosong jika tidak tercentang)',
    'Amount : nominal uang asli pada baris Amount di Payment Status (contoh 3.000.000)',
    'Lack of Payment : nominal sisa pembayaran (contoh 54.000.000)',
    'Balance Payment Due : tanggal jatuh tempo jika ada',
    'Payment Method : metode/keterangan pembayaran (contoh Dp 1 Trf BCA 24/06/2026)',
    'Jangan gunakan tanda kutip ganda (") di dalam isi teks string.'
  ].join('\n');

  const responseSchema = {
    type: 'OBJECT',
    properties: {
      eventName: { type: 'STRING' },
      eventDate: { type: 'STRING' },
      layout: { type: 'STRING' },
      eventTime: { type: 'STRING' },
      salesPic: { type: 'STRING' },
      totalPrice: { type: 'STRING' },
      pricePayment: { type: 'STRING' },
      remark: { type: 'STRING' },
      coffeeBreakMenus: { type: 'ARRAY', items: { type: 'STRING' } },
      mainMenus: { type: 'ARRAY', items: { type: 'STRING' } },
      stallMenus: { type: 'ARRAY', items: { type: 'STRING' } }
    },
    required: [
      'eventName', 'eventDate', 'layout', 'eventTime', 'salesPic',
      'totalPrice', 'pricePayment', 'remark', 'coffeeBreakMenus', 'mainMenus', 'stallMenus'
    ]
  };

  if (onProgress) onProgress('AI sedang membaca isi & daftar menu BEO...');
  const response = await fetch(`${GEMINI_API_ENDPOINT}?key=${encodeURIComponent(apiKey.trim())}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { inline_data: { mime_type: mimeType, data: base64Data } },
            { text: prompt }
          ]
        }
      ],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
        responseSchema
      }
    })
  });

  if (!response.ok) {
    let errDetail = `HTTP ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson && errJson.error && errJson.error.message) {
        errDetail = errJson.error.message;
      }
    } catch (e) {}
    throw new Error(`Gemini API gagal: ${errDetail}`);
  }

  const data = await response.json();
  const textPart =
    data &&
    data.candidates &&
    data.candidates[0] &&
    data.candidates[0].content &&
    data.candidates[0].content.parts &&
    data.candidates[0].content.parts[0] &&
    data.candidates[0].content.parts[0].text;

  if (!textPart) {
    throw new Error('AI tidak mengembalikan teks hasil pembacaan.');
  }

  const parsed = safeParseAIJson(textPart);

  return {
    eventName: String(parsed.eventName || '').trim(),
    eventDate: normalizeDateToISO(String(parsed.eventDate || '')) || String(parsed.eventDate || '').trim(),
    layout: String(parsed.layout || '').trim(),
    eventTime: String(parsed.eventTime || '').trim(),
    salesPic: String(parsed.salesPic || '').trim(),
    totalPrice: String(parsed.totalPrice || '').trim(),
    pricePayment: String(parsed.pricePayment || '').trim(),
    remark: String(parsed.remark || '').trim(),
    coffeeBreakMenus: Array.isArray(parsed.coffeeBreakMenus)
      ? cleanParsedMenuLines(parsed.coffeeBreakMenus.map(String)).join('\n')
      : String(parsed.coffeeBreakMenus || '').trim(),
    mainMenus: Array.isArray(parsed.mainMenus)
      ? cleanParsedMenuLines(parsed.mainMenus.map(String)).join('\n')
      : String(parsed.mainMenus || '').trim(),
    stallMenus: Array.isArray(parsed.stallMenus)
      ? cleanParsedMenuLines(parsed.stallMenus.map(String)).join('\n')
      : String(parsed.stallMenus || '').trim(),
    rawText: JSON.stringify(parsed, null, 2)
  };
}

function safeParseAIJson(rawText) {
  let cleaned = String(rawText || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  // Ambil blok objek JSON terluar saja
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch (firstErr) {
    // Perbaikan ringan: hapus koma berlebih sebelum } atau ]
    const fixed = cleaned.replace(/,\s*([}\]])/g, '$1');
    return JSON.parse(fixed);
  }
}

function loadExternalScript(src, globalCheck) {
  return new Promise((resolve, reject) => {
    if (globalCheck()) return resolve();
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Gagal memuat library eksternal.')));
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Gagal memuat ${src}. Periksa koneksi internet.`));
    document.head.appendChild(script);
  });
}

async function extractTextFromPDF(file, onProgress) {
  if (onProgress) onProgress('Memuat pembaca PDF...');
  await loadExternalScript(PDFJS_CDN, () => typeof window.pdfjsLib !== 'undefined');
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;

  const buffer = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: buffer }).promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    if (onProgress) onProgress(`Membaca halaman PDF ${i} dari ${pdf.numPages}...`);
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();

    // Kelompokkan teks berdasarkan posisi baris (Y) agar rapi per baris
    const linesMap = new Map();
    content.items.forEach(item => {
      const y = Math.round(item.transform[5] / 4) * 4;
      if (!linesMap.has(y)) linesMap.set(y, []);
      linesMap.get(y).push({ x: item.transform[4], str: item.str });
    });

    const sortedYs = Array.from(linesMap.keys()).sort((a, b) => b - a);
    const pageLines = sortedYs.map(y =>
      linesMap.get(y)
        .sort((a, b) => a.x - b.x)
        .map(obj => obj.str)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
    ).filter(Boolean);

    fullText += pageLines.join('\n') + '\n\n';
  }

  return fullText.trim();
}

async function extractTextFromImage(file, onProgress) {
  if (onProgress) onProgress('Memuat OCR pembaca foto BEO...');
  await loadExternalScript(TESSERACT_CDN, () => typeof window.Tesseract !== 'undefined');

  const result = await window.Tesseract.recognize(file, 'ind+eng', {
    logger: info => {
      if (info.status === 'recognizing text' && onProgress) {
        const pct = Math.round((info.progress || 0) * 100);
        onProgress(`Membaca teks dari foto... ${pct}%`);
      }
    }
  });

  return (result && result.data && result.data.text ? result.data.text : '').trim();
}

function normalizeDateToISO(rawDate) {
  if (!rawDate) return '';
  const cleaned = rawDate.trim();
  const isoMatch = cleaned.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;

  const months = {
    jan: '01', january: '01', januari: '01',
    feb: '02', february: '02', februari: '02',
    mar: '03', march: '03', maret: '03',
    apr: '04', april: '04',
    may: '05', mei: '05',
    jun: '06', june: '06', juni: '06',
    jul: '07', july: '07', juli: '07',
    aug: '08', august: '08', agustus: '08', agt: '08',
    sep: '09', sept: '09', september: '09',
    oct: '10', october: '10', oktober: '10', okt: '10',
    nov: '11', november: '11',
    dec: '12', december: '12', desember: '12', des: '12'
  };

  const dmyName = cleaned.match(/(\d{1,2})[\s\-/]+([a-zA-Z]+)[\s\-/,]+(\d{4})/);
  if (dmyName) {
    const day = dmyName[1].padStart(2, '0');
    const mon = months[dmyName[2].toLowerCase()];
    const year = dmyName[3];
    if (mon) return `${year}-${mon}-${day}`;
  }

  const dmyNum = cleaned.match(/(\d{1,2})[\-/](\d{1,2})[\-/](\d{4})/);
  if (dmyNum) {
    const day = dmyNum[1].padStart(2, '0');
    const mon = dmyNum[2].padStart(2, '0');
    const year = dmyNum[3];
    return `${year}-${mon}-${day}`;
  }

  return '';
}

function cleanParsedMenuLines(lines) {
  return lines
    .map(l => l.replace(/^([-*•▪◦]|\d+[.)])\s*/, '').trim())
    .filter(l => l.length > 2 && !/^(\-+|=+|_+)$/.test(l));
}

function findFieldValue(lines, patterns) {
  for (const line of lines) {
    for (const pat of patterns) {
      const m = line.match(pat);
      if (m && m[1] && m[1].trim()) {
        return m[1].trim();
      }
    }
  }
  return '';
}

function parseBEOText(rawText) {
  const lines = rawText
    .split(/\r?\n/)
    .map(l => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const eventName = findFieldValue(lines, [
    /^(?:event\s*name|nama\s*event|event|function|acara|title)\s*[:\-]\s*(.+)/i,
    /^(?:group\s*\/?\s*event|company\s*\/?\s*event)\s*[:\-]\s*(.+)/i
  ]);

  const rawDate = findFieldValue(lines, [
    /^(?:event\s*date|tanggal\s*event|date|tanggal|tgl|hari\s*\/\s*tgl)\s*[:\-]\s*(.+)/i
  ]);
  const eventDate = normalizeDateToISO(rawDate);

  const layout = findFieldValue(lines, [
    /^(?:layout|set\s*up|setup|arrangement|room\s*setup|susunan)\s*[:\-]\s*(.+)/i
  ]);

  const eventTime = findFieldValue(lines, [
    /^(?:time|waktu|event\s*time|waktu\s*event|jam|schedule)\s*[:\-]\s*(.+)/i
  ]);

  const salesPic = findFieldValue(lines, [
    /^(?:sales\s*event|pic\s*sales|sales\s*pic|sales\s*in\s*charge|sales\s*person|sales|pic|marketing)\s*[:\-]\s*(.+)/i
  ]);

  const pricePaymentLines = [];
  const remarkLines = [];
  const coffeeBreakLines = [];
  const mainMealLines = [];
  const stallLines = [];

  let currentSection = '';
  const stopSectionRegex = /^(?:total|grand\s*total|signature|prepared\s*by|acknowledge|approved|nb\b|note\s*[:\-]|front\s*office|housekeeping|engineering|accounting|av\s*equipment|audio|equipment)/i;

  lines.forEach(line => {
    if (/^(?:stall|food\s*stall|live\s*cooking|gubukan|station)\b/i.test(line)) {
      currentSection = 'stall';
      const afterColon = line.split(/[:\-]/).slice(1).join(':').trim();
      if (afterColon) stallLines.push(afterColon);
      return;
    }

    if (/^(?:coffee\s*break|snack|am\s*break|pm\s*break|morning\s*break|afternoon\s*break|tea\s*time|coffe\s*break)/i.test(line)) {
      currentSection = 'coffee';
      const afterColon = line.split(/[:\-]/).slice(1).join(':').trim();
      if (afterColon) coffeeBreakLines.push(afterColon);
      return;
    }

    if (/^(?:lunch|dinner|breakfast|makan\s*siang|makan\s*malam|menu\s*makanan|main\s*course|buffet\s*menu|set\s*menu|meal|food\s*menu|hidangan)/i.test(line)) {
      currentSection = 'meal';
      const afterColon = line.split(/[:\-]/).slice(1).join(':').trim();
      if (afterColon) mainMealLines.push(afterColon);
      return;
    }

    if (/^(?:price|harga|rate|package|payment|pembayaran|dp|deposit|billing|term|kondisi\s*payment|syarat\s*pembayaran)/i.test(line)) {
      currentSection = 'price';
      pricePaymentLines.push(line);
      return;
    }

    if (/^(?:remark|remarks|catatan|special\s*request|keterangan|notes?)\s*[:\-]?/i.test(line)) {
      currentSection = 'remark';
      const afterColon = line.replace(/^(?:remark|remarks|catatan|special\s*request|keterangan|notes?)\s*[:\-]?\s*/i, '').trim();
      if (afterColon) remarkLines.push(afterColon);
      return;
    }

    if (stopSectionRegex.test(line)) {
      currentSection = '';
      return;
    }

    if (currentSection === 'coffee') coffeeBreakLines.push(line);
    else if (currentSection === 'meal') mainMealLines.push(line);
    else if (currentSection === 'stall') stallLines.push(line);
    else if (currentSection === 'price') pricePaymentLines.push(line);
    else if (currentSection === 'remark') remarkLines.push(line);
  });

  return {
    eventName,
    eventDate,
    eventDateRaw: rawDate,
    layout,
    eventTime,
    remark: remarkLines.join('\n'),
    pricePayment: pricePaymentLines.join('\n'),
    salesPic,
    coffeeBreakMenus: cleanParsedMenuLines(coffeeBreakLines).join('\n'),
    mainMenus: cleanParsedMenuLines(mainMealLines).join('\n'),
    stallMenus: cleanParsedMenuLines(stallLines).join('\n')
  };
}
