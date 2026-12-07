export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: 'Websites' | 'Apps' | 'Products' | 'Ecommerce' | 'Branding' | 'Dashboards';
  quickType?: boolean;
  shortDesc: string;
  fullDesc: string;
  gradient: string;
  accentColor: string;
  metrics: string[];
  tags: string[];
  client: string;
  duration: string;
  year: string;
  industry: string;
  servicesProvided: string[];
  overviewP1: string;
  overviewP2: string;
  challengeHeading: string;
  challengeDesc: string;
  challengeFlex: string[];
  challengeStay: string[];
  deliverables: string[];
  toolsRow: string[];
  chapters: { title: string; desc: string }[];
  userFlow: { user: string; system: string; marker?: string }[];
  results: { stat: string; label: string }[];
  takeaway: string;
  reviewText: string;
  reviewAuthor: string;
  reviewRole: string;
}

export const projectsData: Project[] = [
  {
    id: 'sportefy',
    title: 'Sportefy App',
    subtitle: 'Next-gen live sports streaming & community platform for global fans.',
    category: 'Apps',
    shortDesc: 'Immersive real-time score tracking, live chat, and social prediction engine for millions of sports enthusiasts.',
    fullDesc: 'Sportefy reimagines how fans engage with live sports. We designed an ultra-low latency mobile interface with real-time biometric fan sentiment tracking and interactive bracket challenges.',
    gradient: 'from-emerald-600 via-teal-700 to-slate-900',
    accentColor: '#10B981',
    metrics: ['+240% Daily Active Users', '4.9 App Store Rating', '1.2M Concurrent Streams'],
    tags: ['Mobile App', 'UI/UX', 'React Native', 'Streaming'],
    client: 'Sportefy Global Inc.',
    duration: '4 Months',
    year: '2025',
    industry: 'Sports & Entertainment',
    servicesProvided: ['Product Strategy', 'iOS & Android App Design', 'Design System', 'Frontend Architecture'],
    overviewP1: 'Sportefy approached us with a challenge: modernize the live sports viewing experience for Gen-Z fans who demand real-time interactivity, instant highlight sharing, and gamified community predictions without friction.',
    overviewP2: 'Over 4 intensive months, we conducted user interviews, mapped out complex WebSocket state flows, and built a bespoke mobile design system that scales across iOS and Android natively.',
    challengeHeading: 'Balancing High-Density Data with Fluid Mobile Motion',
    challengeDesc: 'Live sports scoreboards carry an immense amount of numerical and temporal data. The core challenge was keeping the UI clean and legible under bright sunlight while enabling millisecond-fast interactions during peak match moments.',
    challengeFlex: [
      'Scaling real-time WebSocket score feeds without battery drain',
      'Designing a thumb-friendly video PIP mode during live matches',
      'Unifying multi-sport data schemas into a single intuitive UI',
      'Implementing haptic feedback triggers for match goal alerts'
    ],
    challengeStay: [
      'Maintained strict 60fps animations across low-end Android devices',
      'Preserved official league brand guidelines while introducing custom dark mode',
      'Ensured 99.99% uptime reliability during championship finals',
      'Adhered strictly to iOS HIG and Material Design accessibility standards'
    ],
    deliverables: [
      'Figma component library with 450+ variants',
      'React Native UI kit & component bindings',
      'Motion guidelines & Lottie micro-interactions',
      'Complete user journey wireframes & prototypes'
    ],
    toolsRow: ['Figma', 'React Native', 'TypeScript', 'Tailwind CSS', 'After Effects', 'WebSockets'],
    chapters: [
      { title: 'The Live Feed Redesign', desc: 'Transitioned from a clunky static table to an immersive stream-first dashboard with instant reaction pills.' },
      { title: 'Biometric Fan Sentiment', desc: 'Introduced an interactive haptic slider allowing users to vote on match momentum in real time.' },
      { title: 'Streamlined Onboarding', desc: 'Reduced team selection friction from 7 steps down to 2 taps with smart geo-detection.' }
    ],
    userFlow: [
      { user: 'Opens app during El Clásico derby', system: 'Instantaneous stream connection & live odds banner', marker: 'Decision: Auto-select favorite team' },
      { user: 'Taps goal reaction button', system: 'Triggered haptic vibration & floating confetti particle effect', marker: 'Decision: Send animated emote' },
      { user: 'Joins community chat room', system: 'Assigned auto-moderated chat badge based on fan loyalty level', marker: 'Decision: Filter toxic keywords' },
      { user: 'Checks fantasy league standings', system: 'Calculated live leaderboard score changes in real-time', marker: 'Decision: View match stats breakdown' },
      { user: 'Subscribes to VIP push alerts', system: 'Registered APNS token for zero-latency goal notifications', marker: 'Decision: Confirm notification preferences' }
    ],
    results: [
      { stat: '2.4x', label: 'Increase in Session Length' },
      { stat: '4.9', label: 'App Store Average Rating' },
      { stat: '0.4s', label: 'Average Stream Load Latency' }
    ],
    takeaway: 'By putting high-velocity engagement at the core of mobile navigation, Sportefy transformed passive viewers into passionate daily active community members.',
    reviewText: 'Muhammad Bilal Rasheed delivered an absolute masterpiece. Our user retention doubled within 30 days of launching the new Sportefy interface.',
    reviewAuthor: 'Liam Vance',
    reviewRole: 'VP of Product, Sportefy'
  },
  {
    id: 'shopl',
    title: 'Shopl E-commerce',
    subtitle: 'Headless multi-vendor commerce platform with lightning-fast discovery.',
    category: 'Ecommerce',
    shortDesc: 'Revolutionary modular shopping portal with AI-powered visual search and one-click checkout.',
    fullDesc: 'Shopl empowers independent boutiques to launch lightning-fast storefronts. We crafted a modular design system and blazing-fast Next.js frontend that boosted conversion rates by 85%.',
    gradient: 'from-blue-600 via-indigo-700 to-purple-900',
    accentColor: '#3B82F6',
    metrics: ['+85% Conversion Rate', '0.8s Page Load Speed', '$45M GMV Processed'],
    tags: ['E-commerce', 'Next.js', 'Tailwind CSS', 'Headless CMS'],
    client: 'Shopl Commerce Tech',
    duration: '3 Months',
    year: '2025',
    industry: 'Retail & E-commerce',
    servicesProvided: ['E-commerce UX', 'Next.js Development', 'Visual Identity', 'Checkout Flow Optimization'],
    overviewP1: 'Shopl needed a headless commerce architecture that could serve high-end fashion boutiques with distinct aesthetic branding while maintaining blazing-fast global edge delivery.',
    overviewP2: 'We built a tokenized design system in Figma and engineered a modular Next.js storefront equipped with AI visual search capabilities and seamless one-tap payment integrations.',
    challengeHeading: 'Uncompromised Luxury Aesthetics Meets Extreme Performance',
    challengeDesc: 'High-end fashion requires large, gorgeous photography. The challenge was displaying 4K product imagery instantly without causing layout shift or slow load times on mobile connections.',
    challengeFlex: [
      'Handling high-resolution product photography without sacrificing page speed',
      'Creating a customizable checkout funnel for 50+ distinct brand styles',
      'Integrating real-time inventory syncing across multiple warehouses',
      'Implementing AI vision search for instant visual product discovery'
    ],
    challengeStay: [
      'Maintained sub-second Core Web Vitals across all mobile devices',
      'Preserved PCI-DSS payment security compliance standards',
      'Kept typography and grid systems rigorously aligned',
      'Guaranteed zero downtime during major Black Friday sales events'
    ],
    deliverables: [
      'Headless Next.js storefront template & API bindings',
      'Figma tokenized design system & UI kit',
      'Custom interactive 3D product configurator',
      'Conversion rate optimization audit report'
    ],
    toolsRow: ['Figma', 'Next.js', 'Tailwind CSS', 'Shopify Storefront API', 'Vercel', 'Stripe'],
    chapters: [
      { title: 'Visual AI Search Bar', desc: 'Enabled customers to upload reference photos and instantly find matching apparel in inventory.' },
      { title: 'Frictionless One-Tap Cart', desc: 'Integrated Apple Pay and Shop Pay directly into the mini-cart drawer.' },
      { title: 'Modular Brand Themes', desc: 'Engineered CSS variable skinning allowing vendors to customize colorways instantly.' }
    ],
    userFlow: [
      { user: 'Lands on boutique homepage', system: 'Preloads critical CSS & displays hero video banner instantly', marker: 'Decision: Trigger hero animation' },
      { user: 'Uploads inspiration image', system: 'AI vision model returns top 5 matching catalog items in 0.3s', marker: 'Decision: Select matching item' },
      { user: 'Adds item to cart & taps Apple Pay', system: 'Biometric authorization popup with zero form-filling', marker: 'Decision: Authorize biometric payment' },
      { user: 'Receives order confirmation', system: 'Automated SMS tracking link & loyalty rewards credited', marker: 'Decision: View live tracking map' },
      { user: 'Shares purchase on Instagram', system: 'Generates branded unboxing card with referral code', marker: 'Decision: Copy referral link' }
    ],
    results: [
      { stat: '+85%', label: 'Checkout Conversion Lift' },
      { stat: '0.8s', label: 'Average Page Load Time' },
      { stat: '$45M', label: 'Annual Gross Merchandise Value' }
    ],
    takeaway: 'Speed is the ultimate conversion feature. Shopl proved that uncompromising aesthetic luxury and extreme technical performance can coexist.',
    reviewText: 'Working with Muhammad Bilal Rasheed was a game-changer for our e-commerce scaling. Our customers constantly praise how buttery-smooth the shopping experience feels.',
    reviewAuthor: 'Samantha Reed',
    reviewRole: 'Co-Founder & CEO, Shopl'
  },
  {
    id: 'cofe-cloud',
    title: 'Cofe Cloud POS',
    subtitle: 'Modern iPad & cloud POS dashboard for specialty coffee shops & cafes.',
    category: 'Dashboards',
    shortDesc: 'Streamlining orders, inventory, and staff scheduling with a delightful touchscreen interface.',
    fullDesc: 'Cofe Cloud replaces archaic cash registers with a beautiful, lightning-fast cloud POS system built for busy baristas and cafe owners.',
    gradient: 'from-amber-600 via-orange-700 to-stone-900',
    accentColor: '#F59E0B',
    metrics: ['-65% Order Entry Time', '99.9% Offline Reliability', '3,500+ Active Cafes'],
    tags: ['SaaS Dashboard', 'Tablet UI', 'React', 'Cloud POS'],
    client: 'Cofe Technologies',
    duration: '3 Months',
    year: '2024',
    industry: 'Food & Beverage SaaS',
    servicesProvided: ['Tablet UX Research', 'Dashboard Design', 'Offline-First React App', 'Iconography'],
    overviewP1: 'Specialty coffee shops operate at a blistering pace during morning rush hours. Cofe Cloud was envisioned to eliminate the frustration of sluggish, outdated POS hardware.',
    overviewP2: 'We conducted field research in 12 cafes, observing barista ergonomics and touch target accuracy, then engineered an iPad-first React application with local offline caching.',
    challengeHeading: 'High-Throughput Touch UI under Pressure',
    challengeDesc: 'Baristas work quickly, often with wet or flour-covered hands. The touchscreen interface needed massive touch targets, unambiguous state feedback, and zero hesitation.',
    challengeFlex: [
      'Designing high-contrast touch targets for fast-paced barista hands',
      'Ensuring robust offline transaction syncing when internet drops',
      'Simplifying complex inventory recipe deductions into a 1-click view',
      'Integrating kitchen receipt printers and Bluetooth card readers'
    ],
    challengeStay: [
      'Retained familiar cash register muscle memory for veteran staff',
      'Kept receipt printer hardware integrations rock solid',
      'Maintained WCAG AAA accessibility contrast standards',
      'Ensured sub-100ms response time on all modifier taps'
    ],
    deliverables: [
      'iPad OS touch interface component kit in Figma',
      'Cloud admin web dashboard built with React',
      'Barista training video UI walkthrough guides',
      'Hardware peripheral integration documentation'
    ],
    toolsRow: ['Figma', 'React', 'TypeScript', 'Electron', 'SQLite', 'Tailwind CSS'],
    chapters: [
      { title: 'The Grid Order Screen', desc: 'Customizable category tiles with smart modifiers for milk types, syrups, and extra shots.' },
      { title: 'Offline Resilience Mode', desc: 'Local SQLite caching ensuring zero dropped orders during fiber optic outages.' },
      { title: 'End-of-Day Z-Reports', desc: 'Visual profit margin breakdowns and labor cost percentages at a glance.' }
    ],
    userFlow: [
      { user: 'Barista taps iced caramel latte', system: 'Instant modifier modal pops up with default selections', marker: 'Decision: Choose milk type' },
      { user: 'Selects oat milk & extra shot', system: 'Price updates dynamically & item added to active table tab', marker: 'Decision: Add customer name' },
      { user: 'Taps contactless card reader', system: 'Payment terminal connects via Bluetooth in 0.2s', marker: 'Decision: Tap contactless card' },
      { user: 'Transaction completes', system: 'Kitchen ticket prints automatically & inventory decrements', marker: 'Decision: Start next order' },
      { user: 'Manager opens end-of-day report', system: 'Aggregates hourly sales velocity and labor percentages', marker: 'Decision: Export CSV report' }
    ],
    results: [
      { stat: '3.2s', label: 'Average Order Entry Time' },
      { stat: '3,500+', label: 'Active Cafe Locations' },
      { stat: '0', label: 'Lost Transactions During Outages' }
    ],
    takeaway: 'In high-throughput environments like specialty cafes, every millisecond saved per transaction directly translates to higher daily revenue and happier staff.',
    reviewText: 'Muhammad Bilal Rasheed understood the chaotic reality of a busy cafe better than anyone. Our baristas learned the new POS system in 10 minutes flat.',
    reviewAuthor: 'Tariq Al-Hashemi',
    reviewRole: 'Founder, Cofe Cloud'
  },
  {
    id: 'nova-saas',
    title: 'Nova SaaS Suite',
    subtitle: 'Enterprise AI workflow automation and predictive business intelligence.',
    category: 'Websites',
    shortDesc: 'Unifying disparate enterprise data streams into actionable AI insights and automated workflows.',
    fullDesc: 'Nova helps Fortune 500 executives automate routine data wrangling with custom AI agents and gorgeous visual analytics dashboards.',
    gradient: 'from-purple-600 via-indigo-600 to-blue-900',
    accentColor: '#8B5CF6',
    metrics: ['+180% Enterprise Sales', '4.9/5 Usability Score', 'SOC2 Certified UX'],
    tags: ['SaaS Platform', 'Design System', 'Next.js', 'AI Workflow'],
    client: 'Nova Enterprise AI',
    duration: '5 Months',
    year: '2025',
    industry: 'Enterprise AI',
    servicesProvided: ['Enterprise UX', 'Design System', 'Marketing Website', 'Frontend Engineering'],
    overviewP1: 'Enterprise AI platforms often suffer from overly complex interfaces that require extensive technical training. Nova partnered with us to make powerful AI agent automation as intuitive as consumer software.',
    overviewP2: 'We established an enterprise-grade design system with role-based access control patterns and built a lightning-fast marketing portal alongside the core web application.',
    challengeHeading: 'Democratizing Complex Neural Network Workflows',
    challengeDesc: 'Translating multi-step AI logic into a visual node graph that both non-technical business leaders and senior data engineers could collaborate on simultaneously.',
    challengeFlex: [
      'Translating complex neural network outputs into clean, human-readable insights',
      'Designing multi-tenant permission hierarchies for large corporate teams',
      'Building a drag-and-drop workflow builder that feels effortless',
      'Generating automated executive summary PDF reports'
    ],
    challengeStay: [
      'Enforced strict enterprise data security compliance patterns',
      'Preserved blazing fast load times despite heavy data visualization charts',
      'Maintained rigorous typography and spacing consistency',
      'Ensured WCAG AA accessibility across all data tables'
    ],
    deliverables: [
      'Enterprise Design System in Figma with 800+ tokens',
      'React component library documented in Storybook',
      'Marketing website built in Next.js with localized support',
      'Role-based access control UI specification docs'
    ],
    toolsRow: ['Figma', 'Next.js', 'Tailwind CSS', 'TypeScript', 'Storybook', 'Python API'],
    chapters: [
      { title: 'The Visual Canvas Builder', desc: 'Drag-and-drop node editor for chaining AI prompts and database triggers.' },
      { title: 'Executive Summary Deck', desc: 'Automated weekly PDF report generation with custom brand watermarks.' },
      { title: 'Audit Trail Explorer', desc: 'Immutable timeline view tracking every AI decision and human override.' }
    ],
    userFlow: [
      { user: 'Admin logs into Nova dashboard', system: 'Presents AI anomaly alert banner & key metric delta', marker: 'Decision: Review anomaly' },
      { user: 'Drills down into revenue anomaly', system: 'Opens interactive scatter plot with root cause attribution', marker: 'Decision: Assign investigation ticket' },
      { user: 'Creates automated Slack alert workflow', system: 'Saves node graph & verifies webhook endpoint instantly', marker: 'Decision: Test webhook trigger' },
      { user: 'Exports executive report', system: 'Generates polished PDF in 2 seconds', marker: 'Decision: Email stakeholders' },
      { user: 'Reviews user audit log', system: 'Displays chronological event stream with cryptographic verification', marker: 'Decision: Filter by user role' }
    ],
    results: [
      { stat: '10x', label: 'Faster Workflow Creation' },
      { stat: '$12M', label: 'ARR Closed in Q1 2025' },
      { stat: '98%', label: 'Customer Satisfaction Score' }
    ],
    takeaway: 'Enterprise software does not have to be boring or difficult to use. Consumer-grade polish applied to enterprise workflows unlocks massive adoption.',
    reviewText: 'Muhammad Bilal Rasheed is a rare talent who combines elite UI/UX sensibilities with rock-solid frontend engineering. Our enterprise clients are blown away.',
    reviewAuthor: 'Dr. Aris Thorne',
    reviewRole: 'CTO, Nova Enterprise'
  },
  {
    id: 'quick-task-app',
    title: 'TaskPulse Quick',
    subtitle: 'Minimalist timer and task manager for async remote teams.',
    category: 'Products',
    quickType: true,
    shortDesc: 'A lightning-fast menubar widget for time-blocking and focus sessions.',
    fullDesc: 'TaskPulse Quick is a lightweight productivity companion designed for deep work enthusiasts.',
    gradient: 'from-cyan-500 via-blue-600 to-slate-900',
    accentColor: '#06B6D4',
    metrics: ['50k+ Downloads', '4.9 Rating'],
    tags: ['Quick Tool', 'Productivity', 'Electron'],
    client: 'TaskPulse Labs',
    duration: '2 Weeks',
    year: '2025',
    industry: 'Productivity',
    servicesProvided: ['Quick App UI', 'Iconography'],
    overviewP1: 'TaskPulse Quick was conceived as a weekend experiment in minimalist time-tracking widgets.',
    overviewP2: 'We focused entirely on keyboard-first navigation and zero-friction task capture.',
    challengeHeading: 'Zero Bloat Performance',
    challengeDesc: 'Keeping memory footprint under 30MB while running continuous timers.',
    challengeFlex: ['Instant global shortcut binding', 'Custom SVG timer ring animation'],
    challengeStay: ['Native menubar translucency compliance'],
    deliverables: ['Electron app bundle', 'Icon set', 'Landing page'],
    toolsRow: ['Figma', 'Electron', 'React', 'Tailwind CSS'],
    chapters: [
      { title: 'Menubar Popover', desc: 'Instantly accessible via global hotkey.' },
      { title: 'Ambient Soundscapes', desc: 'Built-in white noise and rain generators.' },
      { title: 'Daily Export', desc: 'One-click Markdown summary for standups.' }
    ],
    userFlow: [
      { user: 'Presses Cmd+Shift+P', system: 'Widget appears instantly', marker: 'Decision: Start 25m focus' },
      { user: 'Completes Pomodoro session', system: 'Triggers subtle sound & break prompt', marker: 'Decision: Take 5m break' },
      { user: 'Types completed task', system: 'Saves to local JSON store', marker: 'Decision: Check off item' },
      { user: 'Copies daily report', system: 'Formats Markdown for Slack', marker: 'Decision: Paste to channel' },
      { user: 'Closes popover', system: 'Runs silently in menubar', marker: 'Decision: Minimize window' }
    ],
    results: [{ stat: '50k+', label: 'Downloads' }, { stat: '4.9', label: 'Rating' }, { stat: '25MB', label: 'RAM Usage' }],
    takeaway: 'Small tools often create the biggest emotional connection with users.',
    reviewText: 'Super slick tool!',
    reviewAuthor: 'Jane Doe',
    reviewRole: 'Designer'
  },
  {
    id: 'quick-brand-kit',
    title: 'Aura Icon Kit',
    subtitle: 'Open-source 3D icon pack for modern web developers.',
    category: 'Branding',
    quickType: true,
    shortDesc: '120+ meticulously crafted 3D glassmorphism icons for SaaS apps.',
    fullDesc: 'Aura Icon Kit provides high-resolution 3D assets ready for Figma and React.',
    gradient: 'from-pink-500 via-rose-600 to-slate-900',
    accentColor: '#EC4899',
    metrics: ['10k+ Figma Dupes', 'Open Source'],
    tags: ['Branding', '3D Design', 'Figma'],
    client: 'Aura Open Source',
    duration: '1 Week',
    year: '2024',
    industry: 'Design Assets',
    servicesProvided: ['3D Modeling', 'Brand Identity'],
    overviewP1: 'Aura Icon Kit was designed to fill the gap for glossy, modern 3D UI assets.',
    overviewP2: 'Rendered in Blender and structured for instant Figma component swapping.',
    challengeHeading: 'Web-Optimized 3D Assets',
    challengeDesc: 'Balancing visual refraction realism with lightweight file sizes.',
    challengeFlex: ['Optimizing polygon counts for web use', 'Custom glass shader node setup'],
    challengeStay: ['Consistent studio lighting rig across all 120 icons'],
    deliverables: ['Figma community file', 'PNG exports', 'React SVG wrappers'],
    toolsRow: ['Blender', 'Figma', 'Photoshop', 'Illustrator'],
    chapters: [
      { title: 'Refractive Shaders', desc: 'Custom glass simulation nodes.' },
      { title: 'Figma Variants', desc: 'Organized by category and color.' },
      { title: 'React Wrappers', desc: 'Ready-to-use npm package.' }
    ],
    userFlow: [
      { user: 'Duplicates Figma community file', system: 'Instant access to all icons', marker: 'Decision: Select icon' },
      { user: 'Copies component to project', system: 'Maintains auto-layout properties', marker: 'Decision: Change color' },
      { user: 'Exports SVG asset', system: 'Optimizes path data', marker: 'Decision: Save file' },
      { user: 'Imports into React codebase', system: 'Renders cleanly at any resolution', marker: 'Decision: Verify view' },
      { user: 'Leaves community rating', system: 'Upvotes Figma resource', marker: 'Decision: Share link' }
    ],
    results: [{ stat: '10k+', label: 'Figma Dupes' }, { stat: '120+', label: '3D Icons' }, { stat: '5.0', label: 'Rating' }],
    takeaway: 'Giving away great assets builds incredible brand trust and community reach.',
    reviewText: 'Stunning icons!',
    reviewAuthor: 'Alex Smith',
    reviewRole: 'Developer'
  },
  {
    id: 'quick-fintech-calc',
    title: 'YieldCalc Pro',
    subtitle: 'Compound interest and retirement projection calculator widget.',
    category: 'Products',
    quickType: true,
    shortDesc: 'Embeddable widget for fintech blogs and newsletters.',
    fullDesc: 'YieldCalc Pro offers real-time interactive charts for financial planning.',
    gradient: 'from-emerald-500 via-green-600 to-slate-900',
    accentColor: '#10B981',
    metrics: ['2M+ Calculations', 'Featured on ProductHunt'],
    tags: ['Fintech', 'Widget', 'React'],
    client: 'Yield Media',
    duration: '3 Weeks',
    year: '2024',
    industry: 'Fintech',
    servicesProvided: ['Widget Design', 'Frontend Code'],
    overviewP1: 'YieldCalc Pro simplifies retirement math for everyday retail investors.',
    overviewP2: 'Built as an embeddable React widget with zero external dependencies.',
    challengeHeading: 'Real-Time Financial Modeling',
    challengeDesc: 'Representing complex compound interest curves without blocking UI threads.',
    challengeFlex: ['Complex tax bracket math representation', 'Smooth SVG path animation on slider change'],
    challengeStay: ['Sub-100ms calculation re-renders'],
    deliverables: ['Embed JavaScript script', 'React component', 'Documentation'],
    toolsRow: ['React', 'Tailwind CSS', 'D3.js', 'Figma'],
    chapters: [
      { title: 'Interactive Sliders', desc: 'Instant feedback on monthly savings.' },
      { title: 'Tax Bracket Toggle', desc: 'Pre-tax vs Roth adjustments.' },
      { title: 'PDF Summary Export', desc: 'Downloadable retirement plan.' }
    ],
    userFlow: [
      { user: 'Adjusts retirement age slider', system: 'Chart updates SVG path instantly', marker: 'Decision: Set target age' },
      { user: 'Inputs current savings balance', system: 'Recalculates compound growth curve', marker: 'Decision: Adjust rate' },
      { user: 'Toggles tax bracket assumption', system: 'Adjusts net take-home projections', marker: 'Decision: Compare scenarios' },
      { user: 'Clicks export PDF report', system: 'Generates branded summary document', marker: 'Decision: Save PDF' },
      { user: 'Embeds widget on blog', system: 'Loads iframe cleanly on external site', marker: 'Decision: Publish post' }
    ],
    results: [{ stat: '2M+', label: 'Calculations' }, { stat: '#1', label: 'ProductHunt of the Day' }, { stat: '99.9%', label: 'Uptime' }],
    takeaway: 'Interactive calculators drive viral engagement and inbound leads.',
    reviewText: 'Super useful widget.',
    reviewAuthor: 'Mark Lee',
    reviewRole: 'Fintech Founder'
  },
  {
    id: 'zenith-crypto',
    title: 'Zenith Crypto Wallet',
    subtitle: 'Self-custody Web3 wallet with biometric security and gas optimization.',
    category: 'Apps',
    shortDesc: 'Secure multi-chain cryptocurrency wallet with intuitive DeFi portfolio tracking.',
    fullDesc: 'Zenith is a next-generation Web3 crypto wallet designed for mainstream adoption.',
    gradient: 'from-amber-500 via-orange-600 to-slate-900',
    accentColor: '#F59E0B',
    metrics: ['$120M Volume Swapped', '100k Active Wallets'],
    tags: ['Web3', 'Crypto', 'Mobile App', 'Security'],
    client: 'Zenith Labs',
    duration: '3 Months',
    year: '2025',
    industry: 'Cryptocurrency & Web3',
    servicesProvided: ['App Design', 'Smart Contract UX'],
    overviewP1: 'Zenith set out to remove the complexity of private key management in Web3.',
    overviewP2: 'We designed a biometric recovery flow and simplified multi-chain asset swapping.',
    challengeHeading: 'Simplifying Non-Custodial Web3 Security',
    challengeDesc: 'Making cryptographic seed phrases approachable without compromising security.',
    challengeFlex: ['Biometric keychain integration', 'Real-time gas price estimation'],
    challengeStay: ['Strict zero-knowledge key generation standards'],
    deliverables: ['Mobile app UI kit', 'Figma prototype', 'Security audit UX report'],
    toolsRow: ['Figma', 'React Native', 'Ethers.js', 'Tailwind CSS'],
    chapters: [
      { title: 'Biometric Key Vault', desc: 'Secure hardware-backed seed phrase encryption.' },
      { title: 'Multi-Chain Swaps', desc: 'Aggregated DEX routing in 2 taps.' },
      { title: 'DeFi Portfolio Dashboard', desc: 'Real-time yield farming tracking.' }
    ],
    userFlow: [
      { user: 'Opens Zenith Wallet app', system: 'FaceID biometric authentication prompt', marker: 'Decision: Authorize login' },
      { user: 'Views multi-chain token balances', system: 'Fetches real-time price feeds via RPC nodes', marker: 'Decision: Select token' },
      { user: 'Initiates token swap', system: 'Calculates optimal gas fee and route', marker: 'Decision: Confirm swap' },
      { user: 'Transaction executes', system: 'Broadcasting hash to blockchain network', marker: 'Decision: View explorer' },
      { user: 'Receives success notification', system: 'Updates portfolio net worth total', marker: 'Decision: Return home' }
    ],
    results: [{ stat: '$120M', label: 'Volume Swapped' }, { stat: '100k', label: 'Active Wallets' }, { stat: '4.9', label: 'App Rating' }],
    takeaway: 'Great design bridges complex decentralized protocols with everyday consumer simplicity.',
    reviewText: 'Zenith feels as smooth as Apple Pay, but for crypto.',
    reviewAuthor: 'David Miller',
    reviewRole: 'Web3 Investor'
  }
];

