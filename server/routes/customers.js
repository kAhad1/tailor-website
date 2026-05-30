import express from "express";
import { Customer } from "../models/Customer.js";
import { Order } from "../models/Order.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, phone, address, garmentType, measurements, notes, slipNumber, items } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: "Name and phone are required" });
    }

    let measurementEntries = [];

    // New multi-garment format: items array
    if (Array.isArray(items) && items.length > 0) {
      for (const raw of items) {
        if (!raw || !raw.garmentType || !raw.measurements) {
          return res
            .status(400)
            .json({ message: "Each item requires garmentType and measurements" });
        }
        measurementEntries.push({
          garmentType: raw.garmentType,
          measurements: raw.measurements,
          notes: raw.notes
        });
      }
    } else {
      // Backwards-compatible single-garment format
      if (!garmentType || !measurements) {
        return res
          .status(400)
          .json({ message: "Garment type and measurements are required" });
      }
      measurementEntries.push({ garmentType, measurements, notes });
    }

    let customer = await Customer.findOne({ phone });

    if (!customer) {
      customer = new Customer({
        name,
        phone,
        address,
        latestSlipNumber: slipNumber,
        measurementsHistory: measurementEntries
      });
    } else {
      customer.name = name;
      customer.address = address ?? customer.address;
      customer.latestSlipNumber = slipNumber || customer.latestSlipNumber;

      measurementEntries.forEach((newItem) => {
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
          customer.measurementsHistory.push(newItem);
        }
      });
    }

    await customer.save();
    res.status(201).json(customer);
  } catch (err) {
    console.error("Create customer error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/search", authMiddleware, async (req, res) => {
  try {
    const { name, phone } = req.query;

    const query = {};
    if (name) {
      const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.name = new RegExp(escapedName, "i");
    }
    if (phone) {
      const escapedPhone = phone.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.phone = new RegExp(escapedPhone, "i");
    }

    const customers = await Customer.find(query).sort({ createdAt: -1 }).limit(20);
    res.json(customers);
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    res.json(customer);
  } catch (err) {
    console.error("Get customer error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id/measurements", authMiddleware, async (req, res) => {
  try {
    const { garmentType, measurements, notes } = req.body;
    if (!garmentType || !measurements) {
      return res.status(400).json({ message: "Garment type and measurements required" });
    }

    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });

    const exists = customer.measurementsHistory.some((existingItem) => {
      if (existingItem.garmentType !== garmentType) return false;

      const existingMeasurements = existingItem.measurements || {};
      const newMeasurements = measurements || {};

      const existingKeys = Object.keys(existingMeasurements).sort();
      const newKeys = Object.keys(newMeasurements).sort();

      if (existingKeys.length !== newKeys.length) return false;

      return existingKeys.every(key =>
        existingMeasurements[key] === newMeasurements[key]
      );
    });

    if (!exists) {
      customer.measurementsHistory.push({ garmentType, measurements, notes });
      await customer.save();
    }

    res.json(customer);
  } catch (err) {
    console.error("Update measurements error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete customer and all related orders
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // Remove all orders linked to this customer
    await Order.deleteMany({ customer: customer._id });

    // Remove the customer itself
    await Customer.deleteOne({ _id: customer._id });

    res.json({ message: "Customer and related orders deleted successfully" });
  } catch (err) {
    console.error("Delete customer error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;

