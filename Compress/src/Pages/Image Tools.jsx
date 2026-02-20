import React from "react";
import { useNavigate } from "react-router-dom";

function ImageTool() {
  const navigate = useNavigate();

  const Card = ({ title, desc, route }) => (
    <div
      onClick={() => navigate(route)}
      style={{
        width: "260px",
        background: "var(--card-bg)",
        padding: "18px",
        borderRadius: "14px",
        boxShadow: "0 4px 12px var(--card-shadow)",
        cursor: "pointer",
        transition: "all 0.25s ease",
        border: "1px solid var(--border-color)",
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = "scale(1.03)";
        e.currentTarget.style.boxShadow = "0 8px 20px var(--card-hover-shadow)";
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = "scale(1)";
        e.currentTarget.style.boxShadow = "0 4px 12px var(--card-shadow)";
      }}
    >
      <h2 style={{
        fontSize: "18px",
        fontWeight: 600,
        color: "var(--text-primary)"
      }}>{title}</h2>
      <p style={{
        color: "var(--text-secondary)",
        marginTop: "6px",
        lineHeight: "1.4"
      }}>
        {desc}
      </p>
    </div>
  );

  const SectionTitle = ({ children }) => (
    <h1
      style={{
        margin: "40px 0 20px 0",
        fontSize: "28px",
        fontWeight: 700,
        color: "var(--text-primary)",
      }}
    >
      {children}
    </h1>
  );

  return (
    <div
      style={{
        padding: "25px",
        minHeight: "100vh",
        background: "var(--bg-primary)",
        transition: "background 0.3s ease",
      }}
    >
      {/* Header */}
      <h1
        style={{
          textAlign: "center",
          fontSize: "30px",
          fontWeight: "700",
          marginTop: "15px",
          color: "var(--text-primary)",
        }}
      >
        All the tools you need to edit images in bulk.
      </h1>

      <h2
        style={{
          textAlign: "center",
          color: "var(--text-secondary)",
          fontWeight: 400,
          marginTop: "10px",
          marginBottom: "40px",
        }}
      >
        Fast, simple, and efficient.
      </h2>

      {/* CONVERT SECTION */}
      <SectionTitle>Convert</SectionTitle>

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        <Card
          title="Convert to JPG"
          desc="Convert PNG, WEBP, GIF images into JPG format."
          route="/Convert-to-JPG"
        />

        <Card
          title="Convert to PNG"
          desc="Easily convert JPG and WEBP to PNG format."
          route="/convert-to-png"
        />

        <Card
          title="Convert to WEBP"
          desc="Convert JPG or PNG images into WEBP format."
          route="/convert-to-webp"
        />
      </div>

      {/* MODIFY SECTION */}
      <SectionTitle>Modify</SectionTitle>

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        <Card
          title="Resize Image"
          desc="Resize JPG, PNG, SVG, or GIF by setting custom width & height."
          route="/Resize-Image"
        />

        <Card
          title="Crop & Rotate Image"
          desc="Crop or rotate JPG, PNG, or GIF images easily."
          route="/Crop-Image"
        />
      </div>

      {/* OPTIMIZE SECTION */}
      <SectionTitle>Optimize</SectionTitle>

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        <Card
          title="Compress Image"
          desc="Compress images without losing quality."
          route="/Compress-Image"
        />

        <Card
          title="Remove Background"
          desc="AI and manual high-quality background removal."
          route="/Remove-Background"
        />
      </div>

      {/* SECURITY SECTION */}
      <SectionTitle>Security</SectionTitle>

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        <Card
          title="Watermark Image"
          desc="Add image or text watermarks."
          route="/Watermark-Image"
        />

        <Card
          title="Blur Face"
          desc="Automatically detect and blur faces."
          route="/Blur-Face"
        />

        <Card
          title="Remove Watermark"
          desc="Manual removal of text and logos using brush."
          route="/remove-watermark"
        />
      </div>
    </div>
  );
}

export default ImageTool;

