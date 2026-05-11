import { useEffect, useRef } from "react"

function StarField() {
  const canvasRef = useRef(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const currentRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const stars = Array.from({ length: 500 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 1.2,
      opacity: Math.random() * 0.7 + 0.3,
      twinkleSpeed: Math.random() * 0.005 + 0.001,
      depth: Math.random() * 0.03 + 0.005,

      // Floating tự nhiên
    vx: Math.random() * 0.05 + 0.01,    // ✅ luôn dương → trôi sang phải
    vy: (Math.random() - 0.05) * 0.05,  // ✅ lên/xuống nhẹ cho tự nhiên
      originX: 0,
      originY: 0,
    }))

    stars.forEach(star => {
      star.originX = star.x
      star.originY = star.y
    })

    function handleMouseMove(e) {
      mouseRef.current = {
        x: (e.clientX / canvas.width - 0.5),
        y: (e.clientY / canvas.height - 0.5),
      }
    }

    window.addEventListener("mousemove", handleMouseMove)

    function drawBackground() {
      ctx.fillStyle = "#000000"
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }

    function drawStar(star, offsetX, offsetY) {
      ctx.beginPath()
      ctx.arc(
        star.x - offsetX * star.depth * canvas.width,
        star.y - offsetY * star.depth * canvas.height,
        star.radius,
        0,
        Math.PI * 2
      )
      const color = star.radius > 0.8
        ? `rgba(200, 220, 255, ${star.opacity})`
        : `rgba(255, 255, 255, ${star.opacity})`
      ctx.fillStyle = color
      ctx.fill()
    }

let animationId 

    function animate() {
      drawBackground()

      currentRef.current.x += (mouseRef.current.x - currentRef.current.x) * 0.05
      currentRef.current.y += (mouseRef.current.y - currentRef.current.y) * 0.05

      stars.forEach(star => {
        // Nhấp nháy
        star.opacity += star.twinkleSpeed
        if (star.opacity > 1 || star.opacity < 0.3) {
          star.twinkleSpeed = -star.twinkleSpeed
        }

        // Thêm nhiễu ngẫu nhiên nhỏ vào vận tốc → trôi tự nhiên
        star.vx += (Math.random() - 0.5) * 0.001
        star.vy += (Math.random() - 0.5) * 0.001

        // Giới hạn tốc độ tối đa
        star.vx = Math.max(-0.4, Math.min(0.4, star.vx))
        star.vy = Math.max(-0.4, Math.min(0.4, star.vy))

        // Di chuyển sao
        star.x += star.vx
        star.y += star.vy

        // Kéo nhẹ về vị trí gốc — không trôi quá xa
        if (star.x > canvas.width) {   // ✅ ra khỏi màn hình phải
            star.x = 0                   // ✅ quay lại bên trái
            star.y = Math.random() * canvas.height  // ✅ vị trí Y ngẫu nhiên
}

        drawStar(star, currentRef.current.x, currentRef.current.y)
      })

      animationId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      cancelAnimationFrame(animationId)
    }

  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: -1,
      }}
    />
  )
}

export default StarField