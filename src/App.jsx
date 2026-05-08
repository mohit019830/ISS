import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ISSTracker from './components/ISSTracker';
import NewsDashboard from './components/NewsDashboard';
import Visualizations from './components/Visualizations';
import Chatbot from './components/Chatbot';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 w-full max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/iss" replace />} />
            <Route path="/iss" element={<ISSTracker />} />
            <Route path="/news" element={<NewsDashboard />} />
            <Route path="/analytics" element={<Visualizations />} />
          </Routes>
        </main>
        <Chatbot />
        <Toaster position="top-right" />
      </div>
    </Router>
  );
}

export default App;
