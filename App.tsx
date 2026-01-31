import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import PetDetailsPage from './pages/PetDetailsPage';
import AdoptionFormPage from './pages/AdoptionFormPage';
import { MessagesPage } from './pages/MessagesPage';
import SettingsPage from './pages/SettingsPage';
import { PublishPetPage } from './pages/PublishPetPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { AuthProvider } from './context/AuthContext';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <div className="flex flex-col min-h-screen">
          <Routes>
            <Route path="/" element={<Layout><LandingPage /></Layout>} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/pet/:id" element={<Layout><PetDetailsPage /></Layout>} />
            <Route path="/apply/:id" element={<AdoptionFormPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/publish-pet" element={<PublishPetPage />} />
            <Route path="/edit-pet/:id" element={<PublishPetPage />} />
          </Routes>
        </div>
      </HashRouter>
    </AuthProvider>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <>
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
};

export default App;
