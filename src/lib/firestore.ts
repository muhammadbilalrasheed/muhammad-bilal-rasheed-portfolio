import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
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
  ContactMessage,
  AppUser,
  UserRole,
} from '../types';

import { projectsData } from '../data/projects';

export const LEGACY_DEMO_PROJECT_IDS = new Set([
  'sportefy',
  'shopl',
  'cofe-cloud',
  'nova-saas',
  'quick-task-app',
  'quick-brand-kit',
  'quick-fintech-calc',
  'zenith-crypto',
]);

/**
 * Fetch all projects from Firestore database 'default', ordered by `order` ascending.
 * If Firestore is empty or still contains only the legacy placeholder seed docs,
 * returns the 12 real projects from projectsData.
 */
export async function getProjects(): Promise<Project[]> {
  let items: Project[] = [];
  try {
    const q = query(collection(db, 'projects'), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    items = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) }));
  } catch (err) {
    console.warn('Error fetching projects with orderBy, falling back to unordered fetch:', err);
    const snapshot = await getDocs(collection(db, 'projects'));
    items = snapshot.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  if (items.length === 0 || items.every((p) => LEGACY_DEMO_PROJECT_IDS.has(p.id))) {
    return [...projectsData];
  }

  return items;
}

/**
 * One-time migration helper (when signed in as admin):
 * If Firestore 'projects' still only holds legacy demo seed documents,
 * replaces them with the 12 real projects.
 */
