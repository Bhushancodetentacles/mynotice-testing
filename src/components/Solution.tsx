import { Mail, MessageSquare, Shield, CheckCircle2, Zap, Smartphone, Search, RefreshCw, Settings, Clock } from 'lucide-react';

export default function Solution() {
  const steps = [
    {
      icon: Search,
      title: 'Continuous Monitoring',
      description: 'Our AI-powered bots visit GST and Income Tax portals every 15 minutes, 24/7.',
      color: 'text-[#356C37]',
      bg: 'bg-[#356C37]/5',
      border: 'group-hover:border-[#356C37]/30'
    },
    {
      icon: Mail,
      title: 'Email Alerts',
      description: 'Get deep-linked PDF notices and summaries delivered straight to your inbox.',
      color: 'text-[#FFAC33]',
      bg: 'bg-[#FFAC33]/5',
      border: 'group-hover:border-[#FFAC33]/30'
    },
    {
      icon: Smartphone,
      title: 'WhatsApp Alerts',
      description: 'Receive instant "Read-to-know" summaries on your phone via WhatsApp.',
      color: 'text-[#356C37]',
      bg: 'bg-[#356C37]/5',
      border: 'group-hover:border-[#356C37]/30'
    }
  ];

  return (
    <section className="py-32 relative overflow-hidden" id="solution">
      {/* Dynamic Background Accents */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#356C37]/10 rounded-full blur-[140px] -z-10 animate-pulse-slow"></div>
      <div className="absolute -bottom-20 -left-20 w-[600px] h-[600px] bg-[#FFAC33]/10 rounded-full blur-[140px] -z-10"></div>

      {/* Subtle Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:24px_24px] opacity-30 [mask-image:linear-gradient(to_bottom,transparent,black,transparent)]"></div>

      <div className="container mx-auto px-4 lg:px-6 relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center space-x-2 bg-[#356C37]/5 border border-[#356C37]/10 rounded-full px-5 py-2 mb-8 shadow-sm">
            <Zap className="w-4 h-4 text-[#356C37]" />
            <span className="text-xs font-black uppercase tracking-[0.3em] text-[#356C37]">The Ultimate Solution</span>
          </div>
          <h2 className="text-2xl md:text-5xl font-bold text-[#1a1a1a] mb-8 tracking-normal md:leading-50">
            AI Automated Monitoring that ensures you don't miss <br /> <span className="text-[#356C37]">TAX NOTICES</span>
          </h2>
          <p className="text-md md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
            From government portals to your screen —
            a system that never sleeps, never forgets, and always alerts you on time.

          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center justify-center ">
          {/* Left Column: Premium Feature Cards */}
          <div className="space-y-6">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`group relative flex md:flex-row flex-col items-start gap-8 p-6 rounded-2xl shadow-sm bg-white shadow-gray-50/50 border border-slate-100 hover:shadow-[0_20px_50px_rgba(0,0,0,0.04)] transition-all duration-500 hover:-translate-y-1 ${step.border}`}
              >
                <div className={`flex-shrink-0 w-20 h-20 ${step.bg} rounded-3xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 shadow-sm border border-transparent group-hover:bg-white group-hover:border-slate-50`}>
                  <step.icon className={`w-10 h-10 ${step.color}`} />
                </div>
                <div className="pt-2">
                  <h3 className="text-2xl font-black text-[#1a1a1a] mb-3 group-hover:text-[#356C37] transition-colors">{step.title}</h3>
                  <p className="text-slate-500 text-lg leading-relaxed font-medium">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}

            <div className="pt-10 flex flex-wrap items-center gap-8 pl-4">
              <div className="flex items-center space-x-3 text-[#356C37] font-bold text-lg bg-[#356C37]/5 px-4 py-2 rounded-xl">
                <CheckCircle2 className="w-6 h-6" />
                <span>Zero Configuration</span>
              </div>
              <div className="flex items-center space-x-3 text-[#FFAC33] font-bold text-lg bg-[#FFAC33]/5 px-4 py-2 rounded-xl">
                <RefreshCw className="w-5 h-5 animate-spin-slow" />
                <span>Real-time Sync</span>
              </div>
            </div>
          </div>

          {/* Right Column: High-End Dashboard Mockup */}
          <div className="relative group/mockup">
            {/* Background Glows for Depth */}
            <div className="absolute -inset-10 bg-gradient-to-tr from-[#356C37]/10 via-transparent to-[#FFAC33]/10 blur-[80px] opacity-70 rounded-full animate-pulse-slow"></div>

            {/* The "Software Window" Frame */}
            <div className="bg-white/80 backdrop-blur-xl rounded-[48px] p-2 shadow-[0_50px_100px_rgba(0,0,0,0.06),0_0_0_1px_rgba(0,0,0,0.03)] relative overflow-hidden transition-all duration-700 hover:shadow-[0_60px_120px_rgba(0,0,0,0.1)] border-8 border-slate-50/50">

              {/* Window Header */}
              <div className="flex items-center justify-between px-10 py-7 border-b border-slate-100 bg-white/50 rounded-t-[38px] backdrop-blur-sm">
                <div className="flex items-center gap-5">
                  <div className="flex gap-2">
                    <div className="w-3.5 h-3.5 rounded-full bg-[#ff5f56] shadow-sm"></div>
                    <div className="w-3.5 h-3.5 rounded-full bg-[#ffbd2e] shadow-sm"></div>
                    <div className="w-3.5 h-3.5 rounded-full bg-[#27c93f] shadow-sm"></div>
                  </div>
                  <div className="h-5 w-px bg-slate-200 mx-2"></div>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-ping absolute"></div>
                      <div className="w-3 h-3 bg-green-500 rounded-full relative"></div>
                    </div>
                    <span className="text-[11px] font-black text-slate-500 uppercase tracking-[0.25em]">System Live</span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="hidden md:flex items-center bg-slate-100/50 rounded-full px-4 py-1.5 border border-slate-200/50">
                    <Search className="w-3.5 h-3.5 text-slate-400 mr-2" />
                    <div className="w-16 h-2 bg-slate-200 rounded-full"></div>
                  </div>
                  <Settings className="w-5 h-5 text-slate-300 hover:text-slate-500 transition-colors cursor-pointer" />
                </div>
              </div>

              {/* Feed Content Area */}
              <div className="p-8 space-y-8 h-[520px] overflow-hidden relative bg-gradient-to-b from-slate-50/50 to-white/50 rounded-b-[38px]">

                {/* Notice Card 1 - GST */}
                <div className="bg-white border border-slate-100 rounded-[35px] p-8 shadow-[0_15px_40px_rgba(0,0,0,0.03)] transition-all duration-700 hover:border-[#356C37]/40 hover:-translate-y-2 group/card relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                    <div className="w-2 h-2 bg-[#356C37] rounded-full animate-pulse"></div>
                  </div>

                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-5">
                      <div className="w-16 h-16 bg-gradient-to-br from-[#356C37] to-[#2d5c2f] rounded-2xl flex items-center justify-center shadow-xl shadow-[#356C37]/20 group-hover/card:scale-110 transition-transform">
                        <Shield className="w-8 h-8 text-white" />
                      </div>
                      <div>
                        <div className="text-[#1a1a1a] text-xl font-black group-hover/card:text-[#356C37] transition-colors tracking-tight">GST Intimation Found</div>
                        <div className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-1">Portal: GSTIN • 2m ago</div>
                      </div>
                    </div>
                    <div className="bg-[#356C37]/5 text-[#356C37] border border-[#356C37]/10 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
                      Urgent
                    </div>
                  </div>

                  <div className="bg-slate-50/80 rounded-[24px] p-6 border border-slate-100">
                    <div className="flex justify-between text-[11px] text-slate-500 mb-4 font-black uppercase tracking-widest">
                      <span>Response Status</span>
                      <span className="text-red-500 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        15 Days Left
                      </span>
                    </div>
                    <div className="h-3 w-full bg-slate-200/50 rounded-full overflow-hidden p-[2px]">
                      <div className="h-full w-4/5 bg-gradient-to-r from-[#356C37] to-[#86efac] rounded-full shadow-[0_0_15px_rgba(53,108,55,0.4)] relative">
                        <div className="absolute inset-0 bg-white/20 animate-shimmer"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notice Card 2 - WhatsApp Styled */}
                <div className="bg-white border border-slate-100 rounded-[35px] p-8 shadow-[0_15px_40px_rgba(0,0,0,0.03)] transition-all duration-700 hover:border-[#25D366]/40 hover:-translate-y-2">
                  <div className="flex items-center gap-5 mb-6">
                    <div className="w-12 h-12 bg-[#25D366]/10 rounded-2xl flex items-center justify-center shadow-sm border border-[#25D366]/20">
                      <MessageSquare className="w-6 h-6 text-[#25D366]" />
                    </div>
                    <div>
                      <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">WhatsApp Push</span>
                      <div className="text-sm font-black text-[#1a1a1a] tracking-tight">Encrypted Delivery Complete</div>
                    </div>
                  </div>
                  <div className="bg-[#25D366]/5 p-5 rounded-[22px] border border-[#25D366]/10 relative">
                    <div className="text-slate-700 text-[15px] leading-relaxed font-medium">
                      "New Income Tax intimation for PAN ABCDE1***F. Section 143(1) issued. Action required by 15th Mar."
                    </div>
                    <div className="flex justify-end mt-2">
                      <div className="flex gap-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#25D366]" />
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#25D366] -ml-2" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subtle Card 3 - Loading State */}
                <div className="bg-white/40 border border-slate-50 rounded-[35px] p-8 opacity-40">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-slate-100 rounded-2xl animate-pulse"></div>
                    <div className="space-y-2">
                      <div className="h-3 w-32 bg-slate-100 rounded-full animate-pulse"></div>
                      <div className="h-2 w-20 bg-slate-50 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>

                {/* Premium Bottom Fade */}
                <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-white via-white/90 to-transparent pointer-events-none"></div>
              </div>

              {/* Decorative Brand Accent */}
              <div className="absolute top-1/2 -right-4 w-12 h-24 bg-[#FFAC33]/20 blur-[30px] rounded-full"></div>
            </div>

            {/* Floating Trust Metric Card */}
            <div className="absolute -bottom-16 -right-8 lg:-right-16 bg-white rounded-2xl p-8 shadow-[0_30px_60px_rgba(0,0,0,0.1)] border border-slate-50 hidden xl:block animate-float">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-[#FFAC33]/10 rounded-2xl flex items-center justify-center shadow-inner">
                  <Zap className="w-8 h-8 text-[#FFAC33]" />
                </div>
                <div>
                  <div className="text-4xl font-black text-[#1a1a1a] tracking-tighter">99.9%</div>
                  <div className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Verified Uptime</div>
                </div>
              </div>
            </div>

            {/* Visual connecting elements */}
            <div className="absolute -z-10 -top-20 -right-20 w-80 h-80 bg-gradient-to-br from-[#356C37]/10 to-transparent rounded-full blur-3xl opacity-50"></div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.8; }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 8s ease-in-out infinite;
        }
        .animate-spin-slow {
          animation: spin 6s linear infinite;
        }
        .animate-shimmer {
          animation: shimmer 2s linear infinite;
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
      `}</style>
    </section >
  );
}
