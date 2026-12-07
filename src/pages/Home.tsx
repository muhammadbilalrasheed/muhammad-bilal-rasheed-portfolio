import React from 'react';
import Hero from '../components/Hero';
import About from '../components/About';
import SelectedWork from '../components/SelectedWork';
import Services from '../components/Services';
import Reviews from '../components/Reviews';
import Process from '../components/Process';
import Stack from '../components/Stack';
import FAQ from '../components/FAQ';
import Contact from '../components/Contact';
import { projectsData } from '../data/projects';

interface HomeProps {
  setCurrentPage: (page: 'home' | 'all-work' | 'quick-projects' | 'process' | 'project-detail') => void;
  setSelectedProjectId: (id: string) => void;
}

export default function Home({ setCurrentPage, setSelectedProjectId }: HomeProps) {
  return (
    <main>
      <Hero projects={projectsData} setCurrentPage={setCurrentPage} setSelectedProjectId={setSelectedProjectId} />
      <About />
      <SelectedWork projects={projectsData} setCurrentPage={setCurrentPage} setSelectedProjectId={setSelectedProjectId} />
      <Services />
      <Reviews />
      <Process setCurrentPage={setCurrentPage} />
      <Stack />
      <FAQ />
      <Contact />
    </main>
  );
}
