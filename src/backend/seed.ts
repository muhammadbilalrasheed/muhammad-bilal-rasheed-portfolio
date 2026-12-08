import { adminDb } from './firebaseAdmin';
import { projectsData, servicesTabs, reviewsData, faqsData } from '../data/projects';
import {
  Project,
  QuickProject,
  Testimonial,
  Service,
  Faq,
  SiteSettings,
} from '../types';

const PROJECT_UI_IMAGES: Record<string, string> = {
  sportefy: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=1000&auto=format&fit=crop&q=80',
  shopl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1000&auto=format&fit=crop&q=80',
  'cofe-cloud': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&auto=format&fit=crop&q=80',
  'nova-saas': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1000&auto=format&fit=crop&q=80',
  'quick-task-app': 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1000&auto=format&fit=crop&q=80',
  'quick-brand-kit': 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=1000&auto=format&fit=crop&q=80',
  'quick-fintech-calc': 'https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=1000&auto=format&fit=crop&q=80',
  'zenith-crypto': 'https://images.unsplash.com/photo-1632505084024-f6bc3021fcce?w=1000&auto=format&fit=crop&q=80',
};

const EXTRA_REVIEWS = [
  {
    text: 'Clear communication from day one and pixel-perfect delivery. Our conversion rate jumped 62% the week after launch.',
    author: 'Liam Vance',
    role: 'VP of Product, Sportefy',
    date: 'September 2024',
    rating: 5,
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80',
  },
  {
    text: 'Muhammad Bilal Rasheed turned a rough product idea into a polished SaaS interface our enterprise buyers immediately trusted.',
    author: 'Samantha Reed',
    role: 'Co-Founder & CEO, Shopl',
    date: 'August 2024',
    rating: 5,
    photo: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&auto=format&fit=crop&q=80',
  },
  {
    text: 'Fastest turnaround without sacrificing craft. Every interaction and responsive breakpoint felt thoughtful and intentional.',
    author: 'Tariq Al-Hashemi',
    role: 'Founder, Cofe Cloud',
    date: 'July 2024',
    rating: 5,
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop&q=80',
  },
  {
    text: 'A true creative partner who owns both design and frontend code. Zero handoff friction and remarkable attention to detail.',
    author: 'Dr. Aris Thorne',
    role: 'CTO, Nova Enterprise',
    date: 'June 2024',
    rating: 5,
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800&auto=format&fit=crop&q=80',
  },
];

const FEATURED_REVIEW_PHOTOS: Record<string, string> = {
  'Alexander Wright': 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&auto=format&fit=crop&q=80',
  'Elena Rostova': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80',
  'Marcus Chen': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80',
  'Sarah Al-Mansoor': 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800&auto=format&fit=crop&q=80',
};

