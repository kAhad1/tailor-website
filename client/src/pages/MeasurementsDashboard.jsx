import React, { useState } from "react";
import api from "../api";
import MeasurementForm from "../components/MeasurementForm";

const emptyItem = () => ({
  garmentType: "shalwar_kameez",
  measurements: {},
  notes: ""
});

const MeasurementsDashboard = () => {
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: ""
  });
  const [items, setItems] = useState([emptyItem()]);
  const [status, setStatus] = useState("");

  const updateItem = (index, patch) => {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  };

  const addItem = () => {
    setItems((prev) => [...prev, emptyItem()]);
  };

  const removeItem = (index) => {
    setItems((prev) => {
      if (prev.length === 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");
    if (!customer.name || !customer.phone) {
      setStatus("Name and phone are required.");
      return;
    }
    if (!/^\d{10,15}$/.test(customer.phone)) {
      setStatus("Phone should be 10–15 digits.");
      return;
    }
    if (!items.length) {
      setStatus("Add at least one garment.");
      return;
    }
    for (const it of items) {
      if (!it.garmentType) {
        setStatus("Each garment must have a type selected.");
        return;
      }
      if (!Object.keys(it.measurements || {}).length) {
        setStatus("Each garment must have measurements.");
        return;
      }
    }

    try {
      const payload = {
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        items: items.map((it) => ({
          garmentType: it.garmentType,
          measurements: it.measurements,
          notes: it.notes
        }))
      };
      const res = await api.post("/customers", payload);
      setStatus(`Saved measurements for ${res.data.name}.`);
      setItems([emptyItem()]);
    } catch (err) {
      setStatus(err.response?.data?.message || "Failed to save measurements.");
    }
  };

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <h1>Customer Measurements</h1>
      </div>

      <div className="card">
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "1rem"
            }}
          >
            <div>
              <label>Name</label>
              <input
                type="text"
                value={customer.name}
                onChange={(e) => setCustomer((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label>Phone</label>
              <input
                type="tel"
                value={customer.phone}
                onChange={(e) => setCustomer((f) => ({ ...f, phone: e.target.value }))}
                required
              />
            </div>
            <div>
              <label>Address</label>
              <input
                type="text"
                value={customer.address}
                onChange={(e) => setCustomer((f) => ({ ...f, address: e.target.value }))}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {items.map((item, index) => (
              <div
                key={index}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "var(--radius)",
                  padding: "1.5rem",
                  background: "#f8fafc"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "1rem"
                  }}
                >
                  <div style={{ fontWeight: 600, color: "var(--primary)" }}>Garment #{index + 1}</div>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="btn-danger"
                      style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                    gap: "1rem",
                    marginBottom: "1rem"
                  }}
                >
                  <div>
                    <label>Garment Type</label>
                    <select
                      value={item.garmentType}
                      onChange={(e) => updateItem(index, { garmentType: e.target.value })}
                    >
                      <option value="shalwar_kameez">Shalwar Kameez</option>
                      <option value="shirt">Shirt</option>
                      <option value="pant">Pant</option>
                      <option value="coat">Coat</option>
                      <option value="waistcoat">Waistcoat</option>
                    </select>
                  </div>
                </div>

                <MeasurementForm
                  garmentType={item.garmentType}
                  measurements={item.measurements}
                  onChange={(next) => updateItem(index, { measurements: next })}
                />

                <div style={{ marginTop: "1rem" }}>
                  <label>Notes</label>
                  <textarea
                    value={item.notes}
                    onChange={(e) => updateItem(index, { notes: e.target.value })}
                    rows={2}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addItem}
              style={{
                alignSelf: "flex-start",
                background: "transparent",
                color: "var(--primary)",
                border: "1px dashed var(--primary)",
                padding: "8px 16px"
              }}
            >
              + Add another garment
            </button>
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ alignSelf: "flex-start", padding: "12px 24px", fontSize: "1rem" }}
          >
            Save Measurements
          </button>

          {status && <div style={{ marginTop: "0.5rem", color: status.includes("Saved") ? "var(--secondary)" : "var(--danger)", fontWeight: 600 }}>{status}</div>}
        </form>
      </div>
    </div>
  );
};

export default MeasurementsDashboard;