export async function syncRealProjectsToFirestore(): Promise<boolean> {
  const snapshot = await getDocs(collection(db, 'projects'));
  if (snapshot.empty) return false;

  const onlyLegacy = snapshot.docs.every((d) => LEGACY_DEMO_PROJECT_IDS.has(d.id));
  if (!onlyLegacy) return false;

  await Promise.all(snapshot.docs.map((d) => deleteDoc(doc(db, 'projects', d.id))));

  for (const proj of projectsData) {
    const { id, ...rest } = proj;
    await createProject(rest, id);
  }

  return true;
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

/**
 * Create a new project document in Firestore database 'default'.
 */
export async function createProject(
  projectData: Omit<Project, 'id'>,
  customId?: string
): Promise<string> {
  const cleanData: Record<string, unknown> = {
    ...projectData,
    status: projectData.status || 'published',
    order: projectData.order ?? 99,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  const targetSlug = (projectData.slug || projectData.title || 'project')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

  const docId = (customId && customId.trim()) || targetSlug || `project-${Date.now()}`;
  const docRef = doc(db, 'projects', docId);
  await setDoc(docRef, cleanData);
  return docId;
}

/**
 * Update an existing project document in Firestore database 'default'.
 */
export async function updateProject(
  projectId: string,
  projectData: Partial<Project>
): Promise<void> {
  const docRef = doc(db, 'projects', projectId);
  const cleanData: Record<string, unknown> = {
    ...projectData,
    updatedAt: new Date().toISOString(),
  };

  delete cleanData.id;
  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  await setDoc(docRef, cleanData, { merge: true });
}

/**
 * Delete a project document from Firestore database 'default'.
 */
export async function deleteProject(projectId: string): Promise<void> {
  const docRef = doc(db, 'projects', projectId);
  await deleteDoc(docRef);
}

/**
 * Get a single project by ID from Firestore database 'default'.
 */
export async function getProjectById(projectId: string): Promise<Project | null> {
  try {
    const docRef = doc(db, 'projects', projectId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Project, 'id'>) };
  } catch (err) {
    console.error('Error fetching project by id:', err);
    return null;
  }
}

/**
 * Create a new quick project document in Firestore database 'default'.
 */
export async function createQuickProject(
  quickData: Omit<QuickProject, 'id'>,
  customId?: string
): Promise<string> {
  const cleanData: Record<string, unknown> = {
    ...quickData,
    status: quickData.status || 'published',
    order: quickData.order ?? 99,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  const targetSlug = (quickData.slug || quickData.title || 'quick-project')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

  const docId = (customId && customId.trim()) || targetSlug || `quick-${Date.now()}`;
  const docRef = doc(db, 'quickProjects', docId);
  await setDoc(docRef, cleanData);
  return docId;
}

/**
 * Update an existing quick project document in Firestore database 'default'.
 */
export async function updateQuickProject(
  quickId: string,
  quickData: Partial<QuickProject>
): Promise<void> {
  const docRef = doc(db, 'quickProjects', quickId);
  const cleanData: Record<string, unknown> = {
    ...quickData,
    updatedAt: new Date().toISOString(),
  };

  delete cleanData.id;
  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  await setDoc(docRef, cleanData, { merge: true });
}

/**
 * Delete a quick project document from Firestore database 'default'.
 */
export async function deleteQuickProject(quickId: string): Promise<void> {
  const docRef = doc(db, 'quickProjects', quickId);
  await deleteDoc(docRef);
}

/**
 * Get a single quick project by ID from Firestore database 'default'.
 */
export async function getQuickProjectById(quickId: string): Promise<QuickProject | null> {
  try {
    const docRef = doc(db, 'quickProjects', quickId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<QuickProject, 'id'>) };
  } catch (err) {
    console.error('Error fetching quick project by id:', err);
    return null;
  }
}

/**
 * Create a new testimonial document in Firestore database 'default'.
 */
export async function createTestimonial(
  testimonialData: Omit<Testimonial, 'id'>,
  customId?: string
): Promise<string> {
  const cleanData: Record<string, unknown> = {
    ...testimonialData,
    status: testimonialData.status || 'published',
    order: testimonialData.order ?? 99,
    rating: testimonialData.rating ?? 5,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  const targetSlug = (testimonialData.name || 'testimonial')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

  const docId = (customId && customId.trim()) || targetSlug || `testimonial-${Date.now()}`;
  const docRef = doc(db, 'testimonials', docId);
  await setDoc(docRef, cleanData);
  return docId;
}

/**
 * Update an existing testimonial document in Firestore database 'default'.
 */
export async function updateTestimonial(
  testimonialId: string,
  testimonialData: Partial<Testimonial>
): Promise<void> {
  const docRef = doc(db, 'testimonials', testimonialId);
  const cleanData: Record<string, unknown> = {
    ...testimonialData,
    updatedAt: new Date().toISOString(),
  };

  delete cleanData.id;
  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  await setDoc(docRef, cleanData, { merge: true });
}

/**
 * Delete a testimonial document from Firestore database 'default'.
 */
export async function deleteTestimonial(testimonialId: string): Promise<void> {
  const docRef = doc(db, 'testimonials', testimonialId);
  await deleteDoc(docRef);
}

/**
 * Get a single testimonial by ID from Firestore database 'default'.
 */
export async function getTestimonialById(testimonialId: string): Promise<Testimonial | null> {
  try {
    const docRef = doc(db, 'testimonials', testimonialId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Testimonial, 'id'>) };
  } catch (err) {
    console.error('Error fetching testimonial by id:', err);
    return null;
  }
}

/**
 * Create a new service document in Firestore database 'default'.
 */
export async function createService(
  serviceData: Omit<Service, 'id'>,
  customId?: string
): Promise<string> {
  const cleanData: Record<string, unknown> = {
    ...serviceData,
    desc: serviceData.desc || serviceData.description || '',
    description: serviceData.description || serviceData.desc || '',
    whatYouGet: serviceData.whatYouGet || [],
    status: serviceData.status || 'published',
    order: serviceData.order ?? 99,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  const targetSlug = (serviceData.title || 'service')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

  const docId = (customId && customId.trim()) || targetSlug || `service-${Date.now()}`;
  const docRef = doc(db, 'services', docId);
  await setDoc(docRef, cleanData);
  return docId;
}

/**
 * Update an existing service document in Firestore database 'default'.
 */
export async function updateService(
  serviceId: string,
  serviceData: Partial<Service>
): Promise<void> {
  const docRef = doc(db, 'services', serviceId);
  const cleanData: Record<string, unknown> = {
    ...serviceData,
    updatedAt: new Date().toISOString(),
  };

  delete cleanData.id;
  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  await setDoc(docRef, cleanData, { merge: true });
}

/**
 * Delete a service document from Firestore database 'default'.
 */
export async function deleteService(serviceId: string): Promise<void> {
  const docRef = doc(db, 'services', serviceId);
  await deleteDoc(docRef);
}

/**
 * Get a single service by ID from Firestore database 'default'.
 */
export async function getServiceById(serviceId: string): Promise<Service | null> {
  try {
    const docRef = doc(db, 'services', serviceId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Service, 'id'>) };
  } catch (err) {
    console.error('Error fetching service by id:', err);
    return null;
  }
}

/**
 * Create a new FAQ document in Firestore database 'default'.
 */
export async function createFaq(
  faqData: Omit<Faq, 'id'>,
  customId?: string
): Promise<string> {
  const qText = (faqData.q || faqData.question || '').trim();
  const aText = (faqData.a || faqData.answer || '').trim();

  const cleanData: Record<string, unknown> = {
    ...faqData,
    q: qText,
    question: qText,
    a: aText,
    answer: aText,
    status: faqData.status || 'published',
    order: faqData.order ?? 99,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  const targetSlug = qText
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 48);

  const docId =
    (customId && customId.trim()) ||
    (targetSlug ? `faq-${targetSlug}` : `faq-${Date.now()}`);
  const docRef = doc(db, 'faqs', docId);
  await setDoc(docRef, cleanData);
  return docId;
}

/**
 * Update an existing FAQ document in Firestore database 'default'.
 */
export async function updateFaq(
  faqId: string,
  faqData: Partial<Faq>
): Promise<void> {
  const docRef = doc(db, 'faqs', faqId);
  const qText = faqData.q ?? faqData.question;
  const aText = faqData.a ?? faqData.answer;

  const cleanData: Record<string, unknown> = {
    ...faqData,
    ...(qText !== undefined ? { q: qText, question: qText } : {}),
    ...(aText !== undefined ? { a: aText, answer: aText } : {}),
    updatedAt: new Date().toISOString(),
  };

  delete cleanData.id;
  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  await setDoc(docRef, cleanData, { merge: true });
}

/**
 * Delete an FAQ document from Firestore database 'default'.
 */
export async function deleteFaq(faqId: string): Promise<void> {
  const docRef = doc(db, 'faqs', faqId);
  await deleteDoc(docRef);
}

/**
 * Get a single FAQ by ID from Firestore database 'default'.
 */
export async function getFaqById(faqId: string): Promise<Faq | null> {
  try {
    const docRef = doc(db, 'faqs', faqId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Faq, 'id'>) };
  } catch (err) {
    console.error('Error fetching faq by id:', err);
    return null;
  }
}

