import React, { useRef } from "react";
import { useLocation } from "react-router-dom";
import "./CertificateView.css";
import logo from "../Logo/logo.png";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const CertificateView = () => {
  const location = useLocation();
  const { data } = location.state || {};
  const certificateRef = useRef();
  console.log(location)

  if (!data) {
    return <p style={{ textAlign: "center", marginTop: "50px" }}>No data found</p>;
  }

  const handleDownload = async () => {
    const element = certificateRef.current;
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
    pdf.save(`Certificate_Wagon_${data.wagonNo}.pdf`);
  };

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

  return (
    <div className="cv-wrapper">
      <div className="cv-card" ref={certificateRef}>
        {/* Logo Only Header - Full Width */}
        <div className="cv-logo-container">
          <img src={logo} alt="Company Logo" className="cv-logo-full" />
        </div>

        {/* Certificate Content */}
        <div className="cv-content">
          <div className="cv-to-address">
            <p>To,</p>
            <p>CHIEF WORKSHOP MANAGER,</p>
            <p>C&W WORKSHOP BIKANER (NWR)</p>
          </div>

          <div className="cv-body">
            <p className="cv-salutation">Respected sir,</p>
            
            <p className="cv-intro">
              As per the scope of work details in schedule 3, blockage certification of FP and BP pipes of wagon was carried out using a video scope camera. The inspection was conducted as per the certified guidelines and the findings are summarized below along with the certification.
            </p>

            <table className="cv-inspection-table">
              <thead>
                <tr>
                  <th>SL NO</th>
                  <th>Date of Inspection</th>
                  <th>Wagon No</th>
                  <th>Blockage found (Yes/No)</th>
                  <th>If blockage found, provide details</th>
                  <th>Certification of contractor</th>
                  <th>Signature of contractor</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1</td>
                  <td>{formatDate(data.dateOfInspection || data.createdAt)}</td>
                  <td>{data.wagonNo || "N/A"}</td>
                  <td>{data.defectStatus === "No" ? "No" : "Yes"}</td>
                  <td>{data.defectStatus === "No" ? "N/A" : data.defectDescription || "Not specified"}</td>
                  <td>
                    {data.defectStatus === "No" 
                      ? "No blockage is found inside of pipes" 
                      : "Blockage found and documented"}
                  </td>
                  <td>Surajit Datta</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="cv-footer">
          <p>Date: {formatDate(data.dateOfInspection || data.createdAt)}</p>
          <p>Supervisor: Contract Supervisor, DEW</p>
        </div>
      </div>

      <div className="cv-action">
        <button onClick={handleDownload}>Download Certificate</button>
      </div>
    </div>
  );
};

export default CertificateView;