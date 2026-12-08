const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-');

function header(doc, title) {
  doc.font('Helvetica-Bold').fontSize(15).text('Centre for Sponsored Research and Consultancy (CSRC)', { align: 'center' });
  doc.font('Helvetica').fontSize(11).text('Anna University, Chennai - 600 025', { align: 'center' });
  doc.moveDown(0.5);
  doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown();
  doc.font('Helvetica-Bold').fontSize(14).text(title, { align: 'center' });
  doc.moveDown();
}

function rows(doc, list) {
  list.forEach(([k, v]) => {
    doc.font('Helvetica-Bold').fontSize(10.5).text(`${k}: `, { continued: true })
      .font('Helvetica').text(String(v ?? '-'));
    doc.moveDown(0.4);
  });
}

exports.receipt = (d) => {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  header(doc, 'PAYMENT RECEIPT');
  rows(doc, [
    ['Receipt No', d.receipt_no],
    ['Date', fmt(d.paid_at)],
    ['Received from', d.client_name],
    ['Organization', d.organization],
    ['Email / Phone', `${d.email} / ${d.phone}`],
    ['Towards', `Training - ${d.title}`],
    ['Training dates', `${fmt(d.start_date)} to ${fmt(d.end_date)}`],
    ['Amount paid', `Rs. ${Number(d.amount).toFixed(2)}`],
    ['Mode of payment', 'UPI (SBI Secure)'],
    ['Transaction ref', d.txn_ref],
    ['Bank ref', d.bank_ref],
    ['Registration No', d.reg_no],
  ]);
  doc.moveDown(2);
  doc.fontSize(9).fillColor('#555').text('This is a computer generated receipt and does not require a signature.', { align: 'center' });
  doc.end();
  return doc;
};

exports.ticket = async (d) => {
  const qr = await QRCode.toBuffer(`${d.ticket_no}|${d.reg_no}`, { width: 140, margin: 1 });
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  header(doc, 'PARTICIPATION TICKET');
  const top = doc.y;
  doc.image(qr, 405, top, { width: 130 });
  doc.y = top;
  doc.x = 50;
  doc.font('Helvetica-Bold').fontSize(13).text(d.title, { width: 340 });
  doc.moveDown();
  rows(doc, [
    ['Ticket No', d.ticket_no],
    ['Participant', d.client_name],
    ['Organization', d.organization],
    ['Dates', `${fmt(d.start_date)} to ${fmt(d.end_date)}`],
    ['Mode', d.mode],
    ['Venue', d.venue],
    ['Coordinator', d.coordinator],
    ['Registration No', d.reg_no],
  ]);
  doc.moveDown(2);
  doc.font('Helvetica').fontSize(9).fillColor('#555')
    .text('Please carry a printed or digital copy of this ticket along with a photo ID to the venue.', 50, doc.y, { align: 'left' });
  doc.end();
  return doc;
};