/* Zero-dependency Pure-JS PDF 1.4 Generator for SUNNI MOHAMMADIYA MASJID
 * Works 100% offline in Google Chrome, Android, iOS & Preview panes.
 * Uses standard PDF Type1 Helvetica fonts with strict WinAnsi/ASCII safety.
 */
(function () {
  const PAGE_W = 595.28; // A4 pt
  const PAGE_H = 841.89; // A4 pt
  const MARGIN_X = 34;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;

  // Color helpers (0..1 RGB)
  const C = {
    emerald: [0.051, 0.290, 0.227],     // #0D4A3A
    emeraldLt: [0.082, 0.420, 0.333],   // #156B55
    emeraldSoft: [0.925, 0.960, 0.945], // #ECF5F1
    gold: [0.773, 0.608, 0.153],        // #C59B27
    goldSoft: [0.988, 0.969, 0.902],    // #FCF7E6
    ink: [0.08, 0.14, 0.12],
    muted: [0.34, 0.41, 0.38],
    border: [0.82, 0.85, 0.82],
    zebra: [0.972, 0.978, 0.974],
    white: [1, 1, 1],
    red: [0.72, 0.18, 0.18]
  };

  function safePdfText(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/₹/g, 'Rs. ')
      .replace(/[•·]/g, ' | ')
      .replace(/[–—]/g, '-')
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function truncate(str, maxChars) {
    const s = String(str === null || str === undefined ? '' : str).replace(/[^\x20-\x7E₹•–—]/g, ' ').trim();
    if (s.length <= maxChars) return s;
    return s.slice(0, Math.max(0, maxChars - 2)) + '..';
  }

  function fmtINR(n) {
    const num = Number(n) || 0;
    return 'Rs. ' + num.toLocaleString('en-IN');
  }

  class MiniPDF {
    constructor() {
      this.pages = [];
      this.cur = [];
      this.y = PAGE_H - 36;
      this.newPage();
    }

    newPage() {
      if (this.cur.length > 0) this.pages.push(this.cur.join('\n'));
      this.cur = [];
      this.y = PAGE_H - 34;
    }

    rect(x, y, w, h, fill, stroke, lw = 0.5) {
      let s = 'q\n';
      if (fill) s += `${fill[0].toFixed(3)} ${fill[1].toFixed(3)} ${fill[2].toFixed(3)} rg\n`;
      if (stroke) s += `${stroke[0].toFixed(3)} ${stroke[1].toFixed(3)} ${stroke[2].toFixed(3)} RG\n${lw} w\n`;
      s += `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re `;
      if (fill && stroke) s += 'B\n';
      else if (fill) s += 'f\n';
      else if (stroke) s += 'S\n';
      s += 'Q';
      this.cur.push(s);
    }

    line(x1, y1, x2, y2, stroke, lw = 0.6) {
      this.cur.push(
        `q\n${stroke[0].toFixed(3)} ${stroke[1].toFixed(3)} ${stroke[2].toFixed(3)} RG\n${lw} w\n` +
        `${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S\nQ`
      );
    }

    text(txt, x, y, size = 9, color = C.ink, bold = false, align = 'left', maxW = 0) {
      const clean = safePdfText(txt);
      const approxW = clean.length * size * (bold ? 0.585 : 0.51);
      let tx = x;
      if (align === 'center' && maxW > 0) tx = x + Math.max(0, (maxW - approxW) / 2);
      else if (align === 'right' && maxW > 0) tx = x + Math.max(0, maxW - approxW);
      const font = bold ? '/F2' : '/F1';
      this.cur.push(
        `BT\n${font} ${size} Tf\n${color[0].toFixed(3)} ${color[1].toFixed(3)} ${color[2].toFixed(3)} rg\n` +
        `1 0 0 1 ${tx.toFixed(2)} ${y.toFixed(2)} Tm\n(${clean}) Tj\nET`
      );
    }

    drawHeader(masjidName, subtitle, locationLine, badgeText) {
      const h = 76;
      const top = PAGE_H - 22;
      this.rect(MARGIN_X, top - h, CONTENT_W, h, C.emerald, null);
      this.rect(MARGIN_X, top - h, CONTENT_W, 4, C.gold, null);
      this.text('BISMILLAHIR RAHMANIR RAHEEM', MARGIN_X, top - 16, 7.5, [0.95, 0.85, 0.55], true, 'center', CONTENT_W);
      this.text(masjidName || 'SUNNI MOHAMMADIYA MASJID', MARGIN_X, top - 35, 16, C.white, true, 'center', CONTENT_W);
      this.text(subtitle, MARGIN_X, top - 51, 10, [0.92, 0.96, 0.94], true, 'center', CONTENT_W);
      this.text(locationLine, MARGIN_X, top - 64, 7.8, [0.82, 0.90, 0.87], false, 'center', CONTENT_W);
      if (badgeText) {
        this.rect(MARGIN_X + CONTENT_W - 110, top - 24, 102, 14, C.gold, null);
        this.text(badgeText, MARGIN_X + CONTENT_W - 110, top - 19.5, 6.8, C.emerald, true, 'center', 102);
      }
      this.y = top - h - 14;
    }

    drawFooter(pageNum, totalPages, leftNote) {
      const fy = 22;
      this.line(MARGIN_X, fy + 10, MARGIN_X + CONTENT_W, fy + 10, C.border, 0.6);
      this.text(leftNote || 'SUNNI MOHAMMADIYA MASJID - Ghataprabha 591306, Karnataka', MARGIN_X, fy, 7, C.muted, false, 'left');
      this.text(`Page ${pageNum} of ${totalPages}`, MARGIN_X, fy, 7, C.muted, true, 'right', CONTENT_W);
    }

    drawSectionTitle(title, rightHint) {
      if (this.y < 80) this.newPage();
      this.rect(MARGIN_X, this.y - 18, CONTENT_W, 18, C.emeraldSoft, C.border, 0.4);
      this.rect(MARGIN_X, this.y - 18, 4, 18, C.gold, null);
      this.text(title, MARGIN_X + 10, this.y - 12.2, 9.2, C.emerald, true, 'left');
      if (rightHint) {
        this.text(rightHint, MARGIN_X, this.y - 12, 7.5, C.muted, false, 'right', CONTENT_W - 8);
      }
      this.y -= 24;
    }

    drawSummaryCards(cards) {
      const gap = 8;
      const cw = (CONTENT_W - gap * (cards.length - 1)) / cards.length;
      const ch = 40;
      cards.forEach((card, idx) => {
        const cx = MARGIN_X + idx * (cw + gap);
        this.rect(cx, this.y - ch, cw, ch, card.highlight ? C.goldSoft : C.zebra, card.highlight ? C.gold : C.border, card.highlight ? 0.9 : 0.5);
        this.text(card.label.toUpperCase(), cx + 8, this.y - 13, 6.6, C.muted, true, 'left');
        this.text(card.value, cx + 8, this.y - 29, card.big ? 12 : 10.5, card.highlight ? C.emerald : C.ink, true, 'left');
      });
      this.y -= ch + 10;
    }

    drawTable(cols, dataRows, opts = {}) {
      const rh = opts.rowHeight || 16.2;
      const hdrH = opts.headerHeight || 18.5;
      const fontSize = opts.fontSize || 7.6;

      const drawHdr = () => {
        this.rect(MARGIN_X, this.y - hdrH, CONTENT_W, hdrH, C.emerald, null);
        let cx = MARGIN_X;
        cols.forEach((col) => {
          const padX = col.align === 'right' ? 6 : 4;
          const boxW = Math.max(10, col.w - padX * 2);
          this.text(col.label, cx + padX, this.y - hdrH + 6, Math.max(6.8, fontSize - 0.3), C.white, true, col.align || 'left', boxW);
          cx += col.w;
        });
        this.y -= hdrH;
      };

      if (this.y < 75) this.newPage();
      drawHdr();

      dataRows.forEach((row, rIdx) => {
        if (this.y - rh < 44) {
          this.newPage();
          if (opts.onNewPage) opts.onNewPage(this);
          drawHdr();
        }
        const bg = row._bg || (rIdx % 2 === 1 ? C.zebra : C.white);
        this.rect(MARGIN_X, this.y - rh, CONTENT_W, rh, bg, C.border, 0.3);
        let cx = MARGIN_X;
        cols.forEach((col) => {
          const val = row[col.key] !== undefined ? row[col.key] : '';
          const txtColor = row._color && row._color[col.key] ? row._color[col.key] : (col.color || C.ink);
          const isBold = col.bold || (row._bold && row._bold.includes(col.key));
          this.text(truncate(val, col.maxChars || 28), cx + 4, this.y - rh + 5.2, fontSize, txtColor, isBold, col.align || 'left', col.w - 8);
          cx += col.w;
        });
        this.y -= rh;
      });
      this.y -= 8;
    }

    drawParagraph(label, text, boxColor = C.emeraldSoft) {
      const clean = safePdfText(text).replace(/\\\(/g, '(').replace(/\\\)/g, ')');
      const maxChars = 98;
      const words = clean.split(' ');
      const lines = [];
      let line = '';
      words.forEach((w) => {
        if ((line + ' ' + w).trim().length > maxChars) {
          lines.push(line.trim());
          line = w;
        } else {
          line = (line + ' ' + w).trim();
        }
      });
      if (line.trim()) lines.push(line.trim());
      const boxH = 18 + lines.length * 11;
      if (this.y - boxH < 44) this.newPage();
      this.rect(MARGIN_X, this.y - boxH, CONTENT_W, boxH, boxColor, C.border, 0.45);
      this.rect(MARGIN_X, this.y - boxH, 3.5, boxH, C.emerald, null);
      this.text(label, MARGIN_X + 9, this.y - 11.5, 7.6, C.emerald, true, 'left');
      lines.forEach((ln, i) => {
        this.text(ln, MARGIN_X + 9, this.y - 23 - i * 11, 7.6, C.ink, false, 'left');
      });
      this.y -= boxH + 8;
    }

    finish(leftFooter) {
      if (this.cur.length > 0) this.pages.push(this.cur.join('\n'));
      const total = this.pages.length;
      // Add footers onto each finished page stream
      const finalStreams = this.pages.map((stream, i) => {
        this.cur = [];
        this.drawFooter(i + 1, total, leftFooter);
        return stream + '\n' + this.cur.join('\n');
      });

      // Build PDF 1.4 binary object table
      const objects = [];
      const addObj = (body) => {
        objects.push(body);
        return objects.length; // 1-indexed
      };

      const catalogId = addObj(''); // placeholder 1
      const pagesId = addObj('');   // placeholder 2
      const f1Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
      const f2Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

      const pageIds = [];
      finalStreams.forEach((content) => {
        const streamLen = new TextEncoder().encode(content).length;
        const cId = addObj(`<< /Length ${streamLen} >>\nstream\n${content}\nendstream`);
        const pId = addObj(
          `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] ` +
          `/Resources << /Font << /F1 ${f1Id} 0 R /F2 ${f2Id} 0 R >> >> /Contents ${cId} 0 R >>`
        );
        pageIds.push(pId);
      });

      objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
      objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => id + ' 0 R').join(' ')}] /Count ${pageIds.length} >>`;

      const enc = new TextEncoder();
      const chunks = [];
      let offset = 0;
      const push = (str) => {
        const bytes = enc.encode(str);
        chunks.push(bytes);
        offset += bytes.length;
      };

      push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
      const offsets = [0];
      objects.forEach((body, idx) => {
        offsets.push(offset);
        push(`${idx + 1} 0 obj\n${body}\nendobj\n`);
      });

      const xrefPos = offset;
      push(`xref\n0 ${objects.length + 1}\n`);
      push('0000000000 65535 f \n');
      for (let i = 1; i < offsets.length; i++) {
        push(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
      }
      push(`trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

      return new Blob(chunks, { type: 'application/pdf' });
    }
  }

  function formatDateShort(iso) {
    if (!iso) return '';
    const d = new Date(iso + 'T12:00:00');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]}`;
  }

  function buildTimetablePDF(rows, settings) {
    const pdf = new MiniPDF();
    const locLine = `${settings.location} | ${settings.coordsLabel} | School: ${settings.school === 'shafi' ? 'Shafi' : 'Hanafi'}`;
    pdf.drawHeader(
      settings.masjidName,
      'RAMZAN 2027 (1448 AH) - SEHRI & IFTAR TIMETABLE',
      locLine,
      'RAMZAN 1448 AH'
    );

    if (settings.notice) {
      pdf.drawParagraph('Masjid Notice / Announcement', settings.notice, C.goldSoft);
    }

    pdf.drawSummaryCards([
      { label: 'Total Rozas', value: `${rows.length} Days`, highlight: false },
      { label: 'Start Date (Expected)', value: rows[0] ? rows[0].readable.replace(' 2027', '') : '-', highlight: true },
      { label: '1st Roza Sehri / Iftar', value: rows[0] ? `${rows[0].imsakDisp} / ${rows[0].iftarDisp}` : '-', highlight: false },
      { label: 'Taraweeh / Jummah', value: `${settings.taraweehDisp} / ${settings.jummahDisp}`, highlight: false }
    ]);

    const cols = [
      { key: 'roza', label: 'Roza', w: 36, align: 'center', bold: true },
      { key: 'date', label: 'Date', w: 66, align: 'left' },
      { key: 'day', label: 'Day', w: 50, align: 'left' },
      { key: 'sehri', label: 'Sehri End', w: 64, align: 'center', bold: true, color: C.emerald },
      { key: 'fajr', label: 'Fajr', w: 54, align: 'center' },
      { key: 'dhuhr', label: 'Dhuhr', w: 54, align: 'center' },
      { key: 'asr', label: 'Asr', w: 54, align: 'center' },
      { key: 'iftar', label: 'Iftar', w: 64, align: 'center', bold: true, color: [0.64, 0.44, 0.04] },
      { key: 'isha', label: 'Isha', w: 54, align: 'center' },
      { key: 'tag', label: 'Note', w: 31.28, align: 'center' }
    ];

    const dataRows = rows.map((r) => {
      const tags = [];
      if (r.isFriday) tags.push('Jum');
      if (r.isQadr) tags.push('Qdr');
      return {
        roza: String(r.roza).padStart(2, '0'),
        date: formatDateShort(r.date) + ' 27',
        day: r.weekday.slice(0, 3),
        sehri: r.imsakDisp,
        fajr: r.fajrDisp,
        dhuhr: r.dhuhrDisp,
        asr: r.asrDisp,
        iftar: r.iftarDisp,
        isha: r.ishaDisp,
        tag: tags.join('/') || (r.ashraNum + 'A'),
        _bg: r.isFriday ? C.emeraldSoft : (r.isQadr ? C.goldSoft : undefined)
      };
    });

    pdf.drawSectionTitle('30-Day Sehri, Iftar & 5 Waqt Namaz Timetable', 'Adjusted for Ghataprabha 591306 (IST)');
    pdf.drawTable(cols, dataRows, {
      rowHeight: 15.8,
      headerHeight: 18,
      fontSize: 7.4,
      onNewPage: (p) => p.drawHeader(settings.masjidName, 'RAMZAN 2027 TIMETABLE (Continued)', locLine, '')
    });

    pdf.drawParagraph(
      'Sehri Ki Niyat',
      'Wa bisawmi ghadin nawaytu min shahri Ramadan. (Meaning: Main Ramzan ke kal ke roze ki niyat karta/karti hoon.)'
    );
    pdf.drawParagraph(
      'Iftar Ki Dua',
      'Allahumma inni laka sumtu wa bika amantu wa alayka tawakkaltu wa ala rizqika aftartu. (Note: Exact Ramzan start & Eid dates depend on Moon Sighting / Chand Raat announcement.)',
      C.goldSoft
    );

    return pdf.finish(`${settings.masjidName} | ${settings.location} | Generated for WhatsApp & Print`);
  }

  function buildDawatPDF(dawats, rows, settings) {
    const pdf = new MiniPDF();
    pdf.drawHeader(
      settings.masjidName,
      'RAMZAN 2027 - IFTAR KE BAAD DAWAT LIST',
      `${settings.location} | Updated: ${new Date().toLocaleDateString('en-IN')}`,
      'IFTAR DAWAT'
    );

    const bookedDates = new Set(dawats.map((d) => d.date));
    const available = rows.filter((r) => !bookedDates.has(r.date));

    pdf.drawSummaryCards([
      { label: 'Total Dawat Entries', value: String(dawats.length), highlight: true },
      { label: 'Confirmed', value: String(dawats.filter((d) => d.status === 'Confirmed').length), highlight: false },
      { label: 'Completed', value: String(dawats.filter((d) => d.status === 'Completed').length), highlight: false },
      { label: 'Available Rozas', value: String(available.length), highlight: false }
    ]);

    const cols = [
      { key: 'roza', label: 'Roza', w: 38, align: 'center', bold: true },
      { key: 'date', label: 'Date', w: 66, align: 'left' },
      { key: 'host', label: 'Dawat Host Name', w: 148, align: 'left', bold: true, maxChars: 34 },
      { key: 'menu', label: 'Menu / Details', w: 158, align: 'left', maxChars: 36 },
      { key: 'guests', label: 'Guests', w: 46, align: 'center' },
      { key: 'status', label: 'Status', w: 71.28, align: 'center', bold: true }
    ];

    const rozaMap = {};
    rows.forEach((r) => { rozaMap[r.date] = r; });

    const sorted = [...dawats].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const tableRows = sorted.length
      ? sorted.map((d) => {
          const r = rozaMap[d.date];
          return {
            roza: r ? `R-${r.roza}` : '-',
            date: formatDateShort(d.date) + ' 2027',
            host: d.hostName,
            menu: d.menu || '-',
            guests: d.guests || '-',
            status: d.status || 'Confirmed',
            _bg: d.status === 'Completed' ? C.emeraldSoft : (d.status === 'Pending' ? C.goldSoft : undefined)
          };
        })
      : [{ roza: '-', date: '-', host: 'Abhi koi Dawat entry add nahi hui hai.', menu: '-', guests: '-', status: '-' }];

    pdf.drawSectionTitle('Iftar Ke Baad Dawat Hosts Schedule', 'Har Roza ke mutabik date-wise list');
    pdf.drawTable(cols, tableRows, {
      rowHeight: 17.5,
      fontSize: 7.6,
      onNewPage: (p) => p.drawHeader(settings.masjidName, 'IFTAR DAWAT LIST (Continued)', settings.location, '')
    });

    if (available.length > 0) {
      const availStr = available.map((r) => `R-${r.roza} (${formatDateShort(r.date)})`).join(', ');
      pdf.drawParagraph('Available Dates (Dawat Booking Khali Hai)', availStr, C.goldSoft);
    }

    pdf.drawParagraph(
      'Note',
      'JazakAllah Khair! Agar aap bhi kisi date par Iftar ya Iftar ke baad Dawat rakhna chahte hain to Masjid Committee Owner se raabta karein.'
    );

    return pdf.finish(`${settings.masjidName} | Iftar Dawat Schedule | Ghataprabha-591306`);
  }

  function buildChandaPDF(chanda, totals, settings) {
    const pdf = new MiniPDF();
    pdf.drawHeader(
      settings.masjidName,
      'RAMZAN 2027 - MASJID CHANDA REPORT & TOTAL',
      `${settings.location} | Generated: ${new Date().toLocaleDateString('en-IN')}`,
      'CHANDA REPORT'
    );

    pdf.drawSummaryCards([
      { label: 'Kul Jama Chanda (TOTAL)', value: fmtINR(totals.grand), highlight: true, big: true },
      { label: 'Total Donors', value: String(chanda.length), highlight: false },
      { label: 'Masjid Chanda / Zakat', value: `${fmtINR(totals.byCat['Masjid Chanda'] || 0)}`, highlight: false },
      { label: 'Fitra / Sadqa', value: fmtINR((totals.byCat['Fitra'] || 0) + (totals.byCat['Sadqa'] || 0) + (totals.byCat['Zakat'] || 0)), highlight: false }
    ]);

    const catLines = Object.entries(totals.byCat)
      .map(([k, v]) => `${k}: ${fmtINR(v)}`)
      .join('   |   ');
    const modeLines = Object.entries(totals.byMode)
      .map(([k, v]) => `${k}: ${fmtINR(v)}`)
      .join('   |   ');
    pdf.drawParagraph('Category & Payment Breakdown', `${catLines}  ||  Payment Mode: ${modeLines}`, C.emeraldSoft);

    const cols = [
      { key: 'rcpt', label: 'Receipt', w: 54, align: 'center', bold: true },
      { key: 'date', label: 'Date', w: 60, align: 'left' },
      { key: 'donor', label: 'Donor Name', w: 162, align: 'left', bold: true, maxChars: 38 },
      { key: 'cat', label: 'Category', w: 86, align: 'center' },
      { key: 'mode', label: 'Mode', w: 50, align: 'center' },
      { key: 'notes', label: 'Notes', w: 45, align: 'left', maxChars: 12 },
      { key: 'amount', label: 'Amount', w: 70.28, align: 'right', bold: true, color: C.emerald }
    ];

    const sorted = [...chanda].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const tableRows = sorted.length
      ? sorted.map((c) => ({
          rcpt: c.receiptNo || '-',
          date: formatDateShort(c.date),
          donor: c.donorName,
          cat: c.category || 'Masjid Chanda',
          mode: c.mode || 'Cash',
          notes: c.notes || '-',
          amount: fmtINR(c.amount)
        }))
      : [{ rcpt: '-', date: '-', donor: 'Abhi koi Chanda entry add nahi hui hai.', cat: '-', mode: '-', notes: '-', amount: 'Rs. 0' }];

    // Grand total row
    tableRows.push({
      rcpt: '',
      date: '',
      donor: `GRAND TOTAL (${chanda.length} Entries)`,
      cat: '',
      mode: '',
      notes: '',
      amount: fmtINR(totals.grand),
      _bg: C.goldSoft,
      _bold: ['donor', 'amount']
    });

    pdf.drawSectionTitle('Chanda Dene Walon Ki List (Donor Ledger)', `Kul Total: ${fmtINR(totals.grand)}`);
    pdf.drawTable(cols, tableRows, {
      rowHeight: 16.5,
      fontSize: 7.4,
      onNewPage: (p) => p.drawHeader(settings.masjidName, 'MASJID CHANDA REPORT (Continued)', settings.location, '')
    });

    pdf.drawParagraph(
      'Dua & Transparency Note',
      'JazakAllah Khair! Allah Taala har dene wale ka chanda qubool farmaye aur maal-o-rizq me barkat ata farmaye. Ameen.',
      C.goldSoft
    );

    return pdf.finish(`${settings.masjidName} | Chanda Total: ${fmtINR(totals.grand)} | Ghataprabha-591306`);
  }

  function buildWhatsAppPackPDF(rows, dawats, chanda, totals, settings) {
    const pdf = new MiniPDF();
    pdf.drawHeader(
      settings.masjidName,
      'RAMZAN 2027 - WHATSAPP ALL-IN-ONE CARD',
      `${settings.location} | ${settings.coordsLabel}`,
      'SHARE ON WA'
    );

    if (settings.notice) {
      pdf.drawParagraph('Aaj Ka Paigham / Masjid Notice', settings.notice, C.goldSoft);
    }

    pdf.drawSummaryCards([
      { label: 'Total Rozas', value: `${rows.length} Days`, highlight: false },
      { label: 'Dawat Hosts', value: `${dawats.length} Booked`, highlight: false },
      { label: 'Kul Masjid Chanda', value: fmtINR(totals.grand), highlight: true, big: true },
      { label: 'Fitra Rate (Per Person)', value: fmtINR(settings.fitraRate || 75), highlight: false }
    ]);

    // Compact full timetable
    const tCols = [
      { key: 'roza', label: 'R#', w: 30, align: 'center', bold: true },
      { key: 'date', label: 'Date', w: 62, align: 'left' },
      { key: 'day', label: 'Day', w: 42, align: 'left' },
      { key: 'sehri', label: 'Sehri', w: 62, align: 'center', bold: true, color: C.emerald },
      { key: 'fajr', label: 'Fajr', w: 56, align: 'center' },
      { key: 'dhuhr', label: 'Dhuhr', w: 56, align: 'center' },
      { key: 'asr', label: 'Asr', w: 56, align: 'center' },
      { key: 'iftar', label: 'Iftar', w: 64, align: 'center', bold: true, color: [0.64, 0.44, 0.04] },
      { key: 'isha', label: 'Isha', w: 56, align: 'center' },
      { key: 'host', label: 'Iftar Dawat', w: 43.28, align: 'center' }
    ];
    const dawatByDate = {};
    dawats.forEach((d) => { dawatByDate[d.date] = d.hostName; });

    const tRows = rows.map((r) => ({
      roza: String(r.roza).padStart(2, '0'),
      date: formatDateShort(r.date),
      day: r.weekday.slice(0, 3),
      sehri: r.imsakDisp,
      fajr: r.fajrDisp,
      dhuhr: r.dhuhrDisp,
      asr: r.asrDisp,
      iftar: r.iftarDisp,
      isha: r.ishaDisp,
      host: dawatByDate[r.date] ? 'Booked' : '-',
      _bg: r.isFriday ? C.emeraldSoft : undefined
    }));

    pdf.drawSectionTitle('Sehri & Iftar Timetable (Ramzan 1448 AH)', `Taraweeh: ${settings.taraweehDisp} | Jummah: ${settings.jummahDisp}`);
    pdf.drawTable(tCols, tRows, {
      rowHeight: 14.5,
      headerHeight: 16.5,
      fontSize: 7.2,
      onNewPage: (p) => p.drawHeader(settings.masjidName, 'WHATSAPP BOOKLET (Continued)', settings.location, '')
    });

    // Page 2: Dawat & Chanda
    pdf.newPage();
    pdf.drawHeader(
      settings.masjidName,
      'IFTAR DAWAT & MASJID CHANDA SUMMARY',
      `${settings.location} | Updated: ${new Date().toLocaleDateString('en-IN')}`,
      'SUMMARY'
    );

    pdf.drawSectionTitle('Iftar Ke Baad Dawat Schedule', `${dawats.length} entries`);
    const dCols = [
      { key: 'date', label: 'Date', w: 68, align: 'left' },
      { key: 'host', label: 'Host Name', w: 185, align: 'left', bold: true, maxChars: 42 },
      { key: 'menu', label: 'Menu / Details', w: 200, align: 'left', maxChars: 44 },
      { key: 'status', label: 'Status', w: 74.28, align: 'center' }
    ];
    pdf.drawTable(dCols, dawats.length
      ? [...dawats].sort((a, b) => (a.date || '').localeCompare(b.date || '')).map((d) => ({
          date: formatDateShort(d.date) + ' 2027',
          host: d.hostName,
          menu: d.menu || '-',
          status: d.status || 'Confirmed'
        }))
      : [{ date: '-', host: 'No Dawat entries yet.', menu: '-', status: '-' }], { rowHeight: 16, fontSize: 7.3 });

    pdf.drawSectionTitle('Masjid Chanda Donors & Total', `Kul Total: ${fmtINR(totals.grand)}`);
    const cCols = [
      { key: 'rcpt', label: 'Rcpt', w: 58, align: 'center' },
      { key: 'donor', label: 'Donor Name', w: 215, align: 'left', bold: true, maxChars: 48 },
      { key: 'cat', label: 'Category', w: 100, align: 'center' },
      { key: 'mode', label: 'Mode', w: 62, align: 'center' },
      { key: 'amount', label: 'Amount', w: 92.28, align: 'right', bold: true, color: C.emerald }
    ];
    const cRows = [...chanda].sort((a, b) => (a.date || '').localeCompare(b.date || '')).map((c) => ({
      rcpt: c.receiptNo || '-',
      donor: c.donorName,
      cat: c.category || 'Masjid Chanda',
      mode: c.mode || 'Cash',
      amount: fmtINR(c.amount)
    }));
    cRows.push({
      rcpt: '',
      donor: `KUL JAMA CHANDA (${chanda.length} Donors)`,
      cat: '',
      mode: '',
      amount: fmtINR(totals.grand),
      _bg: C.goldSoft,
      _bold: ['donor', 'amount']
    });
    pdf.drawTable(cCols, cRows, { rowHeight: 15.8, fontSize: 7.3 });

    pdf.drawParagraph(
      'WhatsApp Sharing Note',
      'Ye PDF SUNNI MOHAMMADIYA MASJID ke Ramzan 2027 ke liye banaya gaya hai. Apne doston aur family WhatsApp groups me share karke sawab kamayein. JazakAllah Khair!'
    );

    return pdf.finish(`${settings.masjidName} | WhatsApp All-in-One PDF | Kul Chanda: ${fmtINR(totals.grand)}`);
  }

  async function shareOrDownloadPDF(blob, filename, title, shareText, onStatus) {
    const file = new File([blob], filename, { type: 'application/pdf' });
    // Prefer native Web Share API with file (opens WhatsApp directly on Android/iOS Chrome!)
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ title, text: shareText, files: [file] });
        if (onStatus) onStatus('PDF WhatsApp / Share sheet me open ho gaya!');
        return 'shared';
      } catch (err) {
        if (err && err.name === 'AbortError') return 'cancelled';
      }
    }
    // Fallback: direct download
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 800);
    if (onStatus) onStatus(`PDF saved: ${filename}. Ab WhatsApp par attach karke share karein!`);
    return 'downloaded';
  }

  window.SMM_PDF = {
    buildTimetablePDF,
    buildDawatPDF,
    buildChandaPDF,
    buildWhatsAppPackPDF,
    shareOrDownloadPDF
  };
})();
