// All site copy lives here. Change the words or links in this file
// without touching the layout.

export const brand = {
  name: 'KARSIT AI',
  domain: 'karsitai.com',
  tagline: 'AI that ships. Software that scales.',
  founder: 'Srinivasan G',
  founderRole: 'Founder & CEO',
  founderPhoto: '/founder-srinivasan.jpg',
  email: 'sales@karsitai.com',
  founderEmail: 'sales@karsitai.com',
  location: 'India · Working worldwide',
}

export const nav = {
  links: [
    { label: 'About Us', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Clarity Sprint', href: '#sprint' },
    { label: 'Industries', href: '#industries' },
    { label: 'Process', href: '#process' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Insights', href: '/insights' },
  ],
  cta: { label: 'Discuss Your Challenge', href: '#contact' },
}

export const hero = {
  badge: 'Founder-led partner for startups and small businesses',
  title: 'A senior technology partner for your startup.',
  description:
    "KARSIT AI is a founder-led technology partner for startups and small businesses in India. Srinivasan G leads Karsit AI's vision, business direction and company leadership. The technical and client-solutions function manages technical discovery, client requirements, architecture, engineering and implementation.",
  primary: { label: 'Discuss Your Challenge', href: '#contact' },
  secondary: { label: 'See How We Help', href: '#services' },
  points: ['Founder-led business', 'Direct technical engagement', 'You own the code'],
  card: {
    title: 'Where we help',
    badge: '5 services',
    footnote: 'Small fixed-scope starts · NDA-ready · You own the code',
  },
}

export const about = {
  eyebrow: 'About KARSIT AI',
  title: 'A founder-led technology partner for startups and small businesses.',
  paragraphs: [
    'KARSIT AI is a founder-led technology consulting, software engineering and AI solutions company based in India. We work with early-stage startups and small businesses, typically teams of 2 to 10 people, on practical software, automation and AI problems.',
    "Srinivasan G leads Karsit AI's vision, business direction and company leadership. The technical and client-solutions function manages technical discovery, client requirements, architecture, engineering and implementation."
  ],
  points: [
    { title: 'Founder-led business', detail: 'Srinivasan G, Founder & CEO, leads company vision, business direction and company leadership.' },
    { title: 'Transparent execution', detail: 'Clear scope, written quotes, regular progress demos and no hidden costs.' },
    { title: 'Practical over complex', detail: 'We choose the simplest solution that solves the problem and fits your stage.' },
  ],
  founderCard: {
    eyebrow: 'Founder',
    note: "Srinivasan G leads Karsit AI's vision, business direction and company leadership. The technical and client-solutions function manages technical discovery, client requirements, architecture, engineering and implementation.",
    monogram: 'SG',
    photoAlt: 'Srinivasan G, Founder & CEO of KARSIT AI',
  },
  facts: {
    locationLabel: 'Based in',
    contactLabel: 'General enquiries',
    founderContactLabel: 'Founder',
    leadershipLabel: 'Leadership',
  },
}

export const vision = {
  eyebrow: 'Vision & Mission',
  title: 'Why we exist.',
  description: 'Two simple statements guide every project we take on.',
  visionTitle: 'Our Vision',
  visionText:
    'A future where every Indian startup and small business can access practical technology expertise and build world-class software and AI products from India.',
  missionTitle: 'Our Mission',
  missionPoints: [
    {
      title: 'Make expertise accessible',
      detail: 'Give founders and small teams practical technology leadership without the cost of a full-time hire.',
    },
    {
      title: 'Build useful, reliable systems',
      detail: 'Focus on outcomes that matter: working software, dependable AI and smoother operations.',
    },
    {
      title: 'Grow with our clients',
      detail: 'Start small, prove value and scale together as your business grows.',
    },
  ],
}

export type ServiceKey = 'consulting' | 'software' | 'ai' | 'automation' | 'quality'

export type Service = {
  key: ServiceKey
  anchor: string
  title: string
  outcome: string
  description: string
  deliverables: string[]
  goodFor: string
  related: ServiceKey[]
  interest: string
}

export const services = {
  eyebrow: 'Our Services',
  title: 'Five ways we help your business.',
  description:
    'Start with the challenge you have today. Each service is delivered by our technical team and quoted in writing before work starts.',
  items: [
    {
      key: 'consulting',
      anchor: 'service-consulting',
      title: 'Technology Consulting',
      outcome: 'Make the right technical decisions, early.',
      description:
        'For founders who need clarity before they build or hire. We help you choose the right approach, scope an MVP, review your codebase or act as a practical sounding board.',
      deliverables: [
        'Technology strategy and product roadmap',
        'MVP scoping and system architecture',
        'Code, vendor and cost reviews',
        'Ongoing technology guidance for founders',
      ],
      goodFor: 'Founders planning a product, fixing a stalled build, or deciding their next hire.',
      related: ['software', 'quality'],
      interest: 'Technology consulting',
    },
    {
      key: 'software',
      anchor: 'service-software',
      title: 'Software Engineering',
      outcome: 'Turn your idea into working software.',
      description:
        'We design, build and maintain web apps, internal tools and APIs for your business. Clear milestones, regular demos and code you own.',
      deliverables: [
        'Web apps and customer-facing products',
        'Internal tools and admin portals',
        'APIs, integrations and databases',
        'Deployment, monitoring and handover',
      ],
      goodFor: 'Startups launching an MVP or replacing spreadsheets and manual processes.',
      related: ['consulting', 'quality'],
      interest: 'Software engineering',
    },
    {
      key: 'ai',
      anchor: 'service-ai',
      title: 'AI & Machine Learning',
      outcome: 'Put AI to work on a real business problem.',
      description:
        'We build AI features and systems your team and customers can trust: assistants that answer with sources, document processing, custom models and computer vision.',
      deliverables: [
        'AI assistants over your documents',
        'Custom and fine-tuned models',
        'Document extraction and OCR',
        'Computer vision and inspection',
      ],
      goodFor: 'Teams who need an AI feature or use case that works in production, not just in a demo.',
      related: ['automation', 'software'],
      interest: 'AI & machine learning',
    },
    {
      key: 'automation',
      anchor: 'service-automation',
      title: 'Workflow Automation',
      outcome: 'Stop doing repeatable work by hand.',
      description:
        'We automate the repetitive work that slows your team down: follow-ups, approvals, data entry, reporting and support replies. Your team approves the outcome and stays in control.',
      deliverables: [
        'Automated follow-ups and lead routing',
        'Invoice, order and document processing',
        'Approval flows with a clear audit trail',
        'Reports, dashboards and alerts',
      ],
      goodFor: 'Small teams spending hours each week on repetitive manual work.',
      related: ['ai', 'software'],
      interest: 'Workflow automation',
    },
    {
      key: 'quality',
      anchor: 'service-quality',
      title: 'Software Quality & Security',
      outcome: 'Ship software you can trust.',
      description:
        'We test, review and harden your software before it costs you customers. That includes automated testing, security checks, secure deployment and private or offline setups.',
      deliverables: [
        'Automated tests and release pipelines',
        'Code reviews and quality audits',
        'Security and dependency checks',
        'Private, on-premises or offline deployment',
      ],
      goodFor: 'Teams preparing for launch, an enterprise client or a security review.',
      related: ['software', 'consulting'],
      interest: 'Software quality & security',
    },
  ] satisfies Service[],
  helper: {
    text: 'Not sure which service fits? Tell us what is getting in the way and we will suggest the right starting point.',
  },
}

export const sprint = {
  eyebrow: 'Flagship offering',
  title: 'Karsit Technology Clarity Sprint',
  headline: 'From technical uncertainty to a practical execution plan.',
  description:
    'A focused engagement for founders who need technical direction, architecture guidance or an assessment of their existing systems before committing to a larger development project.',
  deliverablesTitle: 'What you receive',
  deliverables: [
    { title: 'Business and technical discovery', detail: 'We review your goals, users, current systems and the decisions ahead.' },
    { title: 'Problem assessment', detail: 'A clear view of what is working, what is not, and what matters most.' },
    { title: 'Technology recommendations', detail: 'Practical options with trade-offs, written in plain language.' },
    { title: 'Solution architecture', detail: 'A high-level design that shows how the pieces fit together.' },
    { title: 'Implementation roadmap', detail: 'Suggested phases, priorities and key milestones for the build.' },
    { title: 'Scope and cost estimate', detail: 'An indicative scope, effort and cost range for the next step.' },
  ],
  cta: 'Start With a Technology Assessment',
  interest: 'Technology Clarity Sprint',
  note: 'Scope and fee for the sprint are agreed in writing before work begins.',
  message:
    'Hi KARSIT AI,\n\nI would like to start with a Technology Assessment (Karsit Technology Clarity Sprint).\n\nWhere we are today:\n\nWhat we need clarity on:\n\nTimeline:\n',
}

export type CapabilityKey = 'security' | 'offline' | 'documents' | 'vision'

export type Capability = {
  key: CapabilityKey
  title: string
  problem: string
  approach: string
  areas: string[]
}

export const capabilities = {
  eyebrow: 'Engineering Capabilities',
  title: 'Engineering Capabilities & Technical Demonstrations',
  description:
    'A look at the technical problems we work on and how we approach them. These are capability demonstrations, not commercial client case studies.',
  badge: 'Technical demonstration',
  labels: { problem: 'Business problem', approach: 'Technical approach', areas: 'Capability areas' },
  note: 'These cards describe technical capabilities and sample architectures. They are not client case studies and do not show verified client outcomes. Every project is scoped on its actual requirements.',
  helper: 'Have a similar problem in your business?',
  cta: 'Discuss Your Challenge',
  items: [
    {
      key: 'security',
      title: 'Security Finding Intelligence',
      problem:
        'Security scans and code reviews produce long lists of findings. Teams need help separating real risk from noise before they can fix what matters.',
      approach:
        'Use language models and rule-based checks to enrich scanner findings, group duplicates and map each item to a clear priority and a suggested next step for the team.',
      areas: ['AI-assisted triage', 'LLM integration', 'Code and dependency analysis', 'Security workflows'],
    },
    {
      key: 'offline',
      title: 'Private and Offline AI Systems',
      problem:
        'Some data cannot leave the organisation’s network or a private environment. That blocks the use of public AI services for sensitive work.',
      approach:
        'Deploy open-weight models and retrieval pipelines inside private infrastructure, using containerised services, local data storage and controlled access.',
      areas: ['Open-weight models', 'Retrieval-augmented generation', 'Containerised deployment', 'On-premises or offline setup'],
    },
    {
      key: 'documents',
      title: 'Document Intelligence',
      problem:
        'Important information sits locked in PDFs, scans and forms. Manual reading and data entry are slow, repetitive and easy to get wrong.',
      approach:
        'Extract text and tables, apply OCR where needed, and add search and question-answering with citations that link back to the source page.',
      areas: ['OCR and document parsing', 'Information extraction', 'Search and retrieval', 'Answers with citations'],
    },
    {
      key: 'vision',
      title: 'Computer Vision and Image Processing',
      problem:
        'Visual checks and image-based tasks are slow and inconsistent when done by hand at volume.',
      approach:
        'Train and evaluate image classification, detection or OCR models on your labelled images, then deploy them for batch processing or camera input.',
      areas: ['Image classification', 'Object detection', 'OCR', 'Model evaluation'],
    },
  ] satisfies Capability[],
}

export const why = {
  eyebrow: 'Why KARSIT AI',
  title: 'Practical engineering, focused on your outcome.',
  description:
    'You are not buying hours or a list of tools. You are buying a working result and a partner who stays accountable for it.',
  items: [
    {
      title: 'Founder-led business',
      detail: 'Srinivasan G, Founder & CEO, leads the business and stays accountable for client outcomes.',
    },
    {
      title: 'Direct technical engagement',
      detail: 'Our technical and client-solutions function meets you for discovery, technical discussions and architecture guidance.',
    },
    {
      title: 'Transparent execution',
      detail: 'You approve the scope, timeline and price in writing before work starts, with regular progress demos.',
    },
    {
      title: 'Practical engineering',
      detail: 'We choose the simplest approach that solves the problem and fits your stage, then ship in short cycles.',
    },
    {
      title: 'Clear scope and ownership',
      detail: 'Written scope, clear milestones, and code, documentation and deliverables you own at handover.',
    },
  ],
}

export type Industry = {
  name: string
  detail: string
  uses: string[]
  related: ServiceKey
}

export const industries = {
  eyebrow: 'Industries',
  title: 'Built for Indian startups and small businesses.',
  description: 'We focus on three client groups where a founder-led technology partner adds the most value.',
  primaryLabel: 'Primary focus',
  secondaryLabel: 'Also supported',
  secondaryNote:
    'Additional sectors are supported on a case-by-case basis. We do not claim sector-specific certifications or regulatory expertise. Scope is confirmed during discovery.',
  relatedLabel: 'Related service',
  note: 'Do not see your industry? Most problems map to one of our five services. Tell us the challenge and we will point you to the right one.',
  items: [
    {
      name: 'Technology Startups & SaaS',
      detail: 'Launch your MVP, add AI features, or fix performance and security before your next customer deal or funding round.',
      uses: ['MVP development', 'AI features', 'Code and security review'],
      related: 'software',
    },
    {
      name: 'Professional Services',
      detail: 'For CA firms, agencies, legal and consulting teams: replace email and spreadsheet work with client portals and automated follow-ups.',
      uses: ['Client portals', 'Document automation', 'Quotation workflows'],
      related: 'automation',
    },
    {
      name: 'Small and Growing Businesses',
      detail: 'For small businesses that want to digitise operations, automate routine work or fix unreliable software without hiring a full IT team.',
      uses: ['Internal tools', 'Workflow automation', 'Software quality review'],
      related: 'software',
    },
  ] satisfies Industry[],
  secondaryItems: [
    {
      name: 'D2C, Retail & E-commerce',
      detail: 'Order updates, customer support replies, inventory reports and small web apps for retail teams.',
      uses: ['Order updates', 'Support replies', 'Sales dashboards'],
      related: 'automation',
    },
    {
      name: 'Healthcare & Diagnostics',
      detail: 'Appointment, reporting and document workflows. Regulatory needs vary, so we scope them with you and do not claim healthcare certifications.',
      uses: ['Appointment tools', 'Reporting workflows', 'Document workflows'],
      related: 'software',
    },
    {
      name: 'Manufacturing & Trading SMEs',
      detail: 'Quotation, inventory, quality-check and supplier communication tools for small manufacturing and trading teams.',
      uses: ['Inventory tools', 'Quality checks', 'Supplier workflows'],
      related: 'automation',
    },
    {
      name: 'Education & Coaching',
      detail: 'Learning platforms, student communication and content workflows for coaching institutes and small edtech teams.',
      uses: ['Learning portals', 'Student updates', 'Content workflows'],
      related: 'software',
    },
  ] satisfies Industry[],
}

export const process = {
  eyebrow: 'How We Work',
  title: 'A clear path from first call to launch.',
  description: 'You approve the scope and quote before any build starts.',
  steps: [
    {
      title: 'Discover',
      description: 'A short call to understand your business, the challenge and what a good result looks like.',
      deliverable: 'Clear scope + fixed quote',
    },
    {
      title: 'Design',
      description: 'We agree on the simplest solution, the milestones and how we will measure success.',
      deliverable: 'Approved plan',
    },
    {
      title: 'Build',
      description: 'We build in short cycles and show you working progress at every step.',
      deliverable: 'Working software',
    },
    {
      title: 'Deploy & Support',
      description: 'We launch, hand over the code and docs, and stay available after launch so your team is confident.',
      deliverable: 'Launch + handover',
    },
  ],
  note: 'Scope, timeline and price are agreed in writing before any work starts.',
  cta: 'Discuss Your Challenge',
}

export const faq = {
  eyebrow: 'FAQ',
  title: 'Frequently asked questions.',
  description: 'The questions founders usually ask before a first conversation. Still unsure? Ask us directly.',
  items: [
    {
      q: 'What kind of companies do you work with?',
      a: 'KARSIT AI works with early-stage startups and small businesses, typically teams of 2 to 10 people. We are a good fit when you need practical technical help but are not ready for a full in-house team.',
    },
    {
      q: 'What is the Karsit Technology Clarity Sprint?',
      a: 'It is a focused assessment for founders who need technical direction before a larger build. You receive a problem assessment, technology recommendations, solution architecture, an implementation roadmap and a scope and cost estimate. Scope and fee are agreed in writing before work begins.',
    },
    {
      q: 'We are not sure what we need yet. Can you still help?',
      a: 'Yes. Start with a short conversation. We will help you frame the problem and suggest the smallest useful next step. If we are not the right fit, we will tell you.',
    },
    {
      q: 'How much does a project cost?',
      a: 'It depends on the scope. Every project gets a written scope, timeline and fixed quote before work starts. You can also start with a small first phase to keep the initial cost low.',
    },
    {
      q: 'How long does a project take?',
      a: 'We agree on milestones and a timeline in writing before work starts. You see working progress at every step, so there are no surprises near the end.',
    },
    {
      q: 'Is the first conversation free?',
      a: 'Yes. The first call is free and carries no obligation. We use it to understand your challenge and decide together whether we are a good fit.',
    },
    {
      q: 'Can we sign an NDA before we share details?',
      a: 'Yes. We can sign your NDA before the first detailed conversation. We are also happy to share a mutual NDA if you do not have one.',
    },
    {
      q: 'Who will work on our project?',
      a: 'Srinivasan G, Founder & CEO, leads the business and client relationship. Discovery, architecture and implementation are handled by our technical and client-solutions function, with clear ownership at each step.',
    },
    {
      q: 'Can you work with our existing team or codebase?',
      a: 'Yes. We review your existing code and tools, work alongside your developers and can improve or take over ongoing work. We document what we change.',
    },
    {
      q: 'Who owns the code and output?',
      a: 'Typically, you own the custom code, documentation and deliverables created for your project once the engagement is paid in full. Open-source and third-party components keep their own licences. The exact terms are set in the contract.',
    },
    {
      q: 'Can the software run on our own servers or offline?',
      a: 'Yes. We can build for private, on-premises or air-gapped environments when your data cannot leave your network.',
    },
    {
      q: 'What happens after launch?',
      a: 'Every build includes 30 days of post-launch support. After that, you can continue with a monthly support arrangement or ask for a separate support plan.',
    },
    {
      q: 'Do you work with clients outside India?',
      a: 'Yes. KARSIT AI works with teams in India and internationally. Calls are scheduled to overlap with your working hours, and proposals and invoices can be issued in INR or USD.',
    },
    {
      q: 'Are the Engineering Capabilities cards client case studies?',
      a: 'No. They are technical capability demonstrations that describe the kinds of problems we work on and our approach. They are not commercial client case studies and do not list client results.',
    },
  ],
  cta: { label: 'Discuss Your Challenge', href: '#contact' },
}

export const contact = {
  eyebrow: 'Contact',
  title: 'Tell us what is slowing you down.',
  description:
    'Share your challenge in a few lines. We aim to reply within 2 business days with useful next steps or a simple plan for a first conversation.',
  steps: [
    { title: 'You share the challenge', detail: 'Use the form or email us. A few lines are enough to start.' },
    { title: 'We aim to reply within 2 business days', detail: 'You get useful next steps, not a sales pitch.' },
    { title: 'We talk for 30 minutes', detail: 'We discuss your goal, constraints and whether we are a good fit.' },
    { title: 'You get a clear plan', detail: 'If we are a fit, you receive a written scope, timeline and fixed quote.' },
  ],
  points: ['Founder-led business', 'NDA available on request', 'Remote delivery across time zones'],
  form: {
    name: 'Your name',
    email: 'Email address',
    company: 'Company or startup name',
    companyOptional: 'Optional',
    interest: 'What do you need help with?',
    interestPlaceholder: 'Select a service',
    budget: 'Budget range',
    budgetOptional: 'Optional',
    budgetPlaceholder: 'Select a range',
    website: 'Company website',
    websiteOptional: 'Optional',
    timeline: 'When do you need this?',
    timelineOptional: 'Optional',
    timelinePlaceholder: 'Select a timeline',
    message: 'What is the challenge?',
    messagePlaceholder: 'What are you trying to build, fix or improve? What does success look like? Any timeline or constraints?',
    submit: 'Discuss Your Challenge',
    submitting: 'Sending your enquiry…',
    helper: 'Your enquiry is sent securely through this website.',
    successTitle: 'Thank you. Your enquiry has been received.',
    successBody:
      'Your message is saved and will be reviewed by Srinivasan G. We aim to reply within 2 business days. If you need to add anything, email sales@karsitai.com.',
    sendAnother: 'Send another enquiry',
    fallbackTitle: 'Prefer email?',
    fallbackNote: 'You can email us directly or copy your brief into your email app.',
    emailFallback: 'Email us directly',
    copy: 'Copy brief',
    copied: 'Copied',
    privacyPrefix: 'We use your details only to respond to your enquiry.',
    privacyLink: 'Read our Privacy Policy',
    privacyHref: '/privacy',
    requiredNote: 'Fields marked * are required.',
  },
  interests: [
    'Technology Clarity Sprint',
    'Technology consulting',
    'Software engineering',
    'AI & machine learning',
    'Workflow automation',
    'Software quality & security',
    'Not sure yet',
  ],
  budgets: ['Under ₹1 lakh', '₹1–3 lakh', '₹3–10 lakh', '₹10 lakh+', 'Ongoing / monthly', 'Not sure yet'],
  timelines: ['As soon as possible', 'Within 1 month', '1–3 months', '3–6 months', 'Flexible / not urgent'],
}

export const footer = {
  blurb:
    'KARSIT AI is a founder-led technology consulting, software engineering and AI solutions company for startups and small businesses in India.',
  columns: [
    {
      title: 'Explore',
      links: [
        { label: 'About Us', href: '#about' },
        { label: 'Karsit Technology Clarity Sprint', href: '#sprint' },
        { label: 'Engineering Capabilities', href: '#capabilities' },
        { label: 'Why KARSIT AI', href: '#why' },
        { label: 'How We Work', href: '#process' },
        { label: 'Insights', href: '/insights' },
      ],
    },
    {
      title: 'Services',
      links: [
        { label: 'Technology Consulting', href: '#service-consulting' },
        { label: 'Software Engineering', href: '#service-software' },
        { label: 'AI & Machine Learning', href: '#service-ai' },
        { label: 'Workflow Automation', href: '#service-automation' },
        { label: 'Software Quality & Security', href: '#service-quality' },
      ],
    },
  ],
  emailLabel: 'Get in Touch',
  founderLabel: 'Founder & CEO',
  privacyLabel: 'Privacy Policy',
  privacyHref: '/privacy',
  legal: `© ${new Date().getFullYear()} KARSIT AI. All rights reserved.`,
  note: 'KARSIT AI is based in India and works with clients worldwide.',
}

export const privacy = {
  title: 'Privacy Policy',
  eyebrow: 'Legal',
  intro:
    'This Privacy Policy explains how KARSIT AI collects, uses, stores and protects the information you share through this website, including the contact form and email.',
  lastUpdated: '31 December 2026',
  sections: [
    {
      title: '1. Who we are',
      paragraphs: [
        'KARSIT AI is a founder-led technology consulting, software engineering and AI solutions company based in India.',
        'Legal entity name: KARSIT AI, operated by Srinivasan G, Founder & CEO.',
        'Registered address: India. Full address available on request at sales@karsitai.com.',
        'Contact for privacy requests: sales@karsitai.com',
      ],
    },
    {
      title: '2. Information we collect',
      paragraphs: ['When you submit the contact form, we collect the details you choose to provide:'],
      bullets: [
        'Your name.',
        'Your email address.',
        'Your company or startup name (optional).',
        'The service you are interested in (optional).',
        'Your budget range (optional).',
        'The description of your challenge or project.',
      ],
      closing:
        'We also process basic technical request data, such as your IP address and browser request details, to protect the form from spam and abuse. We store a one-way hash of your IP address for rate limiting, not the raw address. The website does not use advertising or tracking cookies.',
    },
    {
      title: '3. Why we use it',
      paragraphs: ['We use your enquiry details only to:'],
      bullets: [
        'Respond to your enquiry and discuss a possible engagement.',
        'Prepare a scope, proposal or estimate if you ask for one.',
        'Protect the website and form from spam, abuse and security threats.',
        'Meet legal or accounting obligations where they apply.',
      ],
      closing: 'We do not sell your personal information. We do not use your details for marketing emails without your consent.',
    },
    {
      title: '4. How we store and protect it',
      paragraphs: [
        'Enquiries submitted through this website are stored in a Cloudflare D1 database and access is restricted to authorised company personnel.',
        'Email notifications, when enabled, are delivered through a third-party email delivery provider.',
        'We use reasonable technical and organisational safeguards, including encrypted connections (HTTPS), input validation and spam protection. No method of transmission or storage is completely secure.',
        'Current providers: Cloudflare (hosting, database and delivery) and Resend (email delivery for enquiry alerts).'
      ],
    },
    {
      title: '5. Service providers',
      paragraphs: [
        'We rely on service providers for website hosting, enquiry storage and email delivery. These providers process data on our behalf and only for the purposes described above.',
        'Current providers: Cloudflare (hosting, database and delivery) and Resend (email delivery for enquiry alerts).'
      ],
    },
    {
      title: '6. How long we keep information',
      paragraphs: [
        'We keep enquiry details only for as long as needed to respond to you and manage a possible or active client relationship, unless a longer period is required by law.',
        'Retention period: We keep enquiries for up to 24 months if they do not become clients. We keep client records for as long as the law requires.'
      ],
    },
    {
      title: '7. Your requests',
      paragraphs: [
        'Depending on applicable law, you may ask for access to the personal information we hold about you, correction of inaccurate information, or deletion of your information.',
        'To make a request, email sales@karsitai.com with the subject line “Privacy Request”. We may need to verify your identity before acting on a request. We aim to respond within a reasonable period.',
        'Applicable law and jurisdiction: India. Where they apply, we handle personal information in line with the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023.'
      ],
    },
    {
      title: '8. Changes to this policy',
      paragraphs: [
        'We may update this policy when our services or legal requirements change. The updated version will be posted on this page with a new effective date.',
      ],
    },
    {
      title: '9. Contact us',
      paragraphs: [
        'Questions about this policy or your data can be sent to sales@karsitai.com.',
        'Company email: sales@karsitai.com. We aim to reply within 2 business days.'
      ],
    },
  ],
}

export const insights = {
  eyebrow: 'Insights',
  title: 'Technology insights.',
  description: 'Practical notes on shipping AI and software that scales.',
  empty: 'No published articles yet. Check back soon.',
  back: 'Back to insights',
  readMore: 'Read article',
}

export type ContactRequest = {
  interest?: string
  budget?: string
  message?: string
}
