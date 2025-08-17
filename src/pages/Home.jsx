import React, { useEffect, useState, useRef } from 'react';
import "./Home.css";
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { useNavigate } from 'react-router-dom';

const Home = () => {
    const API_URL = "https://railbackend-ochre.vercel.app/api/ntxr";
    const [data, setData] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const modalRef = useRef(null);
    const navigate = useNavigate()

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(API_URL);
            const json = await res.json();
            setData(json);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleView = (item) => {
        setSelectedItem(item);
        document.body.style.overflow = 'hidden';
    };

    const handleClose = () => {
        setSelectedItem(null);
        document.body.style.overflow = 'auto';
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this item?")) {
            try {
                const response = await fetch(`${API_URL}/${id}`, {
                    method: 'DELETE'
                });
                if (response.ok) {
                    fetchData();
                }
            } catch (error) {
                console.error("Error deleting item:", error);
            }
        }
    };

    const handleDownload = async () => {
        if (!selectedItem) return;
        
        try {
            const modalContent = modalRef.current;
            if (!modalContent) return;

            const clone = modalContent.cloneNode(true);
            clone.style.width = '800px';
            clone.style.padding = '20px';
            clone.style.transform = 'none';
            clone.style.position = 'absolute';
            clone.style.left = '-9999px';
            document.body.appendChild(clone);

            const buttons = clone.querySelector('.modal-footer');
            if (buttons) buttons.style.display = 'none';

            const canvas = await html2canvas(clone, {
                scale: 2,
                scrollX: 0,
                scrollY: 0,
                windowWidth: clone.scrollWidth,
                windowHeight: clone.scrollHeight
            });

            document.body.removeChild(clone);

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
            });

            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`wagon_${selectedItem.wagonNo}_details.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF');
        }
    };

    const filteredData = data?.data?.filter(item => 
        item.wagonNo?.toString().includes(searchTerm) ||
        item.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.repairType?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const ITEM_LABELS = {
        wagonNo: "Wagon Number",
        type: "Wagon Type",
        repairType: "Repair Type",
        offerDate: "Offer Date",
        fitDate: "Fit Date",
        ntxrFitDate: "NTXR Fit Date",
        item1: "DV (Distributor Valve)",
        item2: "BC (Brake Cylinder)",
        item3: "COAC (Cut-Out Angle Cock)",
        item4: "DC (Dirt Collector)",
        item5: "SAB (Slide Angle Bracket)",
        item6: "PPS (Pipe Protection Sleeve)",
        item7: "NRV (Non-Return Valve)",
        item8: "IC (Intermediate Cylinder)",
        item9: "APM (Air Pressure Meter)",
        item10: "LSD (Load Sensing Device)",
        item11: "PRV (Pressure Relief Valve)",
        item12: "DCV (Double Check Valve)",
        item13: "HB (Hand Brake)"
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        try {
            return new Date(dateString).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric"
            });
        } catch (error) {
            console.error("Error formatting date:", error);
            return "Invalid date";
        }
    };
    
    const handleEdit = (item) => {
        navigate("/form", {
            state: {
                data: item,
                isEdit: true
            }
        })
    }

    return (
        <div className="home-container">
            <header className="app-header">
                <h1 className="app-title">Railway Wagon Management</h1>
                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Search wagons..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                    <span className="search-icon">🔍</span>
                </div>
            </header>

            <div className="dashboard-summary">
                <div className="summary-card">
                    <h3>Total Wagons</h3>
                    <p className="count">{data.count || 0}</p>
                </div>
                <div className="summary-card">
                    <h3>POH Repairs</h3>
                    <p className="count">
                        {data.data?.filter(item => item.repairType === 'POH').length || 0}
                    </p>
                </div>
                <div className="summary-card">
                    <h3>ROH Repairs</h3>
                    <p className="count">
                        {data.data?.filter(item => item.repairType === 'ROH').length || 0}
                    </p>
                </div>
            </div>

            {isLoading ? (
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading wagon data...</p>
                </div>
            ) : (
                <div className="card-grid">
                    {filteredData?.length > 0 ? (
                        filteredData.map((item) => (
                            <div key={item._id} className="wagon-card">
                                <div className="card-header">
                                    <span className="wagon-icon">🚆</span>
                                    <h3 className="wagon-number" style={{color:"white"}}>Wagon {item.wagonNo}</h3>
                                    <span className={`repair-badge ${item.repairType}`}>
                                        {item.repairType}
                                    </span>
                                </div>
                                <div className="card-body">
                                    <p><span className="info-label">Type:</span> {item.type}</p>
                                    <p>
                                        <span className="info-label">Fit Date:</span> 
                                        {formatDate(item.fitDate)}
                                    </p>
                                </div>
                                <div className="card-footer">
                                    <button 
                                        className="action-btn view-btn"
                                        onClick={() => handleView(item)}
                                    >
                                        View Details
                                    </button>
                                    <button 
                                        className="action-btn delete-btn"
                                        onClick={() => handleDelete(item._id)}
                                    >
                                        Delete
                                    </button>
                                    <button 
                                        className="action-btn edit-btn"
                                        onClick={() => handleEdit(item)}
                                    >
                                        Edit
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="no-results">
                            <p>No wagons found matching your search.</p>
                            <button 
                                className="refresh-btn"
                                onClick={fetchData}
                            >
                                Refresh Data
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Enhanced Modal with PDF Download */}
            {selectedItem && (
                <div className="modal-overlay" onClick={handleClose}>
                    <div 
                        className="modal-container" 
                        onClick={(e) => e.stopPropagation()}
                        ref={modalRef}
                    >
                        <div className="modal-header">
                            <h2>Wagon {selectedItem.wagonNo} Details</h2>
                            <button className="modal-close" onClick={handleClose}>
                                &times;
                            </button>
                        </div>
                        
                        <div className="modal-body">
                            <div className="wagon-meta">
                                <div>
                                    <span className="meta-label">Wagon Type</span>
                                    <span className="meta-value">{selectedItem.type || "N/A"}</span>
                                </div>
                                <div>
                                    <span className="meta-label">Repair Type</span>
                                    <span className="meta-value">{selectedItem.repairType || "N/A"}</span>
                                </div>
                                <div>
                                    <span className="meta-label">Offer Date</span>
                                    <span className="meta-value">
                                        {formatDate(selectedItem.offerDate)}
                                    </span>
                                </div>
                                <div>
                                    <span className="meta-label">Fit Date</span>
                                    <span className="meta-value">
                                        {formatDate(selectedItem.fitDate)}
                                    </span>
                                </div>
                                <div>
                                    <span className="meta-label">NTXR Fit Date</span>
                                    <span className="meta-value">
                                        {formatDate(selectedItem.ntxrFitDate)}
                                    </span>
                                </div>
                            </div>
                            
                            <div className="component-list">
                                <h3>Air Brake Components</h3>
                                <div className="component-grid">
                                    {Object.entries(selectedItem)
                                        .filter(([key]) => key.startsWith('item'))
                                        .map(([key, value]) => (
                                            <div key={key} className="component-item">
                                                <span className="component-label">
                                                    {ITEM_LABELS[key] || key}
                                                </span>
                                                <span className="component-value">
                                                    {value || "Not specified"}
                                                </span>
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>
                        </div>
                        
                        <div className="modal-footer">
                            <button 
                                className="modal-btn download-btn"
                                onClick={handleDownload}
                            >
                                Download PDF
                            </button>
                            <button 
                                className="modal-btn close-btn"
                                onClick={handleClose}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Home;