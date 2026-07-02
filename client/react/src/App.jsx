import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes';
import './App.css';
import axios from 'axios';

// Enable credentials globally for cookies (Sessions/Refresh tokens)
axios.defaults.withCredentials = true;

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
