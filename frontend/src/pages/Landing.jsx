import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, Calendar, ShoppingBag, Users, Check, MessageSquare, ArrowRight } from 'lucide-react';

const Landing = () => {
  const features = [
    {
      title: 'Automated FAQ Assistant',
      desc: 'Bot answers customer questions (hours, location, services) using matched keywords or ChatGPT.',
      icon: MessageSquare,
      color: 'border-emerald-500/20 bg-emerald-950/10 text-emerald-400',
    },
    {
      title: 'Appointment Scheduler',
      desc: 'Allow customers to request booking slots directly via chat. Confirm or reschedule in one click.',
      icon: Calendar,
      color: 'border-blue-500/20 bg-blue-950/10 text-blue-400',
    },
    {
      title: 'Order Tracking & Status',
      desc: 'Customers can query order details and track fulfillment pipeline status without calling you.',
      icon: ShoppingBag,
      color: 'border-purple-500/20 bg-purple-950/10 text-purple-400',
    },
    {
      title: 'Lead Capturing Engine',
      desc: 'Automatically capture caller phones, names, and interests from incoming messages to grow your database.',
      icon: Users,
      color: 'border-whatsapp/20 bg-whatsapp/5 text-whatsapp',
    },
  ];

  const pricingTiers = [
    {
      name: 'Starter',
      price: '$0',
      period: 'forever free',
      desc: 'Ideal for testing and tiny shops.',
      features: [
        'Up to 100 messages/mo',
        'Basic keyword FAQ matching',
        'Manual appointment bookings',
        'Standard dashboard stats',
      ],
      cta: 'Get Started Free',
      popular: false,
    },
    {
      name: 'Pro',
      price: '$49',
      period: 'per month',
      desc: 'Best for active clinics, gyms & restaurants.',
      features: [
        'Unlimited messaging via Twilio',
        'OpenAI GPT-3.5 custom key integration',
        'Automated booking heuristics',
        'Interactive Chat Simulator',
        'Kanban order tracking board',
        'CSV Lead exports',
      ],
      cta: 'Start Pro Trial',
      popular: true,
    },
    {
      name: 'Enterprise',
      price: '$149',
      period: 'per month',
      desc: 'Tailored for multi-location businesses.',
      features: [
        'Everything in Pro',
        'Multiple WhatsApp lines',
        'Advanced system analytics',
        'Dedicated account manager',
        'Custom system integrations',
      ],
      cta: 'Contact Sales',
      popular: false,
    },
  ];

  return (
    <div className="bg-gray-950 text-gray-100 min-h-screen selection:bg-whatsapp selection:text-black">
      {/* Navbar */}
      <header className="border-b border-gray-900 bg-gray-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-whatsapp flex items-center justify-center text-gray-950">
              <Bot className="w-5 h-5 stroke-[2.5]" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-white">
              Biz<span className="text-whatsapp">Bot</span>
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/login" className="text-sm font-semibold text-gray-300 hover:text-white transition">
              Log in
            </Link>
            <Link
              to="/register"
              className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 font-bold px-4 py-2 rounded-lg text-sm transition shadow-[0_0_15px_rgba(37,211,102,0.3)] hover:shadow-[0_0_20px_rgba(37,211,102,0.5)]"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 overflow-hidden">
        {/* Background gradient effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-whatsapp/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-emerald-500/5 rounded-full blur-[90px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left Column: CTA */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-whatsapp/10 text-whatsapp border border-whatsapp/20">
              <span className="w-1.5 h-1.5 rounded-full bg-whatsapp animate-pulse"></span>
              <span>Next-Gen WhatsApp SaaS</span>
            </span>
            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
              AI-Powered <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-whatsapp to-emerald-400">
                WhatsApp Assistant
              </span> <br />
              for Your Local Business
            </h1>
            <p className="text-lg text-gray-400 max-w-xl">
              Automate customer booking requests, track pending orders, answer FAQs instantly, and capture fresh leads 24/7 using WhatsApp and ChatGPT.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 pt-4">
              <Link
                to="/register"
                className="bg-whatsapp hover:bg-whatsapp-dark text-gray-950 font-bold px-8 py-4 rounded-xl flex items-center justify-center space-x-2 text-base transition shadow-lg shadow-whatsapp/20 hover:scale-[1.02]"
              >
                <span>Automate Your Business</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#features"
                className="border border-gray-800 hover:border-gray-700 bg-gray-900/40 hover:bg-gray-900 text-gray-300 hover:text-white px-8 py-4 rounded-xl font-bold flex items-center justify-center transition"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Right Column: Visual Simulator Box */}
          <div className="lg:col-span-5 relative">
            <div className="w-full max-w-sm mx-auto bg-[#0b141a] rounded-3xl border border-gray-800 shadow-2xl overflow-hidden relative">
              {/* Simulator Chat Header */}
              <div className="bg-[#075e54] p-4 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-whatsapp/25 border border-whatsapp/50 flex items-center justify-center text-whatsapp">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Elite Dental Bot</h4>
                  <span className="text-[10px] text-whatsapp font-medium flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 bg-whatsapp rounded-full animate-ping"></span>
                    <span>online</span>
                  </span>
                </div>
              </div>

              {/* Chat screen */}
              <div className="whatsapp-chat-bg p-4 h-80 overflow-y-auto space-y-4 text-sm">
                <div className="flex justify-end">
                  <div className="bg-[#056162] text-white px-3 py-2 rounded-xl rounded-tr-none max-w-[80%] shadow">
                    Hi! What time are you open tomorrow?
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-[#262d31] text-gray-100 px-3 py-2 rounded-xl rounded-tl-none max-w-[80%] shadow">
                    📅 We are open from 9:00 AM to 5:00 PM tomorrow. Would you like to schedule an appointment?
                  </div>
                </div>
                <div className="flex justify-end">
                  <div className="bg-[#056162] text-white px-3 py-2 rounded-xl rounded-tr-none max-w-[80%] shadow">
                    Yes, book checkup for Bob
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-[#262d31] text-gray-100 px-3 py-2 rounded-xl rounded-tl-none max-w-[80%] shadow">
                    🦷 Perfect! We've recorded your interest for a *Checkup*. Please click the link to pick a slot, or I can help you here!
                  </div>
                </div>
              </div>
            </div>
            {/* Overlay float elements */}
            <div className="absolute -bottom-4 -left-4 bg-gray-900 border border-gray-800 p-3.5 rounded-xl shadow-2xl flex items-center space-x-3 max-w-xs animate-float">
              <Calendar className="text-whatsapp w-8 h-8" />
              <div>
                <p className="text-xs font-bold text-white">Appt Booked!</p>
                <p className="text-[10px] text-gray-400">Bob - Tomorrow, 2:00 PM</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 border-t border-gray-900 bg-gray-950/60">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-12">
          <div className="max-w-xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              One Agent, Infinite Customer Automations
            </h2>
            <p className="text-gray-400">
              Provide premium support, trigger scheduling hooks, and track sales without lifting a finger.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="bg-gray-900 border border-gray-850 p-6 rounded-2xl hover:border-whatsapp/30 hover:scale-[1.01] transition duration-200 text-left space-y-4"
              >
                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${f.color}`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Matrix */}
      <section className="py-24 border-t border-gray-900">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-16">
          <div className="max-w-xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Simple, Transparent Pricing
            </h2>
            <p className="text-gray-400">
              Choose the package that matches your operational volume.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pricingTiers.map((tier, idx) => (
              <div
                key={idx}
                className={`rounded-2xl border text-left p-8 flex flex-col relative transition-all duration-300 ${
                  tier.popular
                    ? 'bg-gray-900 border-whatsapp/40 shadow-xl shadow-whatsapp/5 scale-105'
                    : 'bg-gray-900/50 border-gray-800 hover:border-gray-700'
                }`}
              >
                {tier.popular && (
                  <span className="absolute -top-3.5 right-6 bg-whatsapp text-gray-950 text-[10px] font-extrabold uppercase px-3 py-1 rounded-full tracking-wider shadow">
                    Most Popular
                  </span>
                )}
                <div className="space-y-4 flex-1">
                  <h3 className="text-xl font-bold text-white">{tier.name}</h3>
                  <div className="flex items-baseline">
                    <span className="text-4xl sm:text-5xl font-extrabold text-white">{tier.price}</span>
                    <span className="text-gray-400 text-sm ml-2">/ {tier.period}</span>
                  </div>
                  <p className="text-xs text-gray-400">{tier.desc}</p>
                  
                  <hr className="border-gray-800" />
                  
                  <ul className="space-y-3">
                    {tier.features.map((feat, fidx) => (
                      <li key={fidx} className="flex items-start space-x-2.5 text-xs text-gray-300">
                        <Check className="w-4.5 h-4.5 text-whatsapp shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="pt-8">
                  <Link
                    to="/register"
                    className={`block w-full text-center font-bold py-3.5 rounded-xl text-sm transition-all duration-150 ${
                      tier.popular
                        ? 'bg-whatsapp hover:bg-whatsapp-dark text-gray-950 shadow-md shadow-whatsapp/10'
                        : 'bg-gray-850 hover:bg-gray-800 text-white border border-gray-750'
                    }`}
                  >
                    {tier.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-900 py-10 bg-gray-950">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 font-medium">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <Bot className="w-4 h-4 text-whatsapp" />
            <span className="text-gray-400 font-semibold">BizBot SaaS Platform &copy; 2026</span>
          </div>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-gray-300 transition">Terms of Service</a>
            <a href="#" className="hover:text-gray-300 transition">Privacy Policy</a>
            <a href="#" className="hover:text-gray-300 transition">Documentation</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
