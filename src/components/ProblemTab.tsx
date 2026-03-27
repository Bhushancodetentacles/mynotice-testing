import { AlertTriangle, Clock, FileX, TrendingDown, ArrowRight, ShieldAlert } from 'lucide-react';

export default function Problem() {
  const problems = [
    {
      icon: FileX,
      title: 'Missed Notices',
      description: 'Tax notices get buried in government portals and you never know they exist until it\'s too late.',
      accent: 'border-l-[#FFAC33]'
    },
    {
      icon: Clock,
      title: 'Deadline Pressure',
      description: 'By the time you discover a notice, response deadlines have already passed, leaving no room for error.',
      accent: 'border-l-[#356C37]'
    },
    {
      icon: TrendingDown,
      title: 'Heavy Penalties',
      description: 'Late responses result in hefty fines, interest charges, and long-term compliance issues for your firm.',
      accent: 'border-l-[#FFAC33]'
    },
    {
      icon: AlertTriangle,
      title: 'Manual Monitoring',
      description: 'Logging into multiple portals daily is time-consuming, inefficient, and prone to human oversight.',
      accent: 'border-l-[#356C37]'
    }
  ];

  return (
    <section className="py-28 bg-gray-50 relative overflow-hidden ">
      <div className="absolute inset-0 bg-[radial-gradient(#c1c2c3_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40"></div>
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#356C37]/5 rounded-full blur-[120px] -z-10"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#FFAC33]/5 rounded-full blur-[120px] -z-10"></div>

      <div className="px-4 xl:px-0 relative z-10 container mx-auto px-4 lg:px-6">
        <div className="text-center mb-20">
          <div className="inline-flex items-center space-x-2 bg-[#356C37]/5 border border-[#356C37]/10 rounded-full px-5 py-2 mb-8 shadow-sm">
            <ShieldAlert className="w-4 h-4 text-[#356C37]" />
            <span className="text-xs font-black uppercase tracking-[0.3em] text-[#356C37]">The Problem </span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1a1a1a] mb-8 tracking-tight leading-[1.1]">
            One missed notice can cost you <br /> <span className="text-red-500">thousands</span>
          </h2>
          <p className="text-md md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
            Every year, thousands of businesses face penalties and legal complications simply because they missed a tax notice. Don't let this happen to you.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ">
          {problems.map((problem, index) => (
            <div
              key={index}
              className={`group relative bg-white border border-slate-100 p-4 md:p-6 rounded-[32px] shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col items-start border-l-4 ${problem.accent}`}
            >
              <div className="p-4 bg-slate-50 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-500">
                <problem.icon className="w-8 h-8 text-[#1a1a1a]" />
              </div>
              <h3 className="text-2xl font-bold text-[#1a1a1a] mb-4">{problem.title}</h3>
              <p className="text-slate-500 text-lg leading-relaxed">{problem.description}</p>

              {/* Decorative element */}
              <div className="absolute top-8 right-8 text-slate-100 font-black text-6xl select-none group-hover:text-slate-200 transition-colors duration-500">
                0{index + 1}
              </div>
            </div>
          ))}
        </div>

        {/* <div className="mt-16 mx-auto">
          <div className="relative">

            <div className="relative bg-white border border-slate-100 rounded-[40px] p-6 lg:p-8 overflow-hidden flex flex-col md:flex-row items-center gap-12 shadow-lg">
              <div className="w-24 h-24 md:w-32 md:h-32 bg-[#FFAC33]/10 rounded-full flex items-center justify-center flex-shrink-0 animate-pulse">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-[#FFAC33]/20 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-10 h-10 md:w-12 md:h-12 text-[#FFAC33]" />
                </div>
              </div>

              <div className="text-center md:text-left flex-1">
                <div className="text-[#FFAC33] font-bold text-sm uppercase tracking-widest mb-4">Financial Alert</div>
                <h3 className="text-3xl md:text-4xl font-extrabold text-[#1a1a1a] mb-6">The High Cost of Inaction</h3>
                <p className="text-slate-600 text-lg md:text-xl leading-relaxed mb-8">
                  A single missed GST or Income Tax notice can result in penalties ranging from
                  <span className="text-[#1a1a1a] font-bold mx-1 border-b-2 border-[#FFAC33]">₹10,000 to ₹1,00,000</span> or more,
                  excluding interest charges and potential license suspension.
                </p>
                <button className="inline-flex items-center space-x-2 text-[#356C37] font-bold text-lg hover:space-x-4 transition-all group">
                  <span>Secure your business today</span>
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
        </div> */}
      </div>
    </section>
  );
}