export const servicesTabs = [
  {
    title: 'Web Design & Dev',
    subtitle: 'High-converting marketing sites and web apps.',
    desc: 'Custom storytelling layouts, responsive desktop & mobile views, SEO-optimized semantic structure, Framer/Next.js handover ready.',
    whatYouGet: [
      'Custom storytelling & layout architecture',
      'Responsive desktop, tablet & mobile views',
      'SEO-optimized semantic structure',
      'Lightning-fast Next.js or Webflow build'
    ]
  },
  {
    title: 'Product & App Design',
    subtitle: 'SaaS dashboards and native mobile apps.',
    desc: 'End-to-end product design from user research and wireframing to pixel-perfect Figma prototypes and scalable design systems.',
    whatYouGet: [
      'User research & persona mapping',
      'Information architecture & user flows',
      'Interactive Figma prototypes',
      'Comprehensive design system'
    ]
  },
  {
    title: 'Motion Design',
    subtitle: 'Micro-interactions, Lottie & Framer Motion.',
    desc: 'Bring your interface to life with purposeful micro-interactions, smooth page transitions, and captivating product explainer motion.',
    whatYouGet: [
      'UI micro-interactions & feedback states',
      'Framer Motion / Lottie implementation',
      'Brand motion guidelines',
      'Promotional video storyboards'
    ]
  },
  {
    title: 'Branding',
    subtitle: 'Visual identity, typography & guidelines.',
    desc: 'Distinctive visual identities, logo marks, typography hierarchies, and brand guidelines that set you apart in crowded markets.',
    whatYouGet: [
      'Logo design & brand mark variations',
      'Color palette & typography systems',
      'Social media & marketing collateral kit',
      'Detailed brand guidelines PDF'
    ]
  },
  {
    title: 'Design Systems',
    subtitle: 'Scalable tokenized UI component libraries.',
    desc: 'Robust design systems built for growing engineering teams to ensure consistency and speed across all products.',
    whatYouGet: [
      'Tokenized color & typography scales',
      'Accessible component library in Figma',
      'React / Tailwind implementation specs',
      'Documentation & contribution guidelines'
    ]
  },
  {
    title: 'Pitch Decks',
    subtitle: 'Investor decks that raise millions in funding.',
    desc: 'Compelling storytelling, slide design, and data visualization that captivate VCs and secure seed/Series A capital.',
    whatYouGet: [
      'Narrative structure & copywriting polish',
      'Custom investor slide deck design',
      'Financial model visualization charts',
      'Keynote & PDF export ready'
    ]
  }
];

