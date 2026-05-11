import { useState } from "react"

function MenuBar() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Nút 3 gạch */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "fixed",
          top: "20px",
          right: "20px",
          zIndex: 100,
          background: "none",
          border: "none",
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          gap: "5px",
          padding: "8px",
        }}
      >
        {/* 3 gạch — đổi thành dấu X khi mở */}
        <span style={{
          display: "block",
          width: "25px",
          height: "2px",
          background: "white",
          borderRadius: "2px",
          transition: "all 0.3s ease",
          transform: isOpen ? "rotate(45deg) translate(5px, 5px)" : "none",
        }} />
        <span style={{
          display: "block",
          width: "25px",
          height: "2px",
          background: "white",
          borderRadius: "2px",
          transition: "all 0.3s ease",
          opacity: isOpen ? 0 : 1,  // gạch giữa ẩn đi khi mở
        }} />
        <span style={{
          display: "block",
          width: "25px",
          height: "2px",
          background: "white",
          borderRadius: "2px",
          transition: "all 0.3s ease",
          transform: isOpen ? "rotate(-45deg) translate(5px, -5px)" : "none",
        }} />
      </button>

      {/* Thanh tác vụ */}
      <div style={{
        position: "fixed",
        top: 0,
        right: 0,
        width: "260px",
        height: "100vh",
        background: "rgba(0, 0, 0, 0.85)",
        backdropFilter: "blur(12px)",
        borderLeft: "1px solid rgba(255,255,255,0.08)",
        zIndex: 99,
        transform: isOpen ? "translateX(0)" : "translateX(100%)",
        transition: "transform 0.35s ease",
        display: "flex",
        flexDirection: "column",
        padding: "80px 30px 30px",
        gap: "8px",
      }}>

        {/* Menu items */}
        <MenuItem label="✦ Home" />
        <MenuItem label="✧ About Us" onClick={() => alert("About Us!")} />
        <MenuItem label="❂ Simulation" />


      </div>

      {/* Overlay tối phía sau — bấm ra ngoài để đóng */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 98,
            background: "rgba(0,0,0,0.3)",
          }}
        />
      )}
    </>
  )
}

// Component từng item trong menu
function MenuItem({ label, onClick }) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "rgba(255,255,255,0.07)" : "none",
        border: "none",
        borderRadius: "8px",
        color: "white",
        padding: "12px 16px",
        textAlign: "left",
        cursor: "pointer",
        fontSize: "0.95rem",
        letterSpacing: "1px",
        transition: "background 0.2s ease",
        width: "100%",
      }}
    >
      {label}
    </button>
  )
}

export default MenuBar