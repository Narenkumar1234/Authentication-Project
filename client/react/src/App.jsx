import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { LoggerProvider, useLogger } from './context/LoggerContext';
import Layout from './components/layout/Layout';
import SessionAuth from './pages/SessionAuth';
import JwtAuth from './pages/JwtAuth';
import RefreshAuth from './pages/RefreshAuth';
import OAuthAuth from './pages/OAuthAuth';
import './App.css';

axios.defaults.withCredentials = true;

function AxiosLoggerInterceptor() {
  const { addLog } = useLogger();

  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(config => {
      config.metadata = { startTime: new Date() };
      
      const method = config.method ? config.method.toUpperCase() : 'GET';
      const url = config.url || '';
      
      addLog({
        type: 'HTTP',
        status: 'network',
        from: 'Client',
        to: url.includes('github') || url.includes('google') ? 'OAuth Provider' : 'Server',
        text: `${method} ${url.replace('http://localhost:3000', '')}`,
        metadata: {
          direction: 'request',
          method,
          url,
          headers: { ...config.headers },
          body: config.data
        }
      });
      
      return config;
    }, error => {
      addLog({
        type: 'ERROR',
        status: 'error',
        from: 'Client',
        to: 'Server',
        text: `Request Error: ${error.message}`
      });
      return Promise.reject(error);
    });

    const responseInterceptor = axios.interceptors.response.use(response => {
      const config = response.config;
      const duration = (config && config.metadata) ? (new Date() - config.metadata.startTime) : 0;
      const method = config ? (config.method ? config.method.toUpperCase() : 'GET') : 'GET';
      const url = config ? (config.url || '') : '';
      
      addLog({
        type: 'HTTP',
        status: 'success',
        from: 'Server',
        to: 'Client',
        text: `${response.status} ${response.statusText || 'OK'} (${duration}ms)`,
        metadata: {
          direction: 'response',
          method,
          url,
          status: response.status,
          headers: response.headers,
          body: response.data
        }
      });
      return response;
    }, error => {
      const config = error.config;
      const duration = (config && config.metadata) ? (new Date() - config.metadata.startTime) : 0;
      const method = config ? (config.method ? config.method.toUpperCase() : 'GET') : 'UNKNOWN';
      const url = config ? (config.url || '') : '';
      const status = error.response ? error.response.status : 'Network Error';
      
      addLog({
        type: 'ERROR',
        status: 'error',
        from: 'Server',
        to: 'Client',
        text: `${status} ${error.message} (${duration}ms)`,
        metadata: {
          direction: 'response',
          method,
          url,
          status: error.response ? error.response.status : 500,
          headers: error.response ? error.response.headers : {},
          body: error.response ? error.response.data : error.message
        }
      });
      return Promise.reject(error);
    });

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [addLog]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <LoggerProvider>
        <AxiosLoggerInterceptor />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/session/intro" replace />} />
            <Route path="session" element={<Navigate to="/session/intro" replace />} />
            <Route path="session/:step" element={<SessionAuth />} />
            <Route path="jwt" element={<Navigate to="/jwt/intro" replace />} />
            <Route path="jwt/:step" element={<JwtAuth />} />
            <Route path="refresh" element={<Navigate to="/refresh/intro" replace />} />
            <Route path="refresh/:step" element={<RefreshAuth />} />
            <Route path="oauth" element={<Navigate to="/oauth/intro" replace />} />
            <Route path="oauth/:step" element={<OAuthAuth />} />
          </Route>
        </Routes>
      </LoggerProvider>
    </BrowserRouter>
  );
}

export default App;
