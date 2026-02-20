import React from 'react';
import { useNavigate } from "react-router-dom";

function ResizeImage() {
  const navigate = useNavigate();

  // This function handles file upload
  const handleUploadClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = (event) => {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          const base64Image = reader.result;
          navigate("/resize-process", { 
            state: { image: base64Image, name: file.name } 
          });
        };
        reader.readAsDataURL(file);
      }
    };

    input.click();
  };

  return (
    <div>
      <h1 style={{ justifySelf: 'center' }}>RESIZE IMAGE</h1>

      <h2 style={{ justifySelf: 'center', color: "GrayText" }}>
        Resize JPG, PNG, SVG, or GIF images by setting custom width and height.
      </h2>

      <h2 style={{ justifySelf: 'center', color: "GrayText" }}>
        Adjust image dimensions in bulk — fast and online.
      </h2>

      {/* Upload Button */}
      <div style={{ justifySelf: "center" }}>
        <button
          style={{
            height: "88px",
            width: "300px",
            backgroundColor: "#5911dfff",
            color: "white",
            cursor: "pointer",
            fontSize: "22px",
            border: "none",
            borderRadius: "6px"
          }}
          onClick={handleUploadClick}
        >
          Upload Image
        </button>
      </div>
    </div>
  );
}

export default ResizeImage;