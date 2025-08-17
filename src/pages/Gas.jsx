import React, { useEffect, useState } from "react";
import "./Gas.css";
import { toast } from "react-toastify";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import autoTable from "jspdf-autotable";

ChartJS.register(ArcElement, Tooltip, Legend);

const API_URL = "https://railbackend-ochre.vercel.app/api/gas";

const Gas = () => {
  const [gasType, setGasType] = useState("");
  const [quantity, setQuantity] = useState("");
  const [date, setDate] = useState("");
  const [gasList, setGasList] = useState([]);
  const [filterGasType, setFilterGasType] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [editId, setEditId] = useState(null);

  // Fetch all gas data
  const fetchGasData = async () => {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Failed to fetch gas data");
      const data = await res.json();
      setGasList(data.data || data);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    fetchGasData();
  }, []);

  // Calculate statistics
  const gasStats = gasList.reduce(
    (acc, item) => {
      if (item.gasType === "O2") {
        acc.o2Count++;
        acc.o2Total += Number(item.quantity) || 0;
      } else if (item.gasType === "LPG") {
        acc.lpgCount++;
        acc.lpgTotal += Number(item.quantity) || 0;
      }
      return acc;
    },
    { o2Count: 0, lpgCount: 0, o2Total: 0, lpgTotal: 0 }
  );

  // Chart data
  const chartData = {
    labels: ["O2", "LPG"],
    datasets: [
      {
        data: [gasStats.o2Count, gasStats.lpgCount],
        backgroundColor: ["#36A2EB", "#FF6384"],
        hoverBackgroundColor: ["#36A2EB", "#FF6384"],
      },
    ],
  };

  // Generate PDF Report
  const generatePDF = () => {
    const doc = new jsPDF();
    
    // Title and date
    doc.setFontSize(18);
    doc.text("Gas Consumption Report", 105, 15, { align: "center" });
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 22, { align: "center" });
    
    // Prepare data for the table
    const tableData = gasList
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(item => [
        item.gasType,
        item.quantity,
        new Date(item.date).toLocaleDateString()
      ]);
    
    // AutoTable configuration
    autoTable(doc, {
      startY: 30,
      head: [['Gas Type', 'Quantity', 'Date']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      },
      margin: { top: 30 },
      styles: { fontSize: 10 },
      pageBreak: 'auto'
    });
    
    doc.save(`gas_consumption_report_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  // Submit (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let res;
      if (editId) {
        res = await fetch(`${API_URL}/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gasType, quantity, date }),
        });
      } else {
        res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gasType, quantity, date }),
        });
      }

      if (!res.ok) throw new Error("Operation failed");
      toast.success(editId ? "Gas entry updated ✅" : "Gas entry added ✅");
      resetForm();
      fetchGasData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const resetForm = () => {
    setGasType("");
    setQuantity("");
    setDate("");
    setEditId(null);
  };

  // Delete Entry
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this entry?")) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete entry");
      toast.success("Gas entry deleted 🗑️");
      fetchGasData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Edit Entry
  const handleEdit = (item) => {
    setGasType(item.gasType);
    setQuantity(item.quantity);
    setDate(item.date?.split("T")[0] || "");
    setEditId(item._id);
  };

  // Apply filters
  const filteredGasList = gasList.filter((item) => {
    const matchesGasType = filterGasType ? item.gasType === filterGasType : true;
    const matchesDate = filterDate
      ? new Date(item.date).toISOString().split("T")[0] === filterDate
      : true;
    return matchesGasType && matchesDate;
  });

  return (
    <div className="gas-page-container">
      <div className="gas-header-section">
        <h3 className="gas-page-title">{editId ? "Edit Gas Entry" : "Gas Consumption Dashboard"}</h3>
        <button onClick={generatePDF} className="gas-pdf-btn">
          Generate PDF Report
        </button>
      </div>

      <div className="gas-dashboard-grid">
        {/* Statistics Panel */}
        <div className="gas-stats-panel">
          <h4 className="gas-panel-title">Gas Consumption Statistics</h4>
          <div className="gas-stats-grid">
            <div className="gas-stat-card">
              <h5>O2 Entries</h5>
              <p className="gas-stat-value">{gasStats.o2Count}</p>
              <p className="gas-stat-sub">Total: {gasStats.o2Total} units</p>
            </div>
            <div className="gas-stat-card">
              <h5>LPG Entries</h5>
              <p className="gas-stat-value">{gasStats.lpgCount}</p>
              <p className="gas-stat-sub">Total: {gasStats.lpgTotal} units</p>
            </div>
            <div className="gas-chart-container">
              <Pie data={chartData} />
            </div>
          </div>
        </div>

        {/* Form Panel */}
        <div className="gas-form-panel">
          <form onSubmit={handleSubmit} className="gas-data-form">
            <div className="gas-input-group">
              <select
                value={gasType}
                onChange={(e) => setGasType(e.target.value)}
                required
                className="gas-form-input"
              >
                <option value="">Select Gas Type</option>
                <option value="O2">O2</option>
                <option value="LPG">LPG</option>
              </select>

              <input
                type="number"
                placeholder="Quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                min="1"
                className="gas-form-input"
              />

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="gas-form-input"
              />
            </div>
            <div className="gas-form-actions">
              <button type="submit" className="gas-submit-btn">
                {editId ? "Update" : "Submit"}
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="gas-reset-btn"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Filters */}
          <div className="gas-filters">
            <select
              value={filterGasType}
              onChange={(e) => setFilterGasType(e.target.value)}
              className="gas-form-input"
            >
              <option value="">Filter by Gas Type</option>
              <option value="O2">O2</option>
              <option value="LPG">LPG</option>
            </select>

            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="gas-form-input"
            />

            <button
              onClick={() => {
                setFilterGasType("");
                setFilterDate("");
              }}
              className="gas-reset-btn"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Data List */}
      <div className="gas-data-section">
        <h4 className="gas-panel-title">Gas Consumption Records</h4>
        <div className="gas-records-list">
          {filteredGasList.length > 0 ? (
            filteredGasList.map((item) => (
              <div key={item._id} className="gas-record-card">
                <p><strong>Gas:</strong> {item.gasType}</p>
                <p><strong>Quantity:</strong> {item.quantity}</p>
                <p><strong>Date:</strong> {new Date(item.date).toLocaleDateString()}</p>
                <div className="gas-record-actions">
                  <button onClick={() => handleEdit(item)} className="gas-edit-btn">
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(item._id)} 
                    className="gas-delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="gas-no-data">No records found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Gas;