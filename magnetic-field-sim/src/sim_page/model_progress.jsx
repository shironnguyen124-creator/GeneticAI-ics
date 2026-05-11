import React, { useState, useEffect, useRef } from "react"
import Chart from "react-apexcharts";
import io from "socket.io-client";
import Plotly from 'plotly.js-dist'


function HeatmapPlot({ grid, type }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!grid || !ref.current) return;
    const { x, y, A, B_mag, quiver } = grid;

    if (type === "A") {
      Plotly.react(ref.current, [{
        type: "heatmap", x, y, z: A,
        colorscale: "Viridis",
        colorbar: { title: "A (Wb/m)" },
      }], {
        margin: { t: 10, l: 40, r: 10, b: 40 },
        paper_bgcolor: "transparent",
        plot_bgcolor: "transparent",
        font: { color: "#fff" },
      }, { responsive: true });

    } else {
      const scale = 0.08;
      const arrows = quiver.x.map((qx, i) => ({
        type: "line",
        x0: qx, y0: quiver.y[i],
        x1: qx + quiver.bx[i] * scale,
        y1: quiver.y[i] + quiver.by[i] * scale,
        line: { color: "white", width: 1 },
      }));

      Plotly.react(ref.current, [{
        type: "heatmap", x, y, z: B_mag,
        colorscale: "Inferno",
        colorbar: { title: "|B| (T)" },
      }], {
        shapes: arrows,
        margin: { t: 10, l: 40, r: 10, b: 40 },
        paper_bgcolor: "transparent",
        plot_bgcolor: "transparent",
        font: { color: "#fff" },
      }, { responsive: true });
    }
  }, [grid, type]);

  return <div ref={ref} style={{ width: "100%", height: "100%", minHeight: "280px" }} />;
}

