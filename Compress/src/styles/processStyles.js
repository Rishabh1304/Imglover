// This file contains a template for common theme-aware styles used across process components

export const processStyles = {
    // Main container
    container: {
        display: "flex",
        height: "100vh",
        background: "var(--bg-primary)",
        transition: "background 0.3s ease"
    },

    // Card/Panel background
    card: {
        background: "var(--card-bg)",
        transition: "background 0.3s ease"
    },

    // Primary button
    primaryButton: {
        background: "var(--button-primary)",
        color: "var(--button-primary-text)",
        transition: "all 0.3s ease"
    },

    // Text colors
    primaryText: {
        color: "var(--text-primary)"
    },

    secondaryText: {
        color: "var(--text-secondary)"
    },

    // Input fields
    input: {
        background: "var(--input-bg)",
        color: "var(--input-text)",
        border: "1px solid var(--input-border)",
        transition: "all 0.3s ease"
    },

    // Info box
    infoBox: {
        background: "var(--bg-secondary)",
        color: "var(--text-secondary)",
        border: "1px solid var(--border-light)",
        transition: "all 0.3s ease"
    }
};

// Common replacements for inline styles:
// - background: "#fff" or "white" → background: "var(--card-bg)"
// - background: "#f4f1faff" or similar light colors → background: "var(--bg-primary)"
// - background: "#5911dfff" → background: "var(--button-primary)"
// - color: "white" (in buttons) → color: "var(--button-primary-text)"
// - color: "gray" → color: "var(--text-secondary)"
// - border: "1px solid #ccc" → border: "1px solid var(--input-border)"
