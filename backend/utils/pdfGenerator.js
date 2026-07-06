const PDFDocument = require('pdfkit');

const generatePrescriptionPDF = (prescription, res) => {
  const doc = new PDFDocument({ margin: 50 });

  // Stream PDF response
  doc.pipe(res);

  // Styling header
  doc.fillColor('#0f766e').fontSize(24).text('HMS CARE HOSPITAL', { align: 'center' });
  doc.fillColor('#64748b').fontSize(10).text('123 Medical Avenue, Health City | Phone: +1-800-555-0199', { align: 'center' });
  doc.moveDown();
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, 95).lineTo(550, 95).stroke();
  doc.moveDown();

  // Doctor & Patient details side-by-side
  const docName = prescription.doctor.user?.name || 'Doctor';
  const patName = prescription.patient.user?.name || 'Patient';

  doc.fillColor('#1e293b').fontSize(11).text(`Doctor: Dr. ${docName}`, 50, 115);
  doc.text(`Specialization: ${prescription.doctor.specialization || 'General'}`, 50, 130);
  doc.text(`Date: ${new Date(prescription.date).toLocaleDateString()}`, 50, 145);

  doc.text(`Patient: ${patName}`, 330, 115);
  doc.text(`Age/Gender: ${prescription.patient.age || 'N/A'} / ${prescription.patient.gender || 'N/A'}`, 330, 130);
  doc.text(`Phone: ${prescription.patient.phone || 'N/A'}`, 330, 145);

  doc.moveDown();
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, 175).lineTo(550, 175).stroke();

  // Diagnosis
  doc.fillColor('#0f766e').fontSize(13).text('Diagnosis / Clinical Summary:', 50, 195);
  doc.fillColor('#334155').fontSize(11).text(prescription.diagnosis, 50, 215, { width: 500 });

  // Rx Medicines
  let y = doc.y + 25;
  doc.fillColor('#0f766e').fontSize(13).text('Rx Medicines:', 50, y);
  
  y += 20;
  // Table headers
  doc.fillColor('#475569').fontSize(10).text('Medicine Name', 50, y);
  doc.text('Dosage', 220, y);
  doc.text('Frequency', 320, y);
  doc.text('Duration', 450, y);
  
  doc.strokeColor('#cbd5e1').lineWidth(0.5).moveTo(50, y + 15).lineTo(550, y + 15).stroke();
  y += 25;

  if (prescription.medicines && prescription.medicines.length > 0) {
    prescription.medicines.forEach((med) => {
      doc.fillColor('#334155').fontSize(10).text(med.name, 50, y);
      doc.text(med.dosage, 220, y);
      doc.text(med.frequency, 320, y);
      doc.text(med.duration, 450, y);
      y += 20;
    });
  } else {
    doc.fillColor('#94a3b8').fontSize(10).text('No medicines prescribed.', 50, y);
    y += 20;
  }

  // Advice
  if (prescription.advice) {
    doc.fillColor('#0f766e').fontSize(13).text('Advice / Instruction:', 50, y + 15);
    doc.fillColor('#334155').fontSize(10).text(prescription.advice, 50, y + 35, { width: 500 });
  }

  // Footer/Signature
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, 700).lineTo(550, 700).stroke();
  doc.fillColor('#64748b').fontSize(9).text('This is a computer-generated prescription issued by HMS Care Hospital.', 50, 715, { align: 'center' });

  doc.end();
};

const generateInvoicePDF = (bill, res) => {
  const doc = new PDFDocument({ margin: 50 });

  // Stream PDF response
  doc.pipe(res);

  // Styling header
  doc.fillColor('#0f766e').fontSize(24).text('HMS CARE HOSPITAL', { align: 'center' });
  doc.fillColor('#64748b').fontSize(10).text('123 Medical Avenue, Health City | Phone: +1-800-555-0199', { align: 'center' });
  doc.moveDown();
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, 95).lineTo(550, 95).stroke();
  doc.moveDown();

  // Invoice Meta details
  const invoiceId = bill._id.toString().toUpperCase().substring(0, 12);
  const patName = bill.patient.user?.name || 'Patient';
  const billDate = new Date(bill.createdAt).toLocaleDateString();

  doc.fillColor('#1e293b').fontSize(11).text(`Invoice Number: #${invoiceId}`, 50, 115);
  doc.text(`Billing Date: ${billDate}`, 50, 130);
  doc.text(`Payment Status: ${bill.paymentStatus}`, 50, 145);

  doc.text(`Patient: ${patName}`, 330, 115);
  doc.text(`Phone: ${bill.patient.phone || 'N/A'}`, 330, 130);
  doc.text(`Payment Method: ${bill.paymentMethod || 'Pending'}`, 330, 145);

  doc.moveDown();
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, 175).lineTo(550, 175).stroke();

  // Invoice Items Table
  let y = 195;
  doc.fillColor('#0f766e').fontSize(13).text('Billing Itemized Breakdown:', 50, y);
  
  y += 20;
  doc.fillColor('#475569').fontSize(10).text('Description', 50, y);
  doc.text('Amount (USD)', 450, y, { align: 'right', width: 100 });
  
  doc.strokeColor('#cbd5e1').lineWidth(0.5).moveTo(50, y + 15).lineTo(550, y + 15).stroke();
  y += 25;

  // Consultation Fee
  doc.fillColor('#334155').fontSize(10).text('Doctor Consultation Fee', 50, y);
  doc.text(`$${bill.consultationFee.toFixed(2)}`, 450, y, { align: 'right', width: 100 });
  y += 20;

  // Medicine Charges
  doc.text('Pharmacy Medicine Charges', 50, y);
  doc.text(`$${bill.medicineCharges.toFixed(2)}`, 450, y, { align: 'right', width: 100 });
  y += 20;

  // Other Charges
  doc.text('Other Hospital / Service Charges', 50, y);
  doc.text(`$${bill.otherCharges.toFixed(2)}`, 450, y, { align: 'right', width: 100 });
  y += 20;

  doc.strokeColor('#cbd5e1').lineWidth(0.5).moveTo(50, y + 5).lineTo(550, y + 5).stroke();
  y += 15;

  // Total
  doc.fillColor('#0f766e').fontSize(12).text('Total Invoice Amount', 50, y, { bold: true });
  doc.text(`$${bill.totalAmount.toFixed(2)}`, 450, y, { align: 'right', width: 100 });
  y += 30;

  // Payment confirmation badge style
  if (bill.paymentStatus === 'Paid') {
    doc.fillColor('#15803d').fontSize(14).text('INVOICE PAID IN FULL', 50, y, { align: 'center' });
    if (bill.paidAt) {
      doc.fontSize(10).fillColor('#64748b').text(`Paid on: ${new Date(bill.paidAt).toLocaleString()}`, 50, y + 18, { align: 'center' });
    }
  } else {
    doc.fillColor('#be123c').fontSize(14).text('INVOICE OUTSTANDING / UNPAID', 50, y, { align: 'center' });
  }

  // Footer/Signature
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, 700).lineTo(550, 700).stroke();
  doc.fillColor('#64748b').fontSize(9).text('Thank you for choosing HMS Care. For billing inquiries, contact billing@hms.com.', 50, 715, { align: 'center' });

  doc.end();
};

module.exports = {
  generatePrescriptionPDF,
  generateInvoicePDF,
};
