import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Linkedin, Facebook, Instagram, Shield, Clock } from 'lucide-react';
import logo from '../images/logo.png';

const TwitterXIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    fill="currentColor"
    viewBox="0 0 16 16"
    className={className}
  >
    <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z" />
  </svg>
);

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const footerLinks = {
    platform: [
      { name: 'How It Works', action: () => scrollToSection('how-it-works'), isExternal: false },
      { name: 'Features', action: () => scrollToSection('features'), isExternal: false },
      { name: 'Pricing Plans', action: () => scrollToSection('pricing'), isExternal: false },
      { name: 'About Us', action: () => scrollToSection('about-us'), isExternal: false },
    ],
    legal: [
      { name: 'Privacy Policy', href: '/privacy', isExternal: true },
      { name: 'Terms of Service', href: '/terms', isExternal: true },
      { name: 'FAQ', href: '/faq', isExternal: true },
      { name: 'Disclaimer', href: '/disclaimer', isExternal: true },
      { name: 'Legal Policy', href: '/legal', isExternal: true },
    ],
    // support: [
    //   { name: 'Contact Us', action: () => scrollToSection('pricing'), isExternal: false },
    //   { name: 'Documentation', href: '#', isExternal: true },
    //   { name: 'API Status', href: '#', isExternal: true },
    //   { name: 'Help Portal', href: '/faq', isExternal: true },
    // ]
  };

  return (
    <footer className="bg-slate-50 text-slate-900 pt-16 pb-12 relative overflow-hidden border-t border-slate-200">
      {/* Premium Background Ornaments */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#356C37]/5 rounded-full blur-[120px] -z-0"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#FFAC33]/5 rounded-full blur-[100px] -z-0"></div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 mb-14">
          {/* Brand Identity */}
          <div className="lg:col-span-4 space-y-8">
            <div className="flex items-center gap-4 group">
              <div className="h-12 flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
                <img src={logo} alt="MyNotice Alert Logo" className="w-full h-full object-contain" />
              </div>
            </div>
            <p className="text-slate-500 text-lg leading-relaxed font-medium max-w-sm">
              Securing Indian businesses with automated tax compliance monitoring.
              Efficiency, accuracy, and absolute peace of mind.
            </p>
            <div className="flex items-center gap-4">
              {[
                { icon: TwitterXIcon, href: '#', color: 'hover:bg-black hover:border-black/50' },
                { icon: Linkedin, href: '#', color: 'hover:bg-[#0077b5] hover:border-[#0077b5]/50' },
                { icon: Facebook, href: '#', color: 'hover:bg-[#1877f2] hover:border-[#1877f2]/50' },
                { icon: Instagram, href: '#', color: 'hover:bg-gradient-to-tr hover:from-[#515CCA] hover:via-[#CA38A8] hover:to-[#FFD053] hover:border-[#FF4D4D]/50' }
              ].map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  className={`w-12 h-12 bg-white rounded-2xl flex items-center justify-center hover:text-white transition-all duration-300 border border-slate-200 group shadow-sm ${social.color}`}
                >
                  <social.icon className="w-5 h-5 text-slate-400 group-hover:text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-12">
            <div>
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] mb-8">Platform</h4>
              <ul className="space-y-4">
                {footerLinks.platform.map((link, i) => (
                  <li key={i}>
                    <button
                      onClick={link.action}
                      className="text-slate-500 hover:text-[#356C37] transition-colors font-bold flex items-center gap-2 group text-left"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-[#356C37] transition-all"></span>
                      {link.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] mb-8">Legal</h4>
              <ul className="space-y-4">
                {footerLinks.legal.map((link, i) => (
                  <li key={i}>
                    <Link
                      to={link.href || '#'}
                      className="text-slate-500 hover:text-[#356C37] transition-colors font-bold flex items-center gap-2 group"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-[#356C37] transition-all"></span>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {/* <div className="sm:hidden lg:block">
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] mb-8">Support</h4>
              <ul className="space-y-4">
                {footerLinks.support.map((link, i) => (
                  <li key={i}>
                    {link.isExternal ? (
                      <Link 
                        to={link.href || '#'}
                        className="text-slate-500 hover:text-[#356C37] transition-colors font-bold flex items-center gap-2 group"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-[#356C37] transition-all"></span>
                        {link.name}
                      </Link>
                    ) : (
                      <button 
                        onClick={link.action}
                        className="text-slate-500 hover:text-[#356C37] transition-colors font-bold flex items-center gap-2 group text-left"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-[#356C37] transition-all"></span>
                        {link.name}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div> */}
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3">
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] mb-8">Get in Touch</h4>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-[#356C37]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-[#356C37]" />
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Email Us</div>
                  <div className="text-sm font-bold text-slate-900">info@mynoticealert.com</div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-[#FFAC33]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-[#FFAC33]" />
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Support Hours</div>
                  <div className="text-sm font-bold text-slate-900">Mon - Sat: 10 AM - 7 PM</div>
                </div>
              </div>
              {/* <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-[#FFAC33]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-[#FFAC33]" />
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Direct Line</div>
                  <div className="text-sm font-bold text-slate-900">+91 98765 43210</div>
                </div>
              </div>
              <div className="flex items-start gap-4 ">
                <div className="w-10 h-10 bg-slate-200 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Headquarters</div>
                  <div className="text-xs font-bold text-slate-500 leading-relaxed">
                    Hadapsar, Pune – 411028,<br />Maharashtra, India
                  </div>
                </div>
              </div> */}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-12 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-slate-400 text-sm font-bold flex items-center gap-4">
            <span>© {currentYear} MyNotice Alert</span>
            <span className="w-1 h-1 rounded-full bg-slate-200"></span>
            <span>All Rights Reserved.</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-[#356C37]/10 border border-[#356C37]/20 rounded-full">
            <Shield className="w-4 h-4 text-[#356C37]" />
            <span className="text-[10px] font-black text-[#356C37] uppercase tracking-widest">Bank-Grade Security</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
