import React, { useState } from 'react';
import "./VideoCertificate.css";
import Certificate from './Certificate';
import { postVideoData } from '../apiService.jsx';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const VideoCertificate = () => {
  const [wagonNumber, setWagonNumber] = useState("");
  const [defectStatus, setDefectStatus] = useState("No");
  const [defectDescription, setDefectDescription] = useState("");
  const [dateOfInspection, setDateOfInspection] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate input
      if (!wagonNumber) {
        toast.error("Please enter a wagon number");
        setIsSubmitting(false);
        return;
      }

      // Validate defect description if defect is found
      if (defectStatus === "Yes" && !defectDescription) {
        toast.error("Please provide defect description when defect is found");
        setIsSubmitting(false);
        return;
      }

      // Validate date format if provided
      let inspectionDate = dateOfInspection;
      if (dateOfInspection) {
        const parsedDate = new Date(dateOfInspection);
        if (isNaN(parsedDate.getTime())) {
          toast.error("Please enter a valid inspection date");
          setIsSubmitting(false);
          return;
        }
        inspectionDate = parsedDate.toISOString();
      }

      const payload = {
        wagonNo: Number(wagonNumber),
        defectStatus: defectStatus,
        ...(defectStatus === "Yes" && { defectDescription }),
        ...(dateOfInspection && { dateOfInspection: inspectionDate })
      };

      const response = await postVideoData(payload);
      
      toast.success(<div>
        <h4>Certificate Saved Successfully!</h4>
        <p>Wagon No: {wagonNumber}</p>
        <p>Status: {defectStatus === "Yes" ? "Defect Found" : "No Defect"}</p>
        {defectStatus === "Yes" && <p>Defect: {defectDescription}</p>}
        {dateOfInspection && <p>Inspection Date: {new Date(dateOfInspection).toLocaleDateString()}</p>}
      </div>, {
        autoClose: 5000,
        closeButton: true,
      });

      // Reset form after successful submission
      setWagonNumber("");
      setDefectStatus("No");
      setDefectDescription("");
      setDateOfInspection("");

    } catch (err) {
      console.error("Error saving data:", err);
      
      let errorMessage = "Failed to save data";
      if (err.response) {
        if (err.response.status === 400) {
          errorMessage = "Invalid data format";
        } else if (err.response.status === 409) {
          errorMessage = "Wagon already exists";
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        }
      }

      toast.error(<div>
        <h4>Error Occurred</h4>
        <p>{errorMessage}</p>
        {err.response?.data?.details && (
          <ul>
            {err.response.data.details.map((detail, i) => (
              <li key={i}>{detail}</li>
            ))}
          </ul>
        )}
      </div>, {
        autoClose: 8000,
      });

    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='vc-container'>
      <div className='vc-form-container'>
        <h2 className='vc-title'>Generate Inspection Certificate</h2>
        <form onSubmit={handleSubmit} className='vc-form'>
          <div className='vc-input-group'>
            <label htmlFor="wagonNumber">Wagon Number</label>
            <input
              id="wagonNumber"
              type="number"
              placeholder='Enter wagon number'
              value={wagonNumber}
              onChange={(e) => setWagonNumber(e.target.value)}
              required
              min="1"
              className={!wagonNumber ? 'vc-input-error' : ''}
            />
          </div>

          <div className='vc-input-group'>
            <label htmlFor="dateOfInspection">Date of Inspection</label>
            <input
              id="dateOfInspection"
              type="date"
              value={dateOfInspection}
              onChange={(e) => setDateOfInspection(e.target.value)}
              className='vc-date-input'
            />
          </div>

          <div className='vc-input-group'>
            <label htmlFor="defectStatus">Defect Status</label>
            <select
              id="defectStatus"
              value={defectStatus}
              onChange={(e) => {
                setDefectStatus(e.target.value);
                if (e.target.value === "No") {
                  setDefectDescription("");
                }
              }}
              className='vc-select'
            >
              <option value="No">No Defect</option>
              <option value="Yes">Defect Found</option>
            </select>
          </div>

          {defectStatus === "Yes" && (
            <div className='vc-input-group'>
              <label htmlFor="defectDescription">Defect Description</label>
              <textarea
                id="defectDescription"
                placeholder='Describe the defect (location, severity, etc.)'
                value={defectDescription}
                onChange={(e) => setDefectDescription(e.target.value)}
                required
                rows={4}
                className={!defectDescription ? 'vc-input-error' : ''}
              />
            </div>
          )}

          <button 
            type="submit" 
            className='vc-submit-btn'
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="vc-spinner"></span>
                Processing...
              </>
            ) : (
              "Generate Certificate"
            )}
          </button>
        </form>
      </div>

      <div className='vc-certificate-preview'>
        <Certificate 
          wagonNo={wagonNumber || "WAGON-XXXX"} 
          defect={defectStatus} 
          defectDescription={defectDescription}
          dateOfInspection={dateOfInspection}
        />
      </div>
    </div>
  );
};

export default VideoCertificate;