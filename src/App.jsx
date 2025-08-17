import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "./components/Form.css";
import "./App.css";
import { fetchDataAPI, submitDataAPI } from "./apiService";
import Home from "./pages/Home";
import FormPage from "./pages/FormPage";
import About from "./pages/About";
import VideoCertificate from "./pages/VideoCertificate";
import CertificateView from "./components/CertificateView";
import Gas from "./pages/Gas";

const App = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const validData = await fetchDataAPI();
      setData(validData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (payload) => {
    try {
      await submitDataAPI(payload);
      await fetchData();
    } catch (error) {
      console.error("Error submitting data:", error);
    }
  };

  return (
    <Router>
      <div className="app-container">
        {/* Navigation Bar */}
        <nav className="app-nav">
          <div className="nav-logo" style={{cursor:"pointer"}}>Login</div>
          <div className="nav-links">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/form" className="nav-link">Form</Link>
            <Link to="/video-certificate" className="nav-link">Certificate</Link>
            <Link to="/gas" className="nav-link">Gas</Link>
            <Link to="/about" className="nav-link">About</Link>
            
          </div>
        </nav>

        {/* Main Content */}
        <main className="app-main">
          <Routes>
            <Route path="/" element={
              <Home 
                data={data} 
                fetchData={fetchData} 
                loading={loading} 
              />
            } />
            <Route path="/form" element={
              <FormPage 
                onSubmit={handleSubmit} 
                fetchData={fetchData} 
              />
            } />
            <Route path="/about" element={<About />} />
            <Route path="/video-certificate" element={<VideoCertificate />} />
            <Route path="/certificate-view" element={<CertificateView />} />
            <Route path="/gas" element={<Gas />} />
          </Routes>
        </main>

        {/* Toast Notifications */}
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />

        {/* Footer */}
        <footer className="app-footer">
          <p>© {new Date().getFullYear()} Rail Inspection System. All rights reserved.</p>
        </footer>
      </div>
    </Router>
  );
};

export default App;