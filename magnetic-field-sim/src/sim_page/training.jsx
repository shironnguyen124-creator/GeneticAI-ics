import { useState } from "react"

function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null

  return (
    <>
      {/* Overlay tối */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.6)",
          backdropFilter: "blur(4px)",
          zIndex: 200,
        }}
      />

      {/* Modal box */}
      <div style={{
        position: "fixed",
        top: "61%",
        left: "50%",
        transform: "translateY(-50%)",
        zIndex: 201,
        height: "600px",
        width: "620px",
        background: "rgba(5, 10, 20, 0.95)",
        backdropFilter: "blur(16px)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "16px",
        padding: "28px 28px 24px",
        animation: "modalSlideUp 1.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
      }}>

        {/* Header */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}>
          <p style={{
            fontFamily: "'Audiowide', sans-serif",
            fontSize: "0.9rem",
            letterSpacing: "3px",
            color: "rgba(255,255,255,0.7)",
            textTransform: "uppercase",
            margin: 0,
          }}>{title}</p>

          {/* Nút đóng */}
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "6px",
              color: "rgba(255,255,255,0.4)",
              cursor: "pointer",
              width: "28px",
              height: "28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.8rem",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "rgba(255,255,255,0.08)"
              e.currentTarget.style.color = "white"
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "none"
              e.currentTarget.style.color = "rgba(255,255,255,0.4)"
            }}
          >✕</button>
        </div>

        {/* Đường kẻ */}
        <div style={{
          height: "1px",
          background: "rgba(255,255,255,0.06)",
          marginBottom: "20px",
        }} />

        {/* Nội dung — truyền vào qua children */}
        {children}

      </div>
    </>
  )
}

export default Modal