  import { useState } from "react"
  import { useNavigate } from "react-router-dom"
  import Solenoid from "../Buddy/Solenoid"
  import Modal from "./training"
  import NumberInput from "../Buddy/Number_input"
  import Progress from "./model_progress"




  // Component tái sử dụng
  function InputField({ label, unit, value, onChange, onIncrease, onDecrease }) {
    return (
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px",
      }}>

        {/* Label trên */}
        <p style={{
          fontFamily: "'Audiowide', sans-serif",
          fontSize: "0.65rem",
          letterSpacing: "2px",
          color: "rgba(255,255,255,0.35)",
          textTransform: "uppercase",
          margin: 0,
        }}>{label}</p>

        {/* Input + Unit cùng hàng */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}>

          {/* Ô input */}
          <div style={{
            display: "flex",
            alignItems: "stretch",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "8px",
            overflow: "hidden",
            background: "none",
            flex: 1,
          }}>
            <input
              type="text"
              value={value}
              onChange={e => {
                const val = e.target.value
              if (val === "") {
                onChange(""); // cho phép xóa sạch
                return;
              }

              // chỉ cho số nguyên
              if (!/^\d+$/.test(val)) return;
              onChange(val);

              }}
              style={{
                flex: 1,
                background: "none",
                border: "none",
                outline: "none",
                color: "white",
                fontFamily: "'Audiowide', sans-serif",
                fontSize: "0.85rem",
                padding: "8px 12px",
              }}
            />
            <div style={{
              width: "1px",
              background: "rgba(255,255,255,0.08)",
              alignSelf: "stretch",
            }} />
            <div style={{ display: "flex", flexDirection: "column", width: "28px" }}>
              <button
                onClick={onIncrease}
                style={{
                  flex: 1, background: "none", border: "none",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  color: "rgba(255,255,255,0.3)", cursor: "pointer",
                  fontSize: "0.5rem", transition: "all 0.15s ease",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "white" }}
                onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "rgba(255,255,255,0.3)" }}
              >▲</button>
              <button
                onClick={onDecrease}
                style={{
                  flex: 1, background: "none", border: "none",
                  color: "rgba(255,255,255,0.3)", cursor: "pointer",
                  fontSize: "0.5rem", transition: "all 0.15s ease",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "white" }}
                onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "rgba(255,255,255,0.3)" }}
              >▼</button>
            </div>
          </div>

          {/* Unit bên phải */}
          <p style={{
            color: "rgba(255,255,255,0.25)",
            fontSize: "0.75rem",
            fontFamily: "'Audiowide', sans-serif",
            letterSpacing: "1px",
            whiteSpace: "nowrap",
            minWidth: "35px",
            margin: 0,
          }}>{unit}</p>

        </div>
      </div>
    )
  }

  function MagneticPage() {
    const navigate = useNavigate()
    const [hovered, setHovered] = useState(false)
    const [current, setCurrent] = useState("1")
    const [turns, setTurns] = useState("300")
    const [height, setHeight] = useState("10")
    const [radius, setRadius] = useState("20")
    const [thickness, setThickness] = useState("2")
    const [x, setX] = useState("")
    const [y, setY] = useState("")
    const [result, setResult] = useState({ value:""})
    const [modalOpen, setModalOpen] = useState(false)
    const [progressOpen, setProgressOpen] = useState(false)
    const [isComparing, setIsComparing] = useState(false);
    const [mphFiles, setMphFiles] = useState([]);
    const [selectedMph, setSelectedMph] = useState("");
    const [comsolImage, setComsolImage] = useState(null);
    const [isLoadingImg, setIsLoadingImg] = useState(false);
    const [config, setConfig] = useState({
    max_epochs:   6000,
    lbfgs_epochs: 1000,
    hidden_size:  48,
    grid_size:    10,
    lr_lbfgs:     0.09,
    n_interior:   8000,
    n_boundary:   200,
    optimizer:    "adam",
    use_lbfgs:   true,
    device:      "cuda",  
    })
const fetchComsolImage = async (fileName) => {
      if (!fileName) return;
      setIsLoadingImg(true);
      setComsolImage(null);

      const folderPath = "C:/Users/admin/OneDrive/Desktop/PTW/exports"; 
      const fullPath = `${folderPath}/${fileName}`;

      // Tạo gói dữ liệu (Payload)
      const payload = {
    filePath: fullPath,
    turns: turns,
    current: current,
    radius: radius,
    height: height,
    thickness: thickness,
      };

      console.log("Đang gửi Payload:", payload);

      try {
        const response = await fetch("http://localhost:8000/get-simulation-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (response.status === 422) {
            const errorDetail = await response.json();
            console.error("Lỗi 422 chi tiết:", errorDetail);
            alert("Dữ liệu gửi lên không đúng định dạng. Hãy kiểm tra Console F12.");
            return;
        }

        const data = await response.json();
        if (data.image) {
          setComsolImage(data.image);
        } else if (data.error) {
          alert("Lỗi từ COMSOL: " + data.error);
        }
      } catch (err) {
        console.error("Lỗi kết nối API:", err);
      } finally {
        setIsLoadingImg(false);
      }
    };


const handleOpenFolder = async () => {
  try {
    const dirHandle = await window.showDirectoryPicker();
    const files = [];
    for await (const entry of dirHandle.values()) {
      if (entry.kind === 'file' && entry.name.endsWith('.mph')) {
        files.push(entry.name);
      }
    }
    setMphFiles(files);
    if (files.length > 0) {
      setSelectedMph(files[0]);
      fetchComsolImage(files[0]); // <--- THÊM DÒNG NÀY ĐỂ LOAD ẢNH NGAY
    }
  } catch (err) {
    console.error("Hủy chọn hoặc trình duyệt không hỗ trợ:", err);
  }
};

// --- PHẦN STATE CHO CHAT ---

const [prompt, setPrompt] = useState("");
const [messages, setMessages] = useState([
  { role: "ai", text: "Hệ thống đã sẵn sàng. Tôi có thể giúp gì cho mô phỏng COMSOL của bạn?" }
]);
const [isTyping, setIsTyping] = useState(false);

// --- HÀM XỬ LÝ GỬI TIN NHẮN ---
const handlePromptSubmit = async (e) => {
  // Kiểm tra nếu nhấn Enter và ô nhập không trống
  if (e.key === "Enter" && prompt.trim() !== "") {
    e.preventDefault(); // Ngăn việc xuống dòng hoặc reload
    
    const userMessage = prompt;
    setPrompt(""); // Xóa sạch ô nhập ngay lập tức để tạo cảm giác mượt mà

    // 1. Hiển thị tin nhắn của Bạn lên giao diện ngay lập tức
    setMessages(prev => [...prev, { role: "user", text: userMessage }]);
    setIsTyping(true);

    try {
      // 2. Gọi đến Backend Flask (Cổng 5000)
      const response = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });
      
      if (!response.ok) throw new Error("Server lỗi");
      
      const data = await response.json();

      // 3. Hiển thị câu trả lời của AI và cập nhật luôn thông số (nếu có)
      setMessages(prev => [...prev, { role: "ai", text: data.reply }]);
      
      // TỰ ĐỘNG CẬP NHẬT INPUT NẾU AI TRẢ VỀ PARAMS
      if (data.parameters) {
        if (data.parameters.current) setCurrent(String(data.parameters.current));
        if (data.parameters.turns) setTurns(String(data.parameters.turns));
        if (data.parameters.radius) setRadius(String(data.parameters.radius));
      }

    } catch (error) {
      console.error("Lỗi kết nối AI:", error);
      setMessages(prev => [...prev, { role: "ai", text: "Không thể kết nối với hệ thống điều khiển. Hãy kiểm tra Backend Flask!" }]);
    } finally {
      setIsTyping(false);
    }
  }
};

