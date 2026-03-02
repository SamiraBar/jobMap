// client/src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'

import TeaserPage from './pages/TeaserPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AppLayout from './components/AppLayout'
import FeedPage from './pages/FeedPage'
import VacancyPage from './pages/VacancyPage'
import MapPage from './pages/MapPage'
import ChatListPage from './pages/ChatListPage'
import ChatPage from './pages/ChatPage'
import ProfilePage from './pages/ProfilePage'
import ProfileEditPage from './pages/ProfileEditPage'
import ApplicationsPage from './pages/ApplicationsPage'
import EmployerApplicationsPage from './pages/EmployerApplicationsPage'
import NewVacancyPage from './pages/NewVacancyPage'

function RequireAuth({ children }) {
  const token = useAuthStore(s => s.token)
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/teaser" replace />} />
      <Route path="/teaser" element={<TeaserPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/app" element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route index element={<Navigate to="feed" replace />} />
        <Route path="feed" element={<FeedPage />} />
        <Route path="vacancies/:id" element={<VacancyPage />} />
        <Route path="map" element={<MapPage />} />
        <Route path="chat" element={<ChatListPage />} />
        <Route path="chat/:threadId" element={<ChatPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="profile/edit" element={<ProfileEditPage />} />
        <Route path="applications" element={<ApplicationsPage />} />
        <Route path="employer/applications" element={<EmployerApplicationsPage />} />
        <Route path="employer/vacancy/new" element={<NewVacancyPage />} />
      </Route>
    </Routes>
  )
}
