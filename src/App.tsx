import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import Home from './pages/Home'
import Privacy from './pages/Privacy'
import BusTimetable from './pages/BusTimetable'
import PwaTest from './pages/PwaTest'

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/bus/:busNumber" element={<BusTimetable />} />
          <Route path="/pwa" element={<PwaTest />} />
        </Routes>
      </BrowserRouter>
      <Analytics />
    </>
  )
}

export default App