/**
 * Save / merge siteSettings document 'main' in Firestore database 'default'.
 */
export async function updateSiteSettings(
  settingsData: Partial<SiteSettings>
): Promise<void> {
  const docRef = doc(db, 'siteSettings', 'main');
  const cleanData: Record<string, unknown> = {
    ...settingsData,
    updatedAt: new Date().toISOString(),
  };

  delete cleanData.id;
  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  await setDoc(docRef, cleanData, { merge: true });
}

const PROTECTED_MAIN_ADMIN_EMAIL = 'micleofficials@gmail.com';

/**
 * Fetch all user documents from Firestore database 'default'.
 */
export async function getUsers(): Promise<AppUser[]> {
  const snapshot = await getDocs(collection(db, 'users'));
  const items: AppUser[] = snapshot.docs.map((d) => {
    const data = d.data() as Partial<AppUser>;
    return {
      id: d.id,
      uid: data.uid || d.id,
      name: data.name || data.email || 'Team User',
      email: data.email || '',
      role: (data.role as UserRole) || 'viewer',
      blocked: Boolean(data.blocked || data.status === 'blocked'),
      status: data.status || (data.blocked ? 'blocked' : 'active'),
      photoURL: data.photoURL,
      createdAt: data.createdAt,
      lastLoginAt: data.lastLoginAt,
      updatedAt: data.updatedAt,
    };
  });

  return items.sort((a, b) => {
    const aMain = (a.email || '').toLowerCase() === PROTECTED_MAIN_ADMIN_EMAIL ? 0 : 1;
    const bMain = (b.email || '').toLowerCase() === PROTECTED_MAIN_ADMIN_EMAIL ? 0 : 1;
    if (aMain !== bMain) return aMain - bMain;
    return (a.name || a.email).localeCompare(b.name || b.email);
  });
}

/**
 * Update a user's role in Firestore 'users' collection (protects main admin).
 */
