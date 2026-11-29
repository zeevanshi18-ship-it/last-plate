import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { AuthModal } from './components/AuthModal';
import { FoodDetailModal } from './components/FoodDetailModal';
import { LandingPage } from './pages/LandingPage';
import { ExplorePage } from './pages/ExplorePage';
import { DonatePage } from './pages/DonatePage';
import { DashboardPage } from './pages/DashboardPage';
import { MessagingPage } from './pages/MessagingPage';
import { ImpactPage } from './pages/ImpactPage';
import { FoodSafetyPage } from './pages/FoodSafetyPage';

const AppShell: React.FC = () => {
  const { currentPage, setDashboardTab } = useApp();

  React.useEffect(() => {
    if (currentPage === 'profile') {
      setDashboardTab('profile');
    }
  }, [currentPage, setDashboardTab]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#16241E]">
      <Navbar />
      <main className="flex-1">
        {(currentPage === 'home' || currentPage === 'how-it-works') && <LandingPage />}
        {currentPage === 'explore' && <ExplorePage />}
        {currentPage === 'donate' && <DonatePage />}
        {(currentPage === 'dashboard' || currentPage === 'profile') && <DashboardPage />}
        {currentPage === 'messages' && <MessagingPage />}
        {currentPage === 'impact' && <ImpactPage />}
        {currentPage === 'food-safety' && <FoodSafetyPage />}
      </main>
      <Footer />
      <AuthModal />
      <FoodDetailModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
