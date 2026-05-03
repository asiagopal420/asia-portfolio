import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { SiN8N, SiZapier, SiOpenai, SiLangchain, SiPython, SiJavascript } from 'react-icons/si';
import { Menu, X, BrainCircuit, Workflow, Database, Code2, Github, Linkedin, Twitter, ArrowRight, Mail, TerminalSquare, User, Briefcase, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';

const contactFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  subject: z.string().min(5, { message: "Subject must be at least 5 characters." }),
  message: z.string().min(10, { message: "Message must be at least 10 characters." }),
});

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const form = useForm<z.infer<typeof contactFormSchema>>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  function onSubmit(values: z.infer<typeof contactFormSchema>) {
    toast({
      title: "Message sent successfully!",
      description: "I will get back to you within 24 hours.",
    });
    form.reset();
  }

  const navLinks = [
    { name: 'Home', id: 'home' },
    { name: 'Best Work', id: 'best-work' },
    { name: 'All Work', id: 'all-work' },
    { name: 'Services', id: 'services' },
    { name: 'About', id: 'about' },
    { name: 'Contact', id: 'contact' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-background/80 backdrop-blur-md border-b border-border/50 py-4' : 'bg-transparent py-6'}`}>
        <div className="container mx-auto px-6 flex justify-between items-center">
          <div className="text-2xl font-bold tracking-tighter text-primary cursor-pointer" onClick={() => scrollTo('home')}>
            Asia Sen
          </div>
          
          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-8">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => scrollTo(link.id)}
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                {link.name}
              </button>
            ))}
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden text-foreground" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-background/95 backdrop-blur-sm pt-24 px-6 md:hidden">
          <div className="flex flex-col space-y-6">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => scrollTo(link.id)}
                className="text-2xl font-bold text-left text-foreground hover:text-primary transition-colors"
              >
                {link.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section id="home" className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-50 animate-pulse"></div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge variant="outline" className="mb-6 border-primary/50 text-primary bg-primary/10 px-4 py-1 text-xs tracking-wider">
                AI AGENT DEVELOPER
              </Badge>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1]">
                I Build AI Automation Systems That <span className="text-primary">Save Time</span> and <span className="text-primary">Grow Businesses</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl leading-relaxed">
                I help businesses automate workflows using n8n, Zapier, AI agents, chatbots, APIs, webhooks, CRM systems, and smart process automation.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Button size="lg" className="text-base font-semibold group" onClick={() => scrollTo('best-work')}>
                  View Best Work <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button size="lg" variant="outline" className="text-base font-semibold border-muted-foreground/30" onClick={() => scrollTo('contact')}>
                  Contact Me
                </Button>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-widest">I Work With</p>
                <div className="flex flex-wrap gap-3">
                  {['n8n', 'Zapier', 'OpenAI', 'LangChain', 'Langflow', 'Vector DB', 'Webhook', 'CRM'].map(tech => (
                    <Badge key={tech} variant="secondary" className="bg-secondary/50 text-secondary-foreground hover:bg-secondary border border-border/50">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* AI Agent Processing Diagram */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative lg:h-[600px] rounded-2xl border border-border/50 bg-card/30 backdrop-blur-sm p-8 flex flex-col justify-center items-center overflow-hidden"
            >
              <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:30px_30px]"></div>
              
              <div className="relative z-10 w-full max-w-md mx-auto space-y-6">
                <Card className="bg-background/80 border-primary/30 shadow-[0_0_30px_-10px_rgba(var(--primary),0.3)]">
                  <CardHeader className="p-4">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Database className="w-4 h-4 text-primary" /> Input: Collect
                    </CardTitle>
                    <CardDescription className="text-xs">APIs • Webhooks</CardDescription>
                  </CardHeader>
                </Card>

                <div className="flex justify-center">
                  <div className="w-px h-8 bg-primary/50"></div>
                </div>

                <Card className="bg-primary/10 border-primary shadow-[0_0_40px_-10px_rgba(var(--primary),0.5)] transform scale-105">
                  <CardHeader className="p-5">
                    <CardTitle className="text-base flex items-center gap-2 text-primary">
                      <BrainCircuit className="w-5 h-5 animate-pulse" /> AI Agent Processing
                    </CardTitle>
                    <CardDescription className="text-xs text-primary/80">Analyze • AI • RAG • Logic</CardDescription>
                  </CardHeader>
                </Card>

                <div className="flex justify-center">
                  <div className="w-px h-8 bg-primary/50"></div>
                </div>

                <Card className="bg-background/80 border-primary/30 shadow-[0_0_30px_-10px_rgba(var(--primary),0.3)]">
                  <CardHeader className="p-4">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Workflow className="w-4 h-4 text-primary" /> Output: Automate
                    </CardTitle>
                    <CardDescription className="text-xs">CRM • Email • Ops</CardDescription>
                  </CardHeader>
                </Card>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-border/50 bg-muted/30">
        <div className="container mx-auto px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-border/50">
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">50+</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Projects Delivered</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">100%</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Client Satisfaction</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">5+ Years</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Experience</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">24/7</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">AI Systems</div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Work Section */}
      <section id="best-work" className="py-24">
        <div className="container mx-auto px-6">
          <div className="mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Best Work</h2>
            <div className="w-20 h-1 bg-primary rounded-full"></div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {[
              {
                title: "E-Commerce AI Support Agent",
                desc: "Automated 80% of customer support tickets using AI chatbot with LangChain + n8n. Reduced response time from 4 hours to 30 seconds.",
                tags: ["LangChain", "n8n", "OpenAI", "CRM"],
              },
              {
                title: "Real Estate Lead Automation",
                desc: "Built end-to-end lead capture, qualification, and follow-up system using Zapier + AI scoring. 300% increase in qualified leads.",
                tags: ["Zapier", "OpenAI", "Webhook", "CRM"],
              },
              {
                title: "HR Onboarding Pipeline",
                desc: "Fully automated employee onboarding with document processing, notifications, and CRM integration.",
                tags: ["n8n", "LangFlow", "Vector DB", "API"],
              }
            ].map((project, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full flex flex-col bg-card/50 hover:bg-card hover:border-primary/50 transition-all duration-300 overflow-hidden group">
                  <div className="h-48 bg-muted/50 border-b border-border/50 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors"></div>
                    <TerminalSquare className="w-16 h-16 text-muted-foreground/30 group-hover:text-primary/40 transition-colors transform group-hover:scale-110 duration-500" />
                  </div>
                  <CardHeader>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">{project.title}</CardTitle>
                    <CardDescription className="text-sm mt-2">{project.desc}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <div className="flex flex-wrap gap-2">
                      {project.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs bg-secondary/30">{tag}</Badge>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button variant="ghost" className="w-full justify-between group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                      View Project <ArrowRight className="w-4 h-4" />
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* All Work Section */}
      <section id="all-work" className="py-24 bg-muted/20 border-y border-border/50">
        <div className="container mx-auto px-6">
          <div className="mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">All Work</h2>
            <div className="w-20 h-1 bg-primary rounded-full"></div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "AI Chatbot for SaaS", desc: "24/7 customer support automation", tags: ["OpenAI", "n8n", "API"] },
              { title: "Inventory Management AI", desc: "Smart stock prediction system", tags: ["Python", "Zapier"] },
              { title: "Social Media Automation", desc: "Multi-platform content scheduling", tags: ["n8n", "Webhooks"] },
              { title: "Invoice Processing Bot", desc: "OCR + AI for automated accounting", tags: ["OpenAI", "LangChain"] },
              { title: "Sales Pipeline AI", desc: "Lead scoring and CRM automation", tags: ["CRM", "Zapier", "AI"] },
              { title: "Contract Analysis Agent", desc: "Legal document review automation", tags: ["RAG", "Vector DB", "OpenAI"] },
            ].map((project, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="bg-background hover:border-primary/40 transition-colors cursor-pointer group">
                  <CardHeader className="p-5 pb-3">
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">{project.title}</CardTitle>
                    <CardDescription className="text-xs">{project.desc}</CardDescription>
                  </CardHeader>
                  <CardContent className="p-5 pt-0">
                    <div className="flex flex-wrap gap-2 mt-4">
                      {project.tags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-[10px] py-0">{tag}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 relative">
        <div className="container mx-auto px-6">
          <div className="mb-16 text-center">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Services I Offer</h2>
            <div className="w-20 h-1 bg-primary rounded-full mx-auto"></div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: <BrainCircuit className="w-8 h-8 text-primary" />,
                title: "AI Agent Development",
                desc: "Custom AI agents that think, decide, and act autonomously."
              },
              {
                icon: <Workflow className="w-8 h-8 text-primary" />,
                title: "Workflow Automation",
                desc: "End-to-end process automation with n8n and Zapier."
              },
              {
                icon: <Database className="w-8 h-8 text-primary" />,
                title: "CRM Integration",
                desc: "Seamless CRM systems connected to AI pipelines."
              },
              {
                icon: <Code2 className="w-8 h-8 text-primary" />,
                title: "API & Webhook Setup",
                desc: "Connect any app to any app with custom integrations."
              }
            ].map((service, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/50 transition-colors flex items-start gap-6 group">
                  <div className="p-4 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    {service.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">{service.title}</h3>
                    <p className="text-muted-foreground">{service.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-muted/20 border-y border-border/50">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="mb-8">
                <h2 className="text-3xl md:text-5xl font-bold mb-4">About Asia Sen</h2>
                <div className="w-20 h-1 bg-primary rounded-full"></div>
              </div>
              <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
                <p>
                  I'm an AI automation specialist with 5+ years of experience helping businesses eliminate repetitive work and scale smarter. I work at the intersection of AI and automation — turning complex workflows into elegant, self-running systems.
                </p>
                <p>
                  My clients range from e-commerce stores to SaaS companies, real estate agencies, and HR teams. I specialize in building AI agents, chatbots, and automation pipelines that run 24/7 without human intervention.
                </p>
              </div>
              <div className="flex gap-4 mt-10">
                <Button size="lg" variant="outline" className="font-semibold border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                  Download CV
                </Button>
                <Button size="lg" className="font-semibold" onClick={() => scrollTo('contact')}>
                  Let's Talk
                </Button>
              </div>
            </div>

            <div className="bg-card border border-border/50 rounded-2xl p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-primary" /> Technical Arsenal
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {['n8n', 'Zapier', 'OpenAI', 'LangChain', 'Langflow', 'Vector DB', 'Webhooks', 'CRM Systems', 'APIs', 'Python', 'JavaScript', 'Prompt Engineering'].map(skill => (
                  <div key={skill} className="flex items-center gap-2 text-sm font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                    {skill}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] opacity-50"></div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto bg-card border border-border/50 rounded-3xl overflow-hidden shadow-2xl">
            <div className="grid md:grid-cols-5">
              <div className="md:col-span-2 bg-muted/30 p-10 flex flex-col justify-between border-r border-border/50">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Let's Build Something</h2>
                  <p className="text-muted-foreground mb-8">Ready to automate your business with AI? Let's talk.</p>
                  
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 text-sm font-medium">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <Mail className="w-4 h-4" />
                      </div>
                      asia@aiagent.dev
                    </div>
                    <div className="flex items-center gap-4 text-sm font-medium">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <User className="w-4 h-4" />
                      </div>
                      Remote, Worldwide
                    </div>
                    <div className="flex items-center gap-4 text-sm font-medium">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      Within 24 hours
                    </div>
                  </div>
                </div>
                
                <div className="mt-12 flex gap-4">
                  <a href="#" className="w-10 h-10 rounded-full bg-background border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors">
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-background border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors">
                    <Github className="w-4 h-4" />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-background border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors">
                    <Twitter className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="md:col-span-3 p-10">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                              <Input placeholder="John Doe" className="bg-background/50 focus-visible:ring-primary" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input placeholder="john@example.com" className="bg-background/50 focus-visible:ring-primary" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subject</FormLabel>
                          <FormControl>
                            <Input placeholder="AI Automation Project" className="bg-background/50 focus-visible:ring-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="message"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Message</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Tell me about your business and what you want to automate..." className="min-h-[120px] bg-background/50 focus-visible:ring-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full h-12 text-base font-semibold">
                      Send Message
                    </Button>
                  </form>
                </Form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-muted-foreground border-t border-border/50 text-sm">
        <p>© {new Date().getFullYear()} Asia Sen. All rights reserved.</p>
      </footer>
    </div>
  );
}
