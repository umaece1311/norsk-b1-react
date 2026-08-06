import { useEffect } from 'react'
import { useAuthStore } from './store/useAuthStore'
import { useAppStore } from './store/useAppStore'
import AuthGate from './components/AuthGate'
import Layout from './components/Layout'
import { ToastContainer } from './components/Toast'

import TodayPage    from './pages/TodayPage'
import QuestionsPage from './pages/QuestionsPage'
import StudyPage    from './pages/StudyPage'
import ReviewPage   from './pages/ReviewPage'
import FavouritesPage from './pages/FavouritesPage'
import ProgressPage from './pages/ProgressPage'
import VocabPage    from './pages/VocabPage'
import AddPage      from './pages/AddPage'
import ExamGuidePage from './pages/ExamGuidePage'
import AdminPage    from './pages/AdminPage'

const PAGES = {
  today:     TodayPage,
  questions: QuestionsPage,
  study:     StudyPage,
  review:    ReviewPage,
  favourites: FavouritesPage,
  progress:  ProgressPage,
  vocab:     VocabPage,
  add:       AddPage,
  examguide: ExamGuidePage,
  admin:     AdminPage,
}

export default function App() {
  const { init, gate } = useAuthStore()
  const { activeTab, loadApiKey } = useAppStore()

  useEffect(() => {
    loadApiKey()
    const unsub = init()
    return unsub
  }, [])

  const PageComponent = PAGES[activeTab] || TodayPage

  return (
    <>
      <AuthGate />
      {gate === 'off' && (
        <Layout>
          <PageComponent />
        </Layout>
      )}
      <ToastContainer />
    </>
  )
}
