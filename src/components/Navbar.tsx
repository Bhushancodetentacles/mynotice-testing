import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import logo from '../images/logo.png';
import { useScrollLock } from '../hooks/useScrollLock';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeSection, setActiveSection] = useState('');
    useScrollLock(isOpen);

    const navItems = [
        { name: 'Features', id: 'features' },
        { name: 'How It Works', id: 'how-it-works' },
        { name: 'Testimonials', id: 'testimonials' },
        { name: 'Pricing', id: 'pricing' },
    ];

    const scrollToSection = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            setIsOpen(false);
        }
    };

    // Intersection Observer for scroll-spy
    useEffect(() => {
        const observerOptions = {
            root: null,
            rootMargin: '-20% 0px -60% 0px', // Center-ish trigger area
            threshold: 0
        };

        const observerCallback = (entries: IntersectionObserverEntry[]) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setActiveSection(entry.target.id);
                }
            });
        };

        const observer = new IntersectionObserver(observerCallback, observerOptions);

        navItems.forEach(item => {
            const el = document.getElementById(item.id);
            if (el) observer.observe(el);
        });

        return () => observer.disconnect();
    }, [navItems]);

    return (
        <nav className="fixed top-0 left-0 right-0 z-[60] pt-6 flex flex-col items-center">
            <div className="container mx-auto px-4 xl:px-0">
                <div className="relative flex items-center justify-between bg-white/40 backdrop-blur-xl border border-white/40 rounded-3xl px-6 py-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.03)] z-[70]">
                    <div className="flex items-center space-x-2 cursor-pointer" onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setIsOpen(false); }}>
                        <img src={logo} alt="MyNotice Logo" className="h-10 w-auto object-contain" />
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden lg:flex items-center space-x-8">
                        {navItems.map((item) => {
                            const isActive = activeSection === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => scrollToSection(item.id)}
                                    className={`relative text-sm font-bold uppercase tracking-widest transition-all duration-300 py-1 ${isActive ? 'text-[#356C37]' : 'text-gray-500 hover:text-[#356C37]/70'
                                        }`}
                                >
                                    {item.name}
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeTabHome"
                                            className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#356C37] rounded-full"
                                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                        />
                                    )}
                                </button>
                            );
                        })}
                        <Link
                            to="/checkout"
                            className="bg-[#356C37] hover:bg-[#2d5c2f] text-white px-6 py-3 rounded-2xl font-heading font-black text-sm uppercase tracking-widest transition-all duration-300 shadow-xl shadow-[#356C37]/20 hover:shadow-[#356C37]/30 hover:-translate-y-0.5 whitespace-nowrap"
                        >
                            Get Started
                        </Link>
                    </div>

                    {/* Mobile Toggle & CTA */}
                    <div className="flex lg:hidden items-center space-x-4">
                        <Link
                            to="/checkout"
                            className="bg-[#356C37] text-white px-4 py-2 rounded-xl font-heading font-bold text-[10px] uppercase tracking-widest shadow-lg shadow-[#356C37]/20"
                        >
                            Get Started
                        </Link>
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="p-2 text-slate-600 hover:text-[#356C37] transition-colors"
                        >
                            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="lg:hidden absolute top-full left-0 right-0 mt-4 px-4 w-full"
                    >
                        <div className="bg-white/80 backdrop-blur-2xl border border-white/50 rounded-3xl p-6 shadow-2xl space-y-4">
                            {navItems.map((item) => {
                                const isActive = activeSection === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => scrollToSection(item.id)}
                                        className={`w-full text-left px-4 py-3 rounded-xl font-heading font-bold text-sm uppercase tracking-widest transition-all ${isActive
                                            ? 'text-[#356C37] bg-[#356C37]/10'
                                            : 'text-slate-700 hover:text-[#356C37] hover:bg-[#356C37]/5'
                                            }`}
                                    >
                                        {item.name}
                                    </button>
                                );
                            })}
                            <Link
                                to="/checkout"
                                onClick={() => setIsOpen(false)}
                                className="block w-full text-center bg-[#356C37] text-white px-6 py-4 rounded-2xl font-heading font-black text-sm uppercase tracking-widest"
                            >
                                Get Started
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
