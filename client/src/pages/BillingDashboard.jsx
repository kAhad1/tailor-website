import React, { useState } from "react";
import api from "../api";
import MeasurementForm from "../components/MeasurementForm";

const emptyItem = () => ({
  garmentType: "shalwar_kameez",
  quantity: 1,
  pricePerSuit: 0,
  measurements: {},
  notes: ""
});

const BillingDashboard = () => {
  const [customer, setCustomer] = useState({
    customerName: "",
    phone: "",
    address: "",
    deliveryDate: ""
  });
  const [items, setItems] = useState([emptyItem()]);
  const [status, setStatus] = useState("");
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState({ name: "", phone: "" });
  const [results, setResults] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const recomputeTotal = (nextItems) => {
    const sum = nextItems.reduce(
      (acc, it) => acc + (Number(it.quantity) || 0) * (Number(it.pricePerSuit) || 0),
      0
    );
    setTotal(sum);
  };

  const updateItem = (index, patch) => {
    setItems((prev) => {
      const next = prev.map((it, i) => (i === index ? { ...it, ...patch } : it));
      recomputeTotal(next);
      return next;
    });
  };

  const addItem = () => {
    setItems((prev) => {
      const next = [...prev, emptyItem()];
      recomputeTotal(next);
      return next;
    });
  };

  const removeItem = (index) => {
    setItems((prev) => {
      if (prev.length === 1) return prev;
      const next = prev.filter((_, i) => i !== index);
      recomputeTotal(next);
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");

    if (!customer.customerName || !customer.phone) {
      setStatus("Customer name and phone are required.");
      return;
    }
    if (!/^\d{10,15}$/.test(customer.phone)) {
      setStatus("Phone should be 10–15 digits.");
      return;
    }

    if (!items.length) {
      setStatus("At least one garment is required.");
      return;
    }

    for (const it of items) {
      if (!it.garmentType) {
        setStatus("Each item must have a garment type.");
        return;
      }
      if (!Object.keys(it.measurements || {}).length) {
        setStatus("Each item must have measurements.");
        return;
      }
      if (it.pricePerSuit === "" || Number.isNaN(Number(it.pricePerSuit))) {
        setStatus("Each item must have a valid price per suit.");
        return;
      }
    }

    try {
      const payload = {
        customerName: customer.customerName,
        phone: customer.phone,
        address: customer.address,
        deliveryDate: customer.deliveryDate,
        items: items.map((it) => ({
          garmentType: it.garmentType,
          quantity: Number(it.quantity) || 1,
          pricePerSuit: Number(it.pricePerSuit) || 0,
          measurements: it.measurements,
          notes: it.notes
        }))
      };
      const res = await api.post("/orders", payload);
      const order = res.data.order;
      setStatus(`Order created. Slip No: ${order.slipNumber}, Total: ${order.totalAmount}. PDFs saved on server.`);
    } catch (err) {
      console.error(err);
      setStatus(err.response?.data?.message || "Failed to create order.");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a, #1f2937)",
        padding: "2rem 1rem",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1100,
          background: "#ffffff",
          borderRadius: 16,
          padding: "1.75rem 2rem",
          boxShadow: "0 18px 45px rgba(15,23,42,0.35)"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginBottom: "1.25rem"
          }}
        >
          <div>
            <h1 style={{ fontSize: "1.6rem", fontWeight: 700, marginBottom: "0.15rem" }}>
              Billing & Order Creation
            </h1>
            <p style={{ fontSize: "0.9rem", color: "#6b7280" }}>
              Create a single slip for multiple garments with different prices.
            </p>
          </div>
          <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
            Total Bill:{" "}
            <span style={{ fontWeight: 700, color: "#111827" }}>
              {total.toLocaleString()} PKR
            </span>
          </div>
        </div>

        {/* Existing customer search */}
        <section
          style={{
            marginBottom: "1.5rem",
            padding: "0.9rem 1rem",
            borderRadius: 12,
            background: "#f9fafb",
            border: "1px solid #e5e7eb"
          }}
        >
          <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Select Existing Customer</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setStatus("");
              setResults([]);
              setSelectedCustomer(null);
              try {
                const res = await api.get("/customers/search", {
                  params: {
                    name: search.name || undefined,
                    phone: search.phone || undefined
                  }
                });
                setResults(res.data);
                if (!res.data.length) setStatus("No matching customers found.");
              } catch {
                setStatus("Customer search failed.");
              }
            }}
            style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.5rem" }}
          >
            <input
              type="text"
              placeholder="Name"
              value={search.name}
              onChange={(e) => setSearch((s) => ({ ...s, name: e.target.value }))}
              style={{ padding: "0.4rem", borderRadius: 4, border: "1px solid #ccc" }}
            />
            <input
              type="tel"
              placeholder="Phone"
              value={search.phone}
              onChange={(e) => setSearch((s) => ({ ...s, phone: e.target.value }))}
              style={{ padding: "0.4rem", borderRadius: 4, border: "1px solid #ccc" }}
            />
            <button
              type="submit"
              style={{
                padding: "0.4rem 1rem",
                borderRadius: 4,
                border: "none",
                background: "#2563eb",
                color: "#fff",
                cursor: "pointer",
                fontWeight: 600
              }}
            >
              Search
            </button>
          </form>
          {results.length > 0 && (
            <div
              style={{
                maxHeight: 180,
                overflowY: "auto",
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                padding: "0.5rem",
                background: "#f9fafb"
              }}
            >
              {results.map((c) => (
                <div
                  key={c._id}
                  onClick={() => {
                    setSelectedCustomer(c);
                    setCustomer((prev) => ({
                      ...prev,
                      customerName: c.name,
                      phone: c.phone,
                      address: c.address || prev.address
                    }));

                    const history = Array.isArray(c.measurementsHistory) ? c.measurementsHistory : [];
                    if (history.length) {
                      // Filter to keep only the LATEST measurement for each garment type
                      const latestMap = new Map();
                      // Traverse backwards to find latest first
                      for (let i = history.length - 1; i >= 0; i--) {
                        const m = history[i];
                        if (!latestMap.has(m.garmentType)) {
                          latestMap.set(m.garmentType, m);
                        }
                      }
                      // Valid garment types order preference (optional, or just use map values)
                      const uniqueItems = Array.from(latestMap.values());

                      const mappedItems = uniqueItems.map((m) => ({
                        garmentType: m.garmentType,
                        quantity: 1,
                        pricePerSuit: 0,
                        measurements: m.measurements || {},
                        notes: m.notes || ""
                      }));
                      setItems(mappedItems);
                      setTotal(0);
                    } else {
                      setItems([emptyItem()]);
                      setTotal(0);
                    }
                  }}
                  style={{
                    padding: "0.45rem 0.6rem",
                    borderRadius: 6,
                    cursor: "pointer",
                    background: selectedCustomer?._id === c._id ? "#e0ecff" : "transparent",
                    transition: "background 0.15s ease",
                    marginBottom: "0.25rem"
                  }}
                >
                  <div style={{ fontWeight: 600 }}>
                    {c.name} ({c.phone})
                  </div>
                  {c.latestSlipNumber && (
                    <div style={{ fontSize: "0.8rem", color: "#4b5563" }}>
                      Last Slip: {c.latestSlipNumber}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "1rem", maxWidth: 900 }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "0.75rem"
            }}
          >
            <div>
              <label>Customer Name</label>
              <input
                type="text"
                value={customer.customerName}
                onChange={(e) =>
                  setCustomer((prev) => ({ ...prev, customerName: e.target.value }))
                }
                required
                style={{ width: "100%", padding: "0.4rem", borderRadius: 4, border: "1px solid #ccc" }}
              />
            </div>
            <div>
              <label>Phone</label>
              <input
                type="tel"
                value={customer.phone}
                onChange={(e) => setCustomer((prev) => ({ ...prev, phone: e.target.value }))}
                required
                style={{ width: "100%", padding: "0.4rem", borderRadius: 4, border: "1px solid #ccc" }}
              />
            </div>
            <div>
              <label>Address</label>
              <input
                type="text"
                value={customer.address}
                onChange={(e) => setCustomer((prev) => ({ ...prev, address: e.target.value }))}
                style={{ width: "100%", padding: "0.4rem", borderRadius: 4, border: "1px solid #ccc" }}
              />
            </div>
            <div>
              <label>Delivery Date</label>
              <input
                type="date"
                value={customer.deliveryDate}
                onChange={(e) =>
                  setCustomer((prev) => ({ ...prev, deliveryDate: e.target.value }))
                }
                style={{ width: "100%", padding: "0.4rem", borderRadius: 4, border: "1px solid #ccc" }}
              />
            </div>
          </div>

          {/* Line items */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {items.map((item, index) => (
              <div
                key={index}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 6,
                  padding: "0.75rem 0.9rem",
                  background: "#f9fafb"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "0.5rem"
                  }}
                >
                  <div style={{ fontWeight: 600 }}>Garment #{index + 1}</div>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#dc2626",
                        cursor: "pointer",
                        fontSize: "0.85rem",
                        fontWeight: 600
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                    gap: "0.75rem",
                    marginBottom: "0.75rem"
                  }}
                >
                  <div>
                    <label>Garment</label>
                    <select
                      value={item.garmentType}
                      onChange={(e) => updateItem(index, { garmentType: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "0.4rem",
                        borderRadius: 4,
                        border: "1px solid #ccc"
                      }}
                    >
                      <option value="shalwar_kameez">Shalwar Kameez</option>
                      <option value="shirt">Shirt</option>
                      <option value="pant">Pant</option>
                      <option value="coat">Coat</option>
                      <option value="waistcoat">Waistcoat</option>
                    </select>
                  </div>
                  <div>
                    <label>No. of Suits</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, { quantity: e.target.value })}
                      required
                      style={{
                        width: "100%",
                        padding: "0.4rem",
                        borderRadius: 4,
                        border: "1px solid #ccc"
                      }}
                    />
                  </div>
                  <div>
                    <label>Price per Suit (PKR)</label>
                    <input
                      type="number"
                      min="0"
                      value={item.pricePerSuit}
                      onChange={(e) => updateItem(index, { pricePerSuit: e.target.value })}
                      required
                      style={{
                        width: "100%",
                        padding: "0.4rem",
                        borderRadius: 4,
                        border: "1px solid #ccc"
                      }}
                    />
                  </div>
                </div>

                <MeasurementForm
                  garmentType={item.garmentType}
                  measurements={item.measurements}
                  onChange={(next) => updateItem(index, { measurements: next })}
                />

                <div style={{ marginTop: "0.75rem" }}>
                  <label>Notes</label>
                  <textarea
                    placeholder="Any special instructions for this garment"
                    value={item.notes}
                    onChange={(e) => updateItem(index, { notes: e.target.value })}
                    rows={2}
                    style={{
                      width: "100%",
                      padding: "0.4rem",
                      borderRadius: 4,
                      border: "1px solid #ccc"
                    }}
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addItem}
              style={{
                alignSelf: "flex-start",
                padding: "0.35rem 0.9rem",
                borderRadius: 4,
                border: "1px dashed #9ca3af",
                background: "transparent",
                cursor: "pointer",
                fontSize: "0.9rem"
              }}
            >
              + Add another garment
            </button>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "0.5rem"
            }}
          >
            <div style={{ fontWeight: 600, fontSize: "1rem" }}>
              Total Bill:{" "}
              <span style={{ fontSize: "1.05rem" }}>{total.toLocaleString()} PKR</span>
            </div>
            <button
              type="submit"
              style={{
                padding: "0.55rem 1.4rem",
                borderRadius: 999,
                border: "none",
                background: "#2563eb",
                color: "#fff",
                cursor: "pointer",
                fontWeight: 600,
                boxShadow: "0 10px 25px rgba(37,99,235,0.35)"
              }}
            >
              Generate Slip & Bill (PDF)
            </button>
          </div>

          {status && (
            <div
              style={{
                marginTop: "0.75rem",
                fontSize: "0.9rem",
                padding: "0.4rem 0.6rem",
                borderRadius: 6,
                background: "#eff6ff",
                color: "#1d4ed8"
              }}
            >
              {status}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default BillingDashboard;

