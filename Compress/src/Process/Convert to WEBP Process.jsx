import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useGuestRestriction } from "../context/GuestRestrictionContext";
import UsageLimitModal from "../components/UsageLimitModal";

function ConvertToWebpProcess() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { checkGuestAccess, incrementGuestUsage, remainingActions } = useGuestRestriction();

  const passedImage = location.state?.image || null;
  const passedName = location.state?.name || null;

  const [images, setImages] = useState([]);
  const [showLimitModal, setShowLimitModal] = useState(false);

  // Load passed image automatically
  useEffect(() => {
    if (passedImage && passedName) {
      setImages([{ name: passedName, url: passedImage }]);
    }
  }, [passedImage, passedName]);

  // Upload more images
  const handleUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        setImages((prev) => [
          ...prev,
          { name: file.name, url: reader.result },
        ]);
      };

      reader.readAsDataURL(file);
    };

    input.click();
  };

  // Delete one image
  const deleteImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Delete all images
  const deleteAll = () => {
    setImages([]);
  };

  // Convert single image to WEBP
  const convertToWebp = (imgUrl, imgName) => {
    const canvas = document.createElement("canvas");
    const img = new Image();

    img.src = imgUrl;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);

      // Convert to WEBP
      const webpUrl = canvas.toDataURL("image/webp", 0.9);

      const link = document.createElement("a");
      link.href = webpUrl;
      link.download = imgName.replace(/\.\w+$/, "") + ".webp";
      link.click();
    };
  };

  // Convert all images
  const convertAll = () => {
    // Check guest access before converting
    if (!isAuthenticated) {
      const access = checkGuestAccess('convert');
      if (!access.allowed) {
        if (access.reason === 'limit') {
          setShowLimitModal(true);
          return;
        }
      }
    }

    images.forEach((img) => convertToWebp(img.url, img.name));

    // Increment guest usage count after successful conversion
    if (!isAuthenticated) {
      const remaining = incrementGuestUsage();
      alert(`Images converted! You have ${remaining} free actions remaining.`);
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--bg-primary)", transition: "background 0.3s ease" }}>
      {/* LEFT SIDE */}
      <div style={{ flex: 1, padding: "40px", background: "var(--bg-primary)" }}>

        {/* TOP BUTTONS */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 20, marginBottom: 20 }}>
          <button
            onClick={deleteAll}
            style={{
              background: "var(--button-primary)",
              color: "var(--button-primary-text)",
              padding: "10px 20px",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 14,
              fontWeight: "bold"
            }}
          >
            Delete All
          </button>

          <button
            onClick={handleUpload}
            style={{
              width: 45,
              height: 45,
              borderRadius: "50%",
              background: "var(--accent-color)",
              border: "none",
              cursor: "pointer",
              color: "white",
              fontSize: 28,
              fontWeight: "bold",
            }}
          >
            +
          </button>
        </div>

        {/* IMAGES */}
        <div style={{ display: "flex", gap: 40, flexWrap: "wrap" }}>
          {images.map((img, index) => (
            <div
              key={index}
              style={{
                width: 200,
                padding: 20,
                background: "var(--card-bg)",
                borderRadius: 12,
                boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
                position: "relative",
                textAlign: "center",
              }}
            >
              {/* DELETE ONE */}
              <button
                onClick={() => deleteImage(index)}
                style={{
                  position: "absolute",
                  right: "-8px",
                  top: "-8px",
                  background: "var(--error-color)",
                  color: "white",
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  border: "2px solid var(--bg-primary)",
                  cursor: "pointer",
                  fontWeight: "bold",
                  fontSize: "18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s ease",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                  zIndex: 10
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "scale(1.15)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.3)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.2)";
                }}
              >
                ×
              </button>

              <img
                src={img.url}
                style={{
                  width: "100%",
                  height: 250,
                  objectFit: "contain",
                  borderRadius: 8,
                }}
              />

              <p style={{ marginTop: 10, color: "var(--text-primary)" }}>{img.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div
        style={{
          width: 350,
          background: "var(--card-bg)",
          padding: 30,
          borderLeft: "1px solid var(--border-color)",
          transition: "background 0.3s ease"
        }}
      >
        <h2 style={{ marginBottom: 20, color: "var(--text-primary)" }}>Convert Options</h2>

        <div
          style={{
            background: "var(--bg-secondary)",
            padding: 20,
            borderRadius: 10,
            color: "var(--text-primary)",
            fontSize: 15,
            border: "1px solid var(--border-light)"
          }}
        >
          All images will be converted to WEBP format.
        </div>

        <button
          onClick={convertAll}
          style={{
            marginTop: 40,
            width: "100%",
            padding: "18px",
            background: "var(--accent-color)",
            color: "white",
            fontSize: 18,
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          Convert to WEBP
        </button>
      </div>
      <UsageLimitModal show={showLimitModal} />
    </div >
  );
}

export default ConvertToWebpProcess;
