import PDFDocument from 'pdfkit';
import nodemailer from 'nodemailer';
import Trip from '../models/Trip.js';
import Itinerary from '../models/Itinerary.js';
import { getDBState } from '../config/db.js';
import { mockDb } from '../services/mockDb.js';

// Helper to generate the PDF layout onto the PDF document stream
const generatePdfStream = (doc, trip, itinerary) => {
  // Title Header
  doc.fillColor('#0EA5E9')
     .fontSize(26)
     .font('Helvetica-Bold')
     .text('AI TRAVEL PLANNER', { align: 'center' });
  
  doc.fillColor('#64748B')
     .fontSize(12)
     .font('Helvetica')
     .text('Your AI-Powered Curated Vacation Schedule', { align: 'center' });
  
  doc.moveDown(2);
  
  // Sub-header box background
  doc.rect(40, 110, 530, 95)
     .fill('#F8FAFC');
  
  // Print Trip Metadata inside box
  doc.fillColor('#1E293B').font('Helvetica-Bold').fontSize(14);
  doc.text(`Vacation to ${trip.destination}`, 50, 120);
  
  doc.font('Helvetica').fontSize(10).fillColor('#475569');
  doc.text(`Starting Point: ${trip.sourceCity}`, 50, 142);
  doc.text(`Style: ${trip.travelStyle.toUpperCase()} | Travelers: ${trip.travelers} traveler(s)`, 50, 156);
  doc.text(`Duration: ${itinerary.duration} Days | Pacing: ${trip.pace}`, 50, 170);
  
  const budgetVal = trip.budget ? `₹${trip.budget}` : 'Not Specified';
  doc.text(`Total Budget: ${budgetVal} | Estimated Total Cost: ₹${itinerary.estimatedTotalCost}`, 50, 184);
  
  doc.moveDown(3);
  
  // Packing List
  if (itinerary.packingList && itinerary.packingList.length > 0) {
    doc.fillColor('#0E9488').font('Helvetica-Bold').fontSize(14).text('Packing Checklist', 40, 220);
    doc.moveDown(0.5);
    
    let packingY = 240;
    doc.font('Helvetica').fontSize(9).fillColor('#334155');
    
    // Print in two columns
    itinerary.packingList.forEach((item, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const xPos = col === 0 ? 40 : 280;
      const yPos = packingY + (row * 16);
      
      doc.text(`[  ]  ${item}`, xPos, yPos);
    });
    
    doc.moveDown(itinerary.packingList.length / 2 + 1);
  }
  
  // Transportation Plans
  if (itinerary.transportationOptions && itinerary.transportationOptions.length > 0) {
    doc.moveDown(2);
    doc.fillColor('#0EA5E9').font('Helvetica-Bold').fontSize(14).text('Suggested Transportation Plans', 40);
    doc.moveDown(0.5);
    
    itinerary.transportationOptions.forEach((opt) => {
      const isSelected = itinerary.selectedTransport && 
        itinerary.selectedTransport.type === opt.type && 
        itinerary.selectedTransport.provider === opt.provider && 
        itinerary.selectedTransport.cost === opt.cost;
      
      let prefix = '[  ]';
      if (isSelected) {
        prefix = '[Selected]';
        doc.fillColor('#10B981').font('Helvetica-Bold').fontSize(9);
      } else {
        doc.fillColor('#475569').font('Helvetica').fontSize(9);
      }
      
      doc.text(`${prefix} ${opt.type.toUpperCase()}: ${opt.provider} - ${opt.details} (₹${opt.cost} | ${opt.duration})`, { indent: 10 });
      doc.moveDown(0.3);
    });
  }
  
  // Day wise schedule
  const startY = doc.y + 20;
  doc.fillColor('#0EA5E9').font('Helvetica-Bold').fontSize(16).text('Daily Schedules & Itinerary', 40, startY);
  doc.moveDown(1);
  
  itinerary.days.forEach((day, index) => {
    // Avoid orphaned day headers
    if (doc.y > 650) {
      doc.addPage();
    }
    
    doc.fillColor('#0D9488')
       .font('Helvetica-Bold')
       .fontSize(12)
       .text(`Day ${day.dayNumber}: ${day.theme}`);
    
    doc.strokeColor('#E2E8F0')
       .lineWidth(1)
       .moveTo(40, doc.y + 4)
       .lineTo(570, doc.y + 4)
       .stroke();
    
    doc.moveDown(0.8);
    
    day.activities.forEach((act) => {
      // Page break calculation
      if (doc.y > 680) {
        doc.addPage();
      }
      
      doc.fillColor('#1E293B').font('Helvetica-Bold').fontSize(10).text(`[${act.timeBlock}]  ${act.title}`);
      
      doc.fillColor('#475569').font('Helvetica').fontSize(9).text(act.description);
      
      const costStr = act.cost > 0 ? `₹${act.cost}` : 'Free';
      doc.fillColor('#0E9488').font('Helvetica-Bold').text(`Category: ${act.category.toUpperCase()} | Cost: ${costStr} | Location: ${act.locationName}`, { indent: 10 });
      doc.moveDown(0.8);
    });
    
    doc.moveDown(1);
  });
  
  // Add Emergency & QR Info footer
  if (doc.y > 700) doc.addPage();
  doc.moveDown(1);
  doc.strokeColor('#E2E8F0').lineWidth(2).moveTo(40, doc.y).lineTo(570, doc.y).stroke();
  doc.moveDown(1);
  doc.fillColor('#E11D48').font('Helvetica-Bold').fontSize(12).text('Emergency Contacts & Safety', 40);
  doc.fillColor('#475569').font('Helvetica').fontSize(9);
  doc.text('Local Police / Emergency services (India): Dial 112 (all-in-one helpline), 100 (Police), 101 (Fire), 102 (Ambulance).');
  doc.text('For travel safety alerts and tourism guidance, visit tourism.gov.in');
  
  doc.end();
};

