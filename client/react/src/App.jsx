import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { LoggerProvider } from './context/LoggerContext';
import Layout from './components/layout/Layout';
import SessionAuth from './pages/SessionAuth';
import JwtAuth from './pages/JwtAuth';
import RefreshAuth from './pages/RefreshAuth';
import OAuthAuth from './pages/OAuthAuth';
import './App.css';

axios.defaults.withCredentials = true;

function App() {
  return (
    <BrowserRouter>
      <LoggerProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/session" replace />} />
            <Route path="session" element={<SessionAuth />} />
            <Route path="jwt" element={<JwtAuth />} />
            <Route path="refresh" element={<RefreshAuth />} />
            <Route path="oauth" element={<OAuthAuth />} />
          </Route>
        </Routes>
      </LoggerProvider>
    </BrowserRouter>
  );
}

export default App;
