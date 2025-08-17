import React, { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ITEM_LABELS = {
  item1: "DV",
  item2: "BC",
  item3: "COAC",
  item4: "DC",
  item5: "SAB",
  item6: "PPS",
  item7: "NRV",
  item8: "IC",
  item9: "APM",
  item10: "LSD",
  item11: "PRV",
  item12: "DCV",
  item13: "HB",
};

const DataTable = ({ data, fetchData }) => {
  const [selectedRow, setSelectedRow] = useState(null);

  // Close modal on ESC
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setSelectedRow(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleViewItems = (row) => {
    if (row && typeof row === 'object') {
      setSelectedRow(row);
    }
  };

  const formatDate = (iso) => {
    try {
      return iso ? new Date(iso).toLocaleString() : "-";
    } catch {
      return iso;
    }
  };

  const generatePDF = async () => {
    if (!selectedRow) return;
    
    const modalContent = document.querySelector(".modal-box");
    if (!modalContent) return;
    
    try {
      const canvas = await html2canvas(modalContent, {
        scale: 2,
        useCORS: true,
        logging: false,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
      });
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`wagon_${selectedRow.wagonNo || 'details'}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error("Failed to generate PDF");
    }
  };

  return (
    <>
      <ToastContainer 
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      
      <div className="table-container">
        {data.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Wagon No</th>
                <th>Type</th>
                <th>POH/ROH</th>
                <th>Items</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item._id || Math.random()}>
                  <td>{item.wagonNo ?? "-"}</td>
                  <td>{item.type ?? "-"}</td>
                  <td>{item.repairType ?? "-"}</td>
                  <td>
                    <button
                      className="eye-btn"
                      onClick={() => handleViewItems(item)}
                    >
                      👁️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="no-data">No data available</p>
        )}
      </div>

      {/* Modal */}
      {selectedRow && (
        <div className="modal-overlay" onClick={() => setSelectedRow(null)}>
          <div
            className="modal-box"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modalTitle"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="modalTitle">Items — Wagon {selectedRow.wagonNo ?? "N/A"}</h3>
              <button
                className="modal-close"
                aria-label="Close"
                onClick={() => setSelectedRow(null)}
              >
                ×
              </button>
            </div>

            <div className="modal-meta">
              <span><strong>Type:</strong> {selectedRow.type ?? "-"}</span>
              <span><strong>Repair:</strong> {selectedRow.repairType ?? "-"}</span>
              <span><strong>Created:</strong> {formatDate(selectedRow.createdAt)}</span>
            </div>

            <div className="items-grid">
              {Object.entries(ITEM_LABELS).map(([key, label]) => (
                <div className="item-row" key={key}>
                  <div className="item-label">{label}</div>
                  <div className="item-value">{selectedRow[key] ?? "-"}</div>
                </div>
              ))}
            </div>

            <div className="modal-footer">
              <button 
                className="btn btn-download"
                onClick={generatePDF}
                aria-label="Download as PDF"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                Download
              </button>
              <button className="btn" onClick={() => setSelectedRow(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DataTable;