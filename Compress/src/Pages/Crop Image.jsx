import React from 'react';
import { useNavigate } from "react-router-dom";

function CropImage() {
  const navigate = useNavigate();

  // Upload Image and send it to CropProcess page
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

          // ✅ Pass image + name to CropProcess
          navigate("/crop-process", {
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
      <h1 style={{ justifySelf: 'center' }}>CROP IMAGE</h1>

      <h2 style={{ justifySelf: 'center', color: "GrayText" }}>
        Crop JPG, PNG, or GIF images by selecting the exact area in pixels.
      </h2>

      <h2 style={{ justifySelf: 'center', color: "GrayText" }}>
        Cut and resize your images instantly — online and for free.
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

export default CropImage;
