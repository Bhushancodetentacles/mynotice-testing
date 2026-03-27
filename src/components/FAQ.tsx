import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, ArrowRight, Mail } from 'lucide-react';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const landingPageFaqs = [
    {
      question: 'How does My Notice Alert work?',
      answer: 'My Notice Alert is an automated monitoring platform that tracks GST and Income Tax portals for notices issued against your PAN or GSTIN and alerts you so you can take timely action.'
    },
    {
      question: 'Is my data secure?',
      answer: 'Absolutely. We use bank-grade 256-bit encryption to protect your information. Your PAN and GSTIN data is stored securely and never shared with third parties.'
    },
    {
      question: 'Why are portal credentials required?',
      answer: 'Credentials are necessary to access your GST and Income Tax portals to check whether any notices have been issued. Without valid access, monitoring and alert services cannot function.'
    },
    {
      question: 'Do you provide help with responding to notices?',
      answer: 'Yes. “Tax Notice Support” service is available for users who require assistance with existing notices. Experienced tax professionals review the notice, explain the issue, and guide you on the next steps.'
    }
  ];

  return (
    <section className="py-16 md:py-20 bg-white" id="faq">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        {/* Section Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-[#356C37]/5 rounded-full px-4 py-1.5 mb-4">
            <HelpCircle className="w-4 h-4 text-[#356C37]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#356C37]">FAQ</span>
          </div>
          <h2 className="text-2xl md:text-5xl font-bold text-[#1a1a1a] mb-8 tracking-tight leading-[1.1]">
            Frequently Asked Questions
          </h2>
          <p className="text-md md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Quick answers to common questions. Need more details? Visit our full FAQ page.
          </p>
        </div>

        {/* Compact FAQ Items */}
        <div className="space-y-3">
          {landingPageFaqs.map((faq, index) => (
            <div
              key={index}
              className={`border rounded-xl transition-all duration-200 ${openIndex === index
                ? 'bg-slate-50 border-[#356C37]/20'
                : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-5 py-4 flex items-center justify-between text-left"
              >
                <span className={`font-medium text-sm md:text-base pr-4 ${openIndex === index ? 'text-[#356C37]' : 'text-slate-800'
                  }`}>
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 flex-shrink-0 text-slate-400 transition-transform duration-200 ${openIndex === index ? 'rotate-180 text-[#356C37]' : ''
                    }`}
                />
              </button>
              <div
                className={`overflow-hidden transition-all duration-200 ${openIndex === index ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'
                  }`}
              >
                <div className="px-5 pb-4">
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All & Contact Row */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-slate-50 rounded-xl border border-slate-200">
          <div className="text-center sm:text-left">
            <p className="text-slate-900 font-medium text-sm">Have more questions?</p>
            <p className="text-slate-500 text-xs">Browse all FAQs or contact our support team</p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="mailto:info@mynoticealert.com"
              className="flex items-center gap-2 text-slate-600 hover:text-[#356C37] transition-colors text-sm font-medium"
            >
              <Mail className="w-4 h-4" />
              <span>Email Us</span>
            </a>
            <Link
              to="/faq"
              className="inline-flex items-center gap-2 bg-[#356C37] hover:bg-[#2d5c2f] text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200 hover:-translate-y-0.5"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
