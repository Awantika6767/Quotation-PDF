import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generateQuotationPDF = async (data) => {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - (2 * margin);
  
  // Define colors
  const orange = [255, 106, 0];
  const red = [215, 38, 46];
  const black = [12, 12, 12];
  const gray = [51, 51, 51];
  const lightGray = [245, 245, 245];
  
  let yPos = margin;
  
  // Helper function to add a new page if needed
  const checkPageBreak = (requiredSpace) => {
    if (yPos + requiredSpace > pageHeight - margin) {
      pdf.addPage();
      yPos = margin;
      return true;
    }
    return false;
  };

  // ========== PAGE 1: COVER PAGE ==========
  // Background (simulated with rectangle)
  pdf.setFillColor(20, 20, 20);
  pdf.rect(0, 0, pageWidth, pageHeight / 2, 'F');
  
  // Logo
  pdf.setFillColor(255, 255, 255);
  pdf.roundedRect(margin, margin, 40, 12, 2, 2, 'F');
  pdf.setTextColor(...orange);
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Traveego', margin + 5, margin + 8);
  
  // Title
  yPos = 80;
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(32);
  pdf.setFont('helvetica', 'bold');
  const titleLines = pdf.splitTextToSize(`${data.customerName} — ${data.tripTitle}`, contentWidth);
  titleLines.forEach(line => {
    pdf.text(line, margin, yPos);
    yPos += 12;
  });
  
  // Dates and location
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'normal');
  pdf.text(data.dates, margin, yPos);
  yPos += 8;
  pdf.setTextColor(...orange);
  pdf.text(data.city, margin, yPos);
  
  // Contact info at bottom
  yPos = pageHeight / 2 - 25;
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(9);
  pdf.text(`${data.salesperson.phone}`, margin, yPos);
  pdf.text(`${data.salesperson.email}`, margin, yPos + 5);
  pdf.text(`Booking Ref: ${data.bookingRef}`, margin, yPos + 10);
  
  // Price card (right side)
  const cardX = pageWidth - margin - 50;
  const cardY = pageHeight / 2 - 40;
  pdf.setFillColor(255, 255, 255);
  pdf.roundedRect(cardX, cardY, 50, 35, 3, 3, 'F');
  pdf.setTextColor(...black);
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`${data.pricing.currency} ${data.pricing.total.toLocaleString()}`, cardX + 5, cardY + 12, { align: 'left' });
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`${data.pricing.currency} ${data.pricing.perPerson.toLocaleString()} per person`, cardX + 5, cardY + 18);
  
  pdf.setFillColor(...orange);
  pdf.roundedRect(cardX + 5, cardY + 23, 40, 8, 2, 2, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Reserve Now', cardX + 25, cardY + 28, { align: 'center' });
  
  // Orange ribbon (triangle)
  pdf.setFillColor(...orange);
  pdf.setDrawColor(...orange);
  const ribbonPath = [
    { x: pageWidth - 30, y: 0 },
    { x: pageWidth, y: 0 },
    { x: pageWidth, y: 30 }
  ];
  pdf.lines([[30, 0], [0, 30], [-30, -30]], pageWidth - 30, 0, [1, 1], 'F');
  
  // ========== PAGE 2: TRIP OVERVIEW ==========
  pdf.addPage();
  yPos = margin;
  
  pdf.setFillColor(...lightGray);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');
  
  // Title
  pdf.setTextColor(...black);
  pdf.setFontSize(22);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Trip Overview', margin, yPos);
  yPos += 15;
  
  // Highlights section
  pdf.setFillColor(255, 255, 255);
  pdf.roundedRect(margin, yPos, contentWidth / 2 - 5, 80, 3, 3, 'F');
  
  let highlightY = yPos + 10;
  pdf.setTextColor(...orange);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Highlights', margin + 5, highlightY);
  highlightY += 8;
  
  pdf.setTextColor(...gray);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  data.summary.highlights.forEach((highlight, idx) => {
    pdf.setFillColor(...orange);
    pdf.circle(margin + 8, highlightY - 2, 1.5, 'F');
    const lines = pdf.splitTextToSize(highlight, contentWidth / 2 - 20);
    pdf.text(lines, margin + 12, highlightY);
    highlightY += 6 * lines.length;
  });
  
  // Investment Summary section
  const summaryX = margin + contentWidth / 2 + 5;
  pdf.setFillColor(255, 255, 255);
  pdf.roundedRect(summaryX, yPos, contentWidth / 2 - 5, 80, 3, 3, 'F');
  
  let summaryY = yPos + 10;
  pdf.setTextColor(...orange);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Investment Summary', summaryX + 5, summaryY);
  summaryY += 10;
  
  pdf.setTextColor(...gray);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Subtotal', summaryX + 5, summaryY);
  pdf.text(`${data.pricing.currency} ${data.pricing.subtotal.toLocaleString()}`, summaryX + contentWidth / 2 - 35, summaryY, { align: 'right' });
  summaryY += 6;
  
  pdf.text('Taxes & Fees', summaryX + 5, summaryY);
  pdf.text(`${data.pricing.currency} ${data.pricing.taxes.toLocaleString()}`, summaryX + contentWidth / 2 - 35, summaryY, { align: 'right' });
  summaryY += 6;
  
  if (data.pricing.discount > 0) {
    pdf.setTextColor(...red);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Discount', summaryX + 5, summaryY);
    pdf.text(`-${data.pricing.currency} ${data.pricing.discount.toLocaleString()}`, summaryX + contentWidth / 2 - 35, summaryY, { align: 'right' });
    summaryY += 8;
  }
  
  pdf.setDrawColor(...gray);
  pdf.setLineWidth(0.5);
  pdf.line(summaryX + 5, summaryY - 2, summaryX + contentWidth / 2 - 10, summaryY - 2);
  
  summaryY += 4;
  pdf.setTextColor(...black);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Total', summaryX + 5, summaryY);
  pdf.text(`${data.pricing.currency} ${data.pricing.total.toLocaleString()}`, summaryX + contentWidth / 2 - 35, summaryY, { align: 'right' });
  
  summaryY += 10;
  pdf.setFillColor(255, 245, 235);
  pdf.setDrawColor(...orange);
  pdf.setLineWidth(1);
  pdf.roundedRect(summaryX + 5, summaryY, contentWidth / 2 - 20, 15, 2, 2, 'FD');
  
  pdf.setTextColor(...gray);
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Amount Due Now', summaryX + 10, summaryY + 5);
  pdf.setTextColor(...orange);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`${data.pricing.currency} ${data.pricing.depositDue.toLocaleString()}`, summaryX + 10, summaryY + 12);
  
  yPos += 90;
  
  // ========== DETAILED ITINERARY ==========
  checkPageBreak(20);
  pdf.setTextColor(...black);
  pdf.setFontSize(22);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Detailed Itinerary', margin, yPos);
  yPos += 12;
  
  data.days.forEach((day, dayIdx) => {
    checkPageBreak(30);
    
    // Day header
    pdf.setFillColor(255, 245, 235);
    pdf.roundedRect(margin, yPos, 40, 30, 2, 2, 'F');
    pdf.setDrawColor(...orange);
    pdf.setLineWidth(2);
    pdf.line(margin, yPos, margin, yPos + 30);
    
    pdf.setTextColor(...orange);
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Day ${day.dayNumber}`, margin + 5, yPos + 10);
    
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');
    pdf.text(day.date, margin + 5, yPos + 17);
    
    pdf.setFontSize(9);
    pdf.setTextColor(...gray);
    pdf.text(day.location, margin + 5, yPos + 23);
    
    // Activities
    let activityY = yPos;
    day.activities.forEach((activity, actIdx) => {
      checkPageBreak(25);
      
      const actX = margin + 45;
      const actWidth = contentWidth - 45;
      
      // Activity card
      const borderColor = activity.type === 'included' ? orange : red;
      pdf.setDrawColor(...borderColor);
      pdf.setLineWidth(0.8);
      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(actX, activityY, actWidth, 20, 2, 2, 'FD');
      
      // Time
      pdf.setFillColor(255, 245, 235);
      pdf.circle(actX + 5, activityY + 5, 3, 'F');
      pdf.setTextColor(...orange);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.text(activity.time, actX + 10, activityY + 6);
      
      // Title
      pdf.setTextColor(...black);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text(activity.title, actX + 10, activityY + 12);
      
      // Description
      pdf.setTextColor(...gray);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      const descLines = pdf.splitTextToSize(activity.description, actWidth - 20);
      pdf.text(descLines.slice(0, 1), actX + 10, activityY + 17);
      
      // Badge
      const badgeFillColor = activity.type === 'included' ? [255, 245, 235] : [255, 220, 220];
      const badgeTextColor = activity.type === 'included' ? orange : red;
      pdf.setFillColor(...badgeFillColor);
      pdf.roundedRect(actX + actWidth - 25, activityY + 3, 20, 5, 1, 1, 'F');
      pdf.setTextColor(...badgeTextColor);
      pdf.setFontSize(7);
      pdf.setFont('helvetica', 'bold');
      pdf.text(activity.type === 'included' ? 'Included' : 'Optional', actX + actWidth - 15, activityY + 6.5, { align: 'center' });
      
      activityY += 23;
    });
    
    yPos = activityY + 10;
  });
  
  // ========== COST BREAKDOWN ==========
  pdf.addPage();
  yPos = margin;
  
  pdf.setFillColor(255, 255, 255);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');
  
  pdf.setTextColor(...black);
  pdf.setFontSize(22);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Investment Breakdown', margin, yPos);
  yPos += 12;
  
  // Create table
  const tableData = data.costBreakdown.map(item => [
    item.item,
    item.qty.toString(),
    `${data.pricing.currency} ${item.unitPrice.toLocaleString()}`,
    `${data.pricing.currency} ${item.total.toLocaleString()}`
  ]);
  
  pdf.autoTable({
    startY: yPos,
    head: [['Item', 'Qty', 'Unit Price', 'Total']],
    body: tableData,
    foot: [
      ['', '', 'Subtotal', `${data.pricing.currency} ${data.pricing.subtotal.toLocaleString()}`],
      ['', '', 'Taxes & Fees', `${data.pricing.currency} ${data.pricing.taxes.toLocaleString()}`],
      ...(data.pricing.discount > 0 ? [['', '', 'Discount', `-${data.pricing.currency} ${data.pricing.discount.toLocaleString()}`]] : []),
      ['', '', 'Grand Total', `${data.pricing.currency} ${data.pricing.total.toLocaleString()}`]
    ],
    headStyles: {
      fillColor: orange,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10
    },
    footStyles: {
      fillColor: lightGray,
      textColor: black,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 9,
      cellPadding: 3
    },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { halign: 'center', cellWidth: 20 },
      2: { halign: 'right', cellWidth: 40 },
      3: { halign: 'right', cellWidth: 40 }
    },
    margin: { left: margin, right: margin }
  });
  
  yPos = pdf.lastAutoTable.finalY + 10;
  
  // Deposit box
  checkPageBreak(30);
  pdf.setFillColor(255, 245, 235);
  pdf.setDrawColor(...orange);
  pdf.setLineWidth(1.5);
  pdf.roundedRect(margin, yPos, contentWidth, 25, 3, 3, 'FD');
  
  pdf.setTextColor(...gray);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Deposit Required to Confirm', margin + 10, yPos + 10);
  
  pdf.setTextColor(...orange);
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`${data.pricing.currency} ${data.pricing.depositDue.toLocaleString()}`, margin + 10, yPos + 20);
  
  yPos += 35;
  
  // ========== TESTIMONIALS ==========
  checkPageBreak(60);
  pdf.setTextColor(...black);
  pdf.setFontSize(22);
  pdf.setFont('helvetica', 'bold');
  pdf.text('What Our Travelers Say', pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;
  
  data.testimonials.forEach((testimonial, idx) => {
    checkPageBreak(20);
    
    const testX = margin + (idx % 3) * (contentWidth / 3);
    const testWidth = contentWidth / 3 - 5;
    
    if (idx % 3 === 0 && idx > 0) {
      yPos += 25;
    }
    
    const startY = idx < 3 ? yPos : yPos;
    
    pdf.setFillColor(255, 255, 255);
    pdf.roundedRect(testX, startY, testWidth, 22, 2, 2, 'F');
    
    // Stars
    pdf.setTextColor(...orange);
    pdf.setFontSize(10);
    pdf.text('★'.repeat(testimonial.rating), testX + 3, startY + 6);
    
    // Text
    pdf.setTextColor(...gray);
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'italic');
    const testLines = pdf.splitTextToSize(`"${testimonial.text}"`, testWidth - 6);
    pdf.text(testLines.slice(0, 2), testX + 3, startY + 11);
    
    // Name
    pdf.setFont('helvetica', 'bold');
    pdf.text(`— ${testimonial.name}`, testX + 3, startY + 19);
  });
  
  yPos += 30;
  
  // ========== CONTACT PAGE ==========
  pdf.addPage();
  yPos = 80;
  
  pdf.setFillColor(...orange);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(26);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Ready to Begin Your Journey?', pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;
  
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'normal');
  pdf.text("Let's make this trip a reality", pageWidth / 2, yPos, { align: 'center' });
  yPos += 25;
  
  pdf.setFontSize(11);
  pdf.text('Your Travel Expert', pageWidth / 2, yPos, { align: 'center' });
  yPos += 8;
  
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text(data.salesperson.name, pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;
  
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text(data.salesperson.phone, pageWidth / 2, yPos, { align: 'center' });
  yPos += 7;
  pdf.text(data.salesperson.email, pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;
  
  pdf.setFontSize(8);
  pdf.text('✓ 1200+ Successful Trips | ✓ 24/7 Support | ✓ Flexible Cancellation', pageWidth / 2, yPos, { align: 'center' });
  yPos += 6;
  pdf.text(`Booking Reference: ${data.bookingRef}`, pageWidth / 2, yPos, { align: 'center' });
  
  return pdf;
};
