import { Bell, FileText, Lock, Mail, MessageSquare, Shield, Smartphone, Zap, CheckCircle2 } from 'lucide-react';

export default function Features() {
  const features = [
    {
      icon: Bell,
      title: 'Real-Time Monitoring',
      description: 'Automatic 24/7 tracking of GST and Income Tax portals with minimum downtime.',
      color: 'bg-[#356C37]/10',
      iconColor: 'text-[#356C37]'
    },
    {
      icon: Mail,
      title: 'Email Alerts',
      description: 'Detailed notifications sent instantly to your inbox the moment a notice is issued.',
      color: 'bg-[#FFAC33]/10',
      iconColor: 'text-[#FFAC33]'
    },
    {
      icon: MessageSquare,
      title: 'WhatsApp Updates',
      description: 'Get critical alerts on WhatsApp for instant access and faster response times.',
      color: 'bg-[#356C37]/10',
      iconColor: 'text-[#356C37]'
    },
    {
      icon: FileText,
      title: 'Notice Details',
      description: 'Complete information including notice type, response deadlines, and exact required actions.',
      color: 'bg-[#FFAC33]/10',
      iconColor: 'text-[#FFAC33]'
    },
    {
      icon: Shield,
      title: 'Secure & Compliant',
      description: 'Bank-grade 256-bit encryption for all your sensitive tax and business information.',
      color: 'bg-[#356C37]/10',
      iconColor: 'text-[#356C37]'
    },
    {
      icon: Smartphone,
      title: 'Mobile Friendly',
      description: 'Access your compliance dashboard and alerts on any device, anywhere in the world.',
      color: 'bg-[#FFAC33]/10',
      iconColor: 'text-[#FFAC33]'
    },
    {
      icon: Zap,
      title: 'Instant Notifications',
      description: 'Proprietary technology ensures minimum delay between official portal updates and your alerts.',
      color: 'bg-[#356C37]/10',
      iconColor: 'text-[#356C37]'
    },
    {
      icon: Lock,
      title: 'Data Privacy',
      description: 'Your PAN and GSTIN data is fully isolated, encrypted, and strictly never shared with third parties.',
      color: 'bg-[#FFAC33]/10',
      iconColor: 'text-[#FFAC33]'
    }
  ];

  return (
    <section id="features" className="py-24 bg-gray-50 relative overflow-hidden">
      {/* Background Ornaments */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -left-20 w-80 h-80 bg-[#356C37]/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-[#FFAC33]/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center space-x-2 bg-[#356C37]/5 border border-[#356C37]/10 rounded-full px-5 py-2 mb-8 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-[#356C37]" />
            <span className="text-xs font-heading font-black uppercase tracking-[0.3em] text-[#356C37]">Core Capabilities</span>
          </div>
          <h2 className="text-2xl md:text-5xl font-bold text-[#1a1a1a] mb-8 tracking-tight leading-[1.1]">
            Powerful Features
          </h2>
          <p className="text-md md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
            Every tool you need to stay ahead of tax compliance deadlines,
            built with speed and security at its core.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 ">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group bg-white rounded-[32px] p-8 border border-slate-100 hover:border-[#356C37]/20 hover:shadow-[0_20px_50px_rgba(0,0,0,0.04)] transition-all duration-500 flex flex-col items-start hover:-translate-y-2"
            >
              <div className={`w-16 h-16 ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500`}>
                <feature.icon className={`w-8 h-8 ${feature.iconColor}`} />
              </div>
              <h3 className="text-xl font-bold text-[#1a1a1a] mb-4 group-hover:text-[#356C37] transition-colors">
                {feature.title}
              </h3>
              <p className="text-slate-500 leading-relaxed font-medium">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