export default function Progress({ isOpen, onClose }) {


  const chartOptions = (title, color) => ({
  chart: { 
    id: title, 
    animations: { enabled: false }, 
    toolbar: { show: false },
    background: 'transparent'
  },
  stroke: { curve: 'smooth', width: 2 },
  colors: [color],
  xaxis: { 
    type: 'numeric', 
    labels: { style: { colors: 'rgba(255,255,255,0.5)' } } 
  },
  yaxis: { 
    forceNiceScale: true, 
    labels: { 
      style: { colors: 'rgba(255,255,255,0.5)' },
      formatter: (val) => val.toExponential(2) 
    } 
  },
  theme: { mode: 'dark' }
});

  const [pdeData, setPdeData] = useState([]);
  const [pdeData_lbfgs , setPdeData_lbsgs] = useState([])
  const [bcData, setBcData] = useState([]);
  const [bcData_lbsgs, setBcData_lbsgs] = useState([]);
  const [currentEpoch, setCurrentEpoch] = useState(0);
  const [maxEpoch, setMaxEpoch] = useState(100);
  const [grid, setGrid] = useState(null);

const percent = maxEpoch > 0 
  ? Math.min(Math.round((currentEpoch / maxEpoch) * 100), 100) 
  : 0;

useEffect(() => {
    if (!isOpen) return;

    setPdeData([]);
    setPdeData_lbsgs([]); // Phải reset cả mảng này
    setBcData([]);
    setBcData_lbsgs([]);  // Phải reset cả mảng này
    setGrid(null);        // Xóa heatmap cũ
    setCurrentEpoch(0);   // Reset thanh progress
    setMaxEpoch(100); 

    const socket = io("http://localhost:8000", { transports: ["websocket"] });

    let adamData= []
    let lbfgsData = []

  socket.on("training_data", (data) => {
  console.log("RECEIVED:", data);

  // ✅ Fix 1: Bỏ updateChart() — không tồn tại

  setCurrentEpoch(data.global_epoch);
  if (data.max_epochs) setMaxEpoch(data.max_epochs - 1);

  // ✅ Fix 2: Dùng .includes() thay vì || "string"
  if (["adam", "adamw", "sgd", "rmsprop"].includes(data.phase)) {
    setPdeData(prev => [...prev, { x: data.epoch, y: data.pde_loss }]);
  }
  if (data.phase === "L-BFGS") {
    setPdeData_lbsgs(prev => [...prev, { x: data.epoch, y: data.pde_loss }]);
  }

  if (["adam", "adamw", "sgd", "rmsprop"].includes(data.phase)) {
    setBcData(prev => [...prev, { x: data.epoch, y: data.bc_loss }]);
  }
  if (data.phase === "L-BFGS") {
    setBcData_lbsgs(prev => [...prev, { x: data.epoch, y: data.bc_loss }]);
  }

  if (data.grid) setGrid(data.grid);
});

    return () => {
        socket.off("training_data");
        socket.disconnect();
    };
}, [isOpen]);


  if (!isOpen) return null;
  
  return (
    // Nền mờ bên ngoài
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.85)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "20px"
      }}>

      {/* BƯỚC 1: Đặt thẻ style ở đây */}
    <style>{`
      .modal-scroll::-webkit-scrollbar {
        width: 6px; /* Tăng lên một chút để dễ nhìn */
      }
      .modal-scroll::-webkit-scrollbar-track {
        background: rgba(255,255,255,0.03);
        border-radius: 10px;
      }
      .modal-scroll::-webkit-scrollbar-thumb {
        background: rgba(255,255,255,0.2);
        border-radius: 10px;
      }
      .modal-scroll::-webkit-scrollbar-thumb:hover {
        background: rgba(255,255,255,0.4);
      }
    `}</style> 

      {/* Panel chính */}
      <div
        onClick={e => e.stopPropagation()} // Ngăn việc click vào panel bị đóng modal
        style={{
          width: "1400px", // Giảm chiều rộng lại một chút cho cân đối
          maxHeight: "90vh",
          minHeight: "700px",
          background: "rgba(5, 10, 20, 0.95)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "16px",
          padding: "28px",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          color: "white" // Thêm màu chữ mặc định là trắng
        }}
      >
        {/* Tiêu đề + nút đóng */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <p style={{
            margin: 0,
            fontFamily: "'Audiowide', sans-serif",
            fontSize: "0.8rem",
            letterSpacing: "3px",
            color: "rgba(255,255,255,0.6)",
            textTransform: "uppercase",
          }}>
            SYSTEM TRAINING PROGRESS
          </p>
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
        <div style={{ height: "1px", background: "rgba(255,255,255,0.1)" }} />

        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: "20px", // Khoảng cách giữa thanh và nút
          width: "100%" 
        }}>
          
          {/* Container của thanh Progress (chiếm hết khoảng trống còn lại) */}
          <div style={{ 
            flex: 1, 
            height: "12px", 
            background: "rgba(255,255,255,0.05)", 
            borderRadius: "6px",
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.1)"
          }}>
            {/* Thanh chạy màu xanh */}
            <div style={{ 
              width: `${percent}%`, 
              height: "100%", 
              background: "linear-gradient(90deg, #4CAF50, #8BC34A)",
              transition: "width 0.4s ease-out",
              boxShadow: "0 0 10px rgba(76, 175, 80, 0.5)"
            }} />
          </div>

          {/* Hiển thị % */}
          <span style={{ minWidth: "45px", fontWeight: "bold", fontSize: "1rem" }}>{percent}%</span>

          {/* Nút STOP TRAINING */}
          <button
            onClick={async() => {
                await fetch("http://localhost:8000/stop", { method: "POST" });
                onClose();
            }}
            style={{
              padding: "10px 20px",
              background: "transparent",
              border: "1px solid #ff4d4d",
              color: "#ff4d4d",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "0.8rem",
              fontWeight: "bold",
              textTransform: "uppercase",
              transition: "all 0.2s ease"
            }}
            onMouseEnter={e => {
                e.currentTarget.style.background = "#ff4d4d";
                e.currentTarget.style.color = "white";
            }}
            onMouseLeave={e => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "#ff4d4d";
            }}
          >
            Stop Training
          </button>
            
        </div>
        {/* 3. CHART GRID SECTION (Nằm riêng biệt bên dưới, có scroll) */}

      <div style={{ 
        display: "flex", 
        flexDirection: "column", 
        width: "100%", 
        height: "85vh", // Ép chiều cao cố định để kích hoạt scroll bên dưới
        gap: "20px" 
      }}>
      
        {/* 2. VÙNG CUỘN - Thẻ này nhận Flex: 1 để chiếm nốt diện tích còn lại */}
        <div 
          className = "modal-scroll"
          style = {{...scrollAreaStyle, width: "100%", flex: 1 }}> 

          {/* 3. LƯỚI CHỨA BIỂU ĐỒ - Thẻ này mới là nơi chia 2 cột */}
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "1fr 1fr", // Chia 2 cột tại đây
            gap: "20px", 
            width: "100%",
            paddingBottom: "40px" // Khoảng đệm dưới đáy vừa phải
          }}>

            {/* Khung 1 */}
            <div style={chartPlaceholderStyle}>
              <p style={chartTitleStyle}>1. PDE LOSS</p>
              <div style={chartContentStyle}>
                {pdeData.length > 0 ? (
                        <Chart
                          options={{ ...chartOptions("PDE", "#4CAF50"), colors: ["#4CAF50", "#FF5722"] }}
                          series={[
                            { name: "Adam", data: pdeData  },
                            { name: "L-BFGS", data: pdeData_lbfgs},
                          ]}
                          type="line"
                          height="100%"
                          width="100%"
                        />
                ) : (<span>Loading...</span>)}
              </div>
            </div>
              
            {/* Khung 2 */}
            <div style={chartPlaceholderStyle}>
              <p style={chartTitleStyle}>2. BOUNDARY LOSS</p>
              <div style={chartContentStyle}>
                {bcData.length > 0 ? (
                  <Chart
                          options={{ ...chartOptions("PDE", "#4CAF50"), colors: ["#4CAF50", "#FF5722"] }}
                          series={[
                            { name: "Adam", data: bcData  },
                            { name: "L-BFGS", data: bcData_lbsgs},
                          ]}
                          type="line"
                          height="100%"
                          width="100%"
                        />
                ) : <span>Loading...</span>}
              </div>
            </div>

            {/* Khung 3 */}
            <div style={chartPlaceholderStyle}>
              <p style={chartTitleStyle}>3. DC Potential A</p>
              <div style={chartContentStyle}>
                {grid
                  ? <HeatmapPlot grid={grid} type="A" />
                  : <span style={{color: "rgba(255,255,255,0.2)"}}>Waiting for data...</span>
                }
              </div>
            </div>

            {/* Khung 4 */}
            <div style={chartPlaceholderStyle}>
              <p style={chartTitleStyle}>4. DC Potential B</p>
              <div style={chartContentStyle}>
                {grid
                    ? <HeatmapPlot grid={grid} type="B" />
                    : <span style={{color: "rgba(255,255,255,0.2)"}}>Waiting for data...</span>
                  }
              </div>
            </div>
              
              
          </div> {/* Kết thúc Grid */}
        </div> {/* Kết thúc Scroll Area */}
      </div>
    </div>
</div>
  )
}

const scrollAreaStyle = {
  flex: 1,
  overflowY: "auto",
  paddingRight: "1%",
  marginTop: "10px",
  
};

const gridContainerStyle = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr", // Chia 2 cột
  paddingBottom: "20px",
  width: "100%",          // Ép Grid giãn hết chiều ngang của ScrollArea
  boxSizing: "border-box"
};

const chartPlaceholderStyle = {
  background: "rgba(255,255,255,0.03)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "12px",
  padding: "20px",
  minHeight: "350px",
  display: "flex",
  flexDirection: "column",
  gap: "10px"
};

const chartTitleStyle = {
  margin: 0,
  fontSize: "0.7rem",
  color: "rgba(255,255,255,0.5)",
  fontWeight: "bold",
  letterSpacing: "1px"
};

const chartContentStyle = {
  flex: 1,
  border: "1px dashed rgba(255,255,255,0.1)",
  borderRadius: "8px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "rgba(255,255,255,0.2)",
  minHeight: "280px", 
  position: "relative", 
};

const progressContainerStyle = {
  flex: 1, height: "12px", background: "rgba(255,255,255,0.05)", 
  borderRadius: "6px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)"
};


