import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface PhoneMockupProps {
  children: ReactNode;
  className?: string;
}

const PhoneMockup = ({ children, className = '' }: PhoneMockupProps) => {
  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ opacity: 0, scale: 0.9, rotateY: -15 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Phone Frame */}
      <div className="relative w-[280px] h-[560px] bg-black rounded-[3rem] p-2 shadow-phone">
        {/* Inner bezel */}
        <div className="absolute inset-2 bg-black rounded-[2.5rem]" />

        {/* Dynamic Island / Notch */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-full z-20" />

        {/* Screen */}
        <div className="relative w-full h-full bg-white rounded-[2.5rem] overflow-hidden">
          {/* Status Bar */}
          <div className="absolute top-0 left-0 right-0 h-12 px-6 flex items-end justify-between text-xs font-medium z-10 pb-1">
            <span className="text-black/80">9:41</span>
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4 text-black/80" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21c-4.5 0-8-2-8-4.5V7c0-2.5 3.5-4.5 8-4.5s8 2 8 4.5v9.5c0 2.5-3.5 4.5-8 4.5z" opacity="0.3" />
                <path d="M2 9h2v6H2zM20 9h2v6h-2z" />
              </svg>
              <svg className="w-4 h-4 text-black/80" fill="currentColor" viewBox="0 0 24 24">
                <path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z" />
              </svg>
              <div className="flex items-center gap-0.5">
                <div className="w-6 h-3 border border-black/80 rounded-sm flex items-center p-0.5">
                  <div className="w-full h-full bg-green-600 rounded-[1px]" />
                </div>
              </div>
            </div>
          </div>

          {/* Screen Content */}
          <div className="absolute inset-0 pt-12">
            {children}
          </div>
        </div>

        {/* Side Button */}
        <div className="absolute -right-1 top-28 w-1 h-12 bg-black rounded-l-sm" />
        <div className="absolute -left-1 top-24 w-1 h-6 bg-black rounded-r-sm" />
        <div className="absolute -left-1 top-36 w-1 h-10 bg-black rounded-r-sm" />
        <div className="absolute -left-1 top-48 w-1 h-10 bg-black rounded-r-sm" />
      </div>
    </motion.div>
  );
};

export default PhoneMockup;