export async function updateUserRole(
  userId: string,
  role: UserRole,
  targetEmail?: string
): Promise<void> {
  const normalizedTarget = (targetEmail || '').toLowerCase().trim();
  if (normalizedTarget === PROTECTED_MAIN_ADMIN_EMAIL) {
    throw new Error('The main admin account (Micleofficials@gmail.com) cannot be modified or demoted.');
  }

  const docRef = doc(db, 'users', userId);
  const existing = await getDoc(docRef);
  const resolvedEmail = (
    normalizedTarget ||
    (existing.exists() ? (existing.data() as Partial<AppUser>).email : '') ||
    ''
  )
    .toLowerCase()
    .trim();

  if (resolvedEmail === PROTECTED_MAIN_ADMIN_EMAIL) {
    throw new Error('The main admin account (Micleofficials@gmail.com) cannot be modified or demoted.');
  }

  await setDoc(
    docRef,
    {
      role,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

/**
 * Block or unblock a user in Firestore 'users' collection (protects main admin).
 */
export async function setUserBlocked(
  userId: string,
  blocked: boolean,
  targetEmail?: string
): Promise<void> {
  const normalizedTarget = (targetEmail || '').toLowerCase().trim();
  if (normalizedTarget === PROTECTED_MAIN_ADMIN_EMAIL) {
    throw new Error('The main admin account (Micleofficials@gmail.com) cannot be blocked.');
  }

  const docRef = doc(db, 'users', userId);
  const existing = await getDoc(docRef);
  const resolvedEmail = (
    normalizedTarget ||
    (existing.exists() ? (existing.data() as Partial<AppUser>).email : '') ||
    ''
  )
    .toLowerCase()
    .trim();

  if (resolvedEmail === PROTECTED_MAIN_ADMIN_EMAIL) {
    throw new Error('The main admin account (Micleofficials@gmail.com) cannot be blocked.');
  }

  await setDoc(
    docRef,
    {
      blocked,
      status: blocked ? 'blocked' : 'active',
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

/**
 * Submit a new public contact inquiry into Firestore 'contactMessages' collection (unread by default).
 */
export async function submitContactMessage(payload: {
  name: string;
  email: string;
  service?: string;
  budget?: string;
  message: string;
}): Promise<string> {
  const cleanName = payload.name.trim();
  const cleanEmail = payload.email.trim();
  const cleanMessage = payload.message.trim();

  if (!cleanName || cleanName.length > 100) {
    throw new Error('Your name is required and cannot exceed 100 characters.');
  }
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!cleanEmail || cleanEmail.length > 254 || !EMAIL_PATTERN.test(cleanEmail)) {
    throw new Error('A valid email address (max 254 characters) is required.');
  }
  if (!cleanMessage || cleanMessage.length > 5000) {
    throw new Error('Message details cannot exceed 5000 characters.');
  }

  const cleanService = (payload.service || '').trim();
  const docData: Record<string, unknown> = {
    name: cleanName,
    email: cleanEmail,
    service: cleanService,
    services: cleanService ? [cleanService] : [],
    budget: (payload.budget || '').trim(),
    message: cleanMessage,
    read: false,
    replied: false,
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(collection(db, 'contactMessages'), docData);
  return docRef.id;
}

function normalizeContactMessage(id: string, data: Partial<ContactMessage>): ContactMessage {
  const isReplied = Boolean(data.replied || data.status === 'replied');
  const isRead =
    typeof data.read === 'boolean'
      ? data.read
      : data.status === 'read' || data.status === 'replied' || data.status === 'archived';
  const resolvedStatus: ContactMessage['status'] =
    data.status || (isReplied ? 'replied' : isRead ? 'read' : 'new');

  return {
    id,
    name: data.name || 'Anonymous',
    email: data.email || '',
    subject: data.subject,
    service: data.service || (Array.isArray(data.services) ? data.services[0] : undefined),
    services: data.services,
    budget: data.budget,
    message: data.message || '',
    read: isRead,
    replied: isReplied,
    repliedAt: data.repliedAt,
    status: resolvedStatus,
    createdAt: data.createdAt || new Date().toISOString(),
    updatedAt: data.updatedAt,
  };
}

/**
 * Fetch all contact messages from Firestore 'contactMessages' ordered newest first.
 */
export async function getContactMessages(): Promise<ContactMessage[]> {
  let items: ContactMessage[] = [];
  try {
    const q = query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    items = snapshot.docs.map((d) =>
      normalizeContactMessage(d.id, d.data() as Partial<ContactMessage>)
    );
  } catch (err) {
    console.warn('Error fetching contactMessages with orderBy, falling back to unordered fetch:', err);
    const snapshot = await getDocs(collection(db, 'contactMessages'));
    items = snapshot.docs.map((d) =>
      normalizeContactMessage(d.id, d.data() as Partial<ContactMessage>)
    );
  }

  return items.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA);
  });
}

/**
 * Mark a contact message as read or unread in Firestore 'contactMessages'.
 */
export async function updateContactMessageRead(
  messageId: string,
  read: boolean,
  currentlyReplied = false
): Promise<void> {
  const docRef = doc(db, 'contactMessages', messageId);
  await setDoc(
    docRef,
    {
      read,
      status: read ? (currentlyReplied ? 'replied' : 'read') : 'new',
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

/**
 * Toggle replied status on a contact message in Firestore 'contactMessages'.
 */
export async function updateContactMessageReplied(
  messageId: string,
  replied: boolean,
  currentlyRead = true
): Promise<void> {
  const docRef = doc(db, 'contactMessages', messageId);
  const now = new Date().toISOString();
  await setDoc(
    docRef,
    {
      replied,
      repliedAt: replied ? now : null,
      read: replied ? true : currentlyRead,
      status: replied ? 'replied' : currentlyRead ? 'read' : 'new',
      updatedAt: now,
    },
    { merge: true }
  );
}

/**
 * Permanently delete a contact message document from Firestore 'contactMessages'.
 */
export async function deleteContactMessage(messageId: string): Promise<void> {
  const docRef = doc(db, 'contactMessages', messageId);
  await deleteDoc(docRef);
}
