import { useState, useEffect, useRef, useCallback } from 'react';

type FormState = 'idle' | 'loading' | 'success' | 'error';

interface Project {
  title: string;
  category: string;
  summary: string;
  tools: string[];
  details: string;
  highlights: string[];
}

/* ── Reveal hook ─────────────────────────────────────────────────────────── */
function useReveal(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ── Staggered children hook ─────────────────────────────────────────────── */
function useStagger(_count: number, threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  const delay = useCallback((i: number) => ({ transitionDelay: visible ? `${i * 0.08}s` : '0s' }), [visible]);
  return { ref, visible, delay };
}

/* ── Best Work Card ──────────────────────────────────────────────────────── */
function BestWorkCard({ project, idx, onOpen }: { project: Project; idx: number; onOpen: (p: Project) => void }) {
  return (
    <div className="mx-auto w-full max-w-[520px] overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] shadow-[0_32px_80px_rgba(0,0,0,0.55)]">
      {/* Video area — medium height (16:9-ish) */}
      <div className="relative flex h-[220px] items-center justify-center overflow-hidden bg-neutral-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.25),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.18),transparent_40%)]" />
        <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-[3rem] bg-gradient-to-bl from-emerald-400/[0.16] to-transparent" />
        <div className="absolute bottom-0 left-0 h-20 w-20 rounded-tr-[2rem] bg-gradient-to-tr from-indigo-400/[0.12] to-transparent" />
        <div className="absolute left-4 top-1 select-none text-[72px] font-black leading-none tracking-tighter text-white/[0.045]">
          {String(idx + 1).padStart(2, '0')}
        </div>
        {/* Play icon placeholder */}
        <div className="relative z-10 flex flex-col items-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] backdrop-blur-sm">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" className="ml-1 text-white/60">
              <path d="M4 2.5l9 5.5-9 5.5V2.5z"/>
            </svg>
          </div>
          <span className="text-[11px] text-white/30">Video coming soon</span>
        </div>
        {/* Hover overlay */}
        <div
          className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/0 opacity-0 transition-all duration-300 hover:bg-black/40 hover:opacity-100"
          onClick={() => onOpen(project)}
        >
          <span className="rounded-full border border-white/25 bg-white/10 px-5 py-2 text-sm font-medium text-white backdrop-blur-sm">View Details</span>
        </div>
      </div>

      {/* All text below */}
      <div className="p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs text-white/55">{project.category}</span>
          {project.tools.slice(0, 3).map(t => (
            <span key={t} className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[11px] text-white/45">{t}</span>
          ))}
        </div>
        <h3 className="mt-4 text-xl font-semibold leading-snug">{project.title}</h3>
        <p className="mt-2 text-sm leading-6 text-white/55">{project.summary}</p>
        <ul className="mt-4 space-y-1.5">
          {project.highlights.map(h => (
            <li key={h} className="flex items-start gap-2.5 text-[13px] text-white/60">
              <span className="mt-[3px] flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10 text-[8px] text-emerald-300">✓</span>
              {h}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── Project Modal ───────────────────────────────────────────────────────── */
function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const [closing, setClosing] = useState(false);
  const [videoPhase, setVideoPhase] = useState(true); // true = video screen, false = details screen

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(onClose, 220);
  }, [onClose]);

  const skipVideo = useCallback(() => {
    setVideoPhase(false);
  }, []);

  useEffect(() => {
    // Reset video phase each time a new project is opened
    setVideoPhase(true);
  }, [project]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [close]);

  return (
    <div
      className={`modal-backdrop fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 ${closing ? 'closing' : ''}`}
      style={{ backgroundColor: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' }}
      onClick={close}
    >
      <div
        className={`modal-panel relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem] border border-white/10 bg-neutral-900 shadow-[0_40px_120px_rgba(0,0,0,0.85)] ${closing ? 'closing' : ''}`}
        onClick={e => e.stopPropagation()}
      >
        {/* Close button — always visible */}
        <button
          onClick={close}
          className="absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white/60 backdrop-blur-sm transition hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >✕</button>

        {videoPhase ? (
          /* ── VIDEO PHASE ── */
          <div className="flex flex-col">
            {/* Full-width video placeholder */}
            <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-t-[2rem] bg-neutral-950">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.18),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.12),transparent_40%)]" />
              <div className="absolute right-0 top-0 h-48 w-48 rounded-bl-[5rem] bg-gradient-to-bl from-emerald-400/[0.1] to-transparent" />
              <div className="absolute bottom-0 left-0 h-32 w-32 rounded-tr-[4rem] bg-gradient-to-tr from-indigo-400/[0.08] to-transparent" />
              {/* Play button */}
              <div className="relative z-10 flex flex-col items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] backdrop-blur-sm transition hover:bg-white/[0.14] hover:scale-105 cursor-pointer">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="currentColor" className="ml-2 text-white/70">
                    <path d="M7 4l18 10L7 24V4z"/>
                  </svg>
                </div>
                <p className="text-sm text-white/40">Video preview — coming soon</p>
              </div>
              {/* Skip video button */}
              <button
                onClick={skipVideo}
                className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-4 py-2 text-xs text-white/60 backdrop-blur-sm transition hover:border-white/30 hover:text-white"
              >
                Skip video <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 2l4 4-4 4M7 2l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
              </button>
            </div>
            {/* Project title bar below video */}
            <div className="flex items-center justify-between gap-4 border-t border-white/[0.07] px-7 py-5">
              <div>
                <span className="text-xs text-white/40">{project.category}</span>
                <h2 className="mt-1 text-lg font-semibold leading-tight">{project.title}</h2>
              </div>
              <button
                onClick={skipVideo}
                className="shrink-0 rounded-xl border border-white/15 px-4 py-2 text-sm text-white/65 transition hover:border-white/30 hover:bg-white/[0.05] hover:text-white"
              >
                View Details →
              </button>
            </div>
          </div>
        ) : (
          /* ── DETAILS PHASE ── */
          <div>
            {/* Compact video thumbnail at top */}
            <div
              className="relative flex h-44 cursor-pointer items-center justify-center overflow-hidden rounded-t-[2rem] bg-neutral-950 group"
              onClick={() => setVideoPhase(true)}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.14),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.09),transparent_35%)]" />
              <div className="relative z-10 flex flex-col items-center gap-2 opacity-50 group-hover:opacity-80 transition-opacity">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.08]">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="ml-0.5 text-white">
                    <path d="M4 2.5l9 5.5-9 5.5V2.5z"/>
                  </svg>
                </div>
                <span className="text-[11px] text-white/50">Replay video</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-neutral-900 to-transparent" />
            </div>

            <div className="p-7 md:p-9">
              <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/55">{project.category}</span>
              <h2 className="mt-4 text-2xl font-semibold md:text-3xl">{project.title}</h2>
              <p className="mt-4 text-sm leading-7 text-white/70">{project.details}</p>

              <div className="mt-6">
                <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/40">What it does</p>
                <ul className="space-y-2">
                  {project.highlights.map(h => (
                    <li key={h} className="flex items-start gap-3 text-sm text-white/70">
                      <span className="mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10 text-[10px] text-emerald-300">✓</span>
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/40">Tech stack</p>
                <div className="flex flex-wrap gap-2">
                  {project.tools.map(t => (
                    <span key={t} className="rounded-full bg-white/[0.08] px-3 py-1 text-xs text-white/70 transition hover:bg-white/[0.13] hover:text-white">{t}</span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => { close(); setTimeout(() => { document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); }, 260); }}
                  className="rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-neutral-950 transition hover:scale-[1.03] hover:shadow-[0_0_24px_rgba(255,255,255,0.18)] active:scale-[0.97]"
                >Start a Similar Project</button>
                <button
                  onClick={close}
                  className="rounded-2xl border border-white/15 px-6 py-3 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white"
                >Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function Home() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const [form, setForm] = useState({ name: '', email: '', projectType: '', budget: '', message: '' });
  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [modalProject, setModalProject] = useState<Project | null>(null);

  /* ── Mobile menu state ── */
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  /* ── All Work filter + search state ── */
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  /* ── 3D carousel state ── */
  const [slideIndex, setSlideIndex] = useState(0);
  const [nextIdx, setNextIdx] = useState<number | null>(null);
  const [animDir, setAnimDir] = useState<'idle' | 'next' | 'prev'>('idle');

  const openModal = (project: Project) => setModalProject(project);
  const closeModal = useCallback(() => setModalProject(null), []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, email, projectType, budget, message } = form;
    if (!name || !email || !projectType || !budget || !message) {
      setErrorMsg('Please fill in all fields before sending.');
      setFormState('error');
      return;
    }
    setFormState('loading');
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, projectType, budget, message }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? 'Something went wrong.');
      }
      setFormState('success');
      setForm({ name: '', email: '', projectType: '', budget: '', message: '' });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setFormState('error');
    }
  };

  /* Section reveal refs */
  const featureStagger  = useStagger(4);
  const bestWorkReveal  = useReveal(0.06);
  const allWorkHead     = useReveal();
  const allWorkStagger  = useStagger(14, 0.06);
  const aboutLeft       = useReveal();
  const aboutRight      = useReveal(0.08);
  const servicesHead    = useReveal();
  const servicesStagger = useStagger(10, 0.06);
  const processReveal   = useReveal();
  const processStagger  = useStagger(4);
  const contactLeft     = useReveal();
  const contactRight    = useReveal(0.08);

  /* ── Projects data ── */
  const bestWorkProjects: Project[] = [
    {
      title: 'Lead Generation Automation System',
      category: 'Automation',
      summary: 'An automation workflow designed to capture leads, qualify them, and route them into a CRM with follow-up steps.',
      tools: ['n8n','Zapier','OpenAI','Webhook','CRM'],
      details: 'This system captures inbound leads from multiple sources — web forms, landing pages, and social channels — then qualifies them using AI scoring and routes the best ones directly into your CRM with automated follow-up sequences.',
      highlights: [
        'Multi-channel lead capture from web forms and APIs',
        'AI-powered lead scoring and qualification',
        'Automatic CRM record creation and tagging',
        'Triggered email follow-up sequences',
        'Slack or email alerts for high-priority leads',
      ],
    },
    {
      title: 'Customer Support AI RAG Assistant',
      category: 'RAG / Chatbot',
      summary: 'A knowledge-based AI assistant for answering customer questions using company documents and smart retrieval.',
      tools: ['OpenAI','RAG','Langflow','Vector DB','API'],
      details: 'A Retrieval-Augmented Generation assistant that ingests your company knowledge base — docs, FAQs, policies — and provides instant, accurate answers to customer questions with citation references from source documents.',
      highlights: [
        'Ingests PDFs, docs, and web pages into a vector database',
        'Semantic search for accurate context retrieval',
        'GPT-powered responses grounded in your own content',
        'Fallback to human handoff when confidence is low',
        'Embeddable widget for your website or helpdesk',
      ],
    },
    {
      title: 'Invoice and CRM Automation Workflow',
      category: 'CRM',
      summary: 'A workflow for handling invoices, updating CRM records, and triggering business notifications automatically.',
      tools: ['n8n','CRM','Email','Webhook','Automation'],
      details: 'Eliminates manual data entry by connecting your invoicing tool to your CRM. When a deal closes, invoices are created automatically, CRM records are updated, and your team gets notified — all without lifting a finger.',
      highlights: [
        'Auto-generates invoices on deal close',
        'Syncs payment status back to CRM records',
        'Sends payment reminders on a schedule',
        'Internal Slack or email notifications for the team',
        'Logs all activity in a central audit trail',
      ],
    },
    {
      title: 'Social Media Content Automation Pipeline',
      category: 'Content Automation',
      summary: 'An AI-powered pipeline that generates, schedules, and publishes social media content across platforms automatically.',
      tools: ['OpenAI','Make','Buffer','Airtable','Webhook'],
      details: 'A fully automated content pipeline that takes a brief or topic, generates platform-optimized copy using GPT, routes it through an approval step, then schedules and publishes posts across LinkedIn, Twitter, and Instagram on a defined calendar.',
      highlights: [
        'AI-generated captions and hashtags per platform',
        'Airtable content calendar with approval workflow',
        'Auto-scheduling to Buffer or native APIs',
        'Repurposes long-form content into short posts',
        'Weekly performance digest sent by email',
      ],
    },
    {
      title: 'AI Email Marketing Personalization System',
      category: 'Email Automation',
      summary: 'A smart email system that segments your audience and sends personalized AI-written campaigns at the right time.',
      tools: ['n8n','Mailchimp','OpenAI','CRM','Webhook'],
      details: 'Connects your CRM to your email platform and uses AI to write personalized subject lines and body content per segment. It triggers campaigns based on user behaviour — signups, purchases, inactivity — and tracks opens and clicks back into the CRM.',
      highlights: [
        'Behavior-triggered email sequences',
        'AI-generated personalized subject lines and content',
        'Dynamic segmentation from CRM data',
        'A/B test variant generation via GPT',
        'Engagement data synced back to CRM for lead scoring',
      ],
    },
    {
      title: 'Multi-Agent Business Intelligence Bot',
      category: 'AI Agents',
      summary: 'A team of specialized AI agents that research, analyze, and report on business metrics and market data daily.',
      tools: ['LangChain','OpenAI','n8n','API','Zapier'],
      details: 'A multi-agent system where each AI agent specializes in one function — one scrapes market data, another analyzes trends, a third compiles reports — and they collaborate via a coordinator agent to deliver a concise daily intelligence briefing.',
      highlights: [
        'Coordinator agent delegates tasks to specialist agents',
        'Live market and competitor data retrieval via APIs',
        'Automated analysis and trend detection',
        'Daily briefing report emailed to stakeholders',
        'Modular design — add or swap agents easily',
      ],
    },
    {
      title: 'Voice AI Customer Service Bot',
      category: 'AI Voice',
      summary: 'An AI-powered voice bot that handles inbound customer calls, answers FAQs, and routes complex queries to human agents.',
      tools: ['Vapi','OpenAI','Twilio','Webhook','CRM'],
      details: 'A voice-first AI assistant integrated with your phone system. It handles inbound calls 24/7, answers common questions using your knowledge base, captures caller details, and transfers high-priority or complex calls to the right human agent — all logged in your CRM.',
      highlights: [
        'Natural language voice conversation with GPT',
        'Answers FAQs from your knowledge base in real time',
        'Captures caller name, intent, and contact info',
        'Intelligent routing to human agents when needed',
        'All calls logged and summarized in CRM automatically',
      ],
    },
    {
      title: 'E-Commerce Order Processing Automation',
      category: 'Automation',
      summary: 'An end-to-end order workflow that processes payments, updates inventory, sends confirmations, and triggers fulfilment.',
      tools: ['n8n','Shopify','Stripe','Email','Webhook'],
      details: 'Automates the full e-commerce order cycle — from payment confirmation to fulfilment trigger. When an order is placed, inventory updates instantly, a branded confirmation email is sent to the customer, and the fulfilment team is notified with packing details.',
      highlights: [
        'Real-time inventory sync on every order',
        'Branded order confirmation and shipping emails',
        'Fulfilment team notifications with order details',
        'Failed payment retry and customer alert flow',
        'Daily sales summary report sent to the owner',
      ],
    },
    {
      title: 'HR Onboarding Automation System',
      category: 'HR Automation',
      summary: 'A complete new-hire onboarding pipeline that provisions accounts, sends welcome packs, and schedules check-ins automatically.',
      tools: ['n8n','Google Workspace','Slack','Email','CRM'],
      details: 'Triggered the moment HR marks a hire as confirmed, this system provisions their email and tools, sends a personalised welcome message with key resources, schedules their first-week check-ins, and notifies the team — saving HR hours of manual setup per hire.',
      highlights: [
        'Auto-provisions email, Slack, and tool access',
        'Sends personalised welcome email with role resources',
        'Schedules day-1, week-1, and month-1 check-ins',
        'Notifies the team and manager via Slack',
        'Logs all onboarding steps in HR system',
      ],
    },
    {
      title: 'Real Estate Lead Qualification Bot',
      category: 'RAG / Chatbot',
      summary: 'A conversational AI that qualifies property enquiries, books viewings, and routes hot leads to agents automatically.',
      tools: ['OpenAI','Langflow','CRM','Calendar','Webhook'],
      details: 'A chatbot embedded on real estate listing pages that chats with prospective buyers or renters, qualifies their budget and requirements, answers property questions from the listing data, and books viewings directly into the agent\'s calendar — all without manual intervention.',
      highlights: [
        'Conversational qualification of buyer budget and needs',
        'Answers property questions from live listing data',
        'Books viewings into agent calendars automatically',
        'Routes qualified leads to agents with full context',
        'Sends follow-up summaries to both buyer and agent',
      ],
    },
    {
      title: 'AI Document Processing Pipeline',
      category: 'AI Automation',
      summary: 'An intelligent pipeline that reads, extracts, classifies, and routes documents like invoices, contracts, and forms automatically.',
      tools: ['OpenAI','n8n','Google Drive','Webhook','Airtable'],
      details: 'Watches a shared folder for incoming documents — invoices, contracts, or intake forms — and uses AI to extract key data fields, classify the document type, validate the data, and route it to the right system or team member with a structured summary.',
      highlights: [
        'Auto-detects document type and extracts key fields',
        'Validates extracted data against business rules',
        'Routes to the right person or system automatically',
        'Stores structured data in Airtable or CRM',
        'Flags anomalies or missing data for human review',
      ],
    },
    {
      title: 'Appointment Scheduling Automation',
      category: 'Automation',
      summary: 'A smart booking system that handles appointment requests, sends reminders, and reschedules automatically without any manual input.',
      tools: ['n8n','Calendly','OpenAI','Email','Webhook'],
      details: 'Replaces manual back-and-forth booking by letting clients self-schedule from a live availability calendar. The system sends branded confirmation and reminder emails, handles rescheduling requests automatically, and syncs every booking back to your CRM with client notes.',
      highlights: [
        'Client self-service booking from live calendar availability',
        'Branded confirmation email sent instantly on booking',
        'Automated 24-hour and 1-hour reminder messages',
        'AI-handled rescheduling without human intervention',
        'All bookings and notes synced to CRM automatically',
      ],
    },
  ];

  const TOTAL = bestWorkProjects.length;

  /* Carousel navigation — 3D depth throw */
  const goTo = useCallback((idx: number) => {
    if (animDir !== 'idle') return;
    const clamped = Math.max(0, Math.min(TOTAL - 1, idx));
    if (clamped === slideIndex) return;
    const dir = clamped > slideIndex ? 'next' : 'prev';
    setNextIdx(clamped);
    setAnimDir(dir);
    setTimeout(() => {
      setSlideIndex(clamped);
      setNextIdx(null);
      setAnimDir('idle');
    }, 600);
  }, [animDir, slideIndex, TOTAL]);

  const prevSlide = () => goTo(slideIndex - 1);
  const nextSlide = () => goTo(slideIndex + 1);

  const allWorkProjects: Project[] = [
    ...bestWorkProjects,
    {
      title: 'Competitor Intelligence Monitoring System',
      category: 'AI Automation',
      summary: 'An automated system that tracks competitor activity, pricing, and content changes — then delivers a weekly intelligence digest.',
      tools: ['n8n','OpenAI','Webhook','Airtable','Email'],
      details: 'Continuously monitors competitor websites, social media, and news mentions. AI summarizes changes in positioning, pricing, or product updates and delivers a clean weekly report to your team so you always know what the competition is doing.',
      highlights: [
        'Automated scraping of competitor websites and socials',
        'AI-powered change detection and summarization',
        'Pricing and product update alerts in real time',
        'Weekly digest emailed to stakeholders',
        'Stored history for trend analysis over time',
      ],
    },
    {
      title: 'AI-Powered Sales Proposal Generator',
      category: 'AI Automation',
      summary: 'An AI system that takes a client brief and automatically generates a professional, personalized sales proposal in minutes.',
      tools: ['OpenAI','n8n','Google Docs','CRM','Webhook'],
      details: 'Sales reps enter key deal details — client name, pain points, budget, and goals — and the system uses GPT to generate a fully personalized proposal document, complete with executive summary, scope, pricing table, and call to action. The draft is saved to Google Docs and linked in the CRM.',
      highlights: [
        'AI-generated proposals tailored to each client',
        'Auto-fills pricing, scope, and timeline sections',
        'Saves finished doc to Google Drive and CRM',
        'Reduces proposal creation time from hours to minutes',
        'Customizable templates per service or industry',
      ],
    },
  ];

  /* ── Filter category map ── */
  const filterMap: Record<string, string[]> = {
    'All': [],
    'Automation': ['Automation','CRM','HR Automation','AI Automation','Email Automation'],
    'Chatbots': ['RAG / Chatbot','AI Voice'],
    'RAG': ['RAG / Chatbot'],
    'CRM': ['CRM'],
    'Content Systems': ['Content Automation','Email Automation'],
    'SaaS': ['AI Automation','AI Voice'],
  };

  const filteredWork = allWorkProjects.filter(p => {
    const matchesFilter = activeFilter === 'All' || (filterMap[activeFilter] ?? []).includes(p.category);
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.tools.some(t => t.toLowerCase().includes(q));
    return matchesFilter && matchesSearch;
  });

  const services = [
    'AI Workflow Automation','n8n Automation','Zapier Automation',
    'AI Chatbot Development','RAG Knowledge Assistant','Lead Generation Automation',
    'CRM Automation','Email Automation','Content Automation','Business Process Automation',
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-white">

      {/* ── Modal ── */}
      {modalProject && <ProjectModal project={modalProject} onClose={closeModal} />}

      {/* ── Navigation ── */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-neutral-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <span className="text-lg font-semibold tracking-wide">Asia Sen</span>

          {/* Desktop links */}
          <div className="hidden gap-6 text-sm text-white/80 md:flex">
            {[['Home','home'],['Best Work','best-work'],['All Work','all-work'],['About','about'],['Services','services'],['Contact','contact']].map(([label, id]) => (
              <button key={id} onClick={() => scrollTo(id)} className="transition-colors hover:text-white">{label}</button>
            ))}
          </div>

          {/* Hamburger button — mobile only */}
          <button
            onClick={() => setMobileMenuOpen(o => !o)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-9 w-9 flex-col items-center justify-center gap-[5px] rounded-xl border border-white/10 bg-white/[0.05] md:hidden"
          >
            <span className={`block h-[1.5px] w-5 rounded-full bg-white transition-all duration-300 ${mobileMenuOpen ? 'translate-y-[6.5px] rotate-45' : ''}`} />
            <span className={`block h-[1.5px] w-5 rounded-full bg-white transition-all duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`} />
            <span className={`block h-[1.5px] w-5 rounded-full bg-white transition-all duration-300 ${mobileMenuOpen ? '-translate-y-[6.5px] -rotate-45' : ''}`} />
          </button>
        </div>

        {/* Mobile dropdown */}
        <div className={`overflow-hidden transition-all duration-300 ease-in-out md:hidden ${mobileMenuOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="border-t border-white/[0.07] px-6 py-4 flex flex-col gap-1">
            {[['Home','home'],['Best Work','best-work'],['All Work','all-work'],['About','about'],['Services','services'],['Contact','contact']].map(([label, id]) => (
              <button
                key={id}
                onClick={() => { scrollTo(id); setMobileMenuOpen(false); }}
                className="w-full rounded-xl px-4 py-3 text-left text-sm text-white/75 transition hover:bg-white/[0.06] hover:text-white"
              >{label}</button>
            ))}
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section id="home" className="relative overflow-hidden px-6 py-24 md:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.18),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.12),transparent_25%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2">
          <div>
            <div className="hero-item mb-4 inline-flex rounded-full border border-white/15 px-4 py-1 text-xs uppercase tracking-[0.25em] text-white/70" style={{ animationDelay: '0.1s' }}>AI Agent Developer</div>
            <h1 className="hero-item max-w-3xl text-4xl font-semibold leading-tight md:text-6xl" style={{ animationDelay: '0.22s' }}>
              I Build AI Automation Systems That Save Time and Grow Businesses
            </h1>
            <p className="hero-item mt-6 max-w-2xl text-base leading-7 text-white/70 md:text-lg" style={{ animationDelay: '0.36s' }}>
              I help businesses automate workflows using n8n, Zapier, AI agents, chatbots, APIs, webhooks, CRM systems, and smart process automation.
            </p>
            <div className="hero-item mt-8 flex flex-wrap gap-4" style={{ animationDelay: '0.48s' }}>
              <button onClick={() => scrollTo('best-work')} className="rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-neutral-950 transition hover:scale-[1.04] active:scale-[0.98]">View Best Work</button>
              <button onClick={() => scrollTo('contact')} className="rounded-2xl border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.08] hover:scale-[1.02]">Contact Me</button>
            </div>
            <div className="hero-item mt-12" style={{ animationDelay: '0.6s' }}>
              <p className="mb-4 text-center text-xs uppercase tracking-[0.3em] text-white/50">I Work With</p>
              <div className="flex flex-wrap items-center justify-center gap-6 rounded-xl border border-white/10 bg-white/5 px-6 py-4 md:justify-start">
                {['n8n','Zapier','OpenAI','LangChain','Langflow','Vector DB','Webhook','CRM'].map(t => (
                  <span key={t} className="text-sm text-white/70 transition hover:text-white">{t}</span>
                ))}
              </div>
            </div>
          </div>

          {/* AI Agent Diagram */}
          <div className="hero-item relative hidden min-h-[420px] md:block" style={{ animationDelay: '0.3s' }}>
            <div className="absolute inset-0 rounded-[2rem] border border-white/10 bg-white/5 shadow-2xl backdrop-blur-xl" />
            <div className="absolute left-10 top-12 flex h-20 w-20 animate-pulse items-center justify-center rounded-3xl border border-cyan-400/20 bg-cyan-400/10 text-sm font-semibold text-cyan-300 shadow-[0_0_40px_rgba(34,211,238,0.12)]">Input</div>
            <div className="absolute right-10 top-12 flex h-20 w-20 animate-pulse items-center justify-center rounded-3xl border border-violet-400/20 bg-violet-400/10 text-sm font-semibold text-violet-300 shadow-[0_0_40px_rgba(167,139,250,0.12)]">Output</div>
            <div className="absolute left-1/2 top-1/2 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 text-center shadow-[0_0_60px_rgba(16,185,129,0.18)]">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-emerald-300/70">AI AGENT</p>
                <p className="mt-2 text-lg font-semibold text-white">Processing</p>
              </div>
            </div>
            <div className="absolute left-[110px] top-[88px] h-px w-[calc(50%-128px)] overflow-hidden bg-white/10">
              <div className="h-full w-24 animate-[pulse_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-cyan-300 to-transparent" />
            </div>
            <div className="absolute right-[110px] top-[88px] h-px w-[calc(50%-128px)] overflow-hidden bg-white/10">
              <div className="ml-auto h-full w-24 animate-[pulse_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-violet-300 to-transparent" />
            </div>
            <div className="absolute left-1/2 top-[110px] h-[calc(50%-38px)] w-px -translate-x-1/2 overflow-hidden bg-white/10">
              <div className="h-20 w-full animate-[pulse_2s_ease-in-out_infinite] bg-gradient-to-b from-transparent via-emerald-300 to-transparent" />
            </div>
            <div className="absolute bottom-12 left-10 right-10 grid grid-cols-3 gap-4">
              {[['Collect','APIs • Webhooks'],['Analyze','AI • RAG • Logic'],['Automate','CRM • Email • Ops']].map(([title, sub]) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-black/20 p-4 backdrop-blur-sm transition hover:bg-white/5">
                  <div className="text-sm font-semibold text-white">{title}</div>
                  <div className="mt-1 text-xs text-white/55">{sub}</div>
                </div>
              ))}
            </div>
            <div className="absolute inset-0 rounded-[2rem] bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.06),transparent_30%)]" />
          </div>
        </div>
      </section>

      {/* ── Feature bar ── */}
      <section className="px-6 py-10">
        <div ref={featureStagger.ref} className="mx-auto grid max-w-7xl gap-6 md:grid-cols-4">
          {[
            ['AI Automation','Smart workflows for modern businesses'],
            ['Client-Focused','Built to solve real business problems'],
            ['Future-Ready','Easy to expand with case studies and demos'],
            ['Premium Design','Modern visual style with scalable structure'],
          ].map(([title, desc], i) => (
            <div
              key={title}
              className={`reveal-scale rounded-[1.5rem] border border-white/10 bg-white/5 p-6 transition-all hover:-translate-y-1 hover:bg-white/[0.08] hover:shadow-[0_0_30px_rgba(255,255,255,0.04)] ${featureStagger.visible ? 'visible' : ''}`}
              style={featureStagger.delay(i)}
            >
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/65">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Best Work (3D Depth) ── */}
      <section id="best-work" className="px-6 py-24">
        <div ref={bestWorkReveal.ref} className={`reveal mx-auto max-w-7xl ${bestWorkReveal.visible ? 'visible' : ''}`}>

          {/* Header */}
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-white/45">Best Work</p>
              <p className="mt-1 text-xs text-white/35">{slideIndex + 1} of {TOTAL}</p>
            </div>
            <a href="#all-work" className="text-sm text-white/70 transition hover:text-white">View all work</a>
          </div>

          {/* 3D stage with side arrows */}
          <div className="flex items-center gap-4">
            {/* Left arrow */}
            <button
              onClick={prevSlide}
              disabled={slideIndex === 0 || animDir !== 'idle'}
              aria-label="Previous"
              className="shrink-0 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition hover:bg-white/10 hover:border-white/30 hover:scale-110 active:scale-95 disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            {/* Card stage */}
            <div className="relative flex-1" style={{ perspective: '1100px', perspectiveOrigin: '50% 35%' }}>
              {animDir !== 'idle' && (
                <div
                  className={`absolute inset-0 z-10 ${animDir === 'next' ? 'card-throw-left' : 'card-throw-right'}`}
                  style={{ pointerEvents: 'none' }}
                >
                  <BestWorkCard project={bestWorkProjects[slideIndex]} idx={slideIndex} onOpen={openModal} />
                </div>
              )}
              <div className={`relative z-20 ${animDir === 'next' ? 'card-come-right' : animDir === 'prev' ? 'card-come-left' : ''}`}>
                <BestWorkCard
                  project={bestWorkProjects[nextIdx !== null ? nextIdx : slideIndex]}
                  idx={nextIdx !== null ? nextIdx : slideIndex}
                  onOpen={openModal}
                />
              </div>
            </div>

            {/* Right arrow */}
            <button
              onClick={nextSlide}
              disabled={slideIndex === TOTAL - 1 || animDir !== 'idle'}
              aria-label="Next"
              className="shrink-0 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition hover:bg-white/10 hover:border-white/30 hover:scale-110 active:scale-95 disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>

          {/* Progress + View Details — below the stage */}
          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="relative h-[3px] w-36 overflow-hidden rounded-full bg-white/10">
              <div
                className="absolute left-0 top-0 h-full rounded-full bg-white/65 transition-all duration-500"
                style={{ width: `${((slideIndex + 1) / TOTAL) * 100}%` }}
              />
            </div>
            <button
              onClick={() => openModal(bestWorkProjects[slideIndex])}
              disabled={animDir !== 'idle'}
              className="rounded-2xl border border-white/15 px-5 py-3 text-sm font-medium transition hover:bg-white/5 hover:border-white/25 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            >
              View Details
            </button>
          </div>

        </div>
      </section>

      {/* ── All Work ── */}
      <section id="all-work" className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div ref={allWorkHead.ref} className={`reveal mb-10 ${allWorkHead.visible ? 'visible' : ''}`}>
            <p className="text-sm uppercase tracking-[0.25em] text-white/45">All Work</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-5xl">Projects, Experiments, and Systems</h2>
          </div>
          <div className="mb-6 flex flex-wrap gap-3">
            {['All','Automation','Chatbots','RAG','CRM','Content Systems','SaaS'].map(f => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`rounded-full border px-4 py-2 text-sm transition hover:scale-[1.03] ${activeFilter === f ? 'border-white/40 bg-white/10 text-white' : 'border-white/10 text-white/70 hover:bg-white/5 hover:text-white hover:border-white/20'}`}
              >{f}</button>
            ))}
          </div>
          <div className="mb-6">
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by name, category, or tool..."
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm outline-none placeholder:text-white/35 transition focus:border-white/20 focus:bg-white/[0.07]"
            />
          </div>
          {filteredWork.length === 0 && (
            <div className="py-16 text-center text-sm text-white/40">No projects match your search.</div>
          )}
          <div ref={allWorkStagger.ref} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredWork.map((project, i) => (
              <div
                key={project.title}
                className={`reveal flex flex-col rounded-[1.5rem] border border-white/10 bg-white/5 p-6 transition-all hover:-translate-y-1 hover:bg-white/[0.07] hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)] ${allWorkStagger.visible ? 'visible' : ''}`}
                style={allWorkStagger.delay(i)}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs uppercase tracking-[0.2em] text-white/40">Project {i + 1}</p>
                  <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[11px] text-white/45">{project.category}</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold">{project.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-white/60">{project.summary}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.tools.slice(0, 4).map(t => (
                    <span key={t} className="rounded-full bg-white/[0.07] px-2.5 py-0.5 text-[11px] text-white/50">{t}</span>
                  ))}
                </div>
                <button
                  onClick={() => openModal(project)}
                  className="mt-5 w-full rounded-xl border border-white/10 py-2.5 text-sm font-medium text-white/65 transition hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── About ── */}
      <section id="about" className="px-6 py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div ref={aboutLeft.ref} className={`reveal-left ${aboutLeft.visible ? 'visible' : ''}`}>
            <p className="text-sm uppercase tracking-[0.25em] text-white/45">About</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-5xl">Building Smart Automation for Real Business Needs</h2>
            <p className="mt-6 max-w-3xl text-base leading-8 text-white/70">
              I am Asia Sen, an AI Agent Developer focused on building practical systems for businesses. I work with AI workflows, n8n, Zapier, chatbots, RAG assistants, APIs, webhooks, CRM workflows, and process automation. My goal is to help businesses reduce manual work, improve response speed, and build smarter operations through automation.
            </p>
          </div>
          <div ref={aboutRight.ref} className={`reveal-right rounded-[2rem] border border-white/10 bg-white/5 p-6 ${aboutRight.visible ? 'visible' : ''}`}>
            <h3 className="text-xl font-semibold">Core Skills</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              {['AI Automation','n8n and Zapier Workflows','AI Chatbots','RAG Assistants','API and Webhook Integrations','CRM and Lead Automation','Content and Business Process Automation'].map((skill, i) => (
                <li key={skill} className="rounded-xl border border-white/10 px-4 py-3 transition hover:bg-white/5 hover:text-white hover:border-white/20" style={{ transitionDelay: aboutRight.visible ? `${i * 0.06}s` : '0s' }}>{skill}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Services ── */}
      <section id="services" className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div ref={servicesHead.ref} className={`reveal mb-10 ${servicesHead.visible ? 'visible' : ''}`}>
            <p className="text-sm uppercase tracking-[0.25em] text-white/45">Services</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-5xl">What I Can Build for You</h2>
          </div>
          <div ref={servicesStagger.ref} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, i) => (
              <div
                key={service}
                className={`reveal-scale group rounded-[1.5rem] border border-white/10 bg-white/5 p-6 transition-all hover:-translate-y-1 hover:bg-white/[0.08] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4),0_0_20px_rgba(255,255,255,0.02)] ${servicesStagger.visible ? 'visible' : ''}`}
                style={servicesStagger.delay(i)}
              >
                <h3 className="text-xl font-semibold transition group-hover:text-white">{service}</h3>
                <p className="mt-3 text-sm leading-6 text-white/65">Professional and scalable solution tailored for business workflow improvement and automation.</p>
                <a href="#contact" className="mt-5 inline-block text-sm font-medium text-white/80 transition hover:text-white hover:translate-x-1">Let's Talk →</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Process ── */}
      <section className="px-6 py-24">
        <div ref={processReveal.ref} className={`reveal mx-auto max-w-7xl rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.03] p-8 md:p-12 ${processReveal.visible ? 'visible' : ''}`}>
          <p className="text-sm uppercase tracking-[0.25em] text-white/45">Process</p>
          <h2 className="mt-3 text-3xl font-semibold md:text-5xl">Simple, Clear, and Built Around Results</h2>
          <div ref={processStagger.ref} className="mt-10 grid gap-5 md:grid-cols-4">
            {[['01','Understand the workflow'],['02','Design the automation'],['03','Build and connect the system'],['04','Refine and scale later']].map(([num, step], i) => (
              <div key={num} className={`reveal-scale rounded-[1.5rem] border border-white/10 bg-black/20 p-6 transition hover:-translate-y-1 hover:bg-black/30 ${processStagger.visible ? 'visible' : ''}`} style={processStagger.delay(i)}>
                <p className="text-sm text-white/40">{num}</p>
                <h3 className="mt-3 text-lg font-semibold">{step}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contact" className="px-6 py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div ref={contactLeft.ref} className={`reveal-left ${contactLeft.visible ? 'visible' : ''}`}>
            <p className="text-sm uppercase tracking-[0.25em] text-white/45">Contact</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-5xl">Let's Build Smarter Systems Together</h2>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/70">If you need workflow automation, AI chatbot support, CRM integration, or process improvement, feel free to reach out.</p>
            <a href="mailto:asiagopal420@gmail.com" className="mt-6 inline-block text-lg font-medium text-white/85 transition hover:text-white">asiagopal420@gmail.com</a>
          </div>
          <div ref={contactRight.ref} className={`reveal-right ${contactRight.visible ? 'visible' : ''}`}>
            {formState === 'success' ? (
              <div className="flex flex-col items-center justify-center rounded-[2rem] border border-white/10 bg-white/5 p-10 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 text-2xl shadow-[0_0_40px_rgba(16,185,129,0.2)]">✓</div>
                <h3 className="mt-6 text-2xl font-semibold">Message Sent</h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-white/60">Thank you for reaching out. I've received your message and will get back to you within 24 hours.</p>
                <button onClick={() => setFormState('idle')} className="mt-8 rounded-2xl border border-white/15 px-6 py-3 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white">Send another message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <input name="name" value={form.name} onChange={handleChange} disabled={formState === 'loading'} className="rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-sm outline-none placeholder:text-white/35 transition focus:border-white/25 focus:bg-neutral-800 disabled:opacity-50" placeholder="Name" />
                  <input name="email" type="email" value={form.email} onChange={handleChange} disabled={formState === 'loading'} className="rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-sm outline-none placeholder:text-white/35 transition focus:border-white/25 focus:bg-neutral-800 disabled:opacity-50" placeholder="Email" />
                </div>
                <input name="projectType" value={form.projectType} onChange={handleChange} disabled={formState === 'loading'} className="mt-4 w-full rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-sm outline-none placeholder:text-white/35 transition focus:border-white/25 focus:bg-neutral-800 disabled:opacity-50" placeholder="Project Type (e.g. AI Chatbot, CRM Automation)" />
                <input name="budget" value={form.budget} onChange={handleChange} disabled={formState === 'loading'} className="mt-4 w-full rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-sm outline-none placeholder:text-white/35 transition focus:border-white/25 focus:bg-neutral-800 disabled:opacity-50" placeholder="Budget (e.g. $500–$1,000)" />
                <textarea name="message" value={form.message} onChange={handleChange} disabled={formState === 'loading'} className="mt-4 min-h-[150px] w-full rounded-2xl border border-white/10 bg-neutral-900 px-4 py-3 text-sm outline-none placeholder:text-white/35 transition focus:border-white/25 focus:bg-neutral-800 disabled:opacity-50" placeholder="Tell me about your project" />
                {formState === 'error' && errorMsg && (
                  <p className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{errorMsg}</p>
                )}
                <button type="submit" disabled={formState === 'loading'} className="mt-4 w-full rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-neutral-950 transition hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100">
                  {formState === 'loading' ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-white/55 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Asia Sen. AI Agent Developer.</p>
          <div className="flex gap-4">
            <a href="#home" className="transition hover:text-white">Home</a>
            <a href="#services" className="transition hover:text-white">Services</a>
            <a href="#contact" className="transition hover:text-white">Contact</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
