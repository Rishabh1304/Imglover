import React from 'react';
import { useNavigate } from 'react-router-dom';

function ConvertToWebp() {
  const navigate = useNavigate();

  const handleUploadClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = (event) => {
      const file = event.target.files[0];
      if (file) {
        // Convert file to base64 string so we can send it to next page
        const reader = new FileReader();
        reader.onload = () => {
          const base64Image = reader.result;
          // Navigate to CompressProcess page and pass image data
          navigate("/Convert-to-WEBP-Process", { state: { image: base64Image, name: file.name } });
        };
        reader.readAsDataURL(file);
      }
    };

    input.click();
  };

  return (
    <div>
      <h1 style={{ justifySelf: 'center' }}>CONVERT IMAGE TO PNG</h1>
      <h2 style={{ justifySelf: 'center', color: "GrayText" }}>
        Convert JPG, GIF, TIF, PSD, SVG, PGN, HEIC, or RAW images to WEBP — all at once.
      </h2>
      <h2 style={{ justifySelf: 'center', color: "GrayText" }}>
        Fast, reliable, and completely online.
      </h2>

      <div style={{ justifySelf: "center" }}>
        <button
          onClick={handleUploadClick}
          style={{
            height: "88px",
            width: "300px",
            backgroundColor: "#5911dfff",
            color: "white",
            fontSize: "22px",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          Upload Image
        </button>
      </div>
    </div>
  );
}

export default ConvertToWebp;