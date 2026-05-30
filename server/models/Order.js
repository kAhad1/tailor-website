import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema(
  {
    garmentType: { type: String, required: true },
    measurements: { type: Object, required: true },
    notes: { type: String },
    quantity: { type: Number, default: 1 },
    pricePerSuit: { type: Number, required: true },
    lineTotal: { type: Number, required: true }
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    slipNumber: { type: Number, required: true, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
    items: { type: [OrderItemSchema], required: true },
    totalAmount: { type: Number, required: true },
    deliveryDate: { type: Date },
    measurementPdfPath: { type: String },
    billPdfPath: { type: String }
  },
  { timestamps: true }
);

export const Order = mongoose.model("Order", OrderSchema);

