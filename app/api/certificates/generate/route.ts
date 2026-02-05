import { NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Booking from '@/lib/models/Booking';
import { successResponse, errorResponse, notFoundResponse } from '@/lib/api-utils';

// Import jsPDF dynamically for server-side
const jsPDF = require('jspdf').jsPDF;

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { bookingId } = body;

    if (!bookingId) {
      return errorResponse('Booking ID is required', 400);
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return notFoundResponse('Booking not found');
    }

    if (booking.status !== 'completed') {
      return errorResponse('Certificate can only be generated for completed bookings', 400);
    }

    // Format date
    const date = booking.confirmedDate 
      ? new Date(booking.confirmedDate).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        })
      : new Date(booking.preferredDate).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });

    // Generate certificate using jsPDF directly
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [297, 210] // A4 landscape
    });

    // Colors
    const vedicOrange = [255, 140, 0];
    const vedicDark = [139, 69, 19];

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
    doc.text((booking.userName || 'Devotee').toUpperCase(), 148.5, 105, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    doc.text('has successfully performed', 148.5, 115, { align: 'center' });

    // Service name
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...vedicOrange);
    doc.text(booking.serviceName, 148.5, 130, { align: 'center' });

    // Details section
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(80, 80, 80);

    const detailsY = 150;
    doc.text(`Date: ${date}`, 50, detailsY);
    doc.text(`Time: ${booking.confirmedTime || booking.preferredTime}`, 50, detailsY + 8);
    doc.text(`Location: ${booking.location || 'Online'}`, 50, detailsY + 16);
    doc.text(`Amount: ₹${booking.amount.toLocaleString()}`, 50, detailsY + 24);

    // Shastri signature area
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Performed by:', 50, detailsY + 40);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...vedicDark);
    doc.text('Shastri', 50, detailsY + 48);

    // Certificate number
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120, 120, 120);
    doc.text(`Certificate ID: ${booking._id.toString().slice(-8).toUpperCase()}`, 148.5, 190, { align: 'center' });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('This certificate is digitally generated and authentic', 148.5, 200, { align: 'center' });
    doc.text('© 2026 Vedic Rituals. Raveena Choudhary - All rights reserved.', 148.5, 205, { align: 'center' });

    // Convert to base64
    const pdfBase64 = doc.output('datauristring');

    return successResponse({
      pdfBase64,
      bookingId: booking._id.toString(),
      fileName: `Vedic-Ritual-Certificate-${booking._id.toString().slice(-8)}.pdf`,
    }, 'Certificate generated successfully');
  } catch (error: any) {
    console.error('Certificate generation error:', error);
    return errorResponse(
      error.message || 'Failed to generate certificate',
      500,
      'An error occurred while generating the certificate'
    );
  }
}

