import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { AboutPage } from './pages/AboutPage';
import { CharacterDetailPage } from './pages/CharacterDetailPage';
import { CharactersPage } from './pages/CharactersPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/characters?page=1" replace />} />
      <Route element={<Layout />}>
        <Route path="/characters" element={<CharactersPage />}>
          <Route index element={null} />
          <Route path=":id" element={<CharacterDetailPage />} />
        </Route>
        <Route path="/about" element={<AboutPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