const handleStopTraining = async () => {
  await fetch("http://localhost:8000/stop", { method: "POST" })
}


function resetTrainingState() {
  // reset progress / chart
  setProgressOpen(false)

  // nếu bạn có các state này thì reset hết
  setResult({ value: "" })



  // reset socket data nếu có
  window.__TRAINING_SESSION_ID__ = Date.now()
}


const handleSubmit = async () => {
    console.log("1. Gửi x:", x, "y:", y)
    try {
        const response = await fetch("http://localhost:8000/process", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ x: parseFloat(x), y: parseFloat(y) })
        })
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
        const data = await response.json()
        console.log("2. Data nhận về:", data)  // ← kiểm tra ở đây
        setResult({ value: data.result })       // ← dòng này có không?
    } catch (err) {
        console.error("Failed:", err)
    }
}

    const handleStartTraining = async () => {
      resetTrainingState() 
      setModalOpen(false) 
      setProgressOpen(true) 

      const payload = {
      ...config,
      max_epochs: Number(config.max_epochs),
      lbfgs_epochs: Number(config.lbfgs_epochs),
      hidden_size: Number(config.hidden_size),
      grid_size: Number(config.grid_size),
      n_interior: Number(config.n_interior),
      n_boundary: Number(config.n_boundary),
      lr_lbfgs: parseFloat(config.lr_lbfgs)
    };

    console.log("🚀 Sending payload to backend:", payload);
      try {
        const res = await fetch("http://localhost:8000/train", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
        const data = await res.json()
        console.log("Training started:", data)
      } catch (err) {
        console.error("Failed to start training:", err)
      }
    }

    // Chỉnh 2 giá trị này để điều chỉnh vị trí panel
    const PANEL_TOP = "50%"       // ← vị trí dọc: "50%" = giữa, "30%" = lên cao
    const PANEL_HEIGHT = "80vh"   // ← chiều cao: "80vh", "600px", ...

    return (
      <div style={{ position: "relative" }}>

      {/*Panel phải*/}
      <div style={{
        position: "fixed",
        top: PANEL_TOP,           // ← thêm PANEL_TOP như panel trái
        right: 0,                 // ← sát mép phải (bỏ 120px)
        transform: "translateY(-50%)",
        width: "420px",
        height: PANEL_HEIGHT,
        background: "rgba(5, 10, 20, 0.75)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.07)",
        borderRight: "none",
        borderRadius: "16px 0 0 16px",
        zIndex: 20,
        padding: "24px 20px",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
      }}>
      
        {/* Tiêu đề */}
        <p style={{
          fontFamily: "'Audiowide', sans-serif",
          fontSize: "1rem",
          letterSpacing: "3px",
          color: "rgba(255,255,255,0.3)",
          textTransform: "uppercase",
          margin: 0,
        }}>Current Parameters</p>

        <div style={{ height: "1px", background: "rgba(255,255,255,0.06)" }} />

        {/* Output values */}
  <div style={{
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  }}>

    {[
      { label: "Wire Loops", value: turns,     unit: "loops" },
      { label: "Height",     value: height,    unit: "cm"    },
      { label: "Radius",     value: radius,    unit: "cm"    },
      { label: "Thickness",  value: thickness, unit: "mm"    },
      { label: "Current",    value: current,   unit: "A"     },
    ].map(({ label, value, unit }) => (
      <div key={label} style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "8px 12px",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "8px",
        background: "rgba(255,255,255,0.02)",
      }}>

        {/* Label */}
        <p style={{
          fontFamily: "'Audiowide', sans-serif",
          fontSize: "0.65rem",
          letterSpacing: "2px",
          color: "rgba(255,255,255,0.35)",
          textTransform: "uppercase",
          margin: 0,
        }}>{label}</p>

        {/* Value + Unit */}
        <div style={{ display: "flex", alignItems: "baseline", gap: "5px" }}>
          <p style={{
            fontFamily: "'Audiowide', sans-serif",
            fontSize: "0.9rem",
            color: "rgba(255,255,255,0.8)",
            margin: 0,
          }}>{value || "—"}</p>
          <p style={{
            fontFamily: "'Audiowide', sans-serif",
            fontSize: "0.6rem",
            color: "rgba(255,255,255,0.25)",
            margin: 0,
          }}>{unit}</p>
        </div>

      </div>
    ))}

  </div>
        
        {/*========================================================================================================*/}

        {/* Đường kẻ phân cách */}
        <div style={{
          height: "1px",
          background: "rgba(255,255,255,0.06)",
          margin: "4px 0",
        }} />


        {/* ← THÊM CHỮ VÀO ĐÂY */}
        <p style={{
          fontFamily: "'Audiowide', sans-serif",
          fontSize: "1rem",
          letterSpacing: "2px",
          color: "rgba(255,255,255,0.35)",
          textTransform: "uppercase",
          margin: 0,
        }}>Result</p>


        {/* X và Y cùng hàng */}
  <div style={{
    display: "flex",
    flex: 1,
    gap: "12px",
    width: "100%",
  }}>

    {/* Input X */}
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "6px",
      flex: "none",
      width: "48%",
    }}>
      <p style={{
        fontFamily: "'Audiowide', sans-serif",
        fontSize: "0.65rem",
        letterSpacing: "2px",
        color: "rgba(255,255,255,0.35)",
        textTransform: "uppercase",
        margin: 0,
      }}>X</p>
      <div style={{
        display: "flex",
        alignItems: "stretch",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "8px",
        overflow: "hidden",
      }}>
        <input
          type="text"
          value={x}
          onChange={e => {
            const val = e.target.value
            if (val === "" || val === "." || val === "-" || /^-?\d*\.?\d*$/.test(val)) {
              setX(val)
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
            padding: "8px 12px",
          }}
        />
      </div>
    </div>

    {/* Input Y */}
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "6px",
      flex: "none",
      width: "48%",
    }}>
      <p style={{
        fontFamily: "'Audiowide', sans-serif",
        fontSize: "0.65rem",
        letterSpacing: "2px",
        color: "rgba(255,255,255,0.35)",
        textTransform: "uppercase",
        margin: 0,
      }}>Y</p>
      <div style={{
        display: "flex",
        alignItems: "stretch",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "8px",
        overflow: "hidden",
      }}>
        <input
          type="text"
          value={y}
          onChange={e => {
            const val = e.target.value
            if (val === "" || val === "." || val === "-" || /^-?\d*\.?\d*$/.test(val)) {
              setY(val)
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
            padding: "8px 12px",
          }}
        />
      </div>
    </div>

  </div>

  <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "6px",
      flex: 1,
    }}>
      <p style={{
        fontFamily: "'Audiowide', sans-serif",
        fontSize: "0.65rem",
        letterSpacing: "2px",
        color: "rgba(255,255,255,0.35)",
        textTransform: "uppercase",
        margin: 0,
      }}>Result</p>
      <div style={{
        display: "flex",
        alignItems: "stretch",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "8px",
        overflow: "hidden",
      }}>
        <input
          type="text"
          value={result.value|| "—"}
          readOnly
          style={{
            flex: 1,
            background: "none",
            border: "none",
            outline: "none",
            color: "white",
            fontFamily: "'Audiowide', sans-serif",
            fontSize: "0.85rem",
            padding: "8px 12px",
          }}
        />
      </div>
    </div>

        {/* Nút Start — đẩy xuống cuối */}
      <div style={{ marginTop: "auto" }}>
        <div style={{
          padding: "1px",
          borderRadius: "8px",
          background: "linear-gradient(135deg, #1a3a6b, #0d2244)",
        }}>
          <button
          onClick={handleSubmit}
            onMouseEnter={e => {
              e.currentTarget.style.background = "linear-gradient(135deg, #2a6fcc 0%, #1a4a8a 50%, #0d2f5e 100%)";
              e.currentTarget.style.boxShadow = "0 0 18px rgba(80, 160, 255, 0.5), 0 0 40px rgba(40, 100, 200, 0.25)";
              e.currentTarget.style.backgroundImage = "linear-gradient(135deg, #ffffff 0%, #cce0ff 100%)";
              e.currentTarget.style.WebkitBackgroundClip = "text";
              e.currentTarget.style.backgroundClip = "text";
              e.currentTarget.style.WebkitTextFillColor = "transparent";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "linear-gradient(135deg, #1a4a8a 0%, #0d2f5e 50%, #091e3d 100%)";
              e.currentTarget.style.boxShadow = "none";
              e.currentTarget.style.backgroundImage = "linear-gradient(135deg, #ffffff 0%, #a0b8d8 100%)";
              e.currentTarget.style.WebkitBackgroundClip = "text";
              e.currentTarget.style.backgroundClip = "text";
              e.currentTarget.style.WebkitTextFillColor = "transparent";
            }}
            style={{
              width: "100%",
              padding: "12px 20px",
              borderRadius: "7px",
              border: "none",
              cursor: "pointer",
              fontFamily: "'Audiowide', sans-serif",
              fontSize: "0.75rem",
              letterSpacing: "3px",
              textTransform: "uppercase",
              transition: "background 0.3s ease, box-shadow 0.3s ease",
              background: "linear-gradient(135deg, #1a4a8a 0%, #0d2f5e 50%, #091e3d 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              backgroundImage: "linear-gradient(135deg, #ffffff 0%, #a0b8d8 100%)",
            }}
          >
            Start Simulation
          </button>

      
    </div>
  </div>
      
      </div>

        {/* ── Panel trái ── */}
        <div style={{
          position: "fixed",
          top: PANEL_TOP,
          left: 0,
          transform: "translateY(-50%)",
          width: "400px",
          height: PANEL_HEIGHT,   // ← chỉnh ở đây
          background: "rgba(5, 10, 20, 0.75)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.07)",
          borderLeft: "none",
          borderRadius: "0 16px 16px 0",
          zIndex: 20,
          padding: "24px 20px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}>

          {/* Tiêu đề */}
          <p style={{
            fontFamily: "'Audiowide', sans-serif",
            fontSize: "1rem",
            letterSpacing: "3px",
            color: "rgba(255,255,255,0.3)",
            textTransform: "uppercase",
            margin: 0,
          }}>Controls</p>

          {/* Đường kẻ */}
          <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", flexShrink: 0 }} />

          {/* 5 ô input */}
          <InputField
            label="Wire Loops"
            unit="loops"
            value={turns}
            onChange={setTurns}
            onIncrease={() => setTurns(t => String((parseFloat(t) || 0) + 1))}
            onDecrease={() => setTurns(t => String(Math.max((parseFloat(t) || 0) - 1, 1)))}
          />

          <InputField
            label="Height"
            unit="cm"
            value={height}
            onChange={setHeight}
            onIncrease={() => setHeight(t => String((parseFloat(t) || 0) + 1))}
            onDecrease={() => setHeight(t => String(Math.max((parseFloat(t) || 0) - 1, 1)))}
          />

          <InputField
            label="Radius"
            unit="cm"
            value={radius}
            onChange={setRadius}
            onIncrease={() => setRadius(t => String((parseFloat(t) || 0) + 0.5))}
            onDecrease={() => setRadius(t => String(Math.max((parseFloat(t) || 0) - 0.5, 0.1)))}
          />

          <InputField
            label="Wire Thickness"
            unit="mm"
            value={thickness}
            onChange={setThickness}
            onIncrease={() => setThickness(t => String((parseFloat(t) || 0) + 0.1))}
            onDecrease={() => setThickness(t => String(Math.max((parseFloat(t) || 0) - 0.1, 0.1)))}
          />

          <InputField
            label="Current"
            unit="A"
            value={current}
            onChange={setCurrent}
            onIncrease={() => setCurrent(t => String((parseFloat(t) || 0) + 0.5))}
            onDecrease={() => setCurrent(t => String(Math.max((parseFloat(t) || 0) - 0.5, 0)))}
          />

  {/* Nút Start Training */}
  <div style={{ marginTop: "auto" }}>
    <div style={{
      padding: "1px",
      borderRadius: "8px",
      background: "linear-gradient(135deg, #1a3a6b, #0d2244)",
    }}>
      <button
        onClick={() => setIsComparing(true)}
        onMouseEnter={e => {
          e.currentTarget.style.background = "linear-gradient(135deg, #2a6fcc 0%, #1a4a8a 50%, #0d2f5e 100%)";
          e.currentTarget.style.boxShadow = "0 0 18px rgba(80, 160, 255, 0.5), 0 0 40px rgba(40, 100, 200, 0.25)";
          e.currentTarget.style.backgroundImage = "linear-gradient(135deg, #ffffff 0%, #cce0ff 100%)";
          e.currentTarget.style.WebkitBackgroundClip = "text";
          e.currentTarget.style.backgroundClip = "text";
          e.currentTarget.style.WebkitTextFillColor = "transparent";
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = "linear-gradient(135deg, #1a4a8a 0%, #0d2f5e 50%, #091e3d 100%)";
          e.currentTarget.style.boxShadow = "none";
          e.currentTarget.style.backgroundImage = "linear-gradient(135deg, #ffffff 0%, #a0b8d8 100%)";
          e.currentTarget.style.WebkitBackgroundClip = "text";
          e.currentTarget.style.backgroundClip = "text";
          e.currentTarget.style.WebkitTextFillColor = "transparent";
        }}
        style={{
          width: "100%",
          padding: "12px 20px",
          borderRadius: "7px",
          border: "none",
          cursor: "pointer",
          fontFamily: "'Audiowide', sans-serif",
          fontSize: "0.75rem",
          letterSpacing: "3px",
          textTransform: "uppercase",
          transition: "background 0.3s ease, box-shadow 0.3s ease",
          background: "linear-gradient(135deg, #1a4a8a 0%, #0d2f5e 50%, #091e3d 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          backgroundImage: "linear-gradient(135deg, #ffffff 0%, #a0b8d8 100%)",
        }}
      >
        Compare to Comsol
      </button>
    </div>
  </div>
  

  {/* Nút Start Training */}
  <div style={{ marginTop: "auto" }}>
    <div style={{
      padding: "1px",
      borderRadius: "8px",
      background: "linear-gradient(135deg, #1a3a6b, #0d2244)",
    }}>
      <button
        onClick={() => setModalOpen(true)}   
        onMouseEnter={e => {
          e.currentTarget.style.background = "linear-gradient(135deg, #2a6fcc 0%, #1a4a8a 50%, #0d2f5e 100%)";
          e.currentTarget.style.boxShadow = "0 0 18px rgba(80, 160, 255, 0.5), 0 0 40px rgba(40, 100, 200, 0.25)";
          e.currentTarget.style.backgroundImage = "linear-gradient(135deg, #ffffff 0%, #cce0ff 100%)";
          e.currentTarget.style.WebkitBackgroundClip = "text";
          e.currentTarget.style.backgroundClip = "text";
          e.currentTarget.style.WebkitTextFillColor = "transparent";
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = "linear-gradient(135deg, #1a4a8a 0%, #0d2f5e 50%, #091e3d 100%)";
          e.currentTarget.style.boxShadow = "none";
          e.currentTarget.style.backgroundImage = "linear-gradient(135deg, #ffffff 0%, #a0b8d8 100%)";
          e.currentTarget.style.WebkitBackgroundClip = "text";
          e.currentTarget.style.backgroundClip = "text";
          e.currentTarget.style.WebkitTextFillColor = "transparent";
        }}
        style={{
          width: "100%",
          padding: "12px 20px",
          borderRadius: "7px",
          border: "none",
          cursor: "pointer",
          fontFamily: "'Audiowide', sans-serif",
          fontSize: "0.75rem",
          letterSpacing: "3px",
          textTransform: "uppercase",
          transition: "background 0.3s ease, box-shadow 0.3s ease",
          background: "linear-gradient(135deg, #1a4a8a 0%, #0d2f5e 50%, #091e3d 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          backgroundImage: "linear-gradient(135deg, #ffffff 0%, #a0b8d8 100%)",
        }}
      >
        Configure Training
      </button>
    </div>
  </div>

  </div>
        <Progress
          isOpen={progressOpen}
          onClose={() => setProgressOpen(false)}
          onStop={() => {
            handleStopTraining()     // gọi API /stop
            setProgressOpen(false)
          }}
        />


        {/* Modal — nằm NGOÀI div button, trước thẻ đóng </div> của panel */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Config"
        >
          
        {/* Thêm CSS custom scrollbar vào đây */}
    <style>{`
      .modal-scroll::-webkit-scrollbar {
        width: 4px;
      }
      .modal-scroll::-webkit-scrollbar-track {
        background: rgba(255,255,255,0.03);
        border-radius: 10px;
      }
      .modal-scroll::-webkit-scrollbar-thumb {
        background: rgba(255,255,255,0.15);
        border-radius: 10px;
      }
      .modal-scroll::-webkit-scrollbar-thumb:hover {
        background: rgba(255,255,255,0.3);
      }
    `}</style>

    {/* div scroll — nội dung phải nằm TRONG này */}
    <div
      className="modal-scroll"
      style={{
        display: "grid",
        flexDirection: "column",
        gap: "16px",
        overflowY: "auto",
        maxHeight: "450px",
        paddingRight: "8px",
        gridTemplateColumns: "1fr 1fr",
      }}
    >
      {/* Các NumberInput đặt ở đây */}
      <NumberInput
        label="Max Epochs"
        note="training turns"
        value={config.max_epochs}
        
  onChange={(e) => {
    // Thử cả 2 trường hợp: nếu là giá trị trực tiếp hoặc là event
    const val = e?.target ? e.target.value : e; 
    console.log("Giá trị thực tế nhận được:", val);
    
    if (val !== undefined) {
      setConfig(prev => ({
        ...prev,
        max_epochs: Number(val)
      }));
    }
  }}
        
        min={1}
        max={20000}
        step={1}
        allowDecimal={false}
        allowNegative={false}
      />

      <NumberInput
        label="L-BFGS Epochs"
        note="Fine-tuning"
        value={config.lbfgs_epochs}
        onChange={val =>
          setConfig(c => ({
            ...c,
            lbfgs_epochs: Number(val)
          }))
        }
        min={1}
        max={5000}
        step={1}
        allowDecimal={false}
        allowNegative={false}
      />

      <NumberInput
        label="Hidden Size"
        note="KAN layer width"
        value={config.hidden_size}
        onChange={val =>
          setConfig(c => ({
            ...c,
            hidden_size: Number(val)
          }))
        }
        min={1}
        max={256}
        step={1}
        allowDecimal={false}
        allowNegative={false}
      />

      <NumberInput
        label="Grid Size"
        note="KAN spline"
        value={config.grid_size}
        onChange={val =>
          setConfig(c => ({
            ...c,
            grid_size: Number(val)
          }))
        }
        min={1}
        max={50}
        step={1}
        allowDecimal={false}
        allowNegative={false}
      />

      <NumberInput
        label="LR L-BFGS"
        note="Learning rate"
        value={config.lr_lbfgs}
        onChange={val =>
          setConfig(c => ({
            ...c,
            lr_lbfgs: Number(val)
          }))
        }
        min={0.001}
        max={1.0}
        step={0.01}
      />

      <NumberInput
        label="N Interior"
        note="Collocation points"
        value={config.n_interior}
        onChange={val =>
          setConfig(c => ({
            ...c,
            n_interior: Number(val)
          }))
        }
        min={1}
        max={30000}
        step={1}
        allowDecimal={false}
        allowNegative={false}
      />

      <NumberInput
        label="N Boundary"
        note="Points per side"
        value={config.n_boundary}
        onChange={val =>
          setConfig(c => ({
            ...c,
            n_boundary: Number(val)
          }))
        }
        min={1}
        max={1000}
        step={1}
        allowDecimal={false}
        allowNegative={false}
      />

    
    
  <div style={{  display: "flex", flexDirection: "column", gap: "8px" }}>
    <p style={{
      fontFamily: "'Audiowide', sans-serif",
      fontSize: "0.65rem",
      letterSpacing: "2px",
      color: "rgba(255,255,255,0.4)",
      textTransform: "uppercase",
      margin: 0,
    }}>
      Device
    </p>

    {/* ← Bọc select + note trong div row này */}
    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "12px" }}>
      <select
        value={config.device}
        onChange={e => setConfig(c => ({ ...c, device: e.target.value }))}
        style={{
          flex: 1,              // ← bỏ width: "100%", dùng flex: 1
          padding: "10px 14px",
          borderRadius: "8px",
          border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(255,255,255,0.03)",
          color: "white",
          fontFamily: "'Audiowide', sans-serif",
          fontSize: "0.65rem",
          letterSpacing: "1px",
          cursor: "pointer",
          appearance: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.4)' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 14px center",
          paddingRight: "36px",
          outline: "none",
        }}
      >
        <option value="cpu"  style={{ background: "#1a1a2e", color: "white" }}>CPU</option>
        <option value="cuda" style={{ background: "#1a1a2e", color: "white" }}>CUDA (GPU)</option>
      </select>

      <span style={{
        fontFamily: "'Rajdhani', sans-serif",
        fontSize: "0.75rem",
        color: "rgba(255,255,255,0.2)",
        whiteSpace: "nowrap",
      }}>
        Training accelerator
      </span>
    </div>


  </div>

      {/* Divider */}
  <div style={{
    gridColumn: "1 / -1",
    height: "1px",
    background: "rgba(255,255,255,0.06)",
  }} />

  {/* Chọn optimizer — chiếm 2 cột */}
  <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: "8px" }}>
    <p style={{
      fontFamily: "'Audiowide', sans-serif",
      fontSize: "0.65rem",
      letterSpacing: "2px",
      color: "rgba(255,255,255,0.4)",
      textTransform: "uppercase",
      margin: 0,
    }}>
      Optimizer
    </p>

    {/* 4 nút chọn optimizer */}
    <div style={{ display: "flex", gap: "8px" }}>
      {["adam", "adamw", "sgd", "rmsprop"].map(opt => (
        <button
          key={opt}
          onClick={() => setConfig(c => ({ ...c, optimizer: opt }))}
          style={{
            flex: 1,
            padding: "8px 0",
            borderRadius: "8px",
            border: config.optimizer === opt
              ? "1px solid rgba(255,255,255,0.4)"
              : "1px solid rgba(255,255,255,0.08)",
            background: config.optimizer === opt
              ? "rgba(255,255,255,0.12)"
              : "rgba(255,255,255,0.03)",
            color: config.optimizer === opt
              ? "white"
              : "rgba(255,255,255,0.35)",
            fontFamily: "'Audiowide', sans-serif",
            fontSize: "0.65rem",
            letterSpacing: "1px",
            cursor: "pointer",
            textTransform: "uppercase",
            transition: "all 0.2s ease",
          }}
        >
          {opt}
        </button>
      ))}
    </div>
  </div>

  {/* Toggle L-BFGS — chiếm 2 cột */}
  <div style={{
    gridColumn: "1 / -1",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.08)",
    background: "rgba(255,255,255,0.03)",
  }}>
    <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
      <span style={{
        fontFamily: "'Audiowide', sans-serif",
        fontSize: "0.65rem",
        letterSpacing: "2px",
        color: "rgba(255,255,255,0.4)",
        textTransform: "uppercase",
      }}>
        L-BFGS Fine-tuning
      </span>
      <span style={{
        fontFamily: "'Rajdhani', sans-serif",
        fontSize: "0.75rem",
        color: "rgba(255,255,255,0.2)",
      }}>
        Chạy sau Adam để tinh chỉnh
      </span>
    </div>

    {/* Toggle switch */}
    <div
      onClick={() => setConfig(c => ({ ...c, use_lbfgs: !c.use_lbfgs }))}
      style={{
        width: "40px",
        height: "22px",
        borderRadius: "11px",
        background: config.use_lbfgs
          ? "rgba(255,255,255,0.3)"
          : "rgba(255,255,255,0.08)",
        cursor: "pointer",
        position: "relative",
        transition: "background 0.2s ease",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div style={{
        position: "absolute",
        top: "3px",
        left: config.use_lbfgs ? "20px" : "3px",
        width: "14px",
        height: "14px",
        borderRadius: "50%",
        background: "white",
        transition: "left 0.2s ease",
      }} />
    </div>
  </div>

      {/* Nút gửi config đi train */}
      <button
        onClick={() => {
          setModalOpen(false)
          handleStartTraining()
        }}
        style={{
          gridColumn: "1 / -1", 
          marginTop: "8px",
          padding: "10px",
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.15)",
          borderRadius: "8px",
          color: "white",
          fontFamily: "'Audiowide', sans-serif",
          fontSize: "0.75rem",
          letterSpacing: "2px",
          cursor: "pointer",
          transition: "background 0.2s ease",
        }}
        onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.14)"}
        onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.08)"}
      >
        START TRAINING
      </button>
    </div>

        </Modal>

      {/*  Compare to comsol*/}
      {isComparing && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 9999,
          display: "flex",
          gap: "2px", // Khoảng cách nhỏ giữa 2 panel
          background: "rgba(0, 0, 0, 0.8)", // Làm tối nền phía sau
          backdropFilter: "blur(4px)",
          padding: "20px",
          boxSizing: "border-box"
        }}>

    <div
      onClick={() => setIsComparing(false)} // Click ra ngoài là đóng
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(4px)",
        zIndex: 3, // Thấp hơn Panel
      }}
    />

          
          {/* Nút Đóng (Close) */}
          <button 
            onClick={() => setIsComparing(false)}
            style={{
              position: "absolute",
              background: "none",
              zIndex: 4,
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
              right: "20px",
              top: "20px"
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "rgba(255,255,255,0.08)"
              e.currentTarget.style.color = "white"
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "none"
              e.currentTarget.style.color = "rgba(255,255,255,0.4)"
            }}
          >
            ✕
          </button>

