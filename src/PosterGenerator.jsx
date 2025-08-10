import React, { useRef, useState } from "react";
import * as htmlToImage from "html-to-image";
import { FaYoutube, FaInstagram, FaLinkedin, FaTwitter } from "react-icons/fa";
import "./PosterGenerator.css";

// Local images
import srichitanya from "../src/assets/srichitanya.png";
import narayana from "../src/assets/narayana.png";
import logo from "../src/assets/sri_logo.png";
import belllogo from "../src/assets/bluebell_logo.png";
import narayanalogo from "../src/assets/narayana_logo.png";

const schools = [
  {
    name: "Sri Chaitanya School",
    logo: logo,
    heading: "Happy Independence Day",
    subHeading: "Celebrating 78 Years of Freedom",
    contentImage: srichitanya,
    phone: "+91 9876543210",
    address: "456 Learning Ave, City",
  },
  {
    name: "Narayana School",
    logo: narayanalogo,
    heading: "Proud to be Indian",
    subHeading: "Saluting Our Heroes of Freedom",
    contentImage: narayana,
    phone: "+91 9123456780",
    address: "789 Wisdom Road, City",
  },
  {
    name: "Blue Bells School",
    logo: belllogo,
    heading: "Happy Independence Day",
    subHeading: "Celebrating 78 Years of Freedom",
    contentImage: narayana,
    phone: "+91 9988776655",
    address: "123 Education St, City",
  },
];

export default function PosterGenerator() {
  const posterRef = useRef();
  const [selectedSchool, setSelectedSchool] = useState(schools[0]);

  // Download Poster
  const downloadPoster = () => {
    if (posterRef.current) {
      htmlToImage
        .toPng(posterRef.current, { pixelRatio: 3 })
        .then((dataUrl) => {
          const link = document.createElement("a");
          link.download = `${selectedSchool.name}-independence-poster.png`;
          link.href = dataUrl;
          link.click();
        })
        .catch((err) => console.error("Error generating image:", err));
    }
  };

  return (
    <div className="poster-generator">
      {/* School Selector */}
      <select
        className="school-selector"
        value={selectedSchool.name}
        onChange={(e) => {
          const school = schools.find((s) => s.name === e.target.value);
          setSelectedSchool(school);
        }}
      >
        {schools.map((school, idx) => (
          <option key={idx} value={school.name}>
            {school.name}
          </option>
        ))}
      </select>

      {/* Poster */}
      <div ref={posterRef} className="poster-container">
        {/* School Logo */}
        <img
          src={selectedSchool.logo}
          alt="School Logo"
          className="school-logo"
        />

        <div className="poster-content">
          {/* Heading */}
          <h1 className="poster-heading">
            {selectedSchool.heading}
          </h1>

          {/* Subheading */}
          <p className="poster-subheading">
            {selectedSchool.subHeading}
          </p>
        </div>

        {/* Content Image */}
        <img
          src={selectedSchool.contentImage}
          alt="Independence Day"
          className="content-image"
        />

        {/* Footer */}
        <div className="poster-footer">
          {/* Social Media Icons */}
          <div className="social-icons">
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" 
               className="social-icon youtube">
              <FaYoutube />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" 
               className="social-icon instagram">
              <FaInstagram />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" 
               className="social-icon linkedin">
              <FaLinkedin />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" 
               className="social-icon twitter">
              <FaTwitter />
            </a>
          </div>
          
          {/* School Info */}
          <div className="school-info">
            {selectedSchool.name} | {selectedSchool.phone} | {selectedSchool.address}
          </div>
        </div>
      </div>

      {/* Download Button */}
      <button
        onClick={downloadPoster}
        className="download-button"
      >
        Download Poster
      </button>
    </div>
  );
}
