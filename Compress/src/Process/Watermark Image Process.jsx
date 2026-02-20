import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function WatermarkImageProcess() {
  const { user } = useAuth();
  const location = useLocation();

  const passedImage = location.state?.image || null;
  const passedName = location.state?.name || null;

  const [images, setImages] = useState([]);
  const [imageFormats, setImageFormats] = useState({}); // Track original format for each image

  const [watermarkText, setWatermarkText] = useState("Sample Watermark");
  const [watermarkImage, setWatermarkImage] = useState(null);

  const [opacity, setOpacity] = useState(0.6);
  const [size, setSize] = useState(30);
  const [rotation, setRotation] = useState(0);

  const [position, setPosition] = useState({ x: 150, y: 150 });
  const dragRef = useRef(null);
  const watermarkRef = useRef(null);

  const isDragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (passedImage && passedName) {
      setImages([{ name: passedName, url: passedImage }]);
      setImageFormats({ 0: "image/png" }); // Default to PNG for passed images
    }
  }, [passedImage, passedName]);

  // Upload main image
  const handleUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        const newIndex = images.length;
        setImages((prev) => [...prev, { name: file.name, url: reader.result }]);
        // Store format with index as key
        setImageFormats((prev) => ({ ...prev, [newIndex]: file.type || "image/png" }));
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  // Upload watermark logo
  const handleWatermarkUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => setWatermarkImage(reader.result);
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const deleteImage = (index) =>
    setImages((prev) => prev.filter((_, i) => i !== index));

  const deleteAll = () => setImages([]);

  /* ---------------- DRAG LOGIC FIXED ---------------- */

  const startDrag = (e) => {
    isDragging.current = true;

    const rect = dragRef.current.getBoundingClientRect();

    dragOffset.current = {
      x: e.clientX - rect.left - position.x,
      y: e.clientY - rect.top - position.y,
    };
  };

  const stopDrag = () => {
    isDragging.current = false;
  };

  const dragMove = (e) => {
    if (!isDragging.current) return;

    const rect = dragRef.current.getBoundingClientRect();

    let newX = e.clientX - rect.left - dragOffset.current.x;
    let newY = e.clientY - rect.top - dragOffset.current.y;

    // Keep watermark inside preview area
    newX = Math.min(Math.max(newX, 20), rect.width - 20);
    newY = Math.min(Math.max(newY, 20), rect.height - 20);

    setPosition({ x: newX, y: newY });
  };

  /* --------------- APPLY WATERMARK ------------------- */

  const applyWatermark = (imgUrl, imgName, imgFormat) => {
    const canvas = document.createElement("canvas");
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imgUrl;

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);

      ctx.globalAlpha = opacity;

      // Position scaled correctly (300px preview → full-size image)
      const posX = (position.x / 300) * img.width;
      const posY = (position.y / 300) * img.height;

      ctx.save();
      ctx.translate(posX, posY);
      ctx.rotate((rotation * Math.PI) / 180);

      if (watermarkImage) {
        const wm = new Image();
        wm.src = watermarkImage;

        wm.onload = () => {
          const wmWidth = (img.width * size) / 200;
          const wmHeight = (wm.height / wm.width) * wmWidth;

          ctx.drawImage(wm, -wmWidth / 2, -wmHeight / 2, wmWidth, wmHeight);
          ctx.restore();
          download(canvas, imgName, imgFormat);
        };
      } else {
        ctx.fillStyle = `rgba(255,255,255,${opacity})`;
        ctx.font = `${(img.width / 12) * (size / 100)}px Arial`;
        ctx.textAlign = "center";

        ctx.fillText(watermarkText, 0, 0);
        ctx.restore();
        download(canvas, imgName, imgFormat);
      }
    };
  };

  const download = (canvas, imgName, imgFormat) => {
    // Determine file extension based on format
    const extension = imgFormat === "image/jpeg" ? ".jpg" : imgFormat.split("/")[1];

    const output = canvas.toDataURL(imgFormat);
    const link = document.createElement("a");
    link.href = output;
    link.download = imgName.replace(/\.\w+$/, "") + "_watermarked." + extension;
    link.click();
  };

  const convertAll = async () => {

    images.forEach((img, index) => applyWatermark(img.url, img.name, imageFormats[index] || "image/png"));
  };

  /* ---------------- UI ---------------- */

  return (
    <div style={{
      display: "flex",
      height: "calc(100vh - 65px)",
      background: "var(--bg-primary)",
      transition: "background 0.3s ease",
      overflow: "hidden"
    }}>
      {/* LEFT SIDE */}
      <div
        style={{ flex: 1, padding: 40, background: "var(--bg-primary)" }}
        ref={dragRef}
        onMouseMove={dragMove}
        onMouseUp={stopDrag}
      >
        {/* BUTTONS */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 20,
            marginBottom: 20,
          }}
        >
          <button
            onClick={deleteAll}
            style={{
              background: "var(--button-primary)",
              color: "var(--button-primary-text)",
              padding: "10px 20px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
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
              background: "#5911dfff",
              border: "none",
              cursor: "pointer",
              color: "white",
              fontSize: 28,
            }}
          >
            +
          </button>
        </div>

        {/* IMAGE CARDS */}
        <div style={{ display: "flex", gap: 40, flexWrap: "wrap" }}>
          {images.map((img, index) => (
            <div
              key={index}
              style={{
                width: 320,
                padding: 20,
                background: "var(--card-bg)",
                borderRadius: 12,
                boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                position: "relative",
                textAlign: "center",
              }}
            >
              {/* DELETE */}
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

              {/* IMAGE PREVIEW */}
              <div
                style={{
                  position: "relative",
                  width: 300,
                  height: 300,
                  background: "var(--bg-secondary)",
                  margin: "auto",
                  overflow: "hidden",
                }}
              >
                <img
                  src={img.url}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />

                {/* DRAGGABLE WATERMARK */}
                <div
                  ref={watermarkRef}
                  onMouseDown={startDrag}
                  style={{
                    position: "absolute",
                    left: position.x,
                    top: position.y,
                    transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                    opacity: opacity,
                    cursor: "grab",
                  }}
                >
                  {watermarkImage ? (
                    <img
                      src={watermarkImage}
                      style={{
                        width: size * 2,
                        height: "auto",
                        pointerEvents: "none",
                      }}
                    />
                  ) : (
                    <p
                      style={{
                        color: "white",
                        fontSize: size,
                        fontWeight: "bold",
                        pointerEvents: "none",
                      }}
                    >
                      {watermarkText}
                    </p>
                  )}
                </div>
              </div>

              <p style={{ marginTop: 10, color: "var(--text-primary)" }}>{img.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT SIDE - SETTINGS PANEL */}
      <div
        style={{
          width: 350,
          background: "var(--card-bg)",
          padding: 30,
          borderLeft: "1px solid var(--border-color)",
          transition: "background 0.3s ease"
        }}
      >
        <h2 style={{ color: "var(--text-primary)" }}>Watermark Settings</h2>

        {/* TEXT / IMAGE */}
        <div
          style={{
            background: "var(--bg-secondary)",
            color: "var(--text-primary)",
            padding: 20,
            borderRadius: 10,
            marginTop: 20,
            border: "1px solid var(--border-light)"
          }}
        >
          <p style={{ color: "var(--text-primary)" }}>Watermark Text:</p>

          <input
            type="text"
            value={watermarkText}
            disabled={watermarkImage !== null}
            onChange={(e) => setWatermarkText(e.target.value)}
            style={{
              width: "100%",
              padding: 10,
              borderRadius: 6,
              border: "1px solid var(--input-border)",
              background: "var(--input-bg)",
              color: "var(--input-text)"
            }}
          />

          <button
            onClick={handleWatermarkUpload}
            style={{
              marginTop: 15,
              padding: "10px 20px",
              background: "#5911dfff",
              color: "white",
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
            }}
          >
            Upload Watermark Image
          </button>

          {watermarkImage && (
            <img
              src={watermarkImage}
              style={{
                marginTop: 10,
                width: "100%",
                height: 100,
                objectFit: "contain",
              }}
            />
          )}
        </div>

        {/* SIZE */}
        <div style={{ marginTop: 20 }}>
          <p style={{ color: "var(--text-primary)" }}>Size</p>
          <input
            type="range"
            min="20"
            max="150"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>

        {/* OPACITY */}
        <div style={{ marginTop: 20 }}>
          <p style={{ color: "var(--text-primary)" }}>Opacity</p>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.1"
            value={opacity}
            onChange={(e) => setOpacity(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>

        {/* ROTATION */}
        <div style={{ marginTop: 20 }}>
          <p style={{ color: "var(--text-primary)" }}>Rotation</p>
          <input
            type="range"
            min="-180"
            max="180"
            value={rotation}
            onChange={(e) => setRotation(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>

        <button
          onClick={convertAll}
          style={{
            marginTop: 40,
            width: "100%",
            padding: 15,
            background: "#5911dfff",
            color: "white",
            fontSize: 18,
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
          }}
        >
          Apply Watermark
        </button>
      </div>
    </div>
  );
}

export default WatermarkImageProcess;
