import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';

export default function Contact() {
  const contactInfo = [
    {
      icon: Mail,
      label: 'Email',
      value: 'info@mynoticealert.com',
      href: 'mailto:info@mynoticealert.com',
      color: 'bg-[#356C37]/10',
      iconColor: 'text-[#356C37]'
    },
    {
      icon: Phone,
      label: 'Phone',
      value: '+91 98765 43210',
      href: 'tel:+919876543210',
      color: 'bg-[#FFAC33]/10',
      iconColor: 'text-[#FFAC33]'
    },
    {
      icon: MapPin,
      label: 'Address',
      value: 'Hadapsar, Pune – 411028, Maharashtra, India',
      color: 'bg-[#356C37]/10',
      iconColor: 'text-[#356C37]'
    },
    {
      icon: Clock,
      label: 'Support Hours',
      value: 'Mon - Sat: 10:00 AM – 7:00 PM IST',
      color: 'bg-[#FFAC33]/10',
      iconColor: 'text-[#FFAC33]'
    }
  ];

  return (
    <section id="contact" className="py-24 bg-white relative overflow-hidden">
      {/* Background Ornaments */}
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-[#356C37]/5 rounded-full blur-[120px] -z-0"></div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center space-x-2 bg-[#356C37]/5 border border-[#356C37]/10 rounded-full px-5 py-2 mb-8 shadow-sm">
            <Mail className="w-4 h-4 text-[#356C37]" />
            <span className="text-xs font-black uppercase tracking-[0.3em] text-[#356C37]">Get in Touch</span>
          </div>
          <h2 className="text-2xl md:text-5xl font-bold text-[#1a1a1a] mb-8 tracking-tight leading-[1.1]">
            We're Here to Support You
          </h2>
          <p className="text-md md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
            Have questions about our monitoring system or need dedicated compliance support?
            Our team is always ready to help.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
          <div>
            <h3 className="text-3xl font-bold text-[#1a1a1a] mb-10 tracking-tight">Contact Information</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-8">
              {contactInfo.map((info, index) => (
                <div key={index} className="flex items-start gap-6 group bg-gray-50 rounded-2xl p-5 border border-gray-100">
                  <div className={`flex-shrink-0 w-16 h-16 ${info.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-sm border border-transparent group-hover:border-slate-100`}>
                    <info.icon className={`w-7 h-7 ${info.iconColor}`} />
                  </div>
                  <div>
                    <div className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">{info.label}</div>
                    {info.href ? (
                      <a href={info.href} className="text-xl font-bold text-[#1a1a1a] hover:text-[#356C37] transition-colors leading-tight">
                        {info.value}
                      </a>
                    ) : (
                      <p className="text-xl font-bold text-[#1a1a1a] leading-tight max-w-xs">{info.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 rounded-[48px] p-8 md:p-12 border border-slate-100 shadow-sm relative overflow-hidden group">
            <h3 className="text-3xl font-bold text-[#1a1a1a] mb-8 tracking-tight">Send us a Message</h3>

            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-black text-slate-500 uppercase tracking-[0.1em] mb-3 ml-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#356C37]/20 focus:border-[#356C37] transition-all duration-300 font-medium placeholder:text-slate-300"
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-black text-slate-500 uppercase tracking-[0.1em] mb-3 ml-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#356C37]/20 focus:border-[#356C37] transition-all duration-300 font-medium placeholder:text-slate-300"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-black text-slate-500 uppercase tracking-[0.1em] mb-3 ml-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#356C37]/20 focus:border-[#356C37] transition-all duration-300 font-medium placeholder:text-slate-300"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-black text-slate-500 uppercase tracking-[0.1em] mb-3 ml-1">
                  How can we help?
                </label>
                <textarea
                  id="message"
                  rows={4}
                  className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#356C37]/20 focus:border-[#356C37] transition-all duration-300 font-medium placeholder:text-slate-300 resize-none"
                  placeholder="Tell us about your requirements..."
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-[#356C37] hover:bg-[#2d5c2f] text-white py-5 rounded-2xl font-black text-lg transition-all duration-300 shadow-xl shadow-[#356C37]/20 hover:shadow-2xl hover:-translate-y-1 flex items-center justify-center gap-3"
              >
                <span>Send Message</span>
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
