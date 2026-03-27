import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { UserPlus, Search, Bell, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Feature } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    number: '01',
    icon: UserPlus,
    title: 'Sign up',
    description: 'Create your account quickly and securely. Add your PAN and GSTIN details with complete data protection.',
    features: [
      'Quick & simple onboarding',
      'Secure data encryption',
      'Data privacy assured'
    ],
    color: 'from-green-500 to-green-600',
  },
  {
    number: '02',
    icon: Search,
    title: 'Monitor',
    description: 'Our Notice monitor GST and Income Tax portals so you don\'t have to, ensuring no notice goes unnoticed.',
    features: [
      'Automated portal checks',
      'Real-time monitoring',
      'PAN/GSTIN matching'
    ],
    color: 'from-amber-500 to-amber-600',
  },
  {
    number: '03',
    icon: Bell,
    title: 'Instant Alerts',
    description:
      'Receive alerts via Email and WhatsApp. Never miss a deadline or important notice again',
    features: [
      'Instant Notifications',
      'Early Deadline Warning',
      'Direct Notice Access'
    ],
    color: 'from-green-500 to-green-600',
  },
];

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Heading animation
      gsap.fromTo(
        '.hiw-heading',
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // Steps animation
      gsap.fromTo(
        '.hiw-step',
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.2,
          scrollTrigger: {
            trigger: '.hiw-steps',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // Connector line animation
      gsap.fromTo(
        '.hiw-connector',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.hiw-steps',
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative py-20 lg:py-28 bg-gradient-to-b from-white to-[#356C37]/5 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="hiw-heading text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 bg-[#356C37]/5 border border-[#356C37]/10 rounded-full px-5 py-2 mb-8 shadow-sm">
            <span className="text-xs font-black uppercase tracking-[0.3em] text-[#356C37]">How It Works</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1a1a1a] mb-6 md:whitespace-nowrap">
            Three simple steps to <span className="text-[#356C37]">peace of mind</span>
          </h2>
          <p className="text-lg text-slate-500">
            Start receiving tax notice alerts in minutes. No technical knowledge required.
          </p>
        </div>

        {/* Steps */}
        <div className="hiw-steps relative">
          {/* Connector Line (Desktop) */}
          <div className="hidden lg:block absolute top-24 left-[16%] right-[16%] h-0.5 bg-[#356C37]/20">
            <div className="hiw-connector absolute inset-0 bg-gradient-to-r from-[#356C37] via-[#FFAC33] to-[#356C37] origin-left" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {steps.map((step, index) => (
              <div
                key={index}
                className="hiw-step relative"
              >
                <div className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 p-8 border border-slate-100 hover:border-[#356C37]/20 hover:-translate-y-2 h-full">
                  {/* Number Badge */}
                  <div className="relative mb-8">
                    <div
                      className={`w-16 h-16 bg-gradient-to-br ${step.color} rounded-2xl flex items-center justify-center shadow-lg`}
                    >
                      <step.icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#1a1a1a] rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">
                        {step.number}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold text-[#1a1a1a] mb-3">
                    {step.title}
                  </h3>
                  <p className="text-slate-500 leading-relaxed mb-4">
                    {step.description}
                  </p>

                  {/* Features list */}
                  {step.features && (
                    <ul className="space-y-2">
                      {step.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start text-sm text-slate-600">
                          <span className="text-[#356C37] mr-2">•</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <Link to="/checkout">
            <button
              // onClick={() =>
              //   document
              //     .getElementById('features')
              //     ?.scrollIntoView({ behavior: 'smooth' })
              // }
              className="inline-flex items-center gap-2 bg-[#356C37] text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-[#2d5c2f] transition-all duration-300 shadow-xl shadow-[#356C37]/20 hover:shadow-[#356C37]/30 hover:-translate-y-0.5 group"
            >
              Setup takes only a few minutes. Protection runs all year
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform shrink-0" />
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
