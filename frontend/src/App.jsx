import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Home from './pages/Home';
import Chat from './pages/Chat';
import History from './pages/History';
import About from './pages/About';
import Navbar from './components/Navbar';
import Toast from './components/Toast';

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans antialiased overflow-x-hidden">
          <Navbar />
          <div className="flex-grow pt-16"> {/* Spacer for fixed Navbar */}
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/history" element={<History />} />
              <Route path="/about" element={<About />} />
            </Routes>
          </div>
          <Toast />
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
