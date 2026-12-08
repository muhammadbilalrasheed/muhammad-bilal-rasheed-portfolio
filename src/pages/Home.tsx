import React, { useState, useEffect } from 'react';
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
import { getProjects } from '../lib/firestore';
import { Project, SiteSettings } from '../types';

interface HomeProps {
  setCurrentPage: (page: 'home' | 'all-work' | 'quick-projects' | 'process' | 'project-detail') => void;
  setSelectedProjectId: (id: string) => void;
  siteSettings?: SiteSettings | null;
}

export default function Home({
  setCurrentPage,
  setSelectedProjectId,
  siteSettings,
}: HomeProps) {
  const [projects, setProjects] = useState<Project[]>(projectsData);
  const [loadingProjects, setLoadingProjects] = useState(true);

  useEffect(() => {
    let isMounted = true;
    getProjects()
      .then((items) => {
        if (!isMounted) return;
        if (items && items.length > 0) {
          setProjects(items);
        } else {
          setProjects(projectsData);
        }
      })
      .catch((err) => {
        console.warn('Error fetching projects from Firestore in Home, falling back to static:', err);
        if (isMounted) setProjects(projectsData);
      })
      .finally(() => {
        if (isMounted) setLoadingProjects(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main>
      <Hero
        projects={projects}
        loading={loadingProjects}
        setCurrentPage={setCurrentPage}
        setSelectedProjectId={setSelectedProjectId}
        siteSettings={siteSettings}
      />
      <About siteSettings={siteSettings} />
      <SelectedWork
        projects={projects}
        loading={loadingProjects}
        setCurrentPage={setCurrentPage}
        setSelectedProjectId={setSelectedProjectId}
      />
      <Services />
      <Reviews />
      <Process setCurrentPage={setCurrentPage} />
      <Stack />
      <FAQ />
      <Contact siteSettings={siteSettings} />
    </main>
  );
}
