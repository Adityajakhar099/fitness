import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './styles/globals.css';
import './styles/homepage.css';
import './styles/client-stories.css';
import './styles/programs.css';
import './styles/inquiry.css';
import { Home } from './pages/Home';
import { ClientStories } from './pages/ClientStories';
import { Programs } from './pages/Programs';
import { Inquire } from './pages/Inquire';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/client-stories" element={<ClientStories />} />
        <Route path="/transformations" element={<ClientStories />} />
        <Route path="/inquire" element={<Inquire />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
