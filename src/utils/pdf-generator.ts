import { Decimal } from '@prisma/client/runtime/client';
import PDFDocument from 'pdfkit';

type PaymentMethod = 'ON_SITE' | 'ONLINE';
type BookingStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';
type PaymentStatus = 'UNPAID' | 'PAID';

type ReceiptData = {
  bookingCode: string;
  customerName: string;
  licensePlate: string;
  serviceName: string;
  totalHarga: Decimal;
  bookingDate: Date;
  bookingTime: string;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  bookingStatus?: BookingStatus;
  waNumber?: string | null;
};

export function generateReceiptPDF(data: ReceiptData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A5', margin: 35 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = doc.page.width;
    const margin = 35;
    const contentWidth = pageWidth - margin * 2;

    // ===================== HEADER =====================
    // Dark header bar with accent stripe
    doc.rect(0, 0, pageWidth, 80).fill('#1a1a2e');
    doc.rect(0, 80, pageWidth, 5).fill('#ec9408');

    // Company name
    doc.fillColor('#ffffff').fontSize(24).font('Helvetica-Bold').text('Wash', margin, 20, {
      width: contentWidth,
      align: 'left',
    });

    // Tagline
    doc.fontSize(8).font('Helvetica').fillColor('#bbbbbb').text('INVOICING / BUKTI PEMESANAN', margin, 50, {
      width: contentWidth,
      align: 'left',
    });

    // Move y position below header
    doc.y = 115;
    doc.fillColor('#000000');

    // ===================== BOOKING CODE (Prominent) =====================
    doc.fontSize(7).font('Helvetica').fillColor('#888888').text('KODE BOOKING', margin, doc.y, {
      width: contentWidth,
      align: 'left',
    });

    doc.moveDown(0.3);

    const codeBoxY = doc.y;
    const codeBoxHeight = 32;
    const codeBoxWidth = 200;
    const codeBoxX = margin + (contentWidth - codeBoxWidth) / 2;

    doc
      .fillColor('#1a1a2e')
      .fontSize(18)
      .font('Helvetica-Bold')
      .text(data.bookingCode, margin, codeBoxY + 6, {
        width: contentWidth,
        align: 'left',
      });

    doc.y = codeBoxY + codeBoxHeight + 12;

    // ===================== DIVIDER =====================
    const dividerY = doc.y;
    doc
      .moveTo(margin, dividerY)
      .lineTo(pageWidth - margin, dividerY)
      .strokeColor('#e0e0e0')
      .lineWidth(1)
      .stroke();
    doc.y = dividerY + 8;

    // ===================== CUSTOMER & BOOKING DETAILS =====================
    // Section title
    doc.fontSize(9).font('Helvetica-Bold').fillColor('#1a1a2e').text('DETAIL PEMESANAN', margin, doc.y, {
      width: contentWidth,
      underline: true,
    });
    doc.moveDown(0.6);

    // Detail rows
    const details: { label: string; value: string }[] = [
      { label: 'Nama Pelanggan', value: data.customerName },
      { label: 'Plat Nomor', value: data.licensePlate },
      { label: 'Layanan', value: data.serviceName },
      { label: 'Tanggal', value: formatDate(data.bookingDate) },
      { label: 'Jam Booking', value: data.bookingTime },
    ];

    if (data.waNumber) {
      details.push({ label: 'No. WhatsApp', value: data.waNumber });
    }
    if (data.paymentMethod) {
      const methodLabel = data.paymentMethod === 'ON_SITE' ? 'Bayar di Tempat' : 'Bayar Online';
      details.push({ label: 'Metode Bayar', value: methodLabel });
    }
    if (data.bookingStatus) {
      const statusLabel: Record<string, string> = {
        PENDING: 'Menunggu',
        COMPLETED: 'Selesai',
        CANCELLED: 'Dibatalkan',
      };
      details.push({
        label: 'Status Booking',
        value: statusLabel[data.bookingStatus] || data.bookingStatus,
      });
    }

    const labelWidth = 100;
    const valueWidth = contentWidth - labelWidth;
    const startY = doc.y;

    details.forEach((detail, i) => {
      const itemY = startY + i * 17;

      doc.font('Helvetica-Bold').fillColor('#555555').fontSize(10).text(detail.label, margin, itemY, {
        width: labelWidth,
        lineBreak: false,
      });

      doc
        .font('Helvetica')
        .fillColor('#333333')
        .fontSize(10)
        .text(`: ${detail.value}`, margin + labelWidth, itemY, {
          width: valueWidth,
          lineBreak: false,
        });
    });

    doc.y = startY + details.length * 17 + 8;

    // ===================== DIVIDER =====================
    const divider2Y = doc.y;
    doc
      .moveTo(margin, divider2Y)
      .lineTo(pageWidth - margin, divider2Y)
      .strokeColor('#e0e0e0')
      .lineWidth(1)
      .stroke();
    doc.y = divider2Y + 8;

    // ===================== PRICE SECTION =====================
    doc.fontSize(9).font('Helvetica-Bold').fillColor('#1a1a2e').text('RINCIAN BIAYA', margin, doc.y, {
      width: contentWidth,
      underline: true,
    });
    doc.moveDown(0.6);

    const totalValue = data.totalHarga.toNumber();

    // Service line item
    doc
      .fontSize(10)
      .font('Helvetica')
      .fillColor('#555555')
      .text(data.serviceName, margin, doc.y, { width: contentWidth - 100 });
    doc
      .font('Helvetica-Bold')
      .fillColor('#333333')
      .text(formatRupiah(totalValue), margin, doc.y - 12, {
        width: contentWidth,
        align: 'right',
      });

    doc.moveDown(1.8);

    // Total in a prominent dark box
    const totalBoxY = doc.y;
    const totalBoxHeight = 50;

    doc.rect(margin, totalBoxY, contentWidth, totalBoxHeight).fill('#1a1a2e');

    doc
      .fillColor('#ffffff')
      .fontSize(8)
      .font('Helvetica')
      .text('TOTAL PEMBAYARAN', margin, totalBoxY + 6, {
        width: contentWidth,
        align: 'center',
      });

    doc
      .fontSize(20)
      .font('Helvetica-Bold')
      .fillColor('#ec9408')
      .text(formatRupiah(totalValue), margin, totalBoxY + 20, {
        width: contentWidth,
        align: 'center',
      });

    doc.y = totalBoxY + totalBoxHeight + 12;

    // Payment status indicator
    if (data.paymentStatus) {
      const isPaid = data.paymentStatus === 'PAID';
      const statusColor = isPaid ? '#28a745' : '#dc3545';
      const statusBg = isPaid ? '#d4edda' : '#f8d7da';
      const statusText = isPaid ? 'LUNAS' : 'BELUM DIBAYAR';

      const statusBoxY = doc.y;
      doc.rect(margin, statusBoxY, contentWidth, 24).fill(statusBg);

      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .fillColor(statusColor)
        .text(`Status Pembayaran: ${statusText}`, margin, statusBoxY + 6, {
          width: contentWidth,
          align: 'center',
        });

      doc.y = statusBoxY + 30;
    }

    // ===================== DIVIDER =====================
    const divider3Y = doc.y;
    doc
      .moveTo(margin, divider3Y)
      .lineTo(pageWidth - margin, divider3Y)
      .strokeColor('#e0e0e0')
      .lineWidth(1)
      .stroke();
    doc.y = divider3Y + 8;

    // ===================== TERMS & CONDITIONS =====================
    doc.fontSize(9).font('Helvetica-Bold').fillColor('#1a1a2e').text('SYARAT & KETENTUAN', margin, doc.y, {
      width: contentWidth,
      underline: true,
    });
    doc.moveDown(0.5);

    const terms = [
      '1. Booking berlaku sesuai tanggal dan jam yang tercantum. Pelanggan diharapkan hadir tepat waktu.',
      '2. Keterlambatan lebih dari 15 menit dapat menyebabkan booking dianggap batal dan mengikuti antrian reguler.',
      '3. Pembatalan booking dapat dilakukan minimal 2 jam sebelum jadwal melalui WhatsApp admin.',
      '4. Pembayaran dilakukan sesuai metode yang dipilih saat booking (Bayar di Tempat / Bayar Online).',
      '5. Kerusakan kendaraan yang sudah ada sebelum pencucian menjadi tanggung jawab pemilik sepenuhnya.',
      '6. Simpan struk ini sebagai bukti booking yang sah. Tunjukkan saat datang ke lokasi.',
    ];

    doc.fontSize(7.5).font('Helvetica').fillColor('#666666');

    terms.forEach((term) => {
      const termY = doc.y;
      const lineHeight = doc.heightOfString(term, {
        width: contentWidth - 5,
      });

      // Check if we need a new page
      if (termY + lineHeight > doc.page.height - 50) {
        doc.addPage();
        doc.y = 35;
      }

      doc.text(term, margin, doc.y, {
        width: contentWidth - 5,
      });
      doc.moveDown(0.15);
    });

    doc.moveDown(0.8);

    doc.end();
  });
}

// ===================== HELPER FUNCTIONS =====================
function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