export const reviewsData = [
  {
    text: 'Muhammad Bilal Rasheed is absolute world-class. Working directly with him felt like having an entire elite design agency in our Slack channel. Our user engagement skyrocketed by 180% right after launching.',
    author: 'Alexander Wright',
    role: 'VP of Product, Nova Analytics',
    date: 'January 2025',
    rating: 5
  },
  {
    text: 'From concept to launch in just 4 months. Muhammad Bilal Rasheed’s attention to detail, speed, and creative vision is unmatched. He doesn’t just design beautiful screens; he deeply understands business growth.',
    author: 'Elena Rostova',
    role: 'Founder & CEO, Bloom Global',
    date: 'December 2024',
    rating: 5
  },
  {
    text: 'Most designers hand off files and disappear. Muhammad Bilal Rasheed built the actual React frontend alongside the design system, saving us months of developer translation overhead. Incredible collaboration!',
    author: 'Marcus Chen',
    role: 'Head of Engineering, Pulse Fitness',
    date: 'November 2024',
    rating: 5
  },
  {
    text: 'The brand identity and web portal Muhammad Bilal Rasheed created for us won Site of the Day and tripled our high-end booking conversion rate. Hire him immediately if you have the chance.',
    author: 'Sarah Al-Mansoor',
    role: 'Managing Director, Atlas Luxury',
    date: 'October 2024',
    rating: 5
  }
];

