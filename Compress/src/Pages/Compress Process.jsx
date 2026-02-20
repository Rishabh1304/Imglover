import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useGuestRestriction } from "../context/GuestRestrictionContext";
import UsageLimitModal from "../components/UsageLimitModal";

function CompressProcess() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { checkGuestAccess, incrementGuestUsage, remainingActions, isGuestLimitReached } = useGuestRestriction();

  const [images, setImages] = useState([]);
  const [quality, setQuality] = useState(50);
  const [showLimitModal, setShowLimitModal] = useState(false);

  // Receive image from previous page
  useEffect(() => {
    if (location.state?.image && location.state?.name) {
      const file = base64ToFile(location.state.image, location.state.name);

      setImages([
        {
          file: file,
          originalSize: file.size,
          newSize: null,
          url: location.state.image,
          name: location.state.name
        }
      ]);
    }
  }, [location.state]);

  // Base64 → File converter
  const base64ToFile = (base64, filename) => {
    const arr = base64.split(",");
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const uint8 = new Uint8Array(n);
    while (n--) uint8[n] = bstr.charCodeAt(n);
    return new File([uint8], filename, { type: mime });
  };

  // Add images manually
  const handleFiles = (event) => {
    const files = Array.from(event.target.files);

    const previewFiles = files.map((file) => ({
      file,
      originalSize: file.size,
      newSize: null,
      url: URL.createObjectURL(file),
      name: file.name
    }));

    setImages((prev) => [...prev, ...previewFiles]);
  };

  // Single image compression
  const compressImage = (file, qualityValue = 0.6) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);

          canvas.toBlob(
            (blob) => resolve(blob),
            "image/jpeg",
            qualityValue
          );
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  // Delete single image
  const deleteImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Delete all images
  const deleteAllImages = () => {
    setImages([]);
  };

  // Compress all images
  const compressAll = async () => {
    if (images.length === 0) {
      alert("Upload images first!");
      return;
    }

    // Check guest access before compressing
    if (!isAuthenticated) {
      const access = checkGuestAccess('compress');
      if (!access.allowed) {
        if (access.reason === 'limit') {
          setShowLimitModal(true);
          return;
        }
      }
    }

    const updatedImages = [];

    for (let item of images) {
      const compressedBlob = await compressImage(item.file, quality / 100);

      const link = document.createElement("a");
      link.href = URL.createObjectURL(compressedBlob);
      link.download = item.name;
      link.click();

      updatedImages.push({
        ...item,
        newSize: compressedBlob.size
      });
    }

    setImages(updatedImages);

    // Increment guest usage count after successful compression
    if (!isAuthenticated) {
      const remaining = incrementGuestUsage();
      alert(`Compression complete! You have ${remaining} free actions remaining.`);
    } else {
      alert('Compression complete!');
    }
  };

  // Convert bytes → KB/MB
  const formatSize = (bytes) => {
    return bytes < 1024
      ? bytes + " B"
      : bytes < 1024 * 1024
        ? (bytes / 1024).toFixed(1) + " KB"
        : (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--bg-primary)", transition: "background 0.3s ease" }}>

      {/* LEFT PANEL */}
      <div style={{ flex: 1, padding: "40px", position: "relative" }}>

        {/* Add Button */}
        <button
          onClick={() => document.getElementById("fileInput").click()}
          style={{
            position: "absolute",
            right: "40px",
            top: "20px",
            height: "40px",
            width: "40px",
            borderRadius: "50%",
            background: "var(--button-primary)",
            color: "var(--button-primary-text)",
            border: "none",
            fontSize: "25px",
            cursor: "pointer",
            boxShadow: "0 4px 10px rgba(0,0,0,0.2)"
          }}
        >
          +
        </button>

        {/* Delete All Button */}
        <button
          onClick={deleteAllImages}
          style={{
            position: "absolute",
            right: "100px",
            top: "20px",
            height: "40px",
            padding: "0 15px",
            background: "var(--button-primary)",
            color: "var(--button-primary-text)",
            border: "none",
            borderRadius: "6px",
            fontWeight: "bold",
            cursor: "pointer"
          }}
        >
          Delete All
        </button>

        <input
          type="file"
          accept="image/*"
          multiple
          id="fileInput"
          style={{ display: "none" }}
          onChange={handleFiles}
        />

        {/* Image List */}
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
          {images.map((img, index) => (
            <div
              key={index}
              style={{
                width: "200px",
                background: "var(--card-bg)",
                padding: "12px",
                borderRadius: "12px",
                boxShadow: "0 5px 18px rgba(0,0,0,0.1)",
                textAlign: "center",
                position: "relative"
              }}
            >
              {/* Delete Button */}
              <button
                onClick={() => deleteImage(index)}
                style={{
                  position: "absolute",
                  top: "-8px",
                  right: "-8px",
                  background: "var(--error-color)",
                  color: "white",
                  border: "2px solid var(--bg-primary)",
                  borderRadius: "50%",
                  width: "32px",
                  height: "32px",
                  cursor: "pointer",
                  fontSize: "18px",
                  fontWeight: "bold",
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
                alt="preview"
                style={{ width: "100%", borderRadius: "10px" }}
              />

              <p style={{ margin: "10px 0 5px", color: "var(--text-primary)" }}>{img.name}</p>

              {/* Size before */}
              <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                Original: {formatSize(img.originalSize)}
              </p>

              {/* Size after compression */}
              {img.newSize && (
                <p style={{ fontSize: "12px", color: "#319f00" }}>
                  Compressed: {formatSize(img.newSize)}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div
        style={{
          width: "350px",
          background: "var(--card-bg)",
          padding: "40px",
          boxShadow: "-3px 0 10px rgba(0,0,0,0.1)"
        }}
      >
        <h2 style={{ marginTop: 0, color: "var(--text-primary)" }}>Compress images</h2>

        <div
          style={{
            background: "var(--bg-secondary)",
            color: "var(--text-secondary)",
            padding: "15px",
            borderRadius: "8px",
            marginTop: "10px",
            lineHeight: "22px",
            border: "1px solid var(--border-light)"
          }}
        >
          All images are compressed to deliver the best balance between quality and file size.
        </div>

        {/* Quality Slider */}
        <div style={{ marginTop: "30px" }}>
          <label style={{ fontSize: "16px", fontWeight: "bold", color: "var(--text-primary)" }}>
            Compression Quality: {quality}%
          </label>

          <input
            type="range"
            min="1"
            max="100"
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
            style={{ width: "100%", marginTop: "10px", cursor: "pointer" }}
          />
        </div>

        <button
          onClick={compressAll}
          style={{
            width: "100%",
            padding: "15px",
            background: "var(--accent-color)",
            border: "none",
            color: "white",
            fontSize: "18px",
            borderRadius: "8px",
            cursor: "pointer",
            marginTop: "40px"
          }}
        >
          Compress Images
        </button>
      </div>
      <UsageLimitModal show={showLimitModal} />
    </div>
  );
}

export default CompressProcess;