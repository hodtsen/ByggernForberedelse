import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import ChapterIndex from './pages/ChapterIndex.jsx';
import ChapterPage from './pages/ChapterPage.jsx';
import Practice from './pages/Practice.jsx';
import CodeArena from './pages/CodeArena.jsx';
import ExamIndex from './pages/ExamIndex.jsx';
import Library from './pages/Library.jsx';
import Formulas from './pages/Formulas.jsx';
import ProgressPage from './pages/ProgressPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import NotFound from './pages/NotFound.jsx';

const CodeTask = lazy(() => import('./pages/CodeTask.jsx'));
const ExamRun = lazy(() => import('./pages/ExamRun.jsx'));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

const Loading = () => <div className="page"><p className="muted">Laster …</p></div>;

export default function App() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="teori" element={<ChapterIndex del="teori" />} />
          <Route path="teori/:id" element={<ChapterPage />} />
          <Route path="lab" element={<ChapterIndex del="lab" />} />
          <Route path="lab/:id" element={<ChapterPage />} />
          <Route path="oppgaver" element={<Practice />} />
          <Route path="kode" element={<CodeArena />} />
          <Route path="kode/:id" element={<Suspense fallback={<Loading />}><CodeTask /></Suspense>} />
          <Route path="eksamen" element={<ExamIndex />} />
          <Route path="eksamen/:id" element={<Suspense fallback={<Loading />}><ExamRun /></Suspense>} />
          <Route path="formler" element={<Formulas />} />
          <Route path="dokumenter" element={<Library />} />
          <Route path="fremdrift" element={<ProgressPage />} />
          <Route path="sok" element={<SearchPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
