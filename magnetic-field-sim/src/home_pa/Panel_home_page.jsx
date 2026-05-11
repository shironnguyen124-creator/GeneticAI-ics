import { useState } from "react"
import { useNavigate } from "react-router-dom"  // ← thêm

function GetStartedPanel({ isOpen, onClose }) {
  const navigate = useNavigate()  // ← thêm

  // ← thêm hàm này
  function handleSelect(path) {
    onClose()
    navigate(path)
  }

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 98,
            background: "rgba(0,0,0,0.4)",
            backdropFilter: "blur(4px)",
          }}
        />
      )}

      <div style={{
        position: "fixed",
        bottom: 0,
        left: "50%",
        transform: isOpen ? "translate(-50%, 0)" : "translate(-50%, 100%)",
        width: "500px",
        maxWidth: "90vw",
        background: "rgba(5, 10, 20, 0.92)",
        backdropFilter: "blur(16px)",
        borderRadius: "20px 20px 0 0",
        border: "1px solid rgba(255,255,255,0.08)",
        borderBottom: "none",
        zIndex: 99,
        transition: "transform 0.4s cubic-bezier(0.32, 0.72, 0, 1)",
        padding: "32px",
      }}>
        <div style={{
          width: "40px",
          height: "4px",
          background: "rgba(255,255,255,0.2)",
          borderRadius: "2px",
          margin: "0 auto 28px",
        }} />

        <h2 style={{
          fontFamily: "'Audiowide', sans-serif",
          fontSize: "1.1rem",
          letterSpacing: "3px",
          color: "white",
          marginBottom: "8px",
          textTransform: "uppercase",
        }}>Get Started</h2>

        <p style={{
          color: "rgba(255,255,255,0.4)",
          fontSize: "0.85rem",
          letterSpacing: "1px",
          marginBottom: "28px",
        }}>Chọn tính năng bạn muốn khám phá</p>

        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          marginBottom: "24px",
        }}>
          <PanelItem
            icon="🧲"
            title="Magnetic Simulation"
            desc="Mô phỏng từ trường tương tác"
            onClick={() => handleSelect("/magnetic")}  // ← truyền đúng
          />
        </div>

        <button
          onClick={onClose}
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.1)",
            background: "rgba(255,255,255,0.05)",
            color: "rgba(255,255,255,0.5)",
            cursor: "pointer",
            fontSize: "0.8rem",
            letterSpacing: "2px",
            fontFamily: "'Audiowide', sans-serif",
          }}
        >ĐÓNG</button>
      </div>
    </>
  )
}

function PanelItem({ icon, title, desc, onClick }) {  // ← thêm onClick
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onClick={onClick}                               // ← thêm onClick
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "16px",
        padding: "14px 16px",
        borderRadius: "10px",
        border: "1px solid rgba(255,255,255,0.06)",
        background: hovered ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.02)",
        cursor: "pointer",
        transition: "all 0.2s ease",
      }}
    >
      <span style={{ fontSize: "1.4rem" }}>{icon}</span>
      <div>
        <div style={{
          color: "white",
          fontSize: "0.85rem",
          letterSpacing: "1px",
          marginBottom: "3px",
          fontFamily: "'Audiowide', sans-serif",
        }}>{title}</div>
        <div style={{
          color: "rgba(255,255,255,0.4)",
          fontSize: "0.75rem",
        }}>{desc}</div>
      </div>
    </div>
  )
}

export default GetStartedPanel