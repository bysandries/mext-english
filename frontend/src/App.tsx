import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage.js';
import TestPage from './pages/TestPage.js';
import ResultsPage from './pages/ResultsPage.js';

export default function App() {
  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-slate-800 px-6 py-4">
        <a href="/" className="text-lg font-semibold tracking-tight">
          MEXT English Practice
        </a>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/test/:examId" element={<TestPage />} />
          <Route path="/results/:sessionId" element={<ResultsPage />} />
        </Routes>
      </main>
    </div>
  );
}
