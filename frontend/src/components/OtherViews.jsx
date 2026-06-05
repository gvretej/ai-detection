import React, { useState } from 'react';
import { 
  CheckCircle, ArrowRight, HelpCircle, Mail, MapPin, 
  Phone, Globe, Send, ShieldCheck, Heart, Sparkles 
} from 'lucide-react';

// ==========================================
// 1. PRICING VIEW
// ==========================================
export function PricingView({ setTab }) {
  const plans = [
    {
      name: 'Free Plan',
      price: '$0',
      period: 'forever',
      desc: 'Test the waters of authenticity scan.',
      features: [
        '1,000 words scanning per day',
        'Basic detection patterns checking',
        'Linguistic uniform checks',
        'Web dashboard access only'
      ],
      btnText: 'Start Free Scanning',
      color: 'border-slate-800 hover:border-slate-700 bg-slate-900/10',
      badge: null
    },
    {
      name: 'Pro Plan',
      price: '$9',
      period: 'per month',
      desc: 'For academic integrity and content writers.',
      features: [
        'Unlimited scanning volume',
        'Full document exports (Integrity PDF)',
        'Syntactic perplexity detailed scores',
        'Plagiarism Scanner integration ready',
        'AI Humanizer bypass simulator tools'
      ],
      btnText: 'Upgrade to Pro Now',
      color: 'border-blue-500/80 hover:border-blue-500 bg-blue-950/10 shadow-lg shadow-blue-500/5',
      badge: 'Popular'
    },
    {
      name: 'Enterprise Plan',
      price: '$49',
      period: 'per month',
      desc: 'For teams, colleges, and publishers.',
      features: [
        'Everything in Pro plan',
        'Developer API key integration ready',
        'Up to 10 team seats dashboard',
        'Priority support hotline access',
        'Custom white-label PDF reports'
      ],
      btnText: 'Claim Team License',
      color: 'border-purple-500/80 hover:border-purple-500 bg-purple-950/10 shadow-lg shadow-purple-500/5',
      badge: 'Teams'
    }
  ];

  return (
    <div className="space-y-12 max-w-6xl mx-auto px-4 pb-20">
      <div className="text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
          Flexible <span className="gradient-text font-black">Pricing Tiers</span>
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base">
          Choose a plan that matches your editing scale. No lock-in contracts, cancel anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan, i) => (
          <div 
            key={i} 
            className={`glass-panel border-2 rounded-3xl p-6 flex flex-col justify-between relative transform hover:-translate-y-1 transition-all duration-300 ${plan.color}`}
          >
            {plan.badge && (
              <span className={`absolute -top-3.5 right-6 px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase rounded-full ${
                plan.badge === 'Popular' ? 'bg-blue-600 text-white' : 'bg-purple-600 text-white'
              }`}>
                {plan.badge}
              </span>
            )}
            
            <div className="space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-200">{plan.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{plan.desc}</p>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                <span className="text-xs text-slate-500 font-mono">/ {plan.period}</span>
              </div>

              <ul className="space-y-3 pt-2 text-xs text-slate-350">
                {plan.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6">
              <button 
                onClick={() => setTab('detector')}
                className={`w-full py-3.5 rounded-xl text-xs font-bold transition-all ${
                  plan.badge 
                    ? plan.badge === 'Popular' 
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-blue-500/10' 
                      : 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg hover:shadow-purple-500/10'
                    : 'bg-slate-900 hover:bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-350'
                }`}
              >
                {plan.btnText}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 2. ABOUT VIEW
// ==========================================
export function AboutView() {
  const principles = [
    {
      title: 'Academic Integrity',
      desc: 'Preserve authentic student achievements. Help educators understand writing anomalies and guide constructive feedback loops.'
    },
    {
      title: 'Content Transparency',
      desc: 'Verify authentic brand messaging and defend copyrights. Build search relevance by publishing organic human-made articles.'
    },
    {
      title: 'Cognitive Collaboration',
      desc: 'We support AI utilities, but we believe in tracing boundaries to keep text authorship clear and authentic.'
    }
  ];

  return (
    <div className="space-y-16 max-w-5xl mx-auto px-4 pb-20">
      
      {/* Visual Hero */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
          About <span className="gradient-text font-black">TruthLens AI</span>
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base">
          Our mission is to safeguard digital authenticity by building advanced linguistic diagnostic systems.
        </p>
      </div>

      {/* Grid details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-5 leading-relaxed text-sm md:text-base text-slate-350">
          <h2 className="text-2xl font-bold text-white">Why AI Content Detection Matters</h2>
          <p>
            As generative artificial intelligence spreads across digital domains, separating machine-crafted patterns from authentic human thoughts becomes essential. Machine writing uses statistical predictability to arrange word runs.
          </p>
          <p>
            While highly effective, it lacks the spontaneous variation in sentence length (burstiness) and unique vocabulary selections (perplexity) characteristic of human creativity.
          </p>
          <p>
            TruthLens analyzes these structural signals, providing academic teams, marketers, and editors with clear visual feedback on document authenticity.
          </p>
        </div>

        {/* Visual panel */}
        <div className="glass-panel rounded-3xl p-6 border-slate-800 relative bg-gradient-to-br from-indigo-950/10 to-blue-950/10 space-y-4 text-center">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-xl"></div>
          <Sparkles className="w-10 h-10 text-purple-400 mx-auto" />
          <h4 className="font-bold text-slate-200">The Authenticity Imperative</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            "Authentic human writing represents distinct lived experiences, cognitive structures, and cultural identities. TruthLens is dedicated to keeping this creative authorship visible."
          </p>
        </div>
      </div>

      {/* Core Principles */}
      <div className="space-y-8 pt-4">
        <h3 className="text-xl font-bold text-center">Our Core Pillars</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {principles.map((pr, i) => (
            <div key={i} className="glass-panel p-5 rounded-2xl border-slate-800 space-y-3">
              <h4 className="font-bold text-blue-400">{pr.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{pr.desc}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

// ==========================================
// 3. HOW IT WORKS VIEW
// ==========================================
export function HowItWorksView({ setTab }) {
  const steps = [
    {
      num: '01',
      title: 'Paste Text or Upload Document',
      desc: 'Input your raw text into the analysis area, or drag and drop an existing PDF, DOCX, or TXT file directly into our parser.'
    },
    {
      num: '02',
      title: 'Neural Parser Tokenization',
      desc: 'The backend breaks the document into sentence chunks, runs syntax profiling, and analyzes structural patterns.'
    },
    {
      num: '03',
      title: 'Linguistic Evaluation',
      desc: 'Our analyzer evaluates vocabulary predictability parameters (perplexity) and sentence length variability (burstiness).'
    },
    {
      num: '04',
      title: 'Generate Visual Analytics',
      desc: 'Retrieve your overall score, examine color-coded sentences highlights, and export printable PDF reports.'
    }
  ];

  return (
    <div className="space-y-16 max-w-4xl mx-auto px-4 pb-20">
      
      <div className="text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
          How It <span className="gradient-text font-black">Operates</span>
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base">
          A step-by-step breakdown of how our parser verifies human and machine-generated writing signatures.
        </p>
      </div>

      {/* Vertical Steps Timeline */}
      <div className="relative border-l border-slate-800 ml-4 md:ml-12 space-y-12 py-4">
        {steps.map((step, i) => (
          <div key={i} className="relative pl-8 md:pl-12 group">
            {/* Timeline Dot Indicator */}
            <div className="absolute -left-[17px] top-1.5 w-8 h-8 rounded-full bg-slate-900 border-2 border-slate-800 group-hover:border-blue-500 flex items-center justify-center font-mono text-[10px] text-slate-400 group-hover:text-blue-400 font-bold transition-all">
              {step.num}
            </div>
            
            <div className="glass-panel p-5 rounded-2xl border-slate-800/80 group-hover:border-slate-700/60 hover:bg-slate-900/10 transition-all space-y-2">
              <h3 className="text-base font-bold text-slate-200 group-hover:text-blue-400 transition-colors">
                {step.title}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {step.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <button 
          onClick={() => setTab('detector')}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold rounded-xl shadow-lg inline-flex items-center gap-2 transform hover:-translate-y-0.5 transition-all"
        >
          <span>Open Analyzer Chamber</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}

// ==========================================
// 4. CONTACT VIEW
// ==========================================
export function ContactView() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert("Please fill in name, email, and message.");
      return;
    }
    setSending(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setSending(false);
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="space-y-16 max-w-5xl mx-auto px-4 pb-20">
      
      <div className="text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
          Contact <span className="gradient-text font-black">Support</span>
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base">
          Have an inquiry, custom feedback, or API access request? Drop us a line.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Contact information (Column 1) */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-200">Office Channels</h3>
          
          <div className="space-y-4 text-xs text-slate-400">
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-blue-400">
                <Mail className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="font-semibold text-slate-350">Support Email</p>
                <p>support@truthlens.com</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-cyan-400">
                <MapPin className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="font-semibold text-slate-350">Headquarters</p>
                <p>Suite 404, Tech Arcade, Silicon Valley, CA</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-purple-400">
                <Phone className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="font-semibold text-slate-350">API Hotline</p>
                <p>+1 (555) 304-8254</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form panel (Column 2 & 3) */}
        <div className="md:col-span-2">
          {submitted ? (
            <div className="glass-panel p-8 rounded-3xl text-center border-slate-850 space-y-4">
              <div className="w-12 h-12 rounded-full bg-green-950/40 border border-green-800 text-green-400 flex items-center justify-center mx-auto text-xl font-bold">✓</div>
              <h3 className="text-lg font-bold">Inquiry Transmitted</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Thank you for contacting TruthLens. Our support staff evaluates queries and responds within 24 business hours.
              </p>
              <button 
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-350 rounded-xl text-xs hover:border-slate-700"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 border-slate-800/80 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Your Name</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. John Doe"
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 outline-none focus:border-slate-700"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Your Email</label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. name@domain.com"
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 outline-none focus:border-slate-700"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Subject</label>
                <input 
                  type="text" 
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="e.g. API Access Request"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 outline-none focus:border-slate-700"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Message</label>
                <textarea 
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Type your message details here..."
                  rows={5}
                  required
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 outline-none focus:border-slate-700 resize-none"
                ></textarea>
              </div>

              <button 
                type="submit"
                disabled={sending}
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50"
              >
                {sending ? null : <Send className="w-3.5 h-3.5" />}
                <span>{sending ? 'Transmitting inquiry...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>

      </div>

    </div>
  );
}
