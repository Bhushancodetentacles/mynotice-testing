import { UserPlus, Zap, ArrowRight, ShieldCheck, Cpu, Search, BellRing } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      icon: UserPlus,
      title: 'Quick Registration',
      description: 'Sign up in under 60 seconds. Just enter your basic business details and PAN/GSTIN to begin.',
      color: 'from-[#356C37] to-[#2d5c2f]',
      iconBg: 'bg-[#356C37]/10',
      iconColor: 'text-[#356C37]'
    },
    {
      icon: Cpu,
      title: 'AI Portal Sync',
      description: 'Our proprietary AI bots securely connect to the GST and Income Tax portals to start 24/7 monitoring.',
      color: 'from-[#FFAC33] to-[#e6951f]',
      iconBg: 'bg-[#FFAC33]/10',
      iconColor: 'text-[#FFAC33]'
    },
    {
      icon: Search,
      title: 'Real-time Detection',
      description: 'The moment a notice is issued, our system detects, captures, and categorizes it immediately.',
      color: 'from-[#356C37] to-[#2d5c2f]',
      iconBg: 'bg-[#356C37]/10',
      iconColor: 'text-[#356C37]'
    },
    {
      icon: BellRing,
      title: 'Instant Action Alert',
      description: 'Receive a high-priority alert on WhatsApp and Email with the full PDF and an AI-generated summary.',
      color: 'from-[#FFAC33] to-[#e6951f]',
      iconBg: 'bg-[#FFAC33]/10',
      iconColor: 'text-[#FFAC33]'
    }
  ];

  return (
    <section id="how-it-works" className="py-32 bg-white relative overflow-hidden">
      {/* Visual Depth Background */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#356C37]/5 rounded-full blur-[120px] -z-0"></div>
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#FFAC33]/5 rounded-full blur-[120px] -z-0"></div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center space-x-2 bg-[#356C37]/5 border border-[#356C37]/10 rounded-full px-5 py-2 mb-8 shadow-sm">
            <Zap className="w-4 h-4 text-[#356C37]" />
            <span className="text-xs font-black uppercase tracking-[0.3em] text-[#356C37]">The Implementation</span>
          </div>
          <h2 className="text-2xl md:text-5xl font-bold text-[#1a1a1a] mb-8 tracking-tight leading-[1.1]">
            How We Secure Your
            Tax Compliance
          </h2>
          <p className="text-md md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
            A seamless, automated workflow designed to keep you compliant
            with zero effort and maximum reliability.
          </p>
        </div>

        <div className="relative">
          {/* Central Connecting Path (Desktop) */}
          <div className="hidden lg:block absolute top-[60px] left-0 w-full h-1 bg-gradient-to-r from-transparent via-slate-100 to-transparent z-0"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16 relative z-10">
            {steps.map((step, index) => (
              <div key={index} className="flex flex-col items-center group relative text-center">
                {/* Step Number Badge */}
                <div className="mb-10 relative">
                  <div className={`w-32 h-32 rounded-[40px] bg-white border border-slate-100 shadow-[0_20px_40px_rgba(0,0,0,0.06)] flex items-center justify-center transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-[0_40px_60px_rgba(0,0,0,0.1)] group-hover:border-[#356C37]/30 relative z-20`}>
                    <step.icon className={`w-12 h-12 ${step.iconColor}`} />
                  </div>

                  {/* Decorative Glow */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-0 group-hover:opacity-10 blur-2xl transition-opacity duration-500 rounded-full`}></div>

                  {/* Floating Step Number */}
                  <div className={`absolute -top-4 -right-4 w-12 h-12 bg-gradient-to-br ${step.color} text-white rounded-2xl flex items-center justify-center text-lg font-black shadow-lg z-30 transform group-hover:rotate-6 transition-transform`}>
                    0{index + 1}
                  </div>
                </div>

                <div className="space-y-4 px-4 overflow-visible">
                  <h3 className="text-2xl font-black text-[#1a1a1a] tracking-tight group-hover:text-[#356C37] transition-colors">
                    {step.title}
                  </h3>
                  <div className="w-12 h-1 bg-[#356C37]/10 mx-auto rounded-full group-hover:w-20 group-hover:bg-[#356C37]/30 transition-all duration-500"></div>
                  <p className="text-slate-500 text-lg leading-relaxed font-medium pt-2">
                    {step.description}
                  </p>
                </div>

                {/* Vertical Connector (Mobile/Tablet) */}
                {index < steps.length - 1 && (
                  <div className="lg:hidden w-px h-16 bg-gradient-to-b from-slate-200 to-transparent my-8"></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* High-Fidelity Call-to-Action Card */}
        <div className="mt-20">
          <div className="relative bg-[#356C37]/5 rounded-[48px] p-6 lg:p-8 overflow-hidden group border border-slate-100 shadow-[0_40px_80px_rgba(0,0,0,0.03)] hover:shadow-[0_50px_100px_rgba(0,0,0,0.06)] transition-all duration-700">
            {/* Background Decorative Effects */}
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#356C37]/5 rounded-full blur-[80px] -z-0 translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-[#FFAC33]/5 rounded-full blur-[80px] -z-0 -translate-x-1/2 translate-y-1/2"></div>

            <div className="flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
              <div className="text-center lg:text-left space-y-4">
                <div className="inline-flex items-center space-x-3 bg-[#356C37]/10 border border-[#356C37]/20 rounded-xl px-4 py-1.5">
                  <ShieldCheck className="w-5 h-5 text-[#356C37]" />
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-[#356C37]">Ready to Automate?</span>
                </div>
                <div>
                  <h3 className="text-3xl md:text-4xl font-bold text-[#1a1a1a] tracking-tight leading-[1.2] mb-4">
                    Stop worrying about compliance risks.
                  </h3>
                  <p className=" text-slate-500 font-medium max-w-lg leading-relaxed">
                    Join over 1,000 businesses relying on our automated system. Setup in under 2 minutes. No credit card required.
                  </p>
                </div>
              </div>

              <div className="flex-shrink-0">
                <button className="bg-[#356C37] hover:bg-[#2d5c2f] text-white px-8 py-4 rounded-xl font-black text-lg transition-all duration-300 shadow-[0_15px_30px_rgba(53,108,55,0.2)] hover:shadow-[0_20px_50px_rgba(53,108,55,0.35)] hover:-translate-y-1.5 flex items-center justify-center gap-3">
                  <span>Get Started</span>
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
