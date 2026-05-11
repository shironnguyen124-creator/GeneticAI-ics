import { useState, useEffect } from "react"

function NumberInput({ label, note, value, onChange, min, max, step = 1, allowDecimal = true, allowNegative = true }) {
  const [hovered, setHovered] = useState(false)
  const [inputValue, setInputValue] = useState(value)

  // Đồng bộ hóa khi giá trị từ cha thay đổi (ví dụ nhấn nút Reset hoặc sửa từ nơi khác)
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Hàm xử lý khi rời khỏi ô input (Tự động đưa về khoảng min/max)
  const handleBlur = () => {
    let val = parseFloat(inputValue);
    if (isNaN(val)) {
      val = min ?? 0;
    } else {
      if (min !== undefined && val < min) val = min;
      if (max !== undefined && val > max) val = max;
    }
    setInputValue(val);
    onChange(val);
  };

  function increase() {
    let current = parseFloat(inputValue);
    if (isNaN(current)) current = min ?? 0;
    const next = current + step;
    if (max === undefined || next <= max) {
      setInputValue(next);
      onChange(next);
    }
  }

  function decrease() {
    let current = parseFloat(inputValue);
    if (isNaN(current)) current = min ?? 0;
    const next = current - step;
    if (min === undefined || next >= min) {
      setInputValue(next);
      onChange(next);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <p style={{
        fontFamily: "'Audiowide', sans-serif",
        fontSize: "0.65rem",
        letterSpacing: "2px",
        color: "rgba(255,255,255,0.4)",
        textTransform: "uppercase",
        margin: 0
      }}>
        {label}
      </p>

      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <div
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{
            display: "flex",
            alignItems: "center",
            borderRadius: "8px",
            border: `1px solid ${hovered ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)"}`,
            background: "rgba(255,255,255,0.03)",
            overflow: "hidden",
            transition: "all 0.2s ease",
            flex: 1,
          }}
        >
          <input
            type="text"
            value={inputValue}
            onBlur={handleBlur} // <--- QUAN TRỌNG: Kiểm tra min/max khi rời ô
            onChange={e => {
              const raw = e.target.value;
              
              // Tạo Regex kiểm tra định dạng nhập
              let regex = "^";
              if (allowNegative) regex += "-?";
              regex += "\\d*";
              if (allowDecimal) regex += "\\.?\\d*";
              regex += "$";
              const pattern = new RegExp(regex);

              if (!pattern.test(raw)) return;

              setInputValue(raw); // Cập nhật hiển thị ngay lập tức

              // Nếu là số hợp lệ, báo cho cha biết ngay, KHÔNG chặn bởi min/max lúc đang gõ
              const val = parseFloat(raw);
              if (!isNaN(val)) {
                onChange(val);
              }
            }}
            style={{
              flex: 1,
              background: "none",
              border: "none",
              outline: "none",
              color: "white",
              fontFamily: "'Audiowide', sans-serif",
              fontSize: "0.85rem",
              padding: "10px 12px",
              width: "100%",
            }}
          />

          <div style={{ display: "flex", flexDirection: "column", borderLeft: "1px solid rgba(255,255,255,0.08)" }}>
            <button
              onClick={increase}
              style={{
                background: "none", border: "none", color: "rgba(255,255,255,0.4)",
                cursor: "pointer", padding: "4px 8px", fontSize: "0.6rem",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
              }}
              onMouseEnter={e => e.target.style.color = "white"}
              onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.4)"}
            >▲</button>
            <button
              onClick={decrease}
              style={{
                background: "none", border: "none", color: "rgba(255,255,255,0.4)",
                cursor: "pointer", padding: "4px 8px", fontSize: "0.6rem",
              }}
              onMouseEnter={e => e.target.style.color = "white"}
              onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.4)"}
            >▼</button>
          </div>
        </div>

        <span style={{
          fontFamily: "'Rajdhani', sans-serif",
          fontSize: "0.75rem",
          color: "rgba(255,255,255,0.25)",
          letterSpacing: "1px",
          whiteSpace: "nowrap",
        }}>
          {note}
        </span>
      </div>
    </div>
  )
}

export default NumberInput