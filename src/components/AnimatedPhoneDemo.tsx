import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { ShieldCheck, Bell, FileText, AlertCircle, MessageSquare, Mail, CheckCircle, Clock, Zap, TrendingUp } from 'lucide-react';

export default function AnimatedPhoneDemo() {
  const [step, setStep] = useState(0);
  const [key, setKey] = useState(0);

  // Auto-play animation sequence
  useEffect(() => {
    const sequence = [
      0,  // Phone appears
      1,  // Header slides in
      2,  // First notification (GST)
      3,  // Second notification (Income Tax)
      4,  // WhatsApp notification
      5,  // Email notification
      6,  // Stats appear
      7,  // Floating badges
    ];

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < sequence.length) {
        setStep(sequence[currentIndex]);
        currentIndex++;
      } else {
        // Reset after showing all
        setTimeout(() => {
          setStep(0);
          setKey(prev => prev + 1);
          currentIndex = 0;
        }, 3000);
      }
    }, 800);

    return () => clearInterval(interval);
  }, [key]);

  const phoneVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.9 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }
    }
  };

  const slideInRight = {
    hidden: { opacity: 0, x: 50 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }
    }
  };

  const popIn = {
    hidden: { opacity: 0, scale: 0.8, y: 20 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0,
      transition: { duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }
    }
  };

  const fadeIn = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.4 } }
  };

  return (
    <div className="relative mx-auto max-w-[380px]" key={key}>
      {/* Decorative Elements */}
      <motion.div 
        className="absolute -top-8 -right-8 w-32 h-32 bg-[#356C37]/20 rounded-full blur-3xl"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div 
        className="absolute -bottom-8 -left-8 w-40 h-40 bg-[#FFAC33]/20 rounded-full blur-3xl"
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, delay: 1 }}
      />

      {/* Phone Frame */}
      <motion.div
        variants={phoneVariants}
        initial="hidden"
        animate={step >= 0 ? "visible" : "hidden"}
        className="relative bg-slate-900 rounded-[44px] p-3 shadow-2xl"
      >
        {/* Phone Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-7 bg-slate-900 rounded-b-2xl z-20"></div>
        
        {/* Power Button */}
        <div className="absolute -right-1 top-24 w-1 h-12 bg-slate-800 rounded-r-lg"></div>
        
        {/* Volume Buttons */}
        <div className="absolute -left-1 top-20 w-1 h-8 bg-slate-800 rounded-l-lg"></div>
        <div className="absolute -left-1 top-32 w-1 h-8 bg-slate-800 rounded-l-lg"></div>

        {/* Screen */}
        <div className="bg-white rounded-[36px] overflow-hidden relative">
          {/* Status Bar */}
          <motion.div 
            className="bg-[#356C37] pt-10 pb-3 px-5 flex items-center justify-between"
            initial={{ opacity: 0 }}
            animate={step >= 0 ? { opacity: 1 } : {}}
          >
            <span className="text-white text-xs font-semibold">9:41</span>
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"/></svg>
              <div className="w-6 h-3 border border-white/40 rounded-sm relative ml-1">
                <motion.div 
                  className="absolute inset-0.5 bg-white rounded-sm"
                  initial={{ width: "60%" }}
                  animate={{ width: ["60%", "80%", "60%"] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
              </div>
            </div>
          </motion.div>

          {/* App Header */}
          <motion.div 
            className="bg-[#356C37] px-5 pb-4"
            variants={slideInRight}
            initial="hidden"
            animate={step >= 1 ? "visible" : "hidden"}
          >
            <div className="flex items-center gap-3">
              <motion.div 
                className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <ShieldCheck className="w-6 h-6 text-white" />
              </motion.div>
              <div className="flex-1">
                <h3 className="text-white font-bold text-lg">MyNotice Alert</h3>
                <div className="flex items-center gap-1.5">
                  <motion.div 
                    className="w-2 h-2 bg-green-400 rounded-full"
                    animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                  <span className="text-white/70 text-xs">Monitoring Active</span>
                </div>
              </div>
              <div className="relative">
                <Bell className="w-6 h-6 text-white/70" />
                <motion.span 
                  className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[8px] text-white flex items-center justify-center font-bold"
                  initial={{ scale: 0 }}
                  animate={step >= 2 ? { scale: [0, 1.2, 1] } : { scale: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  2
                </motion.span>
              </div>
            </div>
          </motion.div>

          {/* App Content */}
          <div className="p-4 space-y-3 min-h-[420px]">
            {/* Today Label */}
            <motion.div 
              className="flex items-center justify-between"
              variants={fadeIn}
              initial="hidden"
              animate={step >= 1 ? "visible" : "hidden"}
            >
              <span className="text-slate-900 font-semibold text-sm">Today</span>
              <span className="text-[#356C37] text-xs font-medium bg-[#356C37]/10 px-2.5 py-1 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-[#356C37] rounded-full animate-pulse"></span>
                Live
              </span>
            </motion.div>

            {/* GST Notice - URGENT */}
            <AnimatePresence>
              {step >= 2 && (
                <motion.div
                  variants={slideInRight}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, x: -50 }}
                  className="bg-gradient-to-r from-red-50 via-red-50/50 to-white border-l-4 border-red-500 rounded-xl p-3.5 shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <motion.div 
                      className="w-11 h-11 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0"
                      animate={{ rotate: [0, -5, 5, 0] }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                    >
                      <FileText className="w-5 h-5 text-red-600" />
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold text-white bg-red-500 px-2 py-0.5 rounded-full">NEW</span>
                        <span className="text-slate-400 text-[10px]">Just now</span>
                      </div>
                      <p className="text-slate-900 font-semibold text-sm">GST Notice Detected</p>
                      <p className="text-slate-500 text-xs mt-0.5">Show Cause Notice • GSTR-3B</p>
                      <div className="flex items-center gap-1.5 mt-2 bg-red-100 w-fit px-2 py-1 rounded-lg">
                        <Clock className="w-3 h-3 text-red-600" />
                        <span className="text-red-600 text-xs font-semibold">Due in 7 days</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Income Tax Notice */}
            <AnimatePresence>
              {step >= 3 && (
                <motion.div
                  variants={slideInRight}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, x: -50 }}
                  className="bg-gradient-to-r from-amber-50 via-amber-50/50 to-white border-l-4 border-amber-500 rounded-xl p-3.5 shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <AlertCircle className="w-5 h-5 text-amber-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-200 px-2 py-0.5 rounded-full">INTIMATION</span>
                        <span className="text-slate-400 text-[10px]">1h ago</span>
                      </div>
                      <p className="text-slate-900 font-semibold text-sm">Income Tax Notice</p>
                      <p className="text-slate-500 text-xs mt-0.5">Section 143(1) • Assessment</p>
                      <div className="flex items-center gap-1.5 mt-2 bg-green-100 w-fit px-2 py-1 rounded-lg">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span className="text-green-600 text-xs font-semibold">Response Submitted</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* WhatsApp Notification */}
            <AnimatePresence>
              {step >= 4 && (
                <motion.div
                  variants={popIn}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="bg-[#25D366]/10 rounded-xl p-3 border border-[#25D366]/20"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 bg-[#25D366] rounded-full flex items-center justify-center">
                      <MessageSquare className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="text-xs font-medium text-slate-700">WhatsApp Alert Sent</span>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: "spring" }}
                    >
                      <CheckCircle className="w-4 h-4 text-green-500 ml-auto" />
                    </motion.div>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 text-xs text-slate-600 border border-slate-100 shadow-sm">
                    <span className="text-[#25D366] font-semibold">MyNotice Alert:</span> New GST notice detected for PAN ABCDE****F. Login to view details.
                    <div className="text-slate-400 text-[10px] mt-1">✓✓ Delivered</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email Notification */}
            <AnimatePresence>
              {step >= 5 && (
                <motion.div
                  variants={popIn}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="bg-blue-50 rounded-xl p-3 border border-blue-100"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <Mail className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="text-xs font-medium text-slate-700">Email Alert Sent</span>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: "spring" }}
                    >
                      <CheckCircle className="w-4 h-4 text-green-500 ml-auto" />
                    </motion.div>
                  </div>
                  <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                    <div className="w-8 h-8 bg-[#356C37] rounded-full flex items-center justify-center text-white text-xs font-bold">M</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">MyNotice Alert</p>
                      <p className="text-[10px] text-slate-500 truncate">New GST Notice Detected...</p>
                    </div>
                    <span className="text-[10px] text-slate-400">Now</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Stats Grid */}
            <AnimatePresence>
              {step >= 6 && (
                <motion.div 
                  className="grid grid-cols-3 gap-2 pt-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  {[
                    { label: 'Checks', value: '847', color: 'text-slate-900' },
                    { label: 'Alerts', value: '3', color: 'text-[#FFAC33]' },
                    { label: 'Uptime', value: '100%', color: 'text-green-600' },
                  ].map((stat, i) => (
                    <motion.div 
                      key={stat.label}
                      className="bg-slate-50 rounded-xl p-2.5 text-center border border-slate-100"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <motion.p 
                        className={`text-xl font-bold ${stat.color}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                      >
                        {stat.value}
                      </motion.p>
                      <p className="text-[10px] text-slate-500 uppercase font-medium tracking-wide">{stat.label}</p>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Floating Badges */}
      <AnimatePresence>
        {step >= 7 && (
          <>
            <motion.div
              initial={{ opacity: 0, scale: 0, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: 0.4, type: "spring" }}
              className="absolute -top-4 -right-4 bg-white rounded-2xl p-3 shadow-xl border border-slate-100"
            >
              <div className="flex items-center gap-2.5">
                <motion.div 
                  className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center"
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <Zap className="w-5 h-5 text-green-600" />
                </motion.div>
                <div>
                  <p className="text-sm font-bold text-slate-900">2 min</p>
                  <p className="text-[11px] text-slate-500">Avg Response</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0, x: -20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: 0.4, type: "spring", delay: 0.15 }}
              className="absolute -bottom-4 -left-4 bg-white rounded-2xl p-3 shadow-xl border border-slate-100"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 bg-[#356C37]/10 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-[#356C37]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">99.9%</p>
                  <p className="text-[11px] text-slate-500">Uptime</p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
