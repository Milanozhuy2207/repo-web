const noTones = (str = '') =>
  String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');

const money = (n) => Number(n || 0).toLocaleString('vi-VN');

// Tạo và tải file PDF báo giá từ đơn hàng đã lưu trên server
export async function generateQuotePdf(order, settings) {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const doc = new jsPDF();
  const created = new Date(order.createdAt);
  const expires = new Date(order.expiresAt);

  // Header
  doc.setFillColor(225, 6, 0);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text(noTones(settings.companyName).toUpperCase(), 105, 20, { align: 'center' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('HE THONG BOOKING KOLS & CONG DONG HANG DAU', 105, 30, { align: 'center' });

  // Thông tin báo giá + khách hàng
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('BAO GIA DICH VU', 20, 55);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text(`Ma bao gia: ${order.code}`, 20, 62);
  doc.text(`Ngay lap: ${created.toLocaleDateString('vi-VN')}`, 20, 67);
  doc.text(`Het han: ${expires.toLocaleDateString('vi-VN')}`, 20, 72);

  doc.setFont('helvetica', 'bold');
  doc.text('KHACH HANG', 120, 62);
  doc.setFont('helvetica', 'normal');
  doc.text(noTones(order.customer.name), 120, 67);
  doc.text(`SDT: ${order.customer.phone}`, 120, 72);
  if (order.customer.email) doc.text(`Email: ${order.customer.email}`, 120, 77);

  // Bảng hàng hóa
  autoTable(doc, {
    startY: 85,
    head: [['STT', 'TEN KENH / DICH VU', 'PLATFORM', 'SL', 'DON GIA', 'THANH TIEN']],
    body: order.items.map((item, i) => [
      i + 1,
      noTones(item.name).toUpperCase(),
      noTones(item.platform).toUpperCase(),
      item.quantity,
      money(item.price),
      money(item.price * item.quantity),
    ]),
    theme: 'striped',
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 9, fontStyle: 'bold', halign: 'center' },
    bodyStyles: { fontSize: 8, cellPadding: 4 },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      1: { cellWidth: 70 },
      2: { halign: 'center', cellWidth: 25 },
      3: { halign: 'center', cellWidth: 10 },
      4: { halign: 'right', cellWidth: 35 },
      5: { halign: 'right', cellWidth: 35 },
    },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  // Tổng kết
  let y = doc.lastAutoTable.finalY + 15;
  const labelX = 130;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  const row = (label, value) => {
    doc.text(label, labelX, y);
    doc.text(value, 190, y, { align: 'right' });
    y += 8;
  };
  row('Tam tinh:', `${money(order.subTotal)} VND`);
  if (order.discountAmount > 0) row(`Chiet khau (${order.discountPercent}%):`, `-${money(order.discountAmount)} VND`);
  row(`Thue VAT (${order.vatPercent}%):`, `${money(order.vat)} VND`);

  doc.setFillColor(225, 6, 0);
  doc.rect(labelX - 5, y - 3, 70, 12, 'F');
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('TONG CONG:', labelX, y + 5);
  doc.text(`${money(order.grandTotal)} VND`, 190, y + 5, { align: 'right' });

  // Điều khoản + footer
  const pageHeight = doc.internal.pageSize.height;
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.setFont('helvetica', 'bold');
  doc.text('DIEU KHOAN THANH TOAN:', 20, pageHeight - 45);
  doc.setFont('helvetica', 'normal');
  doc.text(`- Bao gia co hieu luc trong vong ${String(settings.quoteValidDays).padStart(2, '0')} ngay ke tu ngay lap.`, 20, pageHeight - 38);
  doc.text('- Quy khach vui long thanh toan 100% gia tri hop dong de trien khai.', 20, pageHeight - 33);
  doc.setDrawColor(225, 6, 0);
  doc.setLineWidth(1);
  doc.line(20, pageHeight - 25, 190, pageHeight - 25);
  doc.setFontSize(8);
  doc.text(`${noTones(settings.companyName).toUpperCase()} - ${noTones(settings.tagline)}`, 105, pageHeight - 15, { align: 'center' });
  doc.text(`Email: ${settings.email} | Hotline: ${settings.hotline} | Website: ${settings.website}`, 105, pageHeight - 10, { align: 'center' });

  doc.save(`Bao_Gia_${order.code}.pdf`);
}
