import React, { useRef, useState } from "react";
import html2canvas from "html2canvas";
import "./SchoolPoster.css";

export default function SchoolPoster() {
  const posterRef = useRef();
  const [logo, setLogo] = useState("/default-logo.png");
  const [mainImage, setMainImage] = useState("/default-krishna.png");
  const [themeColor, setThemeColor] = useState("#0e4c92");

  const handleLogoChange = (e) => {
    if (e.target.files[0]) setLogo(URL.createObjectURL(e.target.files[0]));
  };

  const handleMainChange = (e) => {
    if (e.target.files[0]) setMainImage(URL.createObjectURL(e.target.files[0]));
  }; 

  const downloadPoster = async () => {
    const canvas = await html2canvas(posterRef.current, { useCORS: true });
    const link = document.createElement("a");
    link.download = "school_poster.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="school-poster-container">
      <h2 className="school-poster-title">
        🎨 Dynamic School Poster Generator
      </h2>

      <div className="upload-controls">
        <div className="upload-group">
          <label className="upload-label">Upload School Logo: </label>
          <input type="file" onChange={handleLogoChange} />
        </div>
        <div className="upload-group">
          <label className="upload-label">Upload Main Picture: </label>
          <input type="file" onChange={handleMainChange} />
        </div>
      </div>

      {/* Poster Container */}
      <div
        ref={posterRef}
        className="poster-container"
        style={{ borderColor: themeColor }}
      >
        {/* Logo */}
        <div className="logo-container">
          <img src={logo} alt="School Logo" className="school-logo" />
        </div>

        {/* Festival Text */}
        <div className="festival-text">
          <h3 className="festival-subtitle">
            Happy
          </h3>
          <h1
            className="festival-title"
            style={{ color: themeColor }}
          >
            Janmashtami
          </h1>
          <p className="festival-message">
            May Lord Krishna always bless us with happiness, love & peace.
          </p>
        </div>

        {/* Main Image */}
        <div className="main-image-container">
          <img
            src={mainImage}
            alt="Krishna"
            className="main-image"
          />
        </div>

        {/* Footer */}
        <div
          className="poster-footer"
          style={{ background: themeColor }}
        >
          www.yourschool.com | +91 99999 99999
        </div>
      </div>

      <button
        onClick={downloadPoster}
        className="download-button"
      >
        Download Poster
      </button>
    </div>
  );
}
