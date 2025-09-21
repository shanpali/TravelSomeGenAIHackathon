import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { PreferencesPage } from './pages/PreferencesPage';
import { DashboardPage } from './pages/DashboardPage';
import { TripPlannerPage } from './pages/TripPlannerPage';
import { ItineraryPage } from './pages/ItineraryPage';
import { ExpenseTrackerPage } from './pages/ExpenseTrackerPage';
import { Navbar } from './components/Navbar';
import { GhumakkadChatbot } from './components/GhumakkadChatbot';
import './App.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/preferences" element={<PreferencesPage />} />
            <Route path="/planner" element={<TripPlannerPage />} />
            <Route path="/expenses" element={<ExpenseTrackerPage />} />
            <Route path="/itinerary/:id" element={<ItineraryPage />} />
          </Routes>
        </main>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
        <GhumakkadChatbot />
      </div>
    </Router>
  );
}

export default App;
