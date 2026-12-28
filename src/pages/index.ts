import { lazy, type ComponentType } from 'react'
import PageFailed from '../components/common/PageFailed'
import { useUploadStore } from '../stores/uploadStore'
import { reloadForPage } from '../utils/appUpdate'
import { uploadInProgress } from '../utils/layout'

type Page = { default: ComponentType }

// 화면마다 파일을 나눠 로그인 화면이 다른 화면의 코드까지 받지 않게 한다.
const loaders: (() => Promise<Page>)[] = []
function page(load: () => Promise<Page>) {
  loaders.push(load)
  return lazy(() =>
    load().catch((): Page | Promise<Page> =>
      // 새로 불러오는 동안에는 기다리는 화면을 그대로 둔다
      reloadForPage(uploadInProgress(useUploadStore.getState().phase)) ? new Promise<Page>(() => {}) : { default: PageFailed },
    ),
  )
}

export const AppLayout = page(() => import('../components/common/AppLayout'))
export const AccountPage = page(() => import('./AccountPage'))
export const FamilyPage = page(() => import('./FamilyPage'))
export const HomePage = page(() => import('./HomePage'))
export const InvitePage = page(() => import('./InvitePage'))
export const KakaoLoginPage = page(() => import('./KakaoLoginPage'))
export const MorePage = page(() => import('./MorePage'))
export const NotFoundPage = page(() => import('./NotFoundPage'))
export const PeriodReportPage = page(() => import('./PeriodReportPage'))
export const PeriodReportsPage = page(() => import('./PeriodReportsPage'))
export const PeriodScenesPage = page(() => import('./PeriodScenesPage'))
export const PetPage = page(() => import('./PetPage'))
export const PetsPage = page(() => import('./PetsPage'))
export const ProgressPage = page(() => import('./ProgressPage'))
export const ScenesPage = page(() => import('./ScenesPage'))
export const SessionPage = page(() => import('./SessionPage'))
export const SessionsPage = page(() => import('./SessionsPage'))
export const SharedPage = page(() => import('./SharedPage'))
export const SignupPage = page(() => import('./SignupPage'))
export const UploadPage = page(() => import('./UploadPage'))
export const WelcomePage = page(() => import('./WelcomePage'))
export const ZonesPage = page(() => import('./ZonesPage'))

/** 로그인한 뒤 나머지 화면을 미리 받는다. 메뉴를 누를 때 기다리지 않고, 새로 배포한 뒤에도 열어 둔 화면에서 옮겨 다닐 수 있다. */
export const preloadPages = () => loaders.forEach((load) => void load().catch(() => {}))
