import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RemoveBackgroundProcess() {
  const { user } = useAuth();
  const location = useLocation();
  const passedImage = location.state?.image || null;
  const passedName = location.state?.name || null;

  const [images, setImages] = useState([]);
  const [activeImage, setActiveImage] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(null);

  const [brushSize, setBrushSize] = useState(25);
  const [imageFormats, setImageFormats] = useState({}); // Track original format for each image

  // Modes: 'manual' | 'ai'
  const [mode, setMode] = useState('manual');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0); // AI Progress 0-100

  // Undo/Redo History
  const [history, setHistory] = useState([]);
  const [historyStep, setHistoryStep] = useState(-1);

  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const isDrawing = useRef(false);

  // Load passed image automatically
  useEffect(() => {
    if (passedImage && passedName) {
      setImages([{ name: passedName, url: passedImage }]);
      setImageFormats({ 0: "image/png" }); // Default to PNG for passed images
    }
  }, [passedImage, passedName]);

  // Upload image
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

  const deleteImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    if (activeImageIndex === index) {
      setActiveImage(null);
      setActiveImageIndex(null);
      setHistory([]);
      setHistoryStep(-1);
    }
  };

  const deleteAll = () => {
    setImages([]);
    setActiveImage(null);
    setActiveImageIndex(null);
    setHistory([]);
    setHistoryStep(-1);
  };

  // ==========================
  // OPEN IMAGE IN CANVAS
  // ==========================
  const openEditor = (img, index) => {
    setActiveImage(img);
    setActiveImageIndex(index);
    setHistory([]);
    setHistoryStep(-1);

    setTimeout(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctxRef.current = ctx;

      const imageObj = new Image();
      imageObj.src = img.url;

      imageObj.onload = () => {
        canvas.width = imageObj.width;
        canvas.height = imageObj.height;

        ctx.drawImage(imageObj, 0, 0);
        // Save initial state
        saveHistory();
      };
    }, 100);
  };

  // ==========================
  // HISTORY (UNDO)
  // ==========================
  const saveHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = ctxRef.current;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    // If we acted after undoing, truncate future history
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(imageData);

    // Limit history size to prevent memory issues (e.g., 20 steps)
    if (newHistory.length > 20) {
      newHistory.shift();
    }

    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyStep > 0) {
      const prevStep = historyStep - 1;
      const imageData = history[prevStep];

      const canvas = canvasRef.current;
      const ctx = ctxRef.current;

      // Ensure canvas matches saved state size (though it shouldn't change in this app)
      canvas.width = imageData.width;
      canvas.height = imageData.height;

      ctx.putImageData(imageData, 0, 0);
      setHistoryStep(prevStep);
    }
  };

  // ==========================
  // ERASE TOOL
  // ==========================
  const startErase = (e) => {
    isDrawing.current = true;
    erase(e);
  };

  const stopErase = () => {
    if (isDrawing.current) {
      isDrawing.current = false;
      saveHistory();
    }
  };

  const erase = (e) => {
    if (!isDrawing.current) return;

    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, brushSize, 0, Math.PI * 2);
    ctx.fill();
  };

  // ==========================
  // DOWNLOAD IMAGE
  // ==========================
  /* ---------------- DOWNLOAD IMAGE ---------------- */
  const downloadImage = () => {

    const canvas = canvasRef.current;

    // Get the format for the active image
    const imgFormat = imageFormats[activeImageIndex] || "image/png";

    // Determine file extension based on format
    const extension = imgFormat === "image/jpeg" ? ".jpg" : imgFormat.split("/")[1];

    const link = document.createElement("a");
    link.download = activeImage.name.replace(/\.\w+$/, "") + "_manual_no_bg." + extension;
    link.href = canvas.toDataURL(imgFormat);
    link.click();
  };

  // ==========================
  // AI REMOVE BACKGROUND
  // ==========================
  const runAI = async () => {
    if (!activeImage) return;

    try {
      setIsProcessing(true);
      setProgress(0); // Reset progress

      let removeBackground;

      try {
        // Dynamic import from esm.sh which handles dependencies and bundling
        const module = await import(/* @vite-ignore */ "https://esm.sh/@imgly/background-removal");
        removeBackground = module.removeBackground;
      } catch (err) {
        console.error("Failed to load module from esm.sh:", err);
        throw new Error("Failed to load AI library. Please check your internet connection.");
      }

      if (typeof removeBackground !== 'function') {
        throw new Error("AI Library loaded but function not found.");
      }

      // Run background removal
      const blob = await removeBackground(activeImage.url, {
        progress: (key, current, total) => {
          // Calculate percentage based on phase
          // key usually involves loading models (fetching) then processing
          // Simple estimation:
          const percent = Math.round((current / total) * 100);
          // If we want a smoother global progress, we can just use the latest % reported.
          // Note: The library reports progress for multiple files (models). 
          // We can just pipe the raw percentage to the UI.
          setProgress(percent);
          console.log(`Progress: ${key} ${percent}%`);
        },
        // Force public path if needed, but usually auto-detected
      });

      setProgress(100);

      const url = URL.createObjectURL(blob);

      const img = new Image();
      img.src = url;
      img.onload = () => {
        const canvas = canvasRef.current;
        const ctx = ctxRef.current;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);

        // Save AI result to history so we can undo it if needed? 
        // Or if user switches back to manual?
        saveHistory();

        setIsProcessing(false);
      };

    } catch (error) {
      console.error("AI Removal Failed:", error);
      alert("AI Background Removal failed: " + error.message);
      setIsProcessing(false);
      setProgress(0);
    }
  };

  return (
    <div style={{
      display: "flex",
      height: "calc(100vh - 65px)",
      background: "var(--bg-primary)",
      transition: "background 0.3s ease",
      overflow: "hidden"
    }}>

      {/* LEFT SIDE */}
      <div style={{ flex: 1, padding: "40px", background: "var(--bg-primary)", position: "relative" }}>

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

        {/* IMAGE CARDS */}
        <div style={{ display: "flex", gap: 40, flexWrap: "wrap", justifyContent: images.length === 0 ? 'center' : 'flex-start' }}>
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
                cursor: "pointer",
                border: activeImageIndex === index ? "2px solid var(--accent-color)" : "transparent"
              }}
              onClick={() => openEditor(img, index)}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteImage(index);
                }}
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
                alt={img.name}
                style={{
                  width: "100%",
                  height: 250,
                  objectFit: "contain",
                  borderRadius: 8,
                }}
              />

              <p style={{ marginTop: 10, color: "var(--text-primary)", overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {img.name}
              </p>
            </div>
          ))}
        </div>

        {/* CANVAS EDITOR / PREVIEW AREA */}
        {activeImage && (
          <div style={{
            marginTop: 40,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            height: 'calc(100vh - 350px)', // adjust based on layout
            justifyContent: 'center',
            position: 'relative'
          }}>
            {/* Progress Overlay */}
            {isProcessing && (
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                background: 'rgba(0,0,0,0.8)',
                padding: '20px 40px',
                borderRadius: 12,
                zIndex: 100,
                color: 'white',
                textAlign: 'center'
              }}>
                <div className="spinner" style={{
                  width: 30,
                  height: 30,
                  border: '4px solid #fff',
                  borderTop: '4px solid transparent',
                  borderRadius: '50%',
                  margin: '0 auto 10px',
                  animation: 'spin 1s linear infinite'
                }}></div>
                <style>{`
                            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                        `}</style>
                <p>Processing Background...</p>
                <p style={{ marginTop: 5, fontSize: '0.9em', opacity: 0.8 }}>{progress}%</p>
              </div>
            )}

            <canvas
              ref={canvasRef}
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                border: "1px solid var(--border-color)",
                borderRadius: 8,
                background: "url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABGdBTUEAALGPC/xhBQAAAAlwSFlzAAAOwgAADsIBFShKgAAAABh0RVh0U29mdHdhcmUAcGFpbnQubmV0IDQuMC440b0fMAAAAC1JREFUOE9jJCQk9x8GBgYUpsEDhn1jIsOwd4xkAGJ8w7A3jGQAYnzDsDeMZAAAdt4CA/yD66sAAAAASUVORK5CYII=')",
                cursor: mode === 'manual' ? "crosshair" : "default",
                touchAction: "none"
              }}
              onMouseDown={mode === 'manual' ? startErase : undefined}
              onMouseUp={mode === 'manual' ? stopErase : undefined}
              onMouseMove={mode === 'manual' ? erase : undefined}
            ></canvas>
            <p style={{ textAlign: "center", marginTop: 10, fontSize: 14, color: "var(--text-secondary)" }}>
              {mode === 'manual' ? "Drag to Erase • Click Undo to revert" : "AI Processed Result"}
            </p>
          </div>
        )}
      </div>

      {/* RIGHT SIDE (TOOLS) */}
      <div
        style={{
          width: 350,
          background: "var(--card-bg)",
          padding: 30,
          borderLeft: "1px solid var(--border-color)",
          transition: "background 0.3s ease",
          display: "flex",
          flexDirection: "column"
        }}
      >
        <h2 style={{ marginBottom: 20, color: "var(--text-primary)" }}>Remove Background</h2>

        {/* TABS */}
        <div style={{ display: "flex", marginBottom: 25, borderRadius: 8, overflow: 'hidden', border: "1px solid var(--border-color)" }}>
          <button
            onClick={() => setMode('manual')}
            style={{
              flex: 1,
              padding: "10px",
              border: "none",
              background: mode === 'manual' ? "var(--accent-color)" : "var(--bg-primary)",
              color: mode === 'manual' ? "white" : "var(--text-primary)",
              cursor: "pointer",
              fontWeight: "bold",
              transition: "all 0.2s"
            }}
          >
            Manual
          </button>
          <button
            onClick={() => setMode('ai')}
            style={{
              flex: 1,
              padding: "10px",
              border: "none",
              background: mode === 'ai' ? "var(--accent-color)" : "var(--bg-primary)",
              color: mode === 'ai' ? "white" : "var(--text-primary)",
              cursor: "pointer",
              fontWeight: "bold",
              transition: "all 0.2s"
            }}
          >
            AI Auto
          </button>
        </div>

        {/* MANUAL CONTROLS */}
        {mode === 'manual' && activeImage && (
          <div style={{ marginBottom: 20 }}>
            <p style={{ color: "var(--text-primary)", marginBottom: 10 }}>Brush Size: {brushSize}px</p>
            <input
              type="range"
              min="5"
              max="100"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--accent-color)" }}
            />

            <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
              <button
                onClick={handleUndo}
                disabled={historyStep <= 0}
                style={{
                  flex: 1,
                  padding: "10px",
                  background: historyStep > 0 ? "var(--button-secondary)" : "var(--button-disabled)",
                  color: historyStep > 0 ? "var(--text-primary)" : "var(--text-disabled)",
                  border: "1px solid var(--border-color)",
                  borderRadius: 6,
                  cursor: historyStep > 0 ? "pointer" : "not-allowed",
                  fontWeight: "bold",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8
                }}
              >
                ↩ Undo
              </button>
            </div>

            <p style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 15 }}>
              Use the slider to adjust brush size. Click and drag on the image to erase.
            </p>
          </div>
        )}

        {/* AI CONTROLS */}
        {mode === 'ai' && (
          <div style={{ marginBottom: 20 }}>
            <p style={{ color: "var(--text-primary)", marginBottom: 15 }}>
              Automatically remove the background with one click using high-definition AI.
            </p>

            <button
              onClick={runAI}
              disabled={!activeImage || isProcessing}
              style={{
                width: "100%",
                padding: "15px",
                background: isProcessing ? "var(--button-disabled)" : "var(--accent-color)",
                color: "white",
                border: "none",
                borderRadius: 8,
                cursor: isProcessing || !activeImage ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                fontWeight: "bold"
              }}
            >
              {isProcessing ? "Processing..." : "Remove Background"}
            </button>
          </div>
        )}

        {/* SPACER */}
        <div style={{ flex: 1 }}></div>

        <button
          onClick={downloadImage}
          disabled={!activeImage || isProcessing}
          style={{
            marginTop: 20,
            width: "100%",
            padding: "18px",
            background: activeImage && !isProcessing ? "var(--success-color, #28a745)" : "var(--button-disabled)",
            color: "white",
            fontSize: 18,
            border: "none",
            borderRadius: 8,
            cursor: activeImage && !isProcessing ? "pointer" : "not-allowed",
            fontWeight: "bold"
          }}
        >
          Download Result
        </button>
      </div>
    </div>
  );
}

export default RemoveBackgroundProcess;
