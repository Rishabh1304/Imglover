import React, { useState, useCallback, useEffect } from "react";
import Cropper from "react-easy-crop";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useGuestRestriction } from "../context/GuestRestrictionContext";
import UsageLimitModal from "../components/UsageLimitModal";

function CropProcess() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { checkGuestAccess, incrementGuestUsage, remainingActions } = useGuestRestriction();
  const passedImage = location.state?.image || null;

  const [image, setImage] = useState(passedImage);

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showLimitModal, setShowLimitModal] = useState(false);

  // manual width/height
  const [manualWidth, setManualWidth] = useState(300);
  const [manualHeight, setManualHeight] = useState(300);

  // dynamic aspect ratio = width / height
  const [aspect, setAspect] = useState(1);

  // UPDATE aspect ratio when width or height changes
  useEffect(() => {
    if (manualWidth > 0 && manualHeight > 0) {
      setAspect(manualWidth / manualHeight);
    }
  }, [manualWidth, manualHeight]);

  // HANDLE CROP COMPLETE
  const onCropComplete = useCallback((_, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  // CREATE IMAGE
  const createImage = (url) =>
    new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = url;
      img.onload = () => resolve(img);
    });

  // FINAL CROP DOWNLOAD
  const cropImage = async () => {
    // Check guest access before cropping
    if (!isAuthenticated) {
      const access = checkGuestAccess('crop');
      if (!access.allowed) {
        if (access.reason === 'limit') {
          setShowLimitModal(true);
          return;
        }
      }
    }

    const img = await createImage(image);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const { width, height, x, y } = croppedAreaPixels;

    canvas.width = width;
    canvas.height = height;

    ctx.drawImage(img, x, y, width, height, 0, 0, width, height);

    const dataURL = canvas.toDataURL("image/jpeg", 1);

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "cropped-image.jpg";
    link.click();
    link.download = "cropped-image.jpg";
    link.click();

    // Increment guest usage count after successful crop
    if (!isAuthenticated) {
      const remaining = incrementGuestUsage();
      alert(`Image cropped! You have ${remaining} free actions remaining.`);
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--bg-primary)", transition: "background 0.3s ease" }}>
      {/* LEFT AREA */}
      <div style={{ flex: 1, position: "relative", background: "#000" }}>
        {image && (
          <Cropper
            image={image}
            crop={crop}
            zoom={1}
            rotation={rotation}
            aspect={aspect}    // 🔥 WIDTH + HEIGHT control crop live
            onCropChange={setCrop}
            onRotationChange={setRotation}
            onZoomChange={() => { }}
            onCropComplete={onCropComplete}
            restrictPosition={false}
          />
        )}
      </div>

      {/* SIDEBAR */}
      <div
        style={{
          width: 320,
          background: "var(--card-bg)",
          padding: 20,
          borderLeft: "1px solid var(--border-color)",
          transition: "background 0.3s ease"
        }}
      >
        <h2 style={{ color: "var(--text-primary)" }}>Crop Options</h2>

        <label style={{ color: "var(--text-primary)" }}>Width (px)</label>
        <input
          type="number"
          value={manualWidth}
          onChange={(e) => setManualWidth(Number(e.target.value))}
          style={{ ...inputStyle, background: "var(--input-bg)", color: "var(--input-text)", border: "1px solid var(--input-border)" }}
        />

        <label style={{ color: "var(--text-primary)" }}>Height (px)</label>
        <input
          type="number"
          value={manualHeight}
          onChange={(e) => setManualHeight(Number(e.target.value))}
          style={{ ...inputStyle, background: "var(--input-bg)", color: "var(--input-text)", border: "1px solid var(--input-border)" }}
        />

        <label style={{ color: "var(--text-primary)" }}>Rotation</label>
        <input
          type="range"
          min="0"
          max="360"
          value={rotation}
          onChange={(e) => setRotation(e.target.value)}
          style={inputStyle}
        />

        <button
          onClick={cropImage}
          style={{
            width: "100%",
            padding: 14,
            marginTop: 20,
            background: "var(--accent-color)",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontSize: 16,
            cursor: "pointer",
          }}
        >
          Crop Images
        </button>
      </div>
      <UsageLimitModal show={showLimitModal} />
    </div >
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: "20px",
  fontSize: "16px",
};

export default CropProcess;