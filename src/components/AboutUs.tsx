import { Target, Users, ShieldCheck, TrendingUp } from 'lucide-react';

export default function AboutUs() {
  const values = [
    {
      icon: TrendingUp,
      title: 'End-to-End Solution',
      description: 'A start-to-end tax notice solution — from continuous monitoring to informed response.',
      color: 'bg-[#356C37]/10',
      iconColor: 'text-[#356C37]'
    },
    {
      icon: Target,
      title: 'Automated Tracking',
      description: 'The system tracks GST and Income Tax portals and alerts you when a notice is issued, ensuring timely awareness before deadlines are missed.',
      color: 'bg-[#FFAC33]/10',
      iconColor: 'text-[#FFAC33]'
    },
    {
      icon: ShieldCheck,
      title: 'Expert Support',
      description: 'Consulting, reply drafting, and filing support complete the process, enabling appropriate and timely action once a notice is received.',
      color: 'bg-[#356C37]/10',
      iconColor: 'text-[#356C37]'
    }
  ];

  return (
    <section className="py-20 bg-white relative overflow-hidden" id="about-us">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#356C37]/5 rounded-full blur-[120px] -z-0"></div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center space-x-2 bg-[#356C37]/5 border border-[#356C37]/10 rounded-full px-5 py-2 mb-8 shadow-sm">
            <Users className="w-4 h-4 text-[#356C37]" />
            <span className="text-xs font-black uppercase tracking-[0.3em] text-[#356C37]">Our Story</span>
          </div>
          <h2 className="text-2xl md:text-5xl font-bold text-[#1a1a1a] mb-8 tracking-tight leading-[1.1]">
            Trusted Compliance Partner
            for Indian Businesses
          </h2>
          <p className="text-md md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
            We give you early visibility of tax notices—before they become risks.          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
          <div className="relative">
            <div className="bg-slate-50 rounded-[48px] p-10 md:p-16 border border-slate-100 relative z-10">
              <h3 className="text-3xl font-black text-[#1a1a1a] mb-8 leading-tight">
                Why We Built My Notice Alert
              </h3>
              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                Tax notices cannot be predicted — no one knows who will receive one or when it will arrive. But the moment it is issued, you should be the first to know. Only then can the right action be taken in time.
              </p>
              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                Every year, we saw businesses face unnecessary penalties — not because they ignored compliance, but because a tax notice was missed.
              </p>
              <p className="text-lg text-[#356C37] mb-10 font-black leading-relaxed">
                My Notice Alert was built to eliminate that risk.
              </p>

              {/* <div className="pt-10 border-t border-slate-200">
                <h4 className="text-xs font-black uppercase tracking-[0.3em] text-[#356C37] mb-6">Service Pricing</h4>
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex justify-between items-center p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <span className="font-bold text-slate-700">GST Monitoring</span>
                    <span className="text-[#356C37] font-black">₹499/-</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <span className="font-bold text-slate-700">Income Tax Monitoring</span>
                    <span className="text-[#356C37] font-black">₹499/-</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-[#356C37] rounded-2xl shadow-lg shadow-[#356C37]/20">
                    <span className="font-bold text-white">GST + Income Tax Combo</span>
                    <span className="text-white font-black">₹799/-</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <span className="font-bold text-slate-700">Tax Notice Support</span>
                    <span className="text-[#FFAC33] font-black">₹1000/-</span>
                  </div>
                </div>
              </div> */}
            </div>

            {/* Decorative element */}
            <div className="absolute -bottom-6 -right-6 w-full h-full border-2 border-dashed border-slate-200 rounded-[48px] -z-0"></div>
          </div>

          <div className="space-y-8">
            {values.map((value, index) => (
              <div key={index} className="flex items-start gap-6 group">
                <div className={`flex-shrink-0 w-16 h-16 ${value.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-sm border border-transparent group-hover:border-slate-100`}>
                  <value.icon className={`w-8 h-8 ${value.iconColor}`} />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-[#1a1a1a] mb-2 group-hover:text-[#356C37] transition-colors">{value.title}</h4>
                  <p className="text-slate-500 text-lg leading-relaxed font-medium">
                    {value.description}
                  </p>
                </div>
              </div>
            ))}

          </div>
        </div>
      </div>
    </section>
  );
}
