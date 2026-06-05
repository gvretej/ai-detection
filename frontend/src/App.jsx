import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Moon, Sun, LogIn, LogOut, LayoutDashboard, 
  Menu, X, Sparkles, Settings 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import HomeView from './components/HomeView';
import DetectorView from './components/DetectorView';
import DashboardView from './components/DashboardView';
import AdminView from './components/AdminView';
import AuthViews from './components/AuthViews';
import { AboutView, HowItWorksView, ContactView } from './components/OtherViews';

export default function App() {
  const [tab, setTab] = useState('home'); // 'home'|'detector'|'dashboard'|'admin'|'about'|'how-it-works'|'contact'|'auth'
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [mobileMenu, setMobileMenu] = useState(false);

  // Sync user profile if token exists
  useEffect(() => {
    if (token) {
      fetchUserProfile();
    } else {
      setUser(null);
    }
  }, [token]);

  // Sync HTML theme class
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const fetchUserProfile = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        // Token expired or invalid
        handleLogout();
        return;
      }
      setUser(data.user);
    } catch (err) {
      console.error("Profile retrieval error:", err);
    }
  };

  const handleLoginSuccess = (newToken, newUser) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);
    setTab('detector'); // Move directly to scanner workspace
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setTab('home');
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  // Nav scroll indicator
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Framer motion variants for page transitions
  const pageVariants = {
    initial: { opacity: 0, y: 15, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
    exit: { opacity: 0, y: -15, scale: 0.98, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-300">
      
      {/* HEADER NAV */}
      <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled ? 'glass-nav py-3' : 'bg-transparent py-5'
      }`}>
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
          
          {/* Logo */}
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setTab('home')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="h-9 w-9 rounded-xl bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 font-extrabold shadow-sm transition-all">
              TL
            </div>
            <div className="text-left leading-tight flex flex-col">
              <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-slate-100 transition-colors">
                TruthLens
              </span>
            </div>
          </motion.div>

          {/* Nav links (Desktop) */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-400">
            <button onClick={() => setTab('home')} className={`hover:text-slate-900 dark:hover:text-white transition-colors ${tab === 'home' ? 'text-slate-900 dark:text-white font-semibold' : ''}`}>Home</button>
            <button onClick={() => setTab('detector')} className={`hover:text-slate-900 dark:hover:text-white transition-colors ${tab === 'detector' ? 'text-slate-900 dark:text-white font-semibold' : ''}`}>AI Detector</button>
            <button onClick={() => setTab('how-it-works')} className={`hover:text-slate-900 dark:hover:text-white transition-colors ${tab === 'how-it-works' ? 'text-slate-900 dark:text-white font-semibold' : ''}`}>How It Works</button>
            <button onClick={() => setTab('about')} className={`hover:text-slate-900 dark:hover:text-white transition-colors ${tab === 'about' ? 'text-slate-900 dark:text-white font-semibold' : ''}`}>About</button>
            <button onClick={() => setTab('contact')} className={`hover:text-slate-900 dark:hover:text-white transition-colors ${tab === 'contact' ? 'text-slate-900 dark:text-white font-semibold' : ''}`}>Contact</button>
          </nav>

          {/* Action Area (Desktop) */}
          <div className="hidden md:flex items-center gap-3">
            {/* Theme switcher */}
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {token ? (
              <div className="flex items-center gap-2">
                {/* Admin controls */}
                {user?.role === 'admin' && (
                  <button 
                    onClick={() => setTab('admin')}
                    className={`p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors ${
                      tab === 'admin' ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' : ''
                    }`}
                    title="Admin Console"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                )}
                
                {/* User Dashboard */}
                <button 
                  onClick={() => setTab('dashboard')}
                  className={`p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors ${
                    tab === 'dashboard' ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' : ''
                  }`}
                  title="User Dashboard"
                >
                  <LayoutDashboard className="w-4 h-4" />
                </button>

                <button 
                  onClick={handleLogout}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm font-medium rounded-full flex items-center gap-2 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setTab('auth')}
                className="px-5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-sm font-semibold rounded-full shadow-sm transition-all flex items-center gap-2"
              >
                <span>Login</span>
              </button>
            )}
          </div>

          {/* Burger Trigger (Mobile) */}
          <div className="flex items-center gap-2 md:hidden">
            <button 
              onClick={toggleTheme}
              className="p-1.5 bg-slate-900/60 border border-slate-800 rounded-lg text-slate-400 hover:text-white"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-450" /> : <Moon className="w-4 h-4 text-slate-650" />}
            </button>
            <button 
              onClick={() => setMobileMenu(!mobileMenu)}
              className="p-1.5 bg-slate-900/60 border border-slate-800 rounded-lg text-slate-400 hover:text-white"
            >
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenu && (
          <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-3 flex flex-col text-xs font-semibold text-slate-400 mt-3 animate-pulse-slow">
            <button onClick={() => { setTab('home'); setMobileMenu(false); }} className="text-left py-1 hover:text-white">Home</button>
            <button onClick={() => { setTab('detector'); setMobileMenu(false); }} className="text-left py-1 hover:text-white">AI Detector</button>
            <button onClick={() => { setTab('how-it-works'); setMobileMenu(false); }} className="text-left py-1 hover:text-white">How It Works</button>
            <button onClick={() => { setTab('about'); setMobileMenu(false); }} className="text-left py-1 hover:text-white">About</button>
            <button onClick={() => { setTab('contact'); setMobileMenu(false); }} className="text-left py-1 hover:text-white">Contact</button>
            
            <div className="border-t border-slate-900 pt-3 flex flex-col gap-2">
              {token ? (
                <>
                  {user?.role === 'admin' && (
                    <button onClick={() => { setTab('admin'); setMobileMenu(false); }} className="text-left py-1 text-purple-400">Admin Console</button>
                  )}
                  <button onClick={() => { setTab('dashboard'); setMobileMenu(false); }} className="text-left py-1 text-blue-400">User Dashboard</button>
                  <button 
                    onClick={() => { handleLogout(); setMobileMenu(false); }}
                    className="w-full py-2 bg-slate-900 border border-slate-800 text-red-400 rounded-lg text-center"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => { setTab('auth'); setMobileMenu(false); }}
                  className="w-full py-2 bg-blue-600 text-white rounded-lg text-center"
                >
                  Onboarding Portal
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* VIEWPORT CONTROLLER */}
      <main className="flex-grow pt-24 md:pt-32 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full"
          >
            {tab === 'home' && <HomeView setTab={setTab} />}
            {tab === 'detector' && <DetectorView user={user} token={token} setTab={setTab} />}
            {tab === 'dashboard' && <DashboardView token={token} user={user} setTab={setTab} />}
            {tab === 'admin' && <AdminView token={token} user={user} />}

            {tab === 'about' && <AboutView />}
            {tab === 'how-it-works' && <HowItWorksView setTab={setTab} />}
            {tab === 'contact' && <ContactView />}
            {tab === 'auth' && <AuthViews onLoginSuccess={handleLoginSuccess} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950/40 py-10 mt-16 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-300">TruthLens</span>
            <span>© {new Date().getFullYear()} TruthLens AI. All rights reserved.</span>
          </div>
          
          <div className="flex gap-4">
            <button onClick={() => setTab('about')} className="hover:text-slate-350">Privacy Policy</button>
            <span>•</span>
            <button onClick={() => setTab('about')} className="hover:text-slate-350">Terms of Use</button>
            <span>•</span>
            <button onClick={() => setTab('contact')} className="hover:text-slate-350">Support Desk</button>
          </div>
        </div>
      </footer>

    </div>
  );
}
