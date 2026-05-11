import { useState } from "react"
import GetStartedPanel from "./Panel_home_page"

function GetStartedButton() {
  const [hovered, setHovered] = useState(false)
  const [panelOpen, setPanelOpen] = useState(false)

  return (
    <>
    <div style={{
      position: "fixed",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      zIndex: 10,
    }}>

      {/* Viền chạy dạng đường kẻ mỏng */}
      <div style={{
        padding: "1px",
        borderRadius: "8px",
        background: "linear-gradient(120deg, #333340, #aaaabc, #ffffff, #333340)",
        backgroundSize: "300% 100%",
        animation: "borderGradient 4s linear infinite",
        boxShadow: "none",
      }}>

        {/* Nút bên trong */}
        <button
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onClick={() => setPanelOpen(true)}
          style={{
            display: "block",
            padding: "14px 40px",
            borderRadius: "8px",       /* 8px - 1px padding = 7px để khớp */
            border: "none",
            cursor: "pointer",
            fontSize: "0.9rem",
            letterSpacing: "3px",
            textTransform: "uppercase",
            fontFamily: "'Audiowide', sans-serif",
            color: hovered ? "#ffffff" : "rgba(255,255,255,0.7)",
            background: hovered
              ? "rgba(255, 255, 255, 0.05)"
              : "rgba(5, 10, 20, 0.98)",
            transition: "all 0.3s ease",
          }}
        >
          Get Started
        </button>
      </div>
    </div>
    
    {/* Panel */}
      <GetStartedPanel
        isOpen={panelOpen}
        onClose={() => setPanelOpen(false)}
      />
    </>
  )
}

export default GetStartedButton