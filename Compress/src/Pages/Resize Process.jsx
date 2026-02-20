import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useGuestRestriction } from "../context/GuestRestrictionContext";
import UsageLimitModal from "../components/UsageLimitModal";

const SOCIAL_PRESETS = {
  custom: { label: "Custom", w: "", h: "" },
  insta_post: { label: "Instagram Post", w: 1080, h: 1080 },
  insta_story: { label: "Instagram Story", w: 1080, h: 1920 },
  yt_thumb: { label: "YouTube Thumbnail", w: 1280, h: 720 },
  fb_cover: { label: "Facebook Cover", w: 820, h: 312 },
  linkedin_banner: { label: "LinkedIn Banner", w: 1584, h: 396 },
};

function ResizeProcess() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { checkGuestAccess, incrementGuestUsage, remainingActions } = useGuestRestriction();
  const { image, name } = location.state || {};

  const [images, setImages] = useState([]);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [maintainRatio, setMaintainRatio] = useState(true);
  const [noEnlarge, setNoEnlarge] = useState(false);
  const [mode, setMode] = useState("pixels"); // pixels | percentage
  const [ratio, setRatio] = useState(1);
  const [showLimitModal, setShowLimitModal] = useState(false);

  // New State for Advanced Features
  const [preset, setPreset] = useState("custom");
  const [dpi, setDpi] = useState(72);
  const [format, setFormat] = useState("original"); // original, jpeg, png, webp

  useEffect(() => {
    if (image) {
      const img = new Image();
      img.onload = () => {
        setWidth(img.width);
        setHeight(img.height);
        setRatio(img.width / img.height);
        setImages([{ src: image, name, w: img.width, h: img.height }]);
      };
      img.src = image;
    }
  }, [image]);

  const addMoreImages = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;

    input.onchange = (e) => {
      const files = [...e.target.files];
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();

          img.onload = () => {
            setImages((prev) => [
              ...prev,
              {
                src: reader.result,
                name: file.name,
                w: img.width,
                h: img.height,
              }
            ]);
          };

          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    };

    input.click();
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleWidth = (e) => {
    setWidth(e.target.value);
    setPreset("custom"); // Switch to custom if user manually edits
    if (maintainRatio && mode === "pixels") {
      setHeight(Math.round(e.target.value / ratio));
    }
  };

  const handleHeight = (e) => {
    setHeight(e.target.value);
    setPreset("custom"); // Switch to custom if user manually edits
    if (maintainRatio && mode === "pixels") {
      setWidth(Math.round(e.target.value * ratio));
    }
  };

  const handlePresetChange = (e) => {
    const val = e.target.value;
    setPreset(val);
    if (val !== "custom") {
      const p = SOCIAL_PRESETS[val];
      setMode("pixels");
      setWidth(p.w);
      setHeight(p.h);
      // NOTE: We do NOT force ratio link here usually, as presets have specific ratios.
      // But we might want to update the ratio state for reference if they start editing from there?
      // For simplified UX, just setting W/H is enough.
    }
  };

  const resizeImages = () => {
    // Check guest access before resizing
    if (!isAuthenticated) {
      const access = checkGuestAccess('resize');
      if (!access.allowed) {
        if (access.reason === 'limit') {
          setShowLimitModal(true);
          return;
        }
      }
    }

    images.forEach((imgObj) => {
      const img = new Image();
      img.src = imgObj.src;

      img.onload = () => {
        let newW = parseInt(width);
        let newH = parseInt(height);

        if (mode === "percentage") {
          newW = Math.round((img.width * width) / 100);
          newH = Math.round((img.height * height) / 100);
        }

        if (noEnlarge) {
          if (newW > img.width) newW = img.width;
          if (newH > img.height) newH = img.height;
        }

        const canvas = document.createElement("canvas");
        canvas.width = newW;
        canvas.height = newH;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, newW, newH);

        // Determine output format
        let outputMime = "image/jpeg";
        let outputExt = "jpg";

        if (format === "original") {
          // Try to guess from name, fallback to jpeg
          if (imgObj.name.toLowerCase().endsWith(".png")) {
            outputMime = "image/png";
            outputExt = "png";
          } else if (imgObj.name.toLowerCase().endsWith(".webp")) {
            outputMime = "image/webp";
            outputExt = "webp";
          }
        } else {
          outputMime = `image/${format}`;
          outputExt = format === "jpeg" ? "jpg" : format;
        }

        const resized = canvas.toDataURL(outputMime, 1.0); // 1.0 quality

        // Note: JS canvas doesn't easily set DPI metadata in dataURL. 
        // We've captured the user intent for resize relative to pixels.

        const link = document.createElement("a");
        link.href = resized;

        // Fix extension handling
        const originalNameBase = imgObj.name.substring(0, imgObj.name.lastIndexOf('.')) || imgObj.name;
        link.download = `${originalNameBase}-resized.${outputExt}`;

        link.click();
      };
    });


    // Increment guest usage count after successful resize
    if (!isAuthenticated) {
      incrementGuestUsage();
      alert(`Images resized! You have ${remainingActions - 1} free actions remaining.`);
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--bg-primary)", transition: "background 0.3s ease" }}>

      {/* LEFT: Image List */}
      <div style={{ flex: 1, padding: "30px", position: "relative" }}>

        {/* Add More Images Floating Button */}
        <div
          onClick={addMoreImages}
          style={{
            position: "absolute",
            right: "40px",
            top: "40px",
            background: "var(--button-primary)",
            color: "var(--button-primary-text)",
            padding: "12px 20px",
            borderRadius: "40px",
            cursor: "pointer",
            fontWeight: "500",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            boxShadow: "0px 4px 10px rgba(0,0,0,0.15)"
          }}
        >
          Add more images
          <div
            style={{
              height: "32px",
              width: "32px",
              borderRadius: "50%",
              background: "white",
              color: "var(--accent-color)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: "22px"
            }}
          >
            +
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "20px",
            marginTop: "60px"
          }}
        >
          {images.map((img, i) => (
            <div
              key={i}
              style={{
                width: "200px",
                background: "var(--card-bg)",
                borderRadius: "12px",
                padding: "10px",
                boxShadow: "0px 3px 10px rgba(0,0,0,0.1)",
                position: "relative"
              }}
            >
              <img
                src={img.src}
                alt=""
                style={{
                  width: "100%",
                  borderRadius: "8px",
                  objectFit: "cover"
                }}
              />

              {/* Remove Button */}
              <div
                onClick={() => removeImage(i)}
                style={{
                  position: "absolute",
                  top: "-8px",
                  right: "-8px",
                  background: "var(--error-color)",
                  color: "white",
                  borderRadius: "50%",
                  width: "32px",
                  height: "32px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  cursor: "pointer",
                  fontSize: "18px",
                  fontWeight: "bold",
                  transition: "all 0.2s ease",
                  border: "2px solid var(--bg-primary)",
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
                ✕
              </div>

              <div
                style={{
                  marginTop: "5px",
                  fontSize: "12px",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                  color: "var(--text-primary)"
                }}
              >
                {img.name}
              </div>

              <div
                style={{
                  marginTop: "5px",
                  fontSize: "12px",
                  padding: "4px 8px",
                  background: "var(--bg-secondary)",
                  borderRadius: "6px",
                  display: "inline-block"
                }}
              >
                {img.w} x {img.h}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT: Sidebar */}
      <div
        style={{
          width: "340px",
          background: "var(--card-bg)",
          padding: "30px",
          boxShadow: "0 0 12px rgba(0,0,0,0.1)",
          overflowY: "auto"
        }}
      >
        <h2 style={{ marginBottom: "20px", color: "var(--text-primary)" }}>Resize options</h2>

        {/* Tabs */}
        <div style={{ display: "flex", marginBottom: "20px" }}>

          <div
            onClick={() => { setMode("pixels"); setPreset("custom"); }}
            style={{
              flex: 1,
              padding: "12px",
              textAlign: "center",
              cursor: "pointer",
              borderBottom: mode === "pixels" ? `3px solid var(--accent-color)` : `2px solid var(--border-color)`,
              fontWeight: mode === "pixels" ? "600" : "400",
              color: "var(--text-primary)"
            }}
          >
            By pixels
          </div>

          <div
            onClick={() => { setMode("percentage"); setPreset("custom"); }}
            style={{
              flex: 1,
              padding: "12px",
              textAlign: "center",
              cursor: "pointer",
              borderBottom: mode === "percentage" ? `3px solid var(--accent-color)` : `2px solid var(--border-color)`,
              fontWeight: mode === "percentage" ? "600" : "400",
              color: "var(--text-primary)"
            }}
          >
            By percentage
          </div>
        </div>

        {/* Presets - Only show in pixels mode */}
        {mode === "pixels" && (
          <>
            <label style={{ color: "var(--text-primary)", display: "block", marginBottom: "5px" }}>Preset</label>
            <select
              value={preset}
              onChange={handlePresetChange}
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "15px",
                borderRadius: "6px",
                border: "1px solid var(--input-border)",
                background: "var(--input-bg)",
                color: "var(--input-text)"
              }}
            >
              {Object.entries(SOCIAL_PRESETS).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </>
        )}

        {/* Width */}
        <label style={{ color: "var(--text-primary)" }}>Width ({mode === "pixels" ? "px" : "%"})</label>
        <input
          type="number"
          value={width}
          onChange={handleWidth}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
            borderRadius: "6px",
            border: "1px solid var(--input-border)",
            background: "var(--input-bg)",
            color: "var(--input-text)"
          }}
        />

        {/* Height */}
        <label style={{ color: "var(--text-primary)" }}>Height ({mode === "pixels" ? "px" : "%"})</label>
        <input
          type="number"
          value={height}
          onChange={handleHeight}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
            borderRadius: "6px",
            border: "1px solid var(--input-border)",
            background: "var(--input-bg)",
            color: "var(--input-text)"
          }}
        />

        {/* DPI Input */}
        <label style={{ color: "var(--text-primary)" }}>DPI</label>
        <input
          type="number"
          value={dpi}
          onChange={(e) => setDpi(e.target.value)}
          placeholder="72"
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid var(--input-border)",
            background: "var(--input-bg)",
            color: "var(--input-text)",
            marginBottom: "15px"
          }}
        />

        {/* Maintain Ratio */}
        <div style={{ marginTop: "5px" }}>
          <label style={{ color: "var(--text-primary)" }}>
            <input
              type="checkbox"
              checked={maintainRatio}
              onChange={() => setMaintainRatio(!maintainRatio)}
            />
            &nbsp; Maintain aspect ratio
          </label>
        </div>

        {/* No Enlarge */}
        <div style={{ marginTop: "10px" }}>
          <label style={{ color: "var(--text-primary)" }}>
            <input
              type="checkbox"
              checked={noEnlarge}
              onChange={() => setNoEnlarge(!noEnlarge)}
            />
            &nbsp; Do not enlarge if smaller
          </label>
        </div>

        {/* Format Selection */}
        <div style={{ marginTop: "20px" }}>
          <label style={{ color: "var(--text-primary)", display: "block", marginBottom: "5px" }}>Save as format</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid var(--input-border)",
              background: "var(--input-bg)",
              color: "var(--input-text)"
            }}
          >
            <option value="original">Original</option>
            <option value="jpeg">JPG</option>
            <option value="png">PNG</option>
            <option value="webp">WEBP</option>
          </select>
        </div>

        {/* Resize Button */}
        <button
          onClick={resizeImages}
          style={{
            width: "100%",
            marginTop: "40px",
            padding: "15px",
            background: "var(--accent-color)",
            borderRadius: "10px",
            color: "white",
            fontSize: "18px",
            fontWeight: "600",
            cursor: "pointer",
            border: "none"
          }}
        >
          Resize Images
        </button>
      </div>
      <UsageLimitModal show={showLimitModal} />
    </div>
  );
}

export default ResizeProcess;