import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Privacy from './pages/Privacy'
import BusTimetable from './pages/BusTimetable'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/bus/:busNumber" element={<BusTimetable />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
