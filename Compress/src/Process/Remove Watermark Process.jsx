import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


function RemoveWatermarkProcess() {
    const { user } = useAuth();
    const location = useLocation();
    const passedImage = location.state?.image || null;

    // State for toggles
    const [images, setImages] = useState([]);
    const [activeImage, setActiveImage] = useState(null);
    const [brushSize, setBrushSize] = useState(25);


    // History for the image only
    const [imageHistory, setImageHistory] = useState([]);
    const [imageStep, setImageStep] = useState(-1);

    // History for the mask strokes
    const [maskHistory, setMaskHistory] = useState([]);
    const [maskStep, setMaskStep] = useState(-1);

    const [isProcessing, setIsProcessing] = useState(false);


    const canvasRef = useRef(null);
    const maskCanvasRef = useRef(null);
    const ctxRef = useRef(null);
    const maskCtxRef = useRef(null);
    const isDrawing = useRef(false);

    // Load passed image
    useEffect(() => {
        if (passedImage) {
            setImages([{ name: "Imported Image", url: passedImage }]);
        }
    }, [passedImage]);

    // Upload
    const handleUpload = () => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const newImage = { name: file.name, url: reader.result };
                setImages((prev) => [...prev, newImage]);
                openEditor(newImage);
            };
            reader.readAsDataURL(file);
        };
        input.click();
    };

    const openEditor = (img) => {
        setActiveImage(img);
        setImageHistory([]);
        setImageStep(-1);
        setMaskHistory([]);
        setMaskStep(-1);

        setTimeout(() => {
            const canvas = canvasRef.current;
            const maskCanvas = maskCanvasRef.current;
            if (!canvas || !maskCanvas) return;

            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            const maskCtx = maskCanvas.getContext("2d");

            ctxRef.current = ctx;
            maskCtxRef.current = maskCtx;

            const imageObj = new Image();
            imageObj.src = img.url;
            imageObj.onload = () => {
                canvas.width = imageObj.width;
                canvas.height = imageObj.height;
                maskCanvas.width = imageObj.width;
                maskCanvas.height = imageObj.height;

                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(imageObj, 0, 0);
                maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);

                saveImageHistory();
                saveMaskHistory(); // Initial empty mask
            };
        }, 100);
    };

    // ==========================
    // HISTORY LOGIC
    // ==========================
    const saveImageHistory = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const imageData = ctxRef.current.getImageData(0, 0, canvas.width, canvas.height);
        const newHistory = imageHistory.slice(0, imageStep + 1);
        newHistory.push(imageData);
        if (newHistory.length > 20) newHistory.shift();
        setImageHistory(newHistory);
        setImageStep(newHistory.length - 1);
    };

    const saveMaskHistory = () => {
        const maskCanvas = maskCanvasRef.current;
        if (!maskCanvas) return;
        const imageData = maskCtxRef.current.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
        const newHistory = maskHistory.slice(0, maskStep + 1);
        newHistory.push(imageData);
        if (newHistory.length > 20) newHistory.shift();
        setMaskHistory(newHistory);
        setMaskStep(newHistory.length - 1);
    };

    const handleUndo = () => {
        // Priority: Undo mask stroke if exists, else undo image process
        if (maskStep > 0) {
            const prevStep = maskStep - 1;
            const imageData = maskHistory[prevStep];
            maskCtxRef.current.putImageData(imageData, 0, 0);
            setMaskStep(prevStep);
        } else if (imageStep > 0) {
            const prevStep = imageStep - 1;
            const imageData = imageHistory[prevStep];
            ctxRef.current.putImageData(imageData, 0, 0);
            setImageStep(prevStep);
            // When undoing an image process, clear the mask too
            maskCtxRef.current.clearRect(0, 0, maskCanvasRef.current.width, maskCanvasRef.current.height);
            saveMaskHistory();
        }
    };

    // ==========================
    // BRUSHING
    // ==========================
    const startDraw = (e) => {
        isDrawing.current = true;
        draw(e);
    };

    const stopDraw = () => {
        if (isDrawing.current) {
            isDrawing.current = false;
            saveMaskHistory();
        }
    };

    const draw = (e) => {
        if (!isDrawing.current) return;
        const canvas = maskCanvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const ctx = maskCtxRef.current;
        ctx.beginPath();
        ctx.arc(x, y, brushSize, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 0, 0, 0.6)"; // Red overlay
        ctx.fill();
    };

    // ==========================
    // REMOVAL LOGIC
    // ==========================
    const processRemoval = () => {
        if (!activeImage || maskStep <= 0) return;

        setIsProcessing(true);
        setTimeout(() => {
            performInpainting();
            setIsProcessing(false);
        }, 100);
    };

    const performInpainting = useCallback(async () => {
        const canvas = canvasRef.current;
        const maskCanvas = maskCanvasRef.current;
        const ctx = ctxRef.current;
        const maskCtx = maskCtxRef.current;
        if (!canvas || !maskCanvas || !ctx || !maskCtx) return;

        const width = canvas.width;
        const height = canvas.height;

        const imgData = ctx.getImageData(0, 0, width, height);
        const maskData = maskCtx.getImageData(0, 0, width, height);

        const data = imgData.data;
        const mask = maskData.data;

        // Check if there's actually a mask to process
        let hasMask = false;
        for (let i = 0; i < mask.length; i += 4) {
            if (mask[i + 3] > 0) {
                hasMask = true;
                break;
            }
        }
        if (!hasMask) return;

        setIsProcessing(true);

        return new Promise((resolve) => {
            setTimeout(() => {
                const isValid = new Uint8Array(width * height);
                for (let i = 0; i < width * height; i++) {
                    isValid[i] = mask[i * 4 + 3] === 0 ? 1 : 0;
                }

                // Optimization: Identify the bounding box of the mask to reduce iteration range
                let minX = width, minY = height, maxX = 0, maxY = 0;
                for (let y = 0; y < height; y++) {
                    for (let x = 0; x < width; x++) {
                        if (isValid[y * width + x] === 0) {
                            if (x < minX) minX = x;
                            if (x > maxX) maxX = x;
                            if (y < minY) minY = y;
                            if (y > maxY) maxY = y;
                        }
                    }
                }

                // Add padding to bounding box
                minX = Math.max(0, minX - 10);
                minY = Math.max(0, minY - 10);
                maxX = Math.min(width - 1, maxX + 10);
                maxY = Math.min(height - 1, maxY + 10);

                const iterations = 120;
                const offsets = [
                    [-1, 0], [1, 0], [0, -1], [0, 1],
                    [-1, -1], [1, -1], [-1, 1], [1, 1],
                    [-2, -2], [2, -2], [-2, 2], [2, 2],
                    [-4, -4], [4, -4], [-4, 4], [4, 4]
                ];

                const grainAmount = 2.0;

                for (let pass = 0; pass < iterations; pass++) {
                    let passChanged = false;
                    const reverse = pass % 2 === 1;

                    for (let i = minY; i <= maxY; i++) {
                        const y = reverse ? (maxY - (i - minY)) : i;
                        for (let j = minX; j <= maxX; j++) {
                            const x = reverse ? (maxX - (j - minX)) : j;

                            const idx = (y * width + x);
                            if (isValid[idx] === 0) {
                                let r = 0, g = 0, b = 0, weightSum = 0;

                                for (let o of offsets) {
                                    const nx = x + o[0];
                                    const ny = y + o[1];

                                    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                                        const nIdx = (ny * width + nx);
                                        if (isValid[nIdx] === 1) {
                                            const dIdx = nIdx * 4;
                                            const distSq = (o[0] * o[0] + o[1] * o[1]);
                                            const weight = 1.0 / distSq;
                                            r += data[dIdx] * weight;
                                            g += data[dIdx + 1] * weight;
                                            b += data[dIdx + 2] * weight;
                                            weightSum += weight;
                                        }
                                    }
                                }

                                if (weightSum > 0) {
                                    const dIdx = idx * 4;
                                    const jitter = (Math.random() - 0.5) * grainAmount;

                                    data[dIdx] = Math.min(255, Math.max(0, (r / weightSum) + jitter));
                                    data[dIdx + 1] = Math.min(255, Math.max(0, (g / weightSum) + jitter));
                                    data[dIdx + 2] = Math.min(255, Math.max(0, (b / weightSum) + jitter));
                                    data[dIdx + 3] = 255;
                                    isValid[idx] = 1;
                                    passChanged = true;
                                }
                            }
                        }
                    }
                    if (!passChanged) break;
                }

                ctx.putImageData(imgData, 0, 0);
                maskCtx.clearRect(0, 0, width, height);
                saveImageHistory();
                setMaskHistory([]);
                setMaskStep(-1);
                saveMaskHistory();
                setIsProcessing(false);
                resolve();
            }, 50);
        });
    }, [activeImage]);



    const download = () => {
        const link = document.createElement("a");
        link.download = "result.png";
        link.href = canvasRef.current.toDataURL("image/png");
        link.click();
    };

    return (
        <div style={{
            display: "flex",
            height: "calc(100vh - 65px)",
            background: "var(--bg-primary)",
            overflow: "hidden"
        }}>
            {/* MAIN CONTENT AREA */}
            <div style={{
                flex: 1,
                padding: "40px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "30px",
                overflowY: "auto",
                background: "var(--bg-secondary)"
            }}>
                {!activeImage ? (
                    <div style={{
                        width: "100%",
                        height: "400px",
                        border: "2px dashed var(--border-color)",
                        borderRadius: "20px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: "20px",
                        background: "var(--card-bg)"
                    }}>
                        <div style={{ fontSize: "60px" }}>🖼️</div>
                        <h3 style={{ color: "var(--text-primary)" }}>Upload an image to remove watermark</h3>
                        <button
                            onClick={handleUpload}
                            style={{
                                padding: "15px 40px",
                                fontSize: "18px",
                                background: "var(--accent-color)",
                                color: "white",
                                border: "none",
                                borderRadius: "30px",
                                cursor: "pointer",
                                fontWeight: "bold",
                                boxShadow: "0 10px 20px rgba(0,0,0,0.1)"
                            }}
                        >
                            Upload Image
                        </button>
                    </div>
                ) : (
                    <div style={{
                        width: "100%",
                        maxWidth: "1200px",
                        background: "var(--card-bg)",
                        padding: "30px",
                        borderRadius: "20px",
                        boxShadow: "0 10px 40px rgba(0,0,0,0.2)"
                    }}>
                        {/* Comparison Switcher (Desktop side-by-side) */}
                        <div style={{
                            display: "flex",
                            gap: "20px",
                            justifyContent: "center",
                            alignItems: "stretch",
                            flexWrap: "wrap"
                        }}>
                            {/* Original */}
                            <div style={{ flex: 1, minWidth: "300px", textAlign: "center" }}>
                                <h4 style={{ marginBottom: "15px", color: "var(--text-secondary)" }}>Original</h4>
                                <div style={{
                                    position: "relative",
                                    background: "#f8f9fa",
                                    borderRadius: "12px",
                                    overflow: "hidden",
                                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                                }}>
                                    <img
                                        src={activeImage.url}
                                        alt="Original"
                                        style={{ width: "100%", height: "auto", display: "block" }}
                                    />
                                </div>
                            </div>

                            {/* Result / Editor */}
                            <div style={{ flex: 1, minWidth: "300px", textAlign: "center" }}>
                                <h4 style={{ marginBottom: "15px", color: "var(--text-primary)" }}>Watermark Removed</h4>
                                <div style={{
                                    position: "relative",
                                    background: "#f8f9fa",
                                    borderRadius: "12px",
                                    overflow: "hidden",
                                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                                }}>
                                    <canvas
                                        ref={canvasRef}
                                        style={{
                                            maxWidth: "100%",
                                            maxHeight: "100%",
                                            display: "block",
                                            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                                            borderRadius: "8px",
                                            imageRendering: "auto" // Changed from manual pixelated looks if any
                                        }}
                                    />
                                    <canvas
                                        ref={maskCanvasRef}
                                        style={{
                                            position: "absolute",
                                            top: 0,
                                            left: 0,
                                            width: "100%",
                                            height: "100%",
                                            cursor: "crosshair",
                                            touchAction: "none"
                                        }}
                                        onMouseDown={startDraw}
                                        onMouseUp={stopDraw}
                                        onMouseMove={draw}
                                    />
                                    {isProcessing && (
                                        <div style={{
                                            position: "absolute",
                                            top: 0,
                                            left: 0,
                                            width: "100%",
                                            height: "100%",
                                            background: "rgba(0,0,0,0.6)",
                                            display: "flex",
                                            flexDirection: "column",
                                            justifyContent: "center",
                                            alignItems: "center",
                                            color: "white",
                                            zIndex: 10
                                        }}>
                                            <div className="spinner" style={{
                                                width: "40px",
                                                height: "40px",
                                                border: "4px solid rgba(255,255,255,0.3)",
                                                borderTop: "4px solid white",
                                                borderRadius: "50%",
                                                animation: "spin 1s linear infinite",
                                                marginBottom: "10px"
                                            }}></div>
                                            <span style={{ fontWeight: "bold" }}>Removing Watermark...</span>
                                        </div>
                                    )}


                                </div>
                            </div>
                        </div>

                        {/* Controls Bottom Bar */}
                        <div style={{
                            marginTop: "30px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            background: "rgba(0,0,0,0.05)",
                            padding: "20px",
                            borderRadius: "15px"
                        }}>


                            <div style={{ display: "flex", gap: "15px" }}>
                                <button
                                    onClick={handleUndo}
                                    style={{
                                        padding: "10px 20px",
                                        borderRadius: "8px",
                                        border: "1px solid var(--border-color)",
                                        background: "white",
                                        cursor: "pointer"
                                    }}
                                >
                                    ↩ Undo
                                </button>
                                <button
                                    onClick={() => openEditor(activeImage)}
                                    style={{
                                        padding: "10px 20px",
                                        borderRadius: "8px",
                                        border: "1px solid var(--border-color)",
                                        background: "white",
                                        cursor: "pointer"
                                    }}
                                >
                                    🔄 Reset
                                </button>
                                <button
                                    onClick={download}
                                    style={{
                                        padding: "10px 30px",
                                        borderRadius: "8px",
                                        background: "var(--accent-color)",
                                        color: "white",
                                        border: "none",
                                        fontWeight: "bold",
                                        cursor: "pointer"
                                    }}
                                >
                                    Download
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* RIGHT SIDEBAR (MANUAL TOOLS) */}
            <div style={{
                width: "350px",
                background: "var(--card-bg)",
                padding: "30px",
                borderLeft: "1px solid var(--border-color)",
                overflowY: "auto",
                display: activeImage ? "block" : "none"
            }}>
                <h3 style={{ marginBottom: "20px", color: "var(--text-primary)" }}>Manual Edit</h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginBottom: "25px" }}>
                    If the AI missed any spots, use the manual brush to highlight them.
                </p>

                <div style={{ marginBottom: "30px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                        <span style={{ color: "var(--text-primary)" }}>Brush Size</span>
                        <span style={{ color: "var(--accent-color)", fontWeight: "bold" }}>{brushSize}px</span>
                    </div>
                    <input
                        type="range"
                        min="5"
                        max="100"
                        value={brushSize}
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        style={{ width: "100%", accentColor: "var(--accent-color)" }}
                    />
                </div>

                <button
                    onClick={processRemoval}
                    disabled={maskStep <= 0 || isProcessing}
                    style={{
                        width: "100%",
                        padding: "15px",
                        background: maskStep > 0 ? "var(--accent-color)" : "#eee",
                        color: maskStep > 0 ? "white" : "#999",
                        border: "none",
                        borderRadius: "12px",
                        fontWeight: "bold",
                        cursor: maskStep > 0 ? "pointer" : "default",
                        transition: "0.3s"
                    }}
                >
                    Apply Manual Brush
                </button>


            </div>

            <style>{`
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                input[type=range] { -webkit-appearance: none; height: 6px; background: #ddd; border-radius: 5px; outline: none; }
                input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; background: var(--accent-color); border-radius: 50%; cursor: pointer; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.2); }
            `}</style>
        </div>
    );
}

export default RemoveWatermarkProcess;
