import { useState } from 'react';
import { ChevronDown, HelpCircle, MessageCircle, Mail, Search } from 'lucide-react';

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState('');

  const faqs = [
    {
      category: 'General',
      question: 'How does My Notice Alert work?',
      answer: 'My Notice Alert is an automated monitoring platform that tracks GST and Income Tax portals for notices issued against your PAN or GSTIN and alerts you so you can take timely action.'
    },
    {
      category: 'General',
      question: 'Why should I subscribe to My Notice Alert?',
      answer: 'Tax notices cannot be predicted — you may not know when or if one will be issued. As the saying goes, “Prevention is better than cure.” Timely awareness is the first step toward prevention.'
    },
    {
      category: 'General',
      question: 'Can you prevent penalties or tax notices?',
      answer: 'No. We cannot prevent the issuance of notices or penalties. The service ensures timely awareness so you can take appropriate action within deadlines.'
    },
    {
      category: 'General',
      question: 'Who is responsible for taking action on notices?',
      answer: 'Subscribers remain responsible for reviewing alerts and taking appropriate compliance action within statutory timelines.'
    },
    {
      category: 'General',
      question: 'Does My Notice Alert assure a favourable outcome of a tax notice?',
      answer: 'Tax notices are issued solely by the respective government authorities. The final outcome depends on the nature of the notice, the facts involved, supporting documentation, and the applicable provisions of law and merits of the cases. My Notice Alert focuses on ensuring timely awareness of notices and, where selected, offers consulting, reply drafting, and filing assistance based on the information provided by the user. Prompt awareness and structured response support can help users address notices in an informed and timely manner; however, the final decision in any proceeding remains with the concerned authority.'
    },
    {
      category: 'Plans & Usage',
      question: 'Can I monitor multiple GSTINs?',
      answer: 'Yes. Multiple GSTINs under one PAN can be added. Additional charges may apply as per your selected plan.'
    },
    {
      category: 'Plans & Usage',
      question: 'What is included in Tax Notice Support?',
      answer: 'Tax Notice Support includes consulting, reply drafting, and filing assistance for existing notices, based on the documents and information provided by the user.'
    },
    {
      category: 'Plans & Usage',
      question: 'Do you provide help with responding to notices?',
      answer: 'Yes. “Tax Notice Support” service is available for users who require assistance with existing notices. Under this service, experienced tax professionals and consultants review the notice, explain the issue, and guide you on the appropriate next steps. It includes consulting, reply drafting, and filing assistance based on the documents and information provided by the user.'
    },
    {
      category: 'Security & Privacy',
      question: 'Is my data secure?',
      answer: 'Absolutely. We use bank-grade 256-bit encryption to protect your information. Your PAN and GSTIN data is stored securely and never shared with third parties.'
    },
    {
      category: 'Security & Privacy',
      question: 'Do you store my GST and Income Tax credentials?',
      answer: 'Yes. Credentials are securely stored in encrypted form and are used solely for automated monitoring purposes. Access is restricted and protected by security controls.'
    },
    {
      category: 'Security & Privacy',
      question: 'How long do you keep my data?',
      answer: 'We retain your information for as long as your account is active. After account closure, we delete personal data within 30 days, though we may retain certain records for legal compliance purposes.'
    },
    {
      category: 'Technical',
      question: 'Why are portal credentials required?',
      answer: 'Credentials are necessary to access your GST and Income Tax portals to check whether any notices have been issued. Without valid access, monitoring and alert services cannot function.'
    },
    {
      category: 'Technical',
      question: 'What if I change my Income Tax or GST portal password?',
      answer: 'You must update your credentials to My Notice Alert Team. Monitoring may pause until valid credentials are provided. Our team will assist you for credentials updating process.'
    },
    {
      category: 'Technical',
      question: 'Do you change, modify, or file anything on the portal automatically?',
      answer: 'No. Monitoring does not alter or modify any data on government portals. Filing, replying, or submission activities are performed only if separately authorized by you.'
    },
    {
      category: 'Technical',
      question: 'What happens if the government portal is down?',
      answer: 'If a government portal is temporarily unavailable, monitoring may be delayed until access is restored.'
    }
  ];

  const categories = ['All', 'General', 'Plans & Usage', 'Security & Privacy', 'Technical'];
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = activeCategory === 'All' || faq.category === activeCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      {/* Header Section */}
      <div className="bg-[#356C37] py-16">
        <div className="container mx-auto px-6 text-center">
          <div className="inline-flex items-center space-x-2 bg-white/10 rounded-full px-5 py-2 mb-6">
            <HelpCircle className="w-4 h-4 text-white" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-white/90">Help Center</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Everything you need to know about My Notice Alert
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12 max-w-4xl">
        {/* Search Bar */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search for answers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#356C37]/20 focus:border-[#356C37] transition-all shadow-sm"
          />
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeCategory === category
                ? 'bg-[#356C37] text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => (
              <div
                key={index}
                className={`bg-white rounded-2xl overflow-hidden border transition-all duration-300 ${openIndex === index ? 'border-[#356C37]/20 shadow-lg' : 'border-slate-200 hover:border-slate-300'
                  }`}
              >
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#356C37] bg-[#356C37]/10 px-2 py-1 rounded">
                      {faq.category}
                    </span>
                    <span className={`font-semibold ${openIndex === index ? 'text-[#356C37]' : 'text-slate-800'}`}>
                      {faq.question}
                    </span>
                  </div>
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all ${openIndex === index ? 'bg-[#356C37]' : 'bg-slate-100'
                    }`}>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${openIndex === index ? 'text-white rotate-180' : 'text-slate-500'
                      }`} />
                  </div>
                </button>
                <div className={`overflow-hidden transition-all duration-300 ${openIndex === index ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
                  }`}>
                  <div className="px-6 pb-5">
                    <div className="pt-2 border-t border-slate-100">
                      <p className="text-slate-600 leading-relaxed pt-4">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">No questions found matching your search.</p>
            </div>
          )}
        </div>

        {/* Contact Support Section */}
        <div className="mt-12 bg-gradient-to-r from-[#356C37]/5 to-[#FFAC33]/5 rounded-3xl p-8 border border-[#356C37]/10">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-slate-900 mb-3">
              Still have questions?
            </h3>
            <p className="text-slate-600 mb-6 max-w-lg mx-auto">
              Can't find the answer you're looking for? Our support team is here to help you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:info@mynoticealert.com"
                className="inline-flex items-center justify-center gap-2 bg-[#356C37] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#2d5c2f] transition-colors"
              >
                <Mail className="w-4 h-4" />
                Email Support
              </a>

            </div>
            <div className="mt-6 text-sm text-slate-500">
              Support Hours: Monday - Saturday, 10 AM - 7 PM IST
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
