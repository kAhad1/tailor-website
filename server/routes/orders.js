import express from "express";
import { Order } from "../models/Order.js";
import { Customer } from "../models/Customer.js";
import { authMiddleware } from "../middleware/auth.js";
import { generateMeasurementSlipPdf, generateBillPdf } from "../utils/pdfGenerator.js";

const router = express.Router();

const getNextSlipNumber = async () => {
  const lastOrder = await Order.findOne().sort({ slipNumber: -1 });
  return lastOrder ? lastOrder.slipNumber + 1 : 1;
};

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { customerName, phone, address, items, deliveryDate } = req.body;

    if (!customerName || !phone || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    // Validate and normalise items
    const normalisedItems = [];
    let totalAmount = 0;
    for (const rawItem of items) {
      const { garmentType, measurements, notes, quantity, pricePerSuit } = rawItem || {};
      if (!garmentType || !measurements || pricePerSuit == null) {
        return res
          .status(400)
          .json({ message: "Each item requires garmentType, measurements and pricePerSuit" });
      }
      const qty = quantity && Number(quantity) > 0 ? Number(quantity) : 1;
      const price = Number(pricePerSuit);
      const lineTotal = qty * price;
      totalAmount += lineTotal;
      normalisedItems.push({
        garmentType,
        measurements,
        notes,
        quantity: qty,
        pricePerSuit: price,
        lineTotal
      });
    }

    let customer = await Customer.findOne({ phone });
    if (!customer) {
      customer = new Customer({
        name: customerName,
        phone,
        address,
        measurementsHistory: normalisedItems.map((it) => ({
          garmentType: it.garmentType,
          measurements: it.measurements,
          notes: it.notes
        }))
      });
    } else {
      customer.name = customerName;
      customer.address = address ?? customer.address;

      // Add new items only if they don't already exist
      normalisedItems.forEach((newItem) => {
        const exists = customer.measurementsHistory.some((existingItem) => {
          if (existingItem.garmentType !== newItem.garmentType) return false;

          const existingMeasurements = existingItem.measurements || {};
          const newMeasurements = newItem.measurements || {};

          const existingKeys = Object.keys(existingMeasurements).sort();
          const newKeys = Object.keys(newMeasurements).sort();

          if (existingKeys.length !== newKeys.length) return false;

          return existingKeys.every(key =>
            existingMeasurements[key] === newMeasurements[key]
          );
        });

        if (!exists) {
          customer.measurementsHistory.push({
            garmentType: newItem.garmentType,
            measurements: newItem.measurements,
            notes: newItem.notes
          });
        }
      });
    }
    let savedOrder = null;
    let retries = 0;
    const MAX_RETRIES = 5;

    while (retries < MAX_RETRIES) {
      try {
        const slipNumber = await getNextSlipNumber();

        // Update customer with the allocated slip number
        customer.latestSlipNumber = slipNumber;
        await customer.save();

        const measurementPdfPath = generateMeasurementSlipPdf({
          slipNumber,
          customer,
          items: normalisedItems
        });

        const billPdfPath = generateBillPdf({
          slipNumber,
          customer,
          items: normalisedItems,
          totalAmount
        });

        const order = new Order({
          slipNumber,
          customer: customer._id,
          items: normalisedItems,
          totalAmount,
          deliveryDate,
          measurementPdfPath,
          billPdfPath
        });

        await order.save();
        savedOrder = order;

        // If we get here, it succeeded
        break;

      } catch (saveErr) {
        // Check for duplicate key error on slipNumber (E11000)
        if (saveErr.code === 11000 && saveErr.keyPattern && saveErr.keyPattern.slipNumber) {
          console.warn(`Slip number collision (attempt ${retries + 1}), retrying...`);
          retries++;
          // Wait a random short time to reduce collision probability
          await new Promise(r => setTimeout(r, Math.random() * 100));
        } else {
          // Other errors should be thrown
          throw saveErr;
        }
      }
    }

    if (!savedOrder) {
      return res.status(500).json({ message: "Failed to generate unique slip number after retries" });
    }

    res.status(201).json({
      order: savedOrder,
      measurementPdfPath: savedOrder.measurementPdfPath,
      billPdfPath: savedOrder.billPdfPath
    });
  } catch (err) {
    console.error("Create order error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/slip/:slipNumber", authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({ slipNumber: req.params.slipNumber }).populate("customer");
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    console.error("Get order error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;

