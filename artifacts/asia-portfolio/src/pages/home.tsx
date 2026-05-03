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

/* ── Project Modal ───────────────────────────────────────────────────────── */
function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const [closing, setClosing] = useState(false);

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(onClose, 220);
  }, [onClose]);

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
      style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
      onClick={close}
    >
      <div
        className={`modal-panel relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem] border border-white/10 bg-neutral-900 shadow-[0_40px_120px_rgba(0,0,0,0.8)] ${closing ? 'closing' : ''}`}
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={close}
          className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 transition hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >✕</button>

        <div className="relative flex aspect-[16/7] items-center justify-center overflow-hidden rounded-t-[2rem] border-b border-white/10 bg-neutral-950">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.12),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.08),transparent_35%)]" />
          <div className="absolute right-0 top-0 h-40 w-40 rounded-bl-[4rem] bg-gradient-to-bl from-emerald-400/[0.08] to-transparent" />
          <span className="relative text-sm text-white/25">Future image or video preview</span>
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

  /* ── Carousel state ── */
  const carouselRef = useRef<HTMLDivElement>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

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

  /* Carousel navigation */
  const goTo = useCallback((idx: number) => {
    const track = carouselRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(TOTAL - 1, idx));
    // Measure first card width dynamically so it works across all breakpoints
    const firstCard = track.children[0] as HTMLElement | undefined;
    if (!firstCard) return;
    const cardWidth = firstCard.getBoundingClientRect().width;
    const gap = 24; // matches gap-6 in CSS
    track.scrollTo({ left: clamped * (cardWidth + gap), behavior: 'smooth' });
    setSlideIndex(clamped);
  }, [TOTAL]);

  const prevSlide = () => goTo(slideIndex - 1);
  const nextSlide = () => goTo(slideIndex + 1);

  /* Sync dots + arrow visibility to scroll position */
  useEffect(() => {
    const track = carouselRef.current;
    if (!track) return;
    const sync = () => {
      const firstCard = track.children[0] as HTMLElement | undefined;
      const cardWidth = firstCard ? firstCard.getBoundingClientRect().width : 1;
      const gap = 24;
      const stride = cardWidth + gap;
      const idx = stride > 1 ? Math.round(track.scrollLeft / stride) : 0;
      setSlideIndex(Math.max(0, Math.min(TOTAL - 1, idx)));
      setCanScrollLeft(track.scrollLeft > 4);
      setCanScrollRight(track.scrollLeft < track.scrollWidth - track.clientWidth - 4);
    };
    sync();
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      track.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [TOTAL]);

  const allWorkProjects = [
    'Lead Generation Automation System',
    'Customer Support AI RAG Assistant',
    'Invoice and CRM Automation Workflow',
    'Social Media Content Automation Pipeline',
    'AI Email Marketing Personalization System',
    'Multi-Agent Business Intelligence Bot',
    'Voice AI Customer Service Bot',
    'E-Commerce Order Processing Automation',
    'HR Onboarding Automation System',
    'Real Estate Lead Qualification Bot',
    'AI Document Processing Pipeline',
    'Appointment Scheduling Automation',
    'Competitor Intelligence Monitoring System',
    'AI-Powered Sales Proposal Generator',
  ];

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
          <div className="hidden gap-6 text-sm text-white/80 md:flex">
            {[['Home','home'],['Best Work','best-work'],['All Work','all-work'],['About','about'],['Services','services'],['Contact','contact']].map(([label, id]) => (
              <button key={id} onClick={() => scrollTo(id)} className="transition-colors hover:text-white">{label}</button>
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

      {/* ── Best Work (Carousel) ── */}
      <section id="best-work" className="px-6 py-24">
        <div ref={bestWorkReveal.ref} className={`reveal mx-auto max-w-7xl ${bestWorkReveal.visible ? 'visible' : ''}`}>

          {/* Header row */}
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-white/45">Best Work</p>
              <p className="mt-1 text-xs text-white/35">{slideIndex + 1} of {TOTAL}</p>
            </div>
            <a href="#all-work" className="text-sm text-white/70 transition hover:text-white">View all work</a>
          </div>

          {/* Carousel wrapper — arrows float over this */}
          <div className="relative">
            {/* Left arrow */}
            <button
              onClick={prevSlide}
              aria-label="Previous"
              className="absolute -left-5 top-1/2 z-10 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-neutral-900/90 text-white shadow-[0_4px_24px_rgba(0,0,0,0.6)] backdrop-blur-sm transition-all duration-300 hover:bg-white/10 hover:border-white/30 hover:scale-110 active:scale-95"
              style={{ opacity: canScrollLeft ? 1 : 0, pointerEvents: canScrollLeft ? 'auto' : 'none' }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            {/* Right arrow */}
            <button
              onClick={nextSlide}
              aria-label="Next"
              className="absolute -right-5 top-1/2 z-10 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-neutral-900/90 text-white shadow-[0_4px_24px_rgba(0,0,0,0.6)] backdrop-blur-sm transition-all duration-300 hover:bg-white/10 hover:border-white/30 hover:scale-110 active:scale-95"
              style={{ opacity: canScrollRight ? 1 : 0, pointerEvents: canScrollRight ? 'auto' : 'none' }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            {/* Left edge fade hint */}
            <div
              className="pointer-events-none absolute left-0 top-0 z-[5] h-full w-16 rounded-l-[2rem] transition-opacity duration-300"
              style={{ background: 'linear-gradient(to right, rgba(10,10,10,0.7), transparent)', opacity: canScrollLeft ? 1 : 0 }}
            />
            {/* Right edge fade hint */}
            <div
              className="pointer-events-none absolute right-0 top-0 z-[5] h-full w-16 rounded-r-[2rem] transition-opacity duration-300"
              style={{ background: 'linear-gradient(to left, rgba(10,10,10,0.7), transparent)', opacity: canScrollRight ? 1 : 0 }}
            />

          {/* Carousel track */}
          <div ref={carouselRef} className="carousel-track">
            {bestWorkProjects.map((project, i) => (
              <article
                key={project.title}
                onClick={() => openModal(project)}
                className="carousel-card group cursor-pointer rounded-[2rem] border border-white/10 bg-white/5 p-6 transition-all duration-500 hover:-translate-y-2 hover:bg-white/[0.08] hover:shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_40px_rgba(255,255,255,0.03)] hover:border-white/20"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                {/* Placeholder image */}
                <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-[1.5rem] border border-white/10 bg-neutral-900">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] via-transparent to-white/[0.02]" />
                  <span className="relative z-10 text-sm text-white/30">Future image or video preview</span>
                  <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-[4rem] bg-gradient-to-bl from-emerald-400/5 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center rounded-[1.5rem] bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/30 group-hover:opacity-100">
                    <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-sm">View Details</span>
                  </div>
                </div>
                <div className="mt-6">
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/55">{project.category}</span>
                  <h3 className="mt-4 text-2xl font-semibold transition group-hover:text-white">{project.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-white/65">{project.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.tools.map(t => (
                      <span key={t} className="rounded-full bg-white/[0.08] px-3 py-1 text-xs text-white/70 transition hover:bg-white/[0.12] hover:text-white">{t}</span>
                    ))}
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); openModal(project); }}
                    className="mt-6 rounded-2xl border border-white/15 px-5 py-3 text-sm font-medium transition hover:bg-white/5 hover:border-white/25 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    View Case Study
                  </button>
                </div>
              </article>
            ))}
          </div>

          </div>{/* end relative wrapper */}

          {/* Dot indicators */}
          <div className="mt-8 flex items-center justify-center gap-1">
            {bestWorkProjects.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                aria-label={`Go to project ${i + 1}`}
                className="flex items-center justify-center p-2 transition-all duration-300"
                style={{ background: 'none', border: 'none', cursor: 'pointer', outline: 'none' }}
              >
                <span
                  className="block transition-all duration-300"
                  style={{
                    width: i === slideIndex ? '28px' : '8px',
                    height: '8px',
                    borderRadius: '9999px',
                    backgroundColor: i === slideIndex ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.25)',
                    boxShadow: i === slideIndex ? '0 0 8px rgba(255,255,255,0.3)' : 'none',
                  }}
                />
              </button>
            ))}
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
              <button key={f} className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/70 transition hover:bg-white/5 hover:text-white hover:border-white/20 hover:scale-[1.03]">{f}</button>
            ))}
          </div>
          <div className="mb-6">
            <input
              placeholder="Search work..."
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm outline-none placeholder:text-white/35 transition focus:border-white/20 focus:bg-white/[0.07]"
            />
          </div>
          <div ref={allWorkStagger.ref} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {allWorkProjects.map((title, i) => (
              <div
                key={title}
                className={`reveal rounded-[1.5rem] border border-white/10 bg-white/5 p-6 transition-all hover:-translate-y-1 hover:bg-white/[0.07] hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)] ${allWorkStagger.visible ? 'visible' : ''}`}
                style={allWorkStagger.delay(i)}
              >
                <p className="text-xs uppercase tracking-[0.2em] text-white/40">Project {i + 1}</p>
                <h3 className="mt-3 text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/65">Editable project card ready for future screenshots, metrics, videos, and case study links.</p>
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
