import { Link } from 'react-router-dom';
import { Play, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import Navbar from './Navbar';
import Index from './Hero_Section/Index';

export default function Hero() {
  return (
    <div className="relative min-h-screen bg-slate-50 overflow-hidden">
      {/* Premium Background Design */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-white to-accent/10 opacity-70"></div>
        <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-primary/15 rounded-full blur-[140px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[700px] h-[700px] bg-accent/15 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '3s' }}></div>
        <div className="absolute inset-0 opacity-50" style={{ backgroundImage: `linear-gradient(var(--primary) 2px, transparent 2px), linear-gradient(90deg, var(--primary) 2px, transparent 2px)`, backgroundSize: '40px 40px' }}></div>
      </div>
      {/* Premium Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40"></div>
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#356C37]/5 rounded-full blur-[120px] -z-10"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#FFAC33]/5 rounded-full blur-[120px] -z-10"></div>
      <Navbar />

      {/* Hero Content */}
      <div className="relative z-10 container mx-auto px-4 md:px-6 pt-32 pb-24 md:pt-40 md:pb-24">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-12">

          {/* Left Column: Content */}
          <div className="w-full lg:w-1/2 space-y-10 animate-fade-in-left">
            <div className="inline-flex items-center space-x-3 bg-white border border-slate-100 rounded-full px-5 py-2 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-primary animate-ping"></div>
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span className="text-xs font-heading font-black uppercase tracking-[0.2em] text-slate-500">Trusted by 1000+ Businesses</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-[#1a1a1a] leading-[0.95] tracking-normal cursor-default">
              Never Miss a   <span className="text-primary"> GST or Income Tax</span>  Notice Again.
              {/* <span className="text-primary"> GST or Income Tax</span> <br /> */}
            </h1>

            <p className="text-lg text-slate-500 max-w-xl leading-relaxed">
              Tax notices are often missed due to spam emails, portal delays, or because they are delivered to a consultant's or CA's email instead of yours.
              <br /><br />
              A missed notice can silently turn into penalty and recovery action. We alert you instantly — before deadlines are missed.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6">
              <Link
                to="/checkout"
                className="flex items-center justify-center space-x-3 bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-xl font-heading font-black transition-all duration-300 shadow-2xl shadow-primary/30 hover:shadow-primary/40 hover:-translate-y-2 group"
              >
                <span>Start for ₹499/year</span>
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1.5 transition-transform" />
              </Link>

              <button className="flex items-center justify-center space-x-3 bg-white/50 backdrop-blur-sm hover:bg-white text-slate-800 border-2 border-slate-100 px-8 py-4 rounded-xl font-heading font-black shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Play className="w-4 h-4 fill-primary text-primary" />
                </div>
                <span>Watch Demo</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-6">
              {[
                { icon: CheckCircle2, text: '365 Days Protection' },
                { icon: CheckCircle2, text: 'Cancel Anytime' }
              ].map((item, i) => (
                <div key={i} className="flex items-center space-x-2.5 text-slate-400 font-heading font-bold text-sm uppercase tracking-widest">
                  <item.icon className="w-5 h-5 text-primary" />
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Problem → Solution Demo */}
          <div className="w-full lg:w-1/2 relative">
            <Index />
          </div>

        </div>
      </div>

      <style>{`
        @keyframes float-slow {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-30px) rotate(5deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.1); }
        }
        .animate-float-slow {
          animation: float-slow 8s ease-in-out infinite;
        }
        .animate-bounce-slow {
          animation: bounce-slow 5s ease-in-out infinite;
        }
        .animate-pulse-slow {
          animation: pulse-slow 10s ease-in-out infinite;
        }
        @keyframes fadeInLeft {
          from { opacity: 0; transform: translateX(-40px) scale(0.95); }
          to { opacity: 1; transform: transform: translateX(0) scale(1); }
        }
        @keyframes fadeInRight {
          from { opacity: 0; transform: translateX(40px) scale(0.95); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
        .animate-fade-in-left {
          animation: fadeInLeft 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
        .animate-fade-in-right {
          animation: fadeInRight 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
      `}</style>
    </div>
  );
}
