import { Routes, Route } from "react-router-dom"
import Home from "./home_pa/Home_page"
import MagneticPage from "./sim_page/mag_sim"

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/magnetic" element={<MagneticPage />} />
    </Routes>
  )
}

export default App