{/* Panel Bên Trái */}
<div style={{
  position: "absolute",
  top: "55px",
  left: "20px",
  width: "535px",
  height: "650px",
  zIndex: 4,
  background: "rgba(5, 10, 20, 0.85)", // Đậm hơn một chút để dễ đọc tin nhắn
  borderRadius: "12px",
  border: "1px solid rgba(80, 160, 255, 0.2)",
  display: "flex",
  flexDirection: "column",
  color: "white",
  overflow: "hidden" // Ngăn nội dung tràn ra ngoài
}}>
  
  {/* KHU VỰC HIỂN THỊ TIN NHẮN */}
{/* KHU VỰC HIỂN THỊ TIN NHẮN */}
<div style={{
  flex: 1,
  padding: "20px",
  overflowY: "auto",
  display: "flex",
  flexDirection: "column",
  gap: "15px",
  scrollbarWidth: "thin",
}}>
  {messages.map((msg, index) => (
    <div key={index} style={{
      alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
      maxWidth: "80%",
      padding: "10px 15px",
      borderRadius: "10px",
      fontSize: "0.85rem",
      fontFamily: "'Audiowide', sans-serif",
      background: msg.role === "user" 
        ? "rgba(80, 160, 255, 0.15)" 
        : "rgba(255, 255, 255, 0.05)",
      border: msg.role === "user" 
        ? "1px solid rgba(80, 160, 255, 0.4)" 
        : "1px solid rgba(255, 255, 255, 0.1)",
      color: "#ffffff",
      boxShadow: msg.role === "user" ? "0 0 15px rgba(80, 160, 255, 0.05)" : "none"
    }}>
      <span style={{ 
        fontSize: "0.6rem", 
        display: "block", 
        marginBottom: "4px", 
        opacity: 0.5,
        color: msg.role === "user" ? "#50a0ff" : "#ff5050" 
      }}>
        {msg.role === "user" ? "SYSTEM OPERATOR" : "COMSOL AI INTERFACE"}
      </span>
      
      {/* Nội dung văn bản của tin nhắn */}
      <div>{msg.text}</div>

      {/* Ô HIỂN THỊ TẢI FILE (Chỉ hiện khi có downloadUrl) */}
      {msg.downloadUrl && (
        <div style={{
          marginTop: "12px",
          padding: "12px",
          background: "rgba(0, 0, 0, 0.3)",
          borderRadius: "8px",
          border: "1px dashed rgba(80, 160, 255, 0.5)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "10px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "1.2rem" }}>📄</span>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: "0.7rem", color: "#50a0ff" }}>READY TO DOWNLOAD</div>
              <div style={{ fontSize: "0.6rem", opacity: 0.7, maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis" }}>
                {msg.fileName || "simulation_result.mph"}
              </div>
            </div>
          </div>
          
          <a 
            href={msg.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              width: "100%",
              padding: "6px 0",
              background: "#50a0ff",
              color: "#050a14",
              textAlign: "center",
              borderRadius: "4px",
              textDecoration: "none",
              fontSize: "0.7rem",
              fontWeight: "bold",
              transition: "0.3s",
              boxShadow: "0 0 10px rgba(80, 160, 255, 0.3)"
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "#fff";
              e.target.style.boxShadow = "0 0 15px rgba(255, 255, 255, 0.5)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "#50a0ff";
              e.target.style.boxShadow = "0 0 10px rgba(80, 160, 255, 0.3)";
            }}
          >
            DOWNLOAD .MPH
          </a>
        </div>
      )}
    </div>
  ))}
  
  {isTyping && (
    <div style={{ color: "#50a0ff", fontSize: "0.7rem", fontFamily: "'Audiowide', sans-serif", animate: "pulse 1.5s infinite" }}>
      ⚡ ANALYZING MULTIPHYSICS PARAMETERS...
    </div>
  )}
</div>

  {/* Ô NHẬP PROMPT (Giữ nguyên vị trí của bạn nhưng tinh chỉnh style) */}
  <div style={{
    padding: "20px",
    background: "rgba(0,0,0,0.2)",
    borderTop: "1px solid rgba(255,255,255,0.05)"
  }}>
    <div style={{
      width: "100%",
      padding: "10px",
      background: "rgba(255, 255, 255, 0.03)",
      border: "1px solid rgba(80, 160, 255, 0.3)",
      borderRadius: "10px",
      display: "flex",
      alignItems: "center",
      gap: "10px"
    }}>
      <span style={{ color: "#50a0ff", fontFamily: "'Audiowide', sans-serif", fontSize: "0.7rem" }}>
        {">_"}
      </span>
      <input
          type="text"
          placeholder="Ask AI to adjust parameters..."
          value={prompt} // Phải là prompt (không có s)
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handlePromptSubmit} // Phải gọi đúng tên hàm vừa sửa ở trên
          style={{
            flex: 1,
            background: "none",
            border: "none",
            outline: "none",
            color: "white",
            fontFamily: "'Audiowide', sans-serif",
            fontSize: "0.8rem",
                }}
      />
      <div style={{
        fontSize: "0.6rem",
        color: "rgba(80, 160, 255, 0.5)",
        border: "1px solid rgba(80, 160, 255, 0.3)",
        padding: "2px 6px",
        borderRadius: "4px"
      }}>
        ENTER
      </div>
    </div>
  </div>
</div>

{/* Panel Bên Phải - GIAO DIỆN MỚI ĐÃ FIX LỖI HIỂN THỊ */}
<div style={{
  position: "absolute",
  top: "55px",
  right: "20px",
  width: "935px",
  height: "650px",
  zIndex: 4,
  background: "rgba(5, 10, 20, 0.85)",
  borderRadius: "12px",
  border: "1px solid rgba(255,255,255,0.1)",
  display: "flex",
  flexDirection: "column", // Xếp dọc: Ảnh trên, Select dưới
  padding: "20px",
  gap: "20px",
  color: "white",
  overflow: "hidden"
}}>

  {/* 1. KHUNG HIỂN THỊ ẢNH (Phần phía trên) */}
  <div style={{
    flex: 1, // Tự động chiếm hết không gian bên trên
    background: "rgba(0, 0, 0, 0.5)",
    borderRadius: "10px",
    border: "1px solid rgba(80, 160, 255, 0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden"
  }}>
    {isLoadingImg ? (
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontFamily: 'Audiowide', color: '#50a0ff', fontSize: '1rem' }}>
          ⚡ EXTRACTING FROM COMSOL...
        </p>
        <p style={{ fontSize: '0.7rem', opacity: 0.5 }}>Please wait a few seconds</p>
      </div>
    ) : comsolImage ? (
      <img 
        src={`data:image/png;base64,${comsolImage}`} 
        alt="COMSOL Result" 
        style={{ 
          width: "100%", 
          height: "100%", 
          objectFit: "contain", // Giữ nguyên tỉ lệ ảnh
          display: "block" 
        }} 
      />
    ) : (
      <p style={{ color: 'rgba(255,255,255,0.2)', fontFamily: 'Audiowide', fontSize: '0.8rem' }}>
        CHOOSE A .MPH FILE TO VIEW SIMULATION RESULT
      </p>
    )}
  </div>

  {/* 2. KHU VỰC CHỌN FILE (Phần phía dưới) */}
  <div style={{
    height: "120px", // Cố định chiều cao vùng điều khiển
    padding: "20px",
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "8px",
    border: "1px solid rgba(255, 80, 80, 0.2)",
  }}>
    <label style={{ 
      display: "block", 
      color: "rgba(255,255,255,0.5)", 
      fontSize: "10px", 
      marginBottom: "10px", 
      fontFamily: 'Audiowide' 
    }}>
      COMSOL SOURCE FILE (.MPH)
    </label>
    
    <div style={{ display: "flex", gap: "12px" }}>
      <select 
        value={selectedMph}
        onChange={(e) => {
          setSelectedMph(e.target.value);
          fetchComsolImage(e.target.value);
        }}
        style={{
          flex: 1,
          background: "#050a14",
          color: "white",
          border: "1px solid rgba(255,255,255,0.1)",
          padding: "12px",
          borderRadius: "6px",
          fontFamily: 'Audiowide',
          fontSize: '0.8rem',
          outline: "none"
        }}
      >
        {mphFiles.length > 0 ? (
          mphFiles.map((name, idx) => <option key={idx} value={name}>{name}</option>)
        ) : (
          <option>No files loaded...</option>
        )}
      </select>

      <button 
        onClick={handleOpenFolder}
        style={{
          background: "linear-gradient(135deg, #ff5050 0%, #a30000 100%)",
          color: "white",
          border: "none",
          padding: "0 25px",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "0.75rem",
          fontFamily: 'Audiowide',
          fontWeight: "bold",
          transition: "0.3s"
        }}
      >
        BROWSE FOLDER
      </button>
    </div>
  </div>