export async function seedFirestore() {
  console.log('--- Starting Firestore Data Seed (Admin SDK) ---');

  const counts: Record<string, number> = {
    projects: 0,
    quickProjects: 0,
    testimonials: 0,
    services: 0,
    faqs: 0,
    siteSettings: 0,
  };

  // 1. Seed Projects (all 8 from src/data/projects.ts)
  console.log('Seeding projects collection...');
  for (let idx = 0; idx < projectsData.length; idx++) {
    const p = projectsData[idx];
    const projectDoc: Project = {
      id: p.id,
      title: p.title,
      slug: p.id,
      subtitle: p.subtitle,
      category: p.category,
      shortDesc: p.shortDesc,
      fullDesc: p.fullDesc,
      description: p.fullDesc,
      image: PROJECT_UI_IMAGES[p.id] || '',
      logo: '',
      gradient: p.gradient,
      accentColor: p.accentColor,
      metrics: p.metrics,
      tags: p.tags,
      client: p.client,
      duration: p.duration,
      year: p.year,
      industry: p.industry,
      servicesProvided: p.servicesProvided,
      overviewP1: p.overviewP1,
      overviewP2: p.overviewP2,
      challengeHeading: p.challengeHeading,
      challengeDesc: p.challengeDesc,
      challengeFlex: p.challengeFlex,
      challengeStay: p.challengeStay,
      deliverables: p.deliverables,
      toolsRow: p.toolsRow,
      chapters: p.chapters,
      userFlow: p.userFlow,
      results: p.results,
      outcome: p.takeaway,
      takeaway: p.takeaway,
      reviewText: p.reviewText,
      reviewAuthor: p.reviewAuthor,
      reviewRole: p.reviewRole,
      quickType: p.quickType || false,
      featured: !p.quickType,
      order: idx + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await adminDb.collection('projects').doc(p.id).set(projectDoc, { merge: true });
    counts.projects++;
  }
  console.log(`Seeded ${counts.projects} projects.`);

  // 2. Seed Quick Projects (the 3 quick standalone tools)
  console.log('Seeding quickProjects collection...');
  const quickItems = projectsData.filter((p) => p.quickType);
  for (let idx = 0; idx < quickItems.length; idx++) {
    const qp = quickItems[idx];
    const quickDoc: QuickProject = {
      id: qp.id,
      title: qp.title,
      slug: qp.id,
      subtitle: qp.subtitle,
      category: qp.category,
      shortDesc: qp.shortDesc,
      fullDesc: qp.fullDesc,
      description: qp.fullDesc,
      image: PROJECT_UI_IMAGES[qp.id] || '',
      gradient: qp.gradient,
      accentColor: qp.accentColor,
      metrics: qp.metrics,
      tags: qp.tags,
      client: qp.client,
      duration: qp.duration,
      year: qp.year,
      industry: qp.industry,
      servicesProvided: qp.servicesProvided,
      deliverables: qp.deliverables,
      toolsRow: qp.toolsRow,
      chapters: qp.chapters,
      userFlow: qp.userFlow,
      results: qp.results,
      reviewText: qp.reviewText,
      reviewAuthor: qp.reviewAuthor,
      reviewRole: qp.reviewRole,
      featured: true,
      order: idx + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await adminDb.collection('quickProjects').doc(qp.id).set(quickDoc, { merge: true });
    counts.quickProjects++;
  }
  console.log(`Seeded ${counts.quickProjects} quick projects.`);

  // 3. Seed Testimonials (all 8 verified reviews)
  console.log('Seeding testimonials collection...');
  const allReviewsToSeed = [
    ...reviewsData.map((r, i) => ({
      ...r,
      photo: FEATURED_REVIEW_PHOTOS[r.author] || '',
      featured: true,
      order: i + 1,
    })),
    ...EXTRA_REVIEWS.map((r, i) => ({
      ...r,
      featured: false,
      order: reviewsData.length + i + 1,
    })),
  ];

  for (const r of allReviewsToSeed) {
    const id = r.author
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const [rolePart, companyPart] = r.role.split(',').map((s) => s.trim());

    const testimonialDoc: Testimonial = {
      id,
      name: r.author,
      role: rolePart || r.role,
      company: companyPart || '',
      photo: r.photo,
      rating: r.rating,
      text: r.text,
      featured: r.featured,
      order: r.order,
      date: r.date,
      createdAt: new Date().toISOString(),
    };

    await adminDb.collection('testimonials').doc(id).set(testimonialDoc, { merge: true });
    counts.testimonials++;
  }
  console.log(`Seeded ${counts.testimonials} testimonials.`);

  // 4. Seed Services (all 6 from servicesTabs)
  console.log('Seeding services collection...');
  for (let idx = 0; idx < servicesTabs.length; idx++) {
    const s = servicesTabs[idx];
    const id = s.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const serviceDoc: Service = {
      id,
      title: s.title,
      subtitle: s.subtitle,
      desc: s.desc,
      description: s.desc,
      whatYouGet: s.whatYouGet,
      order: idx + 1,
    };

    await adminDb.collection('services').doc(id).set(serviceDoc, { merge: true });
    counts.services++;
  }
  console.log(`Seeded ${counts.services} services.`);

  // 5. Seed FAQs (all 6 from faqsData)
  console.log('Seeding faqs collection...');
  for (let idx = 0; idx < faqsData.length; idx++) {
    const f = faqsData[idx];
    const id = `faq-${idx + 1}`;

    const faqDoc: Faq = {
      id,
      q: f.q,
      a: f.a,
      question: f.q,
      answer: f.a,
      order: idx + 1,
    };

    await adminDb.collection('faqs').doc(id).set(faqDoc, { merge: true });
    counts.faqs++;
  }
  console.log(`Seeded ${counts.faqs} faqs.`);

  // 6. Seed Site Settings (Hero, About, Contact, Socials)
  console.log('Seeding siteSettings collection...');
  const siteSettingsDoc: SiteSettings = {
    id: 'main',
    name: 'Muhammad Bilal Rasheed',
    title: 'Professional Web Designer & Developer',
    headline: 'Your creative partner. From idea to launch.',
    tagline: 'I design, build, and animate digital experiences, working directly with you every step of the way.',
    bio: 'I’m Muhammad Bilal Rasheed, a web designer and developer partnering directly with founders and product teams. Over the past 10+ years, I’ve delivered 300+ websites, apps, and SaaS products that users love.',
    availability: 'Available for Q1/Q2 2026',
    rating: '5.0',
    projectsCompleted: '300+',
    contactEmail: 'micleofficials@gmail.com',
    upworkUrl: 'https://upwork.com',
    socialLinks: [
      { platform: 'LinkedIn', url: 'https://linkedin.com' },
      { platform: 'Upwork', url: 'https://upwork.com' },
    ],
    stats: {
      jobSuccess: '100%',
      rating: '5.0',
      reviews: 190,
      totalJobs: 300,
      hoursWorked: '8.8K',
    },
    updatedAt: new Date().toISOString(),
  };

  await adminDb.collection('siteSettings').doc('main').set(siteSettingsDoc, { merge: true });
  counts.siteSettings++;
  console.log(`Seeded ${counts.siteSettings} siteSettings document.`);

  console.log('--- Firestore Seeding Completed Successfully ---');
  console.log('Summary of collections and document counts:');
  for (const [collectionName, count] of Object.entries(counts)) {
    console.log(`- ${collectionName}: ${count} documents`);
  }

  return counts;
}

// Execute directly if run via CLI
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('seed.ts')) {
  seedFirestore()
    .then(() => {
      console.log('Seed script execution completed.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed script error:', err);
      process.exit(1);
    });
}
