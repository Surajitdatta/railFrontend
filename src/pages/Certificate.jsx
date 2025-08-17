import React, { useEffect, useState } from "react";
import "./Certificate.css";
import logo from "../Logo/logo.png"; 
import { useNavigate } from "react-router-dom";
import { getVideoData, deleteVideoAPI } from "../apiService";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FiSearch, FiFilter, FiX, FiEye, FiTrash2 } from 'react-icons/fi';

const Certificate = () => {
  const [wagons, setWagons] = useState([]);
  const [filteredWagons, setFilteredWagons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDefect, setFilterDefect] = useState("all");
  const navigate = useNavigate();

  // Date formatting function
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      return new Date(dateString).toLocaleDateString('en-IN', options);
    } catch (error) {
      console.error("Error formatting date:", error);
      return "Invalid date";
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await getVideoData();
        console.log("API Response:", response); // Debug log
        const data = Array.isArray(response.data) ? response.data : 
                    Array.isArray(response) ? response : [];
        setWagons(data);
        setFilteredWagons(data);
        toast.success(`Loaded ${data.length} certificates`);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load certificates");
        toast.error("Failed to load certificates");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    let results = wagons;
    
    // Apply search filter
    if (searchTerm) {
      results = results.filter(wagon => 
        wagon.wagonNo && wagon.wagonNo.toString().toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply defect status filter
    if (filterDefect !== "all") {
      if (filterDefect === "defective") {
        results = results.filter(wagon => 
          wagon.defectStatus && wagon.defectStatus !== "No"
        );
      } else if (filterDefect === "safe") {
        results = results.filter(wagon => 
          wagon.defectStatus && wagon.defectStatus === "No"
        );
      }
    }
    
    setFilteredWagons(results);
  }, [searchTerm, filterDefect, wagons]);

  const handleView = (item) => {
    navigate("/certificate-view", {
      state: {
        data: item,
        isView: true,
      },
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this certificate?")) return;

    try {
      await deleteVideoAPI(id);
      setWagons((prev) => prev.filter((wagon) => wagon._id !== id));
      toast.success("Certificate deleted successfully!");
    } catch (err) {
      console.error("Error deleting certificate:", err);
      toast.error("Failed to delete certificate");
    }
  };

  const resetFilters = () => {
    setSearchTerm("");
    setFilterDefect("all");
  };

  if (loading) return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p>Loading certificates...</p>
    </div>
  );
  
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="certificates-page">
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      
      <div className="certificates-controls">
        <div className="search-container">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by Wagon No..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm("")} className="clear-btn">
              <FiX />
            </button>
          )}
        </div>
        
        <div className="filter-container">
          <FiFilter className="filter-icon" />
          <select
            value={filterDefect}
            onChange={(e) => setFilterDefect(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="defective">With Defects</option>
            <option value="safe">No Defects</option>
          </select>
        </div>
        
        {(searchTerm || filterDefect !== "all") && (
          <button onClick={resetFilters} className="reset-btn">
            Reset Filters
          </button>
        )}
      </div>
      
      <div className="certificates-count">
        Showing {filteredWagons.length} of {wagons.length} certificates
      </div>
      
      <div className="certificates-container">
        {filteredWagons.length > 0 ? (
          filteredWagons.map((wagon) => (
            <div key={wagon._id} className="certificate-card">
              <div className="certificate-header">
                <img src={logo} alt="Company Logo" className="company-logo" />
                <div className="company-details">
                  <h2>Deepak Engineering Works</h2>
                  <p>
                    Add: Maksuspur, Munger-811201, Bihar <br />
                    Email: dewairbrake@gmail.com, deepakengineering_mgr@rediff.com <br />
                    Ph: 8017802478 | RDSO APPROVED OEM
                  </p>
                </div>
              </div>

              <div className="certificate-body">
                <h3>Inspection Certificate</h3>
                <div className="certificate-details">
                  <div className="detail-row">
                    <span className="detail-label">Wagon No:</span>
                    <span className="detail-value">{wagon.wagonNo || "N/A"}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Inspection Date:</span>
                    <span className="detail-value">
                      {formatDate(wagon.dateOfInspection || wagon.createdAt)}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Status:</span>
                    <span className={`status ${wagon.defectStatus === "No" ? 'safe' : 'defective'}`}>
                      {wagon.defectStatus === "No" ? "No Defects Found" : `Defect: ${wagon.defectStatus}`}
                    </span>
                  </div>
                  {wagon.defectStatus !== "No" && wagon.defectDescription && (
                    <div className="detail-row">
                      <span className="detail-label">Description:</span>
                      <span className="detail-value">{wagon.defectDescription}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="certificate-footer">
                <p>Supervisor: Contract Supervisor, DEW</p>
              </div>

              <div className="certificate-actions">
                <button 
                  onClick={() => handleView(wagon)}
                  className="view-btn"
                >
                  <FiEye /> View Details
                </button>
                <button 
                  onClick={() => handleDelete(wagon._id)}
                  className="delete-btn"
                >
                  <FiTrash2 /> Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <h3>No certificates found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Certificate;