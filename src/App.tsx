import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/common/AppLayout'
import GuestRoute from './components/common/GuestRoute'
import ProtectedRoute from './components/common/ProtectedRoute'
import OnboardingGate from './components/onboarding/OnboardingGate'
import { OPEN_NOTIFICATIONS, ROUTES } from './constants'
import { usePushNavigation } from './hooks/usePush'
import FamilyPage from './pages/FamilyPage'
import HomePage from './pages/HomePage'
import AccountPage from './pages/AccountPage'
import MorePage from './pages/MorePage'
import NotFoundPage from './pages/NotFoundPage'
import PetPage from './pages/PetPage'
import PetsPage from './pages/PetsPage'
import InvitePage from './pages/InvitePage'
import KakaoLoginPage from './pages/KakaoLoginPage'
import LoginPage from './pages/LoginPage'
import ProgressPage from './pages/ProgressPage'
import PeriodReportPage from './pages/PeriodReportPage'
import PeriodReportsPage from './pages/PeriodReportsPage'
import PeriodScenesPage from './pages/PeriodScenesPage'
import ScenesPage from './pages/ScenesPage'
import SharedPage from './pages/SharedPage'
import SessionPage from './pages/SessionPage'
import SessionsPage from './pages/SessionsPage'
import SignupPage from './pages/SignupPage'
import UploadPage from './pages/UploadPage'
import WelcomePage from './pages/WelcomePage'
import ZonesPage from './pages/ZonesPage'

export default function App() {
  usePushNavigation()
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route path={ROUTES.signup} element={<SignupPage />} />
      </Route>
      <Route path={ROUTES.kakaoLogin} element={<KakaoLoginPage />} />
      <Route path={ROUTES.share} element={<SharedPage />} />
      <Route path={ROUTES.invite} element={<InvitePage />} />
      <Route element={<ProtectedRoute />}>
        <Route path={ROUTES.welcome} element={<WelcomePage />} />
        <Route element={<OnboardingGate />}>
          <Route element={<AppLayout />}>
            <Route path={ROUTES.home} element={<HomePage />} />
            <Route path={ROUTES.pets} element={<PetsPage />} />
            <Route path={ROUTES.pet} element={<PetPage />} />
            <Route path={ROUTES.upload} element={<UploadPage />} />
            <Route path={ROUTES.zones} element={<ZonesPage />} />
            <Route path={ROUTES.sessions} element={<SessionsPage />} />
            <Route path={ROUTES.session} element={<SessionPage />} />
            <Route path={ROUTES.sessionScenes} element={<ScenesPage />} />
            <Route path={ROUTES.reports} element={<PeriodReportsPage />} />
            <Route path={ROUTES.report} element={<PeriodReportPage />} />
            <Route path={ROUTES.reportScenes} element={<PeriodScenesPage />} />
            <Route path={ROUTES.notifications} element={<Navigate to={ROUTES.home} state={OPEN_NOTIFICATIONS} replace />} />
            <Route path={ROUTES.progress} element={<ProgressPage />} />
            <Route path={ROUTES.family} element={<FamilyPage />} />
            <Route path={ROUTES.account} element={<AccountPage />} />
            <Route path={ROUTES.more} element={<MorePage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