// @desc    Export itinerary and budget as PDF
// @route   POST /api/export/pdf
// @access  Private
export const exportPdf = async (req, res) => {
  const { tripId } = req.body;
  
  if (!tripId) {
    return res.status(400).json({ success: false, message: 'Trip ID is required' });
  }
  
  try {
    let trip;
    let itinerary;
    
    if (getDBState()) {
      trip = await Trip.findById(tripId);
      itinerary = await Itinerary.findOne({ tripId });
    } else {
      trip = await mockDb.trips.findById(tripId);
      itinerary = await mockDb.itineraries.findOne({ tripId });
    }
    
    if (!trip || !itinerary) {
      return res.status(404).json({ success: false, message: 'Trip planning data not found' });
    }
    
    // Create new PDF doc
    const doc = new PDFDocument({ margin: 40 });
    
    // Stream response
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="itinerary_${trip.destination.replace(/[\s,]+/g, '_')}.pdf"`);
    
    doc.pipe(res);
    generatePdfStream(doc, trip, itinerary);
  } catch (error) {
    console.error('PDF generation error:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Server error generating PDF itinerary' });
    }
  }
};

// @desc    Generate PDF and send via email to signed in user
// @route   POST /api/export/email
// @access  Private
export const emailPdf = async (req, res) => {
  const { tripId } = req.body;
  const userEmail = req.user.email;
  
  if (!tripId) {
    return res.status(400).json({ success: false, message: 'Trip ID is required' });
  }
  
  if (!userEmail) {
    return res.status(400).json({ success: false, message: 'User email is missing' });
  }
  
  try {
    let trip;
    let itinerary;
    
    if (getDBState()) {
      trip = await Trip.findById(tripId);
      itinerary = await Itinerary.findOne({ tripId });
    } else {
      trip = await mockDb.trips.findById(tripId);
      itinerary = await mockDb.itineraries.findOne({ tripId });
    }
    
    if (!trip || !itinerary) {
      return res.status(404).json({ success: false, message: 'Trip planning data not found' });
    }
    
    // Create new PDF doc
    const doc = new PDFDocument({ margin: 40 });
    
    // Collect the stream into a Buffer
    const buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', async () => {
      const pdfBuffer = Buffer.concat(buffers);
      
      // NodeMailer configuration using env variables
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: userEmail,
        subject: `Your AI Travel Plan: Trip to ${trip.destination}`,
        text: `Hi there!\n\nPlease find attached your generated travel itinerary brochure for your trip from ${trip.sourceCity} to ${trip.destination}.\n\nHave a safe and happy journey!\n\nBest regards,\nAI Travel Planner Team`,
        attachments: [
          {
            filename: `itinerary_${trip.destination.replace(/[\s,]+/g, '_')}.pdf`,
            content: pdfBuffer
          }
        ]
      };
      
      try {
        await transporter.sendMail(mailOptions);
        return res.status(200).json({ success: true, message: `Itinerary email successfully sent to ${userEmail}!` });
      } catch (mailError) {
        console.error('Mail sending error:', mailError);
        return res.status(500).json({ success: false, message: `Failed to send email: ${mailError.message}` });
      }
    });
    
    generatePdfStream(doc, trip, itinerary);
  } catch (error) {
    console.error('PDF email error:', error);
    return res.status(500).json({ success: false, message: 'Server error mailing PDF brochure' });
  }
};
