import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import Conversa from './pages/Conversa';
import Respostas from './pages/Respostas';

export default function App() {
  return (
    <BrowserRouter>
      <header className="topo">
        <span className="marca">Chatbot</span>
        <nav aria-label="Principal">
          <NavLink to="/" end>Conversa</NavLink>
          <NavLink to="/respostas">Respostas</NavLink>
          <a href="/api/docs">API</a>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Conversa />} />
          <Route path="/respostas" element={<Respostas />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer>Demonstração com dados fictícios. As conversas são apagadas depois de 24 horas.</footer>
    </BrowserRouter>
  );
}
