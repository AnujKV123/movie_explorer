import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Movies from './components/Movies'
import MovieDetail from './components/MovieDetail'
import ActorProfile from './components/ActorProfile'
import Favorites from './components/Favorites'
import ActorsList from './components/ActorsList'
import DirectorsList from './components/DirectorsList'
import DirectorProfile from './components/DirectorProfile'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/movies" replace />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/movies/:id" element={<MovieDetail />} />
        <Route path="/actors" element={<ActorsList />} />
        <Route path="/actors/:id" element={<ActorProfile />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/directors" element={<DirectorsList />} />
        <Route path="/directors/:id" element={<DirectorProfile />} />
      </Routes>
    </Layout>
  )
}

export default App