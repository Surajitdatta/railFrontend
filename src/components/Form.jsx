import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./Form.css";
import { useLocation, useNavigate } from "react-router-dom";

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

const initialFormState = {
  wagonNo: "",
  type: "",
  repairType: "",
  item1: "",
  item2: "",
  item3: "",
  item4: "",
  item5: "",
  item6: "",
  item7: "",
  item8: "",
  item9: "",
  item10: "",
  item11: "",
  item12: "",
  item13: "",
  offerDate: "",
  fitDate: "",
  ntxrFitDate: ""
};

const Form = ({ fetchData }) => {
  const API_URL = "https://railbackend-ochre.vercel.app/api/ntxr";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editId, setEditId] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState(initialFormState);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const submitData = async (payload) => {
    const url = isEdit ? `${API_URL}/${editId}` : API_URL;
    const method = isEdit ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to submit data");
    }

    return await response.json();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate required fields
      if (!formData.wagonNo || !formData.type || !formData.repairType) {
        throw new Error("Wagon No, Type, and Repair Type are required");
      }

      const payload = {
        ...formData,
        wagonNo: Number(formData.wagonNo) || 0,
        offerDate: formData.offerDate ? new Date(formData.offerDate).toISOString() : null,
        fitDate: formData.fitDate ? new Date(formData.fitDate).toISOString() : null,
        ntxrFitDate: formData.ntxrFitDate ? new Date(formData.ntxrFitDate).toISOString() : null,
      };

      await submitData(payload);
      fetchData();
      toast.success(`Data ${isEdit ? 'updated' : 'submitted'} successfully!`);
      
      if (isEdit) {
        navigate("/");
      } else {
        setFormData(initialFormState);
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error(error.message || `Failed to ${isEdit ? 'update' : 'submit'} data`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Initialize edit mode if location state exists
  useEffect(() => {
    if (location.state?.data) {
      const { data } = location.state;
      setIsEdit(true);
      setEditId(data._id);
      
      setFormData({
        wagonNo: data.wagonNo?.toString() || "",
        type: data.type || "",
        repairType: data.repairType || "",
        item1: data.item1 || "",
        item2: data.item2 || "",
        item3: data.item3 || "",
        item4: data.item4 || "",
        item5: data.item5 || "",
        item6: data.item6 || "",
        item7: data.item7 || "",
        item8: data.item8 || "",
        item9: data.item9 || "",
        item10: data.item10 || "",
        item11: data.item11 || "",
        item12: data.item12 || "",
        item13: data.item13 || "",
        offerDate: data.offerDate ? data.offerDate.split("T")[0] : "",
        fitDate: data.fitDate ? data.fitDate.split("T")[0] : "",
        ntxrFitDate: data.ntxrFitDate ? data.ntxrFitDate.split("T")[0] : ""
      });
    }
  }, [location.state]);

  return (
    <div className="form-container">
      <h2>Schedule 1: Stripping and Mounting of Air Brake Components</h2>
      <form className="wagon-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>WAGON NO.</label>
          <input 
            type="number" 
            name="wagonNo" 
            placeholder="Enter Wagon No." 
            onChange={handleChange} 
            value={formData.wagonNo}
            required
          />
        </div>

        <div className="form-group">
          <label>TYPES OF WAGON</label>
          <input 
            type="text" 
            name="type" 
            value={formData.type} 
            placeholder="Enter Type of Wagon" 
            onChange={handleChange} 
            required
          />
        </div>

        <div className="form-group">
          <label>POH/ROH</label>
          <select 
            name="repairType" 
            value={formData.repairType}  
            onChange={handleChange}
            required
          >
            <option value="">Select POH/ROH</option>
            <option value="POH">POH</option>
            <option value="ROH">ROH</option>
          </select>
        </div>

        <div className="form-group">
          <label>OFFER DATE</label>
          <input 
            type="date"
            name="offerDate"
            value={formData.offerDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>FIT DATE</label>
          <input 
            type="date"
            name="fitDate"
            value={formData.fitDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>NTXR FIT DATE</label>
          <input 
            type="date"
            name="ntxrFitDate"
            value={formData.ntxrFitDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-items">
          <label>ITEMS</label>
          <div className="items-container">
            {Object.entries(ITEM_LABELS).map(([key, label]) => (
              <input
                key={key}
                type="text"
                name={key}
                placeholder={`${label}`}
                onChange={handleChange}
                value={formData[key]}
              />
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            className="submit-btn"
            onClick={() => navigate("/")}
          >
            Cancel
          </button><br/><br/>
          <button 
            type="submit" 
            className="submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting 
              ? isEdit ? "Updating..." : "Submitting..." 
              : isEdit 
                ? "Update" 
                : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Form;