</div>
        </div>
      )}


        <Solenoid />

        {/* Back + Title */}
        <div style={{
          position: "fixed",
          top: "20px",
          left: "0%",
          right: 0,
          zIndex: 100,
          display: "flex",
          alignItems: "center",
          padding: "0 24px",
        }}>
          <div style={{
            padding: "1px",
            borderRadius: "8px",
            background: "linear-gradient(120deg, #333340, #aaaabc, #ffffff, #333340)",
            backgroundSize: "300% 100%",
            animation: "borderGradient 4s linear infinite",
          }}>
            <button
              onClick={() => navigate("/")}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              style={{
                display: "block",
                padding: "10px 20px",
                borderRadius: "7px",
                border: "none",
                cursor: "pointer",
                fontFamily: "'Audiowide', sans-serif",
                fontSize: "0.8rem",
                letterSpacing: "2px",
                textTransform: "uppercase",
                transition: "all 0.3s ease",
                background: hovered ? "rgba(5, 10, 20, 0.7)" : "rgba(5, 10, 20, 0.98)",
                color: hovered ? "#ffffff" : "rgba(255,255,255,0.5)",
              }}
            >← BACK</button>
          </div>

          <div style={{ flex: 1, textAlign: "center" }}>
            <h1 className="title">Magnetic Simulation</h1>
            <p className="subtitle">⚛ Interactive Field Visualizer</p>
          </div>

          <div style={{ width: "100px" }} />
        </div>

      </div>
    )
  }



  export default MagneticPage