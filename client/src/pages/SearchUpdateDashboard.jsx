import React, { useState } from "react";
import api from "../api";
import MeasurementForm from "../components/MeasurementForm";

const SearchUpdateDashboard = () => {
  const [query, setQuery] = useState({ name: "", phone: "" });
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [garmentType, setGarmentType] = useState("shalwar_kameez");
  const [measurements, setMeasurements] = useState({});
  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");

  const [editingId, setEditingId] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setStatus("");
    setResults([]);
    setSelected(null);
    setEditingId(null);
    try {
      const res = await api.get("/customers/search", {
        params: {
          name: query.name || undefined,
          phone: query.phone || undefined
        }
      });
      setResults(res.data);
      if (!res.data.length) setStatus("No customers found.");
    } catch {
      setStatus("Search failed.");
    }
  };

  const handleSelect = (cust) => {
    setSelected(cust);
    setGarmentType("shalwar_kameez");
    setMeasurements({});
    setNotes("");
    setStatus("");
    setEditingId(null);
  };

  const handleDeleteCustomer = async () => {
    if (!selected) return;
    const confirmDelete = window.confirm(
      `Delete customer "${selected.name}" and all their orders? This cannot be undone.`
    );
    if (!confirmDelete) return;

    try {
      await api.delete(`/customers/${selected._id}`);
      setStatus("Customer deleted successfully.");
      setSelected(null);
      setEditingId(null);
      setResults((prev) => prev.filter((c) => c._id !== selected._id));
      setMeasurements({});
      setNotes("");
    } catch {
      setStatus("Failed to delete customer.");
    }
  };

  const handleEditMeasurement = (m) => {
    setGarmentType(m.garmentType);
    setMeasurements(m.measurements || {});
    setNotes(m.notes || "");
    setEditingId(m._id);
    setStatus(`Editing ${m.garmentType} (ID: ${m._id})`);

    // Scroll to form
    const formElement = document.getElementById("update-form");
    if (formElement) formElement.scrollIntoView({ behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setGarmentType("shalwar_kameez");
    setMeasurements({});
    setNotes("");
    setStatus("");
  };

  const handleUpdateMeasurements = async (e) => {
    e.preventDefault();
    if (!selected) return;
    if (!garmentType || !Object.keys(measurements).length) {
      setStatus("Select garment and enter measurements.");
      return;
    }

    try {
      const payload = {
        garmentType,
        measurements,
        notes,
        measurementId: editingId || undefined
      };

      const res = await api.put(`/customers/${selected._id}/measurements`, payload);
      setSelected(res.data);
      setStatus(editingId ? "Measurement updated." : "New measurement added.");

      // Reset form
      setEditingId(null);
      setMeasurements({});
      setNotes("");
    } catch {
      setStatus("Failed to update measurements.");
    }
  };

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <h1>Customer Search & Update</h1>
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <form
          onSubmit={handleSearch}
          style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" }}
        >
          <div style={{ flex: 1, minWidth: "200px" }}>
            <label>Name</label>
            <input
              type="text"
              placeholder="Search by name..."
              value={query.name}
              onChange={(e) => setQuery((q) => ({ ...q, name: e.target.value }))}
            />
          </div>
          <div style={{ flex: 1, minWidth: "200px" }}>
            <label>Phone</label>
            <input
              type="tel"
              placeholder="Search by phone..."
              value={query.phone}
              onChange={(e) => setQuery((q) => ({ ...q, phone: e.target.value }))}
            />
          </div>
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>
        {status && <div style={{ marginTop: "1rem", color: "var(--text-light)" }}>{status}</div>}
      </div>

      <div style={{ display: "flex", gap: "2rem", flexDirection: "row", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: "300px" }}>
          <h2 style={{ fontSize: "1.2rem", marginBottom: "1rem" }}>Results</h2>
          <div className="card" style={{ padding: "1rem" }}>
            {results.length === 0 ? (
              <p style={{ color: "var(--text-light)" }}>No results yet.</p>
            ) : (
              <ul style={{ listStyle: "none" }}>
                {results.map((c) => (
                  <li
                    key={c._id}
                    onClick={() => handleSelect(c)}
                    style={{
                      padding: "0.75rem",
                      borderRadius: "8px",
                      border: selected?._id === c._id ? "2px solid var(--primary)" : "1px solid #e5e7eb",
                      marginBottom: "0.5rem",
                      cursor: "pointer",
                      background: selected?._id === c._id ? "#eff6ff" : "#fff",
                      transition: "all 0.2s"
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>
                      {c.name} <span style={{ fontWeight: 400, color: "var(--text-light)" }}>({c.phone})</span>
                    </div>
                    {c.latestSlipNumber && <div style={{ fontSize: "0.85rem", color: "var(--text-light)" }}>Last Slip: {c.latestSlipNumber}</div>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {selected && (
          <div style={{ flex: 1.5, minWidth: "300px" }}>
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <h2 style={{ fontSize: "1.2rem" }}>
                  Measurements for {selected.name}
                </h2>
                <button
                  type="button"
                  onClick={handleDeleteCustomer}
                  className="btn-danger"
                  style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                >
                  Delete Customer
                </button>
              </div>

              {selected.measurementsHistory && selected.measurementsHistory.length > 0 ? (
                <div
                  style={{
                    maxHeight: 300,
                    overflowY: "auto",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "1rem",
                    marginBottom: "2rem",
                    background: "#f9fafb"
                  }}
                >
                  {selected.measurementsHistory
                    .slice()
                    .reverse()
                    .map((m, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: "1rem",
                          borderRadius: "8px",
                          marginBottom: "0.5rem",
                          border: "1px solid #e5e7eb",
                          background: editingId === m._id ? "#f0fdf4" : "#fff",
                          boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                          <div style={{ fontWeight: 600, color: "var(--primary)" }}>
                            {m.garmentType}{" "}
                            <span style={{ fontWeight: 400, fontSize: "0.8rem", color: "var(--text-light)" }}>
                              ({new Date(m.createdAt).toLocaleString()})
                            </span>
                          </div>
                          <button
                            onClick={() => handleEditMeasurement(m)}
                            style={{
                              fontSize: "0.75rem",
                              padding: "4px 8px",
                              cursor: "pointer",
                              background: "var(--bg-body)",
                              color: "var(--text-main)",
                              border: "1px solid #d1d5db",
                              borderRadius: "4px"
                            }}
                          >
                            Edit
                          </button>
                        </div>
                        <ul
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                            gap: "0.5rem",
                            listStyle: "none",
                            fontSize: "0.9rem"
                          }}
                        >
                          {Object.entries(m.measurements || {}).map(([k, v]) => (
                            <li key={k} style={{ background: "#f3f4f6", padding: "4px 8px", borderRadius: "4px" }}>
                              <span style={{ fontWeight: 500 }}>{k}:</span> {v}"
                            </li>
                          ))}
                        </ul>
                        {m.notes && (
                          <div style={{ fontSize: "0.85rem", marginTop: "0.5rem", fontStyle: "italic" }}>
                            <strong>Notes:</strong> {m.notes}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              ) : (
                <div style={{ marginBottom: "2rem", color: "var(--text-light)" }}>No measurements saved yet.</div>
              )}

              <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <h3 style={{ fontSize: "1.1rem" }}>
                    {editingId ? "Update Measurement" : "Add New Measurement"}
                  </h3>
                  {editingId && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      style={{
                        fontSize: "0.85rem",
                        background: "transparent",
                        border: "none",
                        color: "var(--danger)",
                        cursor: "pointer",
                        textDecoration: "underline"
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <form
                  id="update-form"
                  onSubmit={handleUpdateMeasurements}
                  style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
                >
                  <div>
                    <label>Garment Type</label>
                    <select
                      value={garmentType}
                      onChange={(e) => setGarmentType(e.target.value)}
                    >
                      <option value="shalwar_kameez">Shalwar Kameez</option>
                      <option value="shirt">Shirt</option>
                      <option value="pant">Pant</option>
                      <option value="coat">Coat</option>
                      <option value="waistcoat">Waistcoat</option>
                    </select>
                  </div>
                  <MeasurementForm
                    garmentType={garmentType}
                    measurements={measurements}
                    onChange={setMeasurements}
                  />
                  <div>
                    <label>Notes</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{
                      alignSelf: "flex-start",
                      background: editingId ? "var(--accent)" : "var(--secondary)"
                    }}
                  >
                    {editingId ? "Update Measurement" : "Save New Measurement"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchUpdateDashboard;

