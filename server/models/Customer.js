import mongoose from "mongoose";

const MeasurementSchema = new mongoose.Schema(
  {
    garmentType: { type: String, required: true },
    measurements: { type: Object, required: true },
    notes: { type: String }
  },
  { timestamps: true }
);

const CustomerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, index: true },
    address: { type: String },
    latestSlipNumber: { type: Number },
    measurementsHistory: [MeasurementSchema]
  },
  { timestamps: true }
);

export const Customer = mongoose.model("Customer", CustomerSchema);

