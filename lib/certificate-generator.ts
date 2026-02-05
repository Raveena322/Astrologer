// Dynamic import for jsPDF to avoid SSR issues
let jsPDF: any;
if (typeof window !== 'undefined') {
  jsPDF = require('jspdf').jsPDF;
}

interface CertificateData {
  bookingId: string;
  userName: string;
  serviceName: string;
  serviceType: string;
  date: string; // Format: DD-MM-YYYY
  time: string;
  location: string;
  amount: number;
  shastriName?: string;
}

export function generateCertificate(data: CertificateData): any {
  if (typeof window === 'undefined' || !jsPDF) {
    throw new Error('jsPDF is only available in browser environment');
  }
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [297, 210] // A4 landscape
  });

  // Colors
  const vedicOrange = [255, 140, 0];
  const vedicDark = [139, 69, 19];
  const gold = [255, 215, 0];

  // Background decoration
  doc.setFillColor(255, 248, 220);
  doc.rect(0, 0, 297, 210, 'F');

  // Border
  doc.setDrawColor(...vedicDark);
  doc.setLineWidth(2);
  doc.rect(10, 10, 277, 190);

  // Inner border
  doc.setDrawColor(...vedicOrange);
  doc.setLineWidth(1);
  doc.rect(15, 15, 267, 180);

  // Header - Om symbol and title
  doc.setFontSize(48);
  doc.setTextColor(...vedicDark);
  doc.text('🕉️', 148.5, 40, { align: 'center' });

  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...vedicDark);
  doc.text('VEDIC RITUALS CERTIFICATE', 148.5, 55, { align: 'center' });

  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('Certificate of Authentic Vedic Ritual Performance', 148.5, 65, { align: 'center' });

  // Decorative line
  doc.setDrawColor(...vedicOrange);
  doc.setLineWidth(1);
  doc.line(50, 75, 247, 75);

  // Main content
  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.text('This is to certify that', 148.5, 90, { align: 'center' });

  // User name
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...vedicDark);
  doc.text(data.userName.toUpperCase(), 148.5, 105, { align: 'center' });

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);
  doc.text('has successfully performed', 148.5, 115, { align: 'center' });

  // Service name
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...vedicOrange);
  doc.text(data.serviceName, 148.5, 130, { align: 'center' });

  // Details section
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);

  const detailsY = 150;
  doc.text(`Date: ${data.date}`, 50, detailsY);
  doc.text(`Time: ${data.time}`, 50, detailsY + 8);
  doc.text(`Location: ${data.location}`, 50, detailsY + 16);
  doc.text(`Amount: ₹${data.amount.toLocaleString()}`, 50, detailsY + 24);

  // Shastri signature area
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Performed by:', 50, detailsY + 40);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...vedicDark);
  doc.text(data.shastriName || 'Shastri', 50, detailsY + 48);

  // Certificate number
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 120, 120);
  doc.text(`Certificate ID: ${data.bookingId.slice(-8).toUpperCase()}`, 148.5, 190, { align: 'center' });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text('This certificate is digitally generated and authentic', 148.5, 200, { align: 'center' });
  doc.text('© 2026 Vedic Rituals. Raveena Choudhary - All rights reserved.', 148.5, 205, { align: 'center' });

  return doc;
}

export function downloadCertificate(data: CertificateData, filename?: string): void {
  const doc = generateCertificate(data);
  const fileName = filename || `Vedic-Ritual-Certificate-${data.bookingId.slice(-8)}.pdf`;
  doc.save(fileName);
}

export function getCertificateBlob(data: CertificateData): Blob {
  const doc = generateCertificate(data);
  return doc.output('blob');
}