export const faqsData = [
  {
    q: 'How does your 1-on-1 creative partner model work?',
    a: 'Unlike traditional agencies with account managers and junior handoffs, you work directly with me (Muhammad Bilal Rasheed) throughout the entire engagement. I handle strategy, UX design, UI execution, animation, and frontend code personally.'
  },
  {
    q: 'What is your typical project timeline?',
    a: 'Most projects range from 2 to 6 weeks depending on scope. A targeted marketing website or landing page typically takes 2–3 weeks, while full SaaS dashboards or mobile apps take 4–6 weeks.'
  },
  {
    q: 'Do you also handle frontend development or just design?',
    a: 'Both! I specialize in designing and building production-ready digital experiences using React, Next.js, Tailwind CSS, Webflow, or Framer.'
  },
  {
    q: 'How do we communicate and track project progress?',
    a: 'We set up a dedicated Slack/Discord channel and use Notion or Linear for transparent milestone tracking, alongside weekly sync calls.'
  },
  {
    q: 'What are your payment terms and engagement structures?',
    a: 'Projects are structured with a 50% deposit upfront and 50% upon successful delivery. Ongoing retainer options are also available.'
  },
  {
    q: 'What if I need ongoing maintenance after launch?',
    a: 'I offer flexible monthly partnership retainers to continuously iterate on features, run A/B tests, and scale your product.'
  }
];

