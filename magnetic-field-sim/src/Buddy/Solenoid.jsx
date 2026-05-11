import { useEffect, useRef } from "react"

function Solenoid() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const section = canvas.width / 3
    const cx1 = section * 1.5
    const cx = canvas.width / 2   // tâm X
    const cy = canvas.height / 2  // tâm Y

    // Thông số cuộn dây
    const radiusX = 80    // bán kính ngang (nhìn nghiêng 45° → bẹt lại)
    const radiusY = 30    // bán kính dọc (chiều sâu khi nhìn nghiêng)
    const height = 220    // chiều cao cuộn dây
    const turns = 12      // số vòng dây
    const top = cy - height / 2   // mép trên
    const bottom = cy + height / 2 // mép dưới

    let animFrame
    let t = 0  // thời gian cho animation

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // ── 1. Vẽ đường sức từ bên ngoài ──
      drawFieldLines(ctx, cx1, cy, radiusX, height)

      // ── 2. Vẽ phần dây phía sau (nửa ellipse sau) ──
      for (let i = 0; i < turns; i++) {
        const y = top + (i / (turns - 1)) * height
        drawHalfCoil(ctx, cx1, y, radiusX, radiusY, "back", i, t)
      }

      // ── 3. Vẽ thân trụ (2 đường dọc) ──
      ctx.beginPath()
      ctx.moveTo(cx - radiusX, top)
      ctx.lineTo(cx - radiusX, bottom)
      ctx.strokeStyle = "rgba(180, 200, 255, 0.15)"
      ctx.lineWidth = 1
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(cx + radiusX, top)
      ctx.lineTo(cx + radiusX, bottom)
      ctx.strokeStyle = "rgba(180, 200, 255, 0.15)"
      ctx.lineWidth = 1
      ctx.stroke()

      // ── 4. Vẽ phần dây phía trước (nửa ellipse trước) ──
      for (let i = 0; i < turns; i++) {
        const y = top + (i / (turns - 1)) * height
        drawHalfCoil(ctx, cx1, y, radiusX, radiusY, "front", i, t)
      }


      t += 0.03
      animFrame = requestAnimationFrame(draw)
    }

    draw()

    return () => cancelAnimationFrame(animFrame)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 5,
        pointerEvents: "none",  // không chặn click
      }}
    />
  )
}

// Vẽ nửa vòng dây (trước hoặc sau)
function drawHalfCoil(ctx, cx, cy, rx, ry, side, index, t) {
  // Màu dây — gradient từ xanh đến trắng
  const brightness = 0.5 + 0.5 * Math.sin(t + index * 0.3)
  const color = side === "front"
    ? `rgba(120, 180, 255, ${0.6 + brightness * 0.4})`
    : `rgba(120, 180, 255, ${0.3 + brightness * 0.4})`

  ctx.beginPath()
  if (side === "back") {
    // Nửa ellipse phía sau — vẽ từ trái sang phải qua đỉnh
    ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0)
  } else {
    // Nửa ellipse phía trước — vẽ từ phải sang trái qua đáy
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI)
  }

  ctx.strokeStyle = color
  ctx.lineWidth = side === "front" ? 2.5 : 1.5
  ctx.stroke()
}

// Vẽ đường sức từ bên ngoài cuộn dây
function drawFieldLines(ctx, cx, cy, rx, height) {
  const top = cy - height / 2
  const bottom = cy + height / 2
  const spread = 5  // số đường sức mỗi bên

  for (let i = 0; i < spread; i++) {
    const offset = (i + 1) * 35   // khoảng cách từ tâm ra ngoài
    const opacity = 0.15 - i * 0.02

    // Đường sức bên trái — uốn cong ra ngoài
    ctx.beginPath()
    ctx.moveTo(cx - rx, top)
    ctx.bezierCurveTo(
      cx - rx - offset * 2, top - offset,      // điểm điều khiển 1
      cx - rx - offset * 2, bottom + offset,   // điểm điều khiển 2
      cx - rx, bottom                           // điểm cuối
    )
    ctx.strokeStyle = `rgba(100, 160, 255, ${opacity})`
    ctx.lineWidth = 1
    ctx.stroke()

    // Đường sức bên phải — đối xứng
    ctx.beginPath()
    ctx.moveTo(cx + rx, top)
    ctx.bezierCurveTo(
      cx + rx + offset * 2, top - offset,
      cx + rx + offset * 2, bottom + offset,
      cx + rx, bottom
    )
    ctx.strokeStyle = `rgba(100, 160, 255, ${opacity})`
    ctx.lineWidth = 1
    ctx.stroke()
  }

  // Đường sức bên trong — thẳng đứng
  for (let i = -2; i <= 2; i++) {
    const x = cx + i * (rx / 3)
    ctx.beginPath()
    ctx.moveTo(x, top)
    ctx.lineTo(x, bottom)
    ctx.strokeStyle = "rgba(150, 200, 255, 0.12)"
    ctx.lineWidth = 1
    ctx.stroke()

    // Mũi tên chỉ hướng từ trường (từ trên xuống dưới bên trong)
    drawArrow(ctx, x, cy, "rgba(150, 200, 255, 0.25)")
  }
}

// Vẽ mũi tên nhỏ
function drawArrow(ctx, x, y, color) {
  const size = 6
  ctx.beginPath()
  ctx.moveTo(x, y + size)
  ctx.lineTo(x - size / 2, y - size / 2)
  ctx.lineTo(x + size / 2, y - size / 2)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}



export default Solenoid 