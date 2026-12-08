import {
  collection,
  doc,
  getDocs,
  getDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  Project,
  QuickProject,
  Testimonial,
  Service,
  Faq,
  SiteSettings,
} from '../types';

/**
 * Fetch all projects from Firestore database 'default', ordered by `order` ascending.
 */
export async function getProjects(): Promise<Project[]> {
  try {
    const q = query(collection(db, 'projects'), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) }));
  } catch (err) {
    console.warn('Error fetching projects with orderBy, falling back to unordered fetch:', err);
    const snapshot = await getDocs(collection(db, 'projects'));
    const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) }));
    return items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }
}

/**
 * Fetch all quick projects from Firestore database 'default', ordered by `order` ascending.
 */
export async function getQuickProjects(): Promise<QuickProject[]> {
  try {
    const q = query(collection(db, 'quickProjects'), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuickProject, 'id'>) }));
  } catch (err) {
    console.warn('Error fetching quickProjects with orderBy, falling back to unordered fetch:', err);
    const snapshot = await getDocs(collection(db, 'quickProjects'));
    const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuickProject, 'id'>) }));
    return items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }
}

/**
 * Fetch all testimonials from Firestore database 'default', ordered by `order` ascending.
 */
export async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const q = query(collection(db, 'testimonials'), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }));
  } catch (err) {
    console.warn('Error fetching testimonials with orderBy, falling back to unordered fetch:', err);
    const snapshot = await getDocs(collection(db, 'testimonials'));
    const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }));
    return items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }
}

/**
 * Fetch all services from Firestore database 'default', ordered by `order` ascending.
 */
export async function getServices(): Promise<Service[]> {
  try {
    const q = query(collection(db, 'services'), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Service, 'id'>) }));
  } catch (err) {
    console.warn('Error fetching services with orderBy, falling back to unordered fetch:', err);
    const snapshot = await getDocs(collection(db, 'services'));
    const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Service, 'id'>) }));
    return items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }
}

/**
 * Fetch all FAQs from Firestore database 'default', ordered by `order` ascending.
 */
export async function getFaqs(): Promise<Faq[]> {
  try {
    const q = query(collection(db, 'faqs'), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Faq, 'id'>) }));
  } catch (err) {
    console.warn('Error fetching faqs with orderBy, falling back to unordered fetch:', err);
    const snapshot = await getDocs(collection(db, 'faqs'));
    const items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Faq, 'id'>) }));
    return items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }
}

/**
 * Fetch siteSettings document 'main' from Firestore database 'default'.
 */
export async function getSiteSettings(): Promise<SiteSettings | null> {
  try {
    const docRef = doc(db, 'siteSettings', 'main');
    const snapshot = await getDoc(docRef);
    if (!snapshot.exists()) {
      return null;
    }
    return { id: snapshot.id, ...(snapshot.data() as Omit<SiteSettings, 'id'>) };
  } catch (err) {
    console.error('Error fetching siteSettings:', err);
    return null;
  }
}
