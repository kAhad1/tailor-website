import React from "react";

const measurementFieldsByGarment = {
  shalwar_kameez: ["length_kameez", "length_shalwar", "shoulder", "chest", "waist", "sleeve", "collar"],
  shirt: ["length", "shoulder", "chest", "waist", "sleeve", "collar"],
  pant: ["length", "waist", "hip", "thigh", "bottom"],
  coat: ["length", "shoulder", "chest", "waist", "sleeve"],
  waistcoat: ["length", "chest", "waist"]
};

const labelMap = {
  length_kameez: "Kameez Length",
  length_shalwar: "Shalwar Length",
  length: "Length",
  shoulder: "Shoulder",
  chest: "Chest",
  waist: "Waist",
  hip: "Hip",
  thigh: "Thigh",
  bottom: "Bottom",
  sleeve: "Sleeve",
  collar: "Collar"
};

const MeasurementForm = ({ garmentType, measurements, onChange }) => {
  const fields = measurementFieldsByGarment[garmentType] || [];

  const handleChange = (field, value) => {
    onChange({ ...measurements, [field]: value });
  };

  return (
    <div>
      <div style={{ marginBottom: "0.35rem", fontSize: "0.9rem", fontWeight: 600 }}>
        Measurements (inches)
      </div>
      <div
        className="grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "0.75rem"
        }}
      >
        {fields.map((field) => (
          <div key={field} style={{ display: "flex", flexDirection: "column" }}>
            <label style={{ fontSize: "0.85rem", marginBottom: "0.25rem" }}>
              {labelMap[field] || field} (in)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={measurements[field] || ""}
              onChange={(e) => handleChange(field, e.target.value)}
              required
              style={{ padding: "0.4rem 0.5rem", borderRadius: 4, border: "1px solid #ccc" }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MeasurementForm;

