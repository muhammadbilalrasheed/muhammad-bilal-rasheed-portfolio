import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import AllWork from './pages/AllWork';
import QuickProjects from './pages/QuickProjects';
import HowIWork from './pages/HowIWork';
import ProjectDetail from './pages/ProjectDetail';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'all-work' | 'quick-projects' | 'process' | 'project-detail'>('home');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('sportefy');

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage, selectedProjectId]);

  return (
    <div className="min-h-screen bg-[#F4F4EE] text-[#111111] font-sans selection:bg-[#C8F542] selection:text-black">
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      {currentPage === 'home' && (
        <Home setCurrentPage={setCurrentPage} setSelectedProjectId={setSelectedProjectId} />
      )}

      {currentPage === 'all-work' && (
        <AllWork setCurrentPage={setCurrentPage} setSelectedProjectId={setSelectedProjectId} />
      )}

      {currentPage === 'quick-projects' && (
        <QuickProjects setCurrentPage={setCurrentPage} setSelectedProjectId={setSelectedProjectId} />
      )}

      {currentPage === 'process' && (
        <HowIWork setCurrentPage={setCurrentPage} />
      )}

      {currentPage === 'project-detail' && (
        <ProjectDetail selectedProjectId={selectedProjectId} setCurrentPage={setCurrentPage} setSelectedProjectId={setSelectedProjectId} />
      )}

      <Footer setCurrentPage={setCurrentPage} />
    </div>
  );
}
