import {
  collection,
  getDocs,
  limit,
  query,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Project, QuickProject, Testimonial, ContactMessage } from '../types';
import { projectsData } from '../data/projects';
import { LEGACY_DEMO_PROJECT_IDS } from './firestore';

export interface AdminDashboardData {
  stats: {
    totalProjects: number;
    quickProjects: number;
    testimonials: number;
    services: number;
    unreadMessages: number;
    totalMessages: number;
  };
  recentProjects: Project[];
  recentMessages: ContactMessage[];
  recentTestimonials: Testimonial[];
}

export async function fetchAdminDashboardData(): Promise<AdminDashboardData> {
  // Safe fetch helper that doesn't crash if a collection fails or doesn't exist
  const [
    projectsSnap,
    quickProjectsSnap,
    testimonialsSnap,
    servicesSnap,
    messagesSnap,
  ] = await Promise.allSettled([
    getDocs(collection(db, 'projects')),
    getDocs(collection(db, 'quickProjects')),
    getDocs(collection(db, 'testimonials')),
    getDocs(collection(db, 'services')),
    getDocs(query(collection(db, 'contactMessages'), limit(20))),
  ]);

  let projects: Project[] = [];
  if (projectsSnap.status === 'fulfilled' && !projectsSnap.value.empty) {
    projectsSnap.value.forEach((d) => {
      projects.push({ id: d.id, ...(d.data() as Omit<Project, 'id'>) });
    });
    if (projects.every((p) => LEGACY_DEMO_PROJECT_IDS.has(p.id))) {
      projects = [...projectsData];
    }
  } else {
    // Fallback to seeded data if Firestore read returns empty
    projects = [...projectsData];
  }

  const quickProjects: QuickProject[] = [];
  if (quickProjectsSnap.status === 'fulfilled') {
    quickProjectsSnap.value.forEach((d) => {
      quickProjects.push({ id: d.id, ...(d.data() as Omit<QuickProject, 'id'>) });
    });
  }

  const testimonials: Testimonial[] = [];
  if (testimonialsSnap.status === 'fulfilled') {
    testimonialsSnap.value.forEach((d) => {
      testimonials.push({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) });
    });
  }

  const servicesCount =
    servicesSnap.status === 'fulfilled' && !servicesSnap.value.empty
      ? servicesSnap.value.size
      : 6;

  const messages: ContactMessage[] = [];
  if (messagesSnap.status === 'fulfilled') {
    messagesSnap.value.forEach((d) => {
      messages.push({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) });
    });
  }

  // Sort projects: prefer order or index
  const sortedProjects = [...projects].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

  // Sort messages: latest first if createdAt exists
  const sortedMessages = [...messages].sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });

  const unreadMessagesCount = sortedMessages.filter(
    (m) => m.read === false || m.status === 'new'
  ).length;

  return {
    stats: {
      totalProjects: projects.length || 8,
      quickProjects: quickProjects.length || 3,
      testimonials: testimonials.length || 8,
      services: servicesCount || 6,
      unreadMessages: unreadMessagesCount,
      totalMessages: sortedMessages.length,
    },
    recentProjects: sortedProjects.slice(0, 5),
    recentMessages: sortedMessages.slice(0, 5),
    recentTestimonials: testimonials.slice(0, 3),
  };
}
