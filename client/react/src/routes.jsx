import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AuthHub from './components/layout/AuthHub';
import InteractiveSession from './components/session/InteractiveSession';
import InteractiveJwt from './components/jwt/InteractiveJwt';
import InteractiveRefresh from './components/access-refresh/InteractiveRefresh';
import InteractiveOauth2 from './components/oauth2/InteractiveOauth2';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AuthHub />} />
      <Route path="/session" element={<InteractiveSession />} />
      <Route path="/jwt" element={<InteractiveJwt />} />
      <Route path="/refresh" element={<InteractiveRefresh />} />
      <Route path="/oauth2" element={<InteractiveOauth2 />} />
      {/* Fallback route */}
      <Route path="*" element={<AuthHub />} />
    </Routes>
  );
}