export const processJourneySteps = [
  {
    num: '01',
    title: 'Say Hello',
    subtitle: 'Initial Discovery & Fit Call',
    desc: 'We kick things off with a quick 30-minute video call to discuss your vision, goals, and technical requirements.',
    happens: ['Quick introductory chat', 'Scope & budget alignment', 'Timeline feasibility check', 'Direct Slack channel creation'],
    part: 'Share your current product state, design references, and desired launch deadline.'
  },
  {
    num: '02',
    title: 'Strategy & Plan',
    subtitle: 'Roadmap & Pricing Options',
    desc: 'Within 24 hours of our chat, you receive a clear pricing proposal with milestone deliverables and exact timelines.',
    happens: ['Detailed project scope document', 'Transparent pricing options', 'Milestone delivery schedule', 'Contract & deposit setup'],
    part: 'Review the proposal, select your pricing model, and secure your spot in the build calendar.'
  },
  {
    num: '03',
    title: 'Design',
    subtitle: 'Wireframes & UI Artboards',
    desc: 'I craft wireframes, information architecture, and high-fidelity interactive Figma prototypes with meticulous attention to detail.',
    happens: ['User journey wireframing', 'High-fidelity Figma artboards', 'Interactive prototype testing', 'Design system setup'],
    part: 'Provide feedback directly in Figma on artboards and approve visual directions.'
  },
  {
    num: '04',
    title: 'Build',
    subtitle: 'Frontend Engineering & Code',
    desc: 'I translate approved designs into pixel-perfect, responsive code using React, Next.js, Tailwind CSS, or Webflow.',
    happens: ['Production-ready frontend code', 'Responsive mobile & desktop QA', 'Semantic SEO structure', 'Performance optimization'],
    part: 'Review staging links and test live interactive components on your own devices.'
  },
  {
    num: '05',
    title: 'Motion Design',
    subtitle: 'Micro-Interactions & Animation',
    desc: 'Bring your interface to life with purposeful micro-interactions, smooth page transitions, and captivating feedback states.',
    happens: ['Framer Motion / Lottie polish', 'Hover and click feedback states', 'Smooth page transition choreography', 'Accessibility motion compliance'],
    part: 'Experience the tactile delight of your animated product during review calls.'
  },
  {
    num: '06',
    title: 'Launch & Grow',
    subtitle: 'Deployment & Domain Setup',
    desc: 'Rigorous QA testing, performance tuning, DNS domain setup, and hands-on support to ensure a triumphant market launch.',
    happens: ['Final QA bug bash', 'DNS & SSL domain configuration', 'Production deployment (Vercel/AWS)', 'Analytics & monitoring integration'],
    part: 'Announce your brand new product to the world and watch customer engagement soar.'
  },
  {
    num: '07',
    title: 'Marketing',
    subtitle: 'Growth Assets & Retainer Support',
    desc: 'Post-launch support, social media assets, pitch deck polish, and ongoing iterative feature enhancements.',
    happens: ['Marketing collateral kit', 'Social share card generation', 'Ongoing design & code retainers', 'Performance analytics review'],
    part: 'Partner for long-term continuous product evolution and scaling.'
  }
];
