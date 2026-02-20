import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function BlurFaceProcess() {
  const { user } = useAuth();
  const location = useLocation();
  const passedImage = location.state?.image || null;
  const passedName = location.state?.name || null;

  const [images, setImages] = useState([]);
  const [activeIndex, setActiveIndex] = useState(null);

  // Store blur areas per image: { 0: [{x,y,width,height}], 1: [...], ... }
  const [blurAreasMap, setBlurAreasMap] = useState({});
  const [imageFormats, setImageFormats] = useState({}); // Track original format for each image

  useEffect(() => {
    if (passedImage && passedName) {
      setImages([{ name: passedName, url: passedImage }]);
      setBlurAreasMap({ 0: [] });
      setImageFormats({ 0: "image/png" }); // Default to PNG for passed images
    }
  }, [passedImage, passedName]);

  // Upload Images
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
        setBlurAreasMap((prev) => ({ ...prev, [newIndex]: [] }));
        setImageFormats((prev) => ({ ...prev, [newIndex]: file.type || "image/png" }));
      };
      reader.readAsDataURL(file);
    };

    input.click();
  };

  const deleteImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    const updatedMap = { ...blurAreasMap };
    delete updatedMap[index];
    setBlurAreasMap(updatedMap);

    const updatedFormats = { ...imageFormats };
    delete updatedFormats[index];
    setImageFormats(updatedFormats);
  };

  const deleteAll = () => {
    setImages([]);
    setBlurAreasMap({});
    setImageFormats({});
  };

  // Add blur box for specific image
  const addBlurArea = (imgIndex) => {
    setBlurAreasMap((prev) => ({
      ...prev,
      [imgIndex]: [...(prev[imgIndex] || []), { x: 50, y: 50, width: 120, height: 120 }],
    }));
  };

  // Drag blur box
  const handleDrag = (e, imgIndex, areaIndex) => {
    const imgContainer = e.target.parentElement;
    const rect = imgContainer.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const updatedMap = { ...blurAreasMap };
    const area = updatedMap[imgIndex][areaIndex];

    updatedMap[imgIndex][areaIndex] = {
      ...area,
      x: mouseX - area.width / 2,
      y: mouseY - area.height / 2,
    };

    setBlurAreasMap(updatedMap);
  };

  const stopDrag = () => setActiveIndex(null);

  // Resize blur box
  const handleResize = (imgIndex, areaIndex, type) => {
    const updatedMap = { ...blurAreasMap };
    const area = updatedMap[imgIndex][areaIndex];

    if (type === "increase") {
      area.width += 10;
      area.height += 10;
    } else {
      area.width = Math.max(40, area.width - 10);
      area.height = Math.max(40, area.height - 10);
    }

    updatedMap[imgIndex][areaIndex] = area;
    setBlurAreasMap(updatedMap);
  };

  // Apply blur to one image
  const applyBlur = (imgUrl, imgName, areas, imgFormat) => {
    const canvas = document.createElement("canvas");
    const img = new Image();
    img.src = imgUrl;

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);

      areas.forEach((area) => {
        ctx.filter = "blur(35px)";
        ctx.drawImage(
          canvas,
          area.x * (img.width / 300),
          area.y * (img.height / 260),
          area.width * (img.width / 300),
          area.height * (img.height / 260),
          area.x * (img.width / 300),
          area.y * (img.height / 260),
          area.width * (img.width / 300),
          area.height * (img.height / 260)
        );
        ctx.filter = "none";
      });

      // Determine file extension based on format
      const extension = imgFormat === "image/jpeg" ? ".jpg" : imgFormat.split("/")[1];

      const output = canvas.toDataURL(imgFormat);
      const link = document.createElement("a");
      link.href = output;
      link.download = imgName.replace(/\.\w+$/, "") + "_blurred." + extension;
      link.click();
    };
  };

  const convertAll = async () => {

    images.forEach((img, index) => applyBlur(img.url, img.name, blurAreasMap[index] || [], imageFormats[index] || "image/png"));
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
      <div style={{ flex: 1, padding: "40px", background: "var(--bg-primary)" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 20, marginBottom: 20 }}>
          <button
            onClick={deleteAll}
            style={{ background: "var(--button-primary)", color: "var(--button-primary-text)", padding: "10px 20px", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: "bold" }}
          >
            Delete All
          </button>

          <button
            onClick={handleUpload}
            style={{ width: 45, height: 45, borderRadius: "50%", background: "var(--accent-color)", border: "none", cursor: "pointer", color: "white", fontSize: 28, fontWeight: "bold" }}
          >
            +
          </button>
        </div>

        <div style={{ display: "flex", gap: 40, flexWrap: "wrap" }}>
          {images.map((img, imgIndex) => (
            <div
              key={imgIndex}
              style={{ width: 300, padding: 20, background: "var(--card-bg)", borderRadius: 12, boxShadow: "0px 2px 10px rgba(0,0,0,0.1)", position: "relative", textAlign: "center" }}
            >
              <button
                onClick={() => deleteImage(imgIndex)}
                style={{ position: "absolute", right: "-8px", top: "-8px", background: "var(--error-color)", color: "white", width: 32, height: 32, borderRadius: "50%", border: "2px solid var(--bg-primary)", cursor: "pointer", fontWeight: "bold", fontSize: "18px", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s ease", boxShadow: "0 2px 6px rgba(0,0,0,0.2)", zIndex: 10 }}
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

              <div style={{ position: "relative" }} onMouseUp={stopDrag} onMouseLeave={stopDrag}>
                <img src={img.url} style={{ width: "100%", height: 260, objectFit: "contain", borderRadius: 8 }} />

                {(blurAreasMap[imgIndex] || []).map((area, areaIndex) => (
                  <div
                    key={areaIndex}
                    onMouseDown={() => setActiveIndex(areaIndex)}
                    onMouseMove={(e) => activeIndex === areaIndex && handleDrag(e, imgIndex, areaIndex)}
                    style={{ position: "absolute", left: area.x, top: area.y, width: area.width, height: area.height, border: "2px solid var(--accent-color)", background: "rgba(0,0,0,0.2)", cursor: "move" }}
                  >
                    <button
                      onClick={() => handleResize(imgIndex, areaIndex, "increase")}
                      style={{ position: "absolute", bottom: -30, left: 0, background: "var(--accent-color)", color: "white", borderRadius: 5, padding: "3px 8px", border: "none", cursor: "pointer" }}
                    >
                      +
                    </button>
                    <button
                      onClick={() => handleResize(imgIndex, areaIndex, "decrease")}
                      style={{ position: "absolute", bottom: -30, right: 0, background: "var(--accent-color)", color: "white", borderRadius: 5, padding: "3px 8px", border: "none", cursor: "pointer" }}
                    >
                      -
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={() => addBlurArea(imgIndex)}
                style={{ marginTop: 10, width: "100%", padding: 10, background: "var(--accent-color)", color: "white", borderRadius: 8, border: "none", cursor: "pointer" }}
              >
                Add Blur Area
              </button>

              <p style={{ marginTop: 10, color: "var(--text-primary)" }}>{img.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div style={{ width: 350, background: "var(--card-bg)", padding: 30, borderLeft: "1px solid var(--border-color)", transition: "background 0.3s ease" }}>
        <h2 style={{ marginBottom: 20, color: "var(--text-primary)" }}>Blur Options</h2>
        <div style={{ background: "var(--bg-secondary)", padding: 20, borderRadius: 10, color: "var(--text-primary)", fontSize: 15, border: "1px solid var(--border-light)" }}>
          Draw blur areas on the image to hide faces.
        </div>
        <button
          onClick={convertAll}
          style={{ marginTop: 40, width: "100%", padding: "18px", background: "var(--accent-color)", color: "white", fontSize: 18, border: "none", borderRadius: 8, cursor: "pointer" }}
        >
          Apply Blur
        </button>
      </div>
    </div>
  );
}

export default BlurFaceProcess;
