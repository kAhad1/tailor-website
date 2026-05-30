import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// items: array of { garmentType, measurements, notes }
export const generateMeasurementSlipPdf = ({ slipNumber, customer, items }) => {
  const outputDir = process.env.PDF_OUTPUT_DIR || "./pdfs";
  ensureDir(outputDir);

  const filename = `measurement-slip-${slipNumber}.pdf`;
  const filePath = path.join(outputDir, filename);

  const doc = new PDFDocument();
  doc.pipe(fs.createWriteStream(filePath));

  doc.fontSize(20).text("Tailoring Measurement Slip", { align: "center" }).moveDown();
  doc.fontSize(12).text(`Slip No: ${slipNumber}`);
  doc.text(`Customer: ${customer.name}`);
  doc.text(`Phone: ${customer.phone}`);
  if (customer.address) doc.text(`Address: ${customer.address}`);
  items.forEach((item, index) => {
    if (index > 0) {
      doc.moveDown();
      doc.moveDown();
    }
    doc.fontSize(13).text(`Garment: ${item.garmentType}`, { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(12).text("Measurements (inches):");
    Object.entries(item.measurements || {}).forEach(([key, value]) => {
      const safeValue = value !== undefined && value !== null ? value : "";
      doc.text(`- ${key}: ${safeValue} in`);
    });
    if (item.notes) {
      doc.moveDown(0.3);
      doc.text("Notes:");
      doc.text(item.notes);
    }
  });

  doc.end();
  return filePath;
};

// items: array of { garmentType, quantity, pricePerSuit, lineTotal, notes }
export const generateBillPdf = ({ slipNumber, customer, items, totalAmount }) => {
  const outputDir = process.env.PDF_OUTPUT_DIR || "./pdfs";
  ensureDir(outputDir);

  const filename = `bill-${slipNumber}.pdf`;
  const filePath = path.join(outputDir, filename);

  const doc = new PDFDocument();
  doc.pipe(fs.createWriteStream(filePath));

  doc.fontSize(20).text("Tailoring Bill", { align: "center" }).moveDown();
  doc.fontSize(12).text(`Slip No: ${slipNumber}`);
  doc.text(`Customer: ${customer.name}`);
  doc.text(`Phone: ${customer.phone}`);
  doc.moveDown();

  doc.fontSize(13).text("Items:", { underline: true });
  doc.moveDown(0.5);

  items.forEach((item, index) => {
    if (index > 0) {
      doc.moveDown(0.5);
    }
    doc.fontSize(12).text(
      `${item.garmentType} — Qty: ${item.quantity}, Price: ${item.pricePerSuit} PKR, Line total: ${item.lineTotal} PKR`
    );
    if (item.notes) {
      doc.fontSize(11).text(`Notes: ${item.notes}`);
    }
  });

  doc.moveDown();
  doc.fontSize(13).text(`Grand Total: ${totalAmount} PKR`, { underline: true });
  doc.moveDown();
  doc.text("Thank you for your business!");

  doc.end();
  return filePath;
};

