import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../images/logo.png';
import { ArrowLeft, Mail, Clock, Menu, X } from 'lucide-react';
import { useScrollLock } from '../hooks/useScrollLock';

interface PageLayoutProps {
  children: React.ReactNode;
  showBackButton?: boolean;
}

export default function PageLayout({ children, showBackButton = true }: PageLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  useScrollLock(isMenuOpen);

  const navLinks = [
    { label: 'FAQ', to: '/faq' },
    { label: 'Terms', to: '/terms' },
    { label: 'Privacy', to: '/privacy' },
    { label: 'Disclaimer', to: '/disclaimer' },
    { label: 'Legal', to: '/legal' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Simple Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-[60]">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              {showBackButton && (
                <button
                  onClick={() => navigate(-1)}
                  className="flex items-center gap-2 text-slate-600 hover:text-[#356C37] transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span className="hidden sm:inline font-medium">Back</span>
                </button>
              )}
              <Link to="/" className="flex items-center gap-2">
                <img src={logo} alt="MyNotice Alert" className="h-10 w-auto object-contain" />
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`relative text-sm font-semibold transition-all duration-300 py-1 ${isActive ? 'text-[#356C37]' : 'text-slate-500 hover:text-slate-900'
                      }`}
                  >
                    {link.label}
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute -bottom-[21px] left-0 right-0 h-0.5 bg-[#356C37]"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:text-[#356C37] transition-colors"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="md:hidden absolute top-full left-0 right-0 mt-4 px-4 w-full z-[70]"
            >
              <div className="bg-white/80 backdrop-blur-2xl border border-white/50 rounded-3xl p-6 shadow-2xl space-y-4">
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setIsMenuOpen(false)}
                      className={`block w-full text-left px-4 py-3 rounded-xl font-heading font-bold text-sm uppercase tracking-widest transition-all ${isActive
                        ? 'text-[#356C37] bg-[#356C37]/10'
                        : 'text-slate-700 hover:text-[#356C37] hover:bg-[#356C37]/5'
                        }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Page Content */}
      <main>{children}</main>

      {/* Simple Footer */}
      <footer className="bg-slate-50 border-t border-slate-200 py-8">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <img src={logo} alt="MyNotice Alert" className="h-10 w-auto object-contain" />
              <span className="text-slate-500 text-sm">© {new Date().getFullYear()} MyNotice Alert</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span>info@mynoticealert.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>Mon-Sat: 10 AM - 7 PM</span>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <Link to="/faq" className="text-slate-500 hover:text-[#356C37] transition-colors">FAQ</Link>
              <Link to="/terms" className="text-slate-500 hover:text-[#356C37] transition-colors">Terms</Link>
              <Link to="/privacy" className="text-slate-500 hover:text-[#356C37] transition-colors">Privacy</Link>
              <Link to="/disclaimer" className="text-slate-500 hover:text-[#356C37] transition-colors">Disclaimer</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
