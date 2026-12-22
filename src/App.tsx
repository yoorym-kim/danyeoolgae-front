import { Route, Routes } from 'react-router-dom'
import { ROUTES } from './constants'
import HomePage from './pages/HomePage'

export default function App() {
  return (
    <Routes>
      <Route path={ROUTES.home} element={<HomePage />} />
    </Routes>
  )
}
