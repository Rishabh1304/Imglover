import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function RemoveWatermark() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleStart = () => {
        navigate('/remove-watermark-process');
    };

    return (
        <div style={{
            minHeight: "100vh",
            background: "var(--bg-primary)",
            color: "var(--text-primary)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "40px"
        }}>
            <h1 style={{ fontSize: "42px", marginBottom: "20px", fontWeight: "800" }}>
                Remove Watermarks <span style={{ color: "var(--accent-color)" }}>Instantly</span>
            </h1>

            <p style={{ fontSize: "18px", maxWidth: "600px", color: "var(--text-secondary)", marginBottom: "40px", lineHeight: "1.6" }}>
                Clean up your images by removing unwanted watermarks, text, and logos using our smart AI-powered removal tool.
            </p>

            <div style={{
                display: "flex",
                gap: "20px",
                marginBottom: "60px"
            }}>
                <button
                    onClick={handleStart}
                    style={{
                        padding: "16px 40px",
                        fontSize: "18px",
                        background: "var(--accent-color)",
                        color: "white",
                        border: "none",
                        borderRadius: "50px",
                        cursor: "pointer",
                        fontWeight: "bold",
                        boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
                        transition: "transform 0.2s"
                    }}
                    onMouseOver={(e) => e.target.style.transform = "scale(1.05)"}
                    onMouseOut={(e) => e.target.style.transform = "scale(1)"}
                >
                    Remove Watermark Now
                </button>
            </div>

            <div style={{
                display: "flex",
                gap: "30px",
                flexWrap: "wrap",
                justifyContent: "center"
            }}>
                <FeatureCard title="Smart AI" desc="Detects and removes text intelligently." />
                <FeatureCard title="High Quality" desc="Retains original image details." />
                <FeatureCard title="Fast & Secure" desc="Process happens instantly in your browser." />
            </div>
        </div>
    );
}

const FeatureCard = ({ title, desc }) => (
    <div style={{
        background: "var(--card-bg)",
        padding: "30px",
        borderRadius: "20px",
        width: "250px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
        border: "1px solid var(--border-color)"
    }}>
        <h3 style={{ fontSize: "20px", marginBottom: "10px", color: "var(--text-primary)" }}>{title}</h3>
        <p style={{ color: "var(--text-secondary)" }}>{desc}</p>
    </div>
);

export default RemoveWatermark;
