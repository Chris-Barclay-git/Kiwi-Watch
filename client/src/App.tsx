import { Route, Routes } from 'react-router'
import styles from './App.module.css'
import { AuthButton } from './components/AuthButton/AuthButton'
import { Disclaimer } from './components/Disclaimer/Disclaimer'
import { EmergencyBanner } from './components/EmergencyBanner/EmergencyBanner'
import { NavBar } from './components/NavBar/NavBar'
import { GetReadyPage } from './pages/GetReadyPage/GetReadyPage'
import { GoBagPage } from './pages/GoBagPage/GoBagPage'
import { MapPage } from './pages/MapPage/MapPage'
import { QuakesPage } from './pages/QuakesPage/QuakesPage'
import { QuizPage } from './pages/QuizPage/QuizPage'
import { WarningsPage } from './pages/WarningsPage/WarningsPage'

// The frame shared by every page (title, login button, links, disclaimer),
// with the current page shown in the middle.
export default function App() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Kiwi Watch</h1>

      <EmergencyBanner />

      <AuthButton />

      <NavBar />

      <Routes>
        <Route path="/" element={<MapPage />} />
        <Route path="/warnings" element={<WarningsPage />} />
        <Route path="/quakes" element={<QuakesPage />} />
        <Route path="/go-bag" element={<GoBagPage />} />
        <Route path="/get-ready" element={<GetReadyPage />} />
        <Route path="/quiz" element={<QuizPage />} />
      </Routes>

      <Disclaimer />
    </main>
  )
}
