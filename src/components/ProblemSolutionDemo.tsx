import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Mail,
  MessageSquare,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Bell,
  Inbox,
  Search,
  FileX,
  Smartphone,
  Laptop,
  ArrowRight,
  ShieldCheck,
  Zap
} from 'lucide-react';

export default function ProblemSolutionDemo() {
  const [step, setStep] = useState(0);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const sequence = [0, 1, 2, 3, 4, 5, 6];
    let currentIndex = 0;

    const interval = setInterval(() => {
      if (currentIndex < sequence.length) {
        setStep(sequence[currentIndex]);
        currentIndex++;
      } else {
        setTimeout(() => {
          setStep(0);
          setKey(prev => prev + 1);
          currentIndex = 0;
        }, 4000);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [key]);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  const slideInLeft = {
    hidden: { opacity: 0, x: -50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] } }
  };

  const slideInRight = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] } }
  };

  const popIn = {
    hidden: { opacity: 0, scale: 0.5 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.4, type: "spring" } }
  };

  const shake = {
    shake: {
      x: [0, -5, 5, -5, 5, 0],
      transition: { duration: 0.5 }
    }
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto" key={key}>
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-10 left-10 w-64 h-64 bg-red-100 rounded-full blur-3xl"
          animate={{ opacity: step < 3 ? 0.3 : 0 }}
          transition={{ duration: 0.5 }}
        />
        <motion.div
          className="absolute bottom-10 right-10 w-64 h-64 bg-green-100 rounded-full blur-3xl"
          animate={{ opacity: step >= 3 ? 0.3 : 0 }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Main Content Container */}
      <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">

        {/* LEFT SIDE - THE PROBLEM */}
        <motion.div
          className="relative"
          initial="hidden"
          animate="visible"
          variants={fadeIn}
        >
          {/* Problem Label */}
          <AnimatePresence>
            {step < 3 && (
              <motion.div
                className="absolute -top-8 left-0 flex items-center gap-2 text-red-600 font-bold text-sm uppercase tracking-wider"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <XCircle className="w-5 h-5" />
                The Problem
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {step >= 3 && (
              <motion.div
                className="absolute -top-8 left-0 flex items-center gap-2 text-green-600 font-bold text-sm uppercase tracking-wider"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <CheckCircle className="w-5 h-5" />
                The Solution
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scene Container */}
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-6 min-h-[400px]">

            {/* SCENE 0-1: Email Chaos */}
            <AnimatePresence mode="wait">
              {step < 2 && (
                <motion.div
                  key="email-chaos"
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                        <Inbox className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">Email Inbox</h4>
                        <p className="text-xs text-slate-500">142 unread messages</p>
                      </div>
                    </div>
                    <motion.div
                      className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      99+
                    </motion.div>
                  </div>

                  {/* Cluttered Emails */}
                  <div className="space-y-2">
                    {[
                      { subject: "Urgent: GST Notice", hidden: true, time: "2 days ago" },
                      { subject: "Newsletter: Weekly Update", hidden: false, time: "1h ago" },
                      { subject: "Promo: 50% Off Sale", hidden: false, time: "2h ago" },
                      { subject: "Spam: Lottery Winner", hidden: false, time: "3h ago" },
                      { subject: "Invoice #1234", hidden: false, time: "5h ago" },
                    ].map((email, i) => (
                      <motion.div
                        key={i}
                        className={`p-3 rounded-lg border ${email.hidden ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-100'} flex items-center gap-3`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                      >
                        <div className={`w-2 h-2 rounded-full ${email.hidden ? 'bg-red-500' : 'bg-slate-300'}`} />
                        <div className="flex-1">
                          <p className={`text-sm ${email.hidden ? 'font-semibold text-red-700' : 'text-slate-600'}`}>
                            {email.subject}
                          </p>
                        </div>
                        <span className="text-xs text-slate-400">{email.time}</span>
                        {email.hidden && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-red-500"
                          >
                            <AlertTriangle className="w-4 h-4" />
                          </motion.div>
                        )}
                      </motion.div>
                    ))}
                  </div>

                  <motion.div
                    className="mt-4 p-4 bg-red-100 rounded-xl border border-red-200"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <div className="flex items-start gap-3">
                      <FileX className="w-5 h-5 text-red-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-red-800">Notice buried in spam</p>
                        <p className="text-xs text-red-600 mt-1">GST notice was missed due to email clutter</p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* SCENE 2: Portal Frustration */}
            <AnimatePresence mode="wait">
              {step === 2 && (
                <motion.div
                  key="portal"
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.9 }}
                  variants={fadeIn}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                      <Search className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">GST Portal</h4>
                      <p className="text-xs text-slate-500">Manual checking required</p>
                    </div>
                  </div>

                  {/* Portal Login Mockup */}
                  <div className="bg-slate-100 rounded-xl p-6 space-y-4">
                    <div className="h-8 bg-slate-300 rounded w-3/4 mx-auto" />
                    <div className="space-y-3">
                      <div className="h-10 bg-white rounded-lg border border-slate-300 flex items-center px-3">
                        <span className="text-slate-400 text-sm">Username</span>
                      </div>
                      <div className="h-10 bg-white rounded-lg border border-slate-300 flex items-center px-3">
                        <span className="text-slate-400 text-sm">••••••••</span>
                      </div>
                    </div>
                    <motion.div
                      className="h-10 bg-amber-500 rounded-lg flex items-center justify-center text-white font-semibold"
                      animate={{ opacity: [1, 0.7, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      Loading...
                    </motion.div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {['Check Portal 1', 'Check Portal 2', 'Check Email'].map((action, i) => (
                      <motion.div
                        key={i}
                        className="bg-slate-100 rounded-lg p-3 text-center"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.2 }}
                      >
                        <Clock className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                        <p className="text-[10px] text-slate-500">{action}</p>
                      </motion.div>
                    ))}
                  </div>

                  <motion.div
                    className="p-4 bg-amber-50 rounded-xl border border-amber-200"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  >
                    <p className="text-sm text-amber-800 text-center">
                      <span className="font-bold">30 minutes wasted</span> checking multiple portals daily
                    </p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* SCENE 3+: MyNotice Alert Dashboard */}
            <AnimatePresence mode="wait">
              {step >= 3 && (
                <motion.div
                  key="solution"
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#356C37] rounded-xl flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">MyNotice Alert</h4>
                        <div className="flex items-center gap-1.5">
                          <motion.div
                            className="w-2 h-2 bg-green-400 rounded-full"
                            animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          />
                          <p className="text-xs text-green-600 font-medium">Monitoring Active</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">
                      Live
                    </div>
                  </div>

                  {/* Recent Notices */}
                  <div className="space-y-3">
                    <motion.div
                      className="bg-gradient-to-r from-red-50 to-white border-l-4 border-red-500 rounded-xl p-4 shadow-sm"
                      variants={slideInRight}
                      initial="hidden"
                      animate="visible"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <AlertTriangle className="w-5 h-5 text-red-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold text-white bg-red-500 px-2 py-0.5 rounded-full">NEW</span>
                            <span className="text-xs text-slate-400">Just now</span>
                          </div>
                          <p className="font-semibold text-slate-900 text-sm">GST Notice Detected</p>
                          <p className="text-xs text-slate-500 mt-1">Show Cause Notice • Due in 7 days</p>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div
                      className="bg-gradient-to-r from-amber-50 to-white border-l-4 border-amber-500 rounded-xl p-4 shadow-sm"
                      variants={slideInRight}
                      initial="hidden"
                      animate="visible"
                      transition={{ delay: 0.2 }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Bell className="w-5 h-5 text-amber-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-200 px-2 py-0.5 rounded-full">INTIMATION</span>
                            <span className="text-xs text-slate-400">1h ago</span>
                          </div>
                          <p className="font-semibold text-slate-900 text-sm">Income Tax Notice</p>
                          <p className="text-xs text-slate-500 mt-1">Section 143(1) • Response Submitted</p>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Quick Stats */}
                  <motion.div
                    className="grid grid-cols-3 gap-3 pt-2"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    {[
                      { label: 'Checked', value: '847', color: 'text-slate-900' },
                      { label: 'Alerts', value: '3', color: 'text-[#FFAC33]' },
                      { label: 'Saved', value: '₹50K', color: 'text-green-600' },
                    ].map((stat, i) => (
                      <div key={i} className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
                        <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-medium">{stat.label}</p>
                      </div>
                    ))}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* RIGHT SIDE - NOTIFICATIONS FLOW */}
        <div className="relative">
          {/* Connection Arrow */}
          <motion.div
            className="hidden lg:flex absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
            animate={{ x: [0, 5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <div className="w-12 h-12 bg-[#356C37] rounded-full flex items-center justify-center shadow-lg">
              <ArrowRight className="w-6 h-6 text-white" />
            </div>
          </motion.div>

          {/* Notifications Container */}
          <div className="bg-slate-50 rounded-3xl p-6 min-h-[400px] border border-slate-200">
            <h4 className="text-center font-bold text-slate-900 mb-6">Instant Notifications</h4>

            <div className="space-y-4">
              {/* WhatsApp Notification */}
              <AnimatePresence>
                {step >= 4 && (
                  <motion.div
                    initial={{ opacity: 0, x: 50, rotate: 5 }}
                    animate={{ opacity: 1, x: 0, rotate: 0 }}
                    exit={{ opacity: 0, x: 50 }}
                    transition={{ duration: 0.5, type: "spring" }}
                    className="relative"
                  >
                    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 max-w-[280px] ml-auto">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 bg-[#25D366] rounded-full flex items-center justify-center">
                          <MessageSquare className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">WhatsApp</p>
                          <p className="text-[10px] text-slate-500">Just now</p>
                        </div>
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.3, type: "spring" }}
                        >
                          <CheckCircle className="w-5 h-5 text-green-500 ml-4" />
                        </motion.div>
                      </div>
                      <div className="bg-[#25D366]/10 rounded-xl p-3 rounded-tl-none">
                        <p className="text-xs text-slate-700">
                          <span className="font-semibold text-[#25D366]">MyNotice Alert:</span> New GST notice detected for your PAN. Login to view details and respond before deadline.
                        </p>
                        <p className="text-[10px] text-slate-400 mt-2">✓✓ Read</p>
                      </div>
                    </div>

                    {/* Phone Icon */}
                    <motion.div
                      className="absolute -right-2 top-1/2 -translate-y-1/2 translate-x-full hidden xl:flex items-center gap-2 bg-slate-900 text-white px-3 py-2 rounded-full text-xs"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>Mobile</span>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Email Notification */}
              <AnimatePresence>
                {step >= 5 && (
                  <motion.div
                    initial={{ opacity: 0, x: 50, rotate: -5 }}
                    animate={{ opacity: 1, x: 0, rotate: 0 }}
                    exit={{ opacity: 0, x: 50 }}
                    transition={{ duration: 0.5, type: "spring", delay: 0.2 }}
                    className="relative"
                  >
                    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 max-w-[280px] ml-auto">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                          <Mail className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">Email</p>
                          <p className="text-[10px] text-slate-500">Just now</p>
                        </div>
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.5, type: "spring" }}
                        >
                          <CheckCircle className="w-5 h-5 text-green-500 ml-4" />
                        </motion.div>
                      </div>
                      <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-6 h-6 bg-[#356C37] rounded-full flex items-center justify-center text-white text-[10px] font-bold">M</div>
                          <div>
                            <p className="text-xs font-semibold text-slate-900">MyNotice Alert</p>
                            <p className="text-[10px] text-slate-500">info@mynoticealert.com</p>
                          </div>
                        </div>
                        <p className="text-xs text-slate-700 font-medium">New GST Notice Detected - Action Required</p>
                        <p className="text-[10px] text-slate-500 mt-1">View notice details and download PDF...</p>
                      </div>
                    </div>

                    {/* Laptop Icon */}
                    <motion.div
                      className="absolute -right-2 top-1/2 -translate-y-1/2 translate-x-full hidden xl:flex items-center gap-2 bg-slate-800 text-white px-3 py-2 rounded-full text-xs"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 }}
                    >
                      <Laptop className="w-4 h-4" />
                      <span>Desktop</span>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Push Notification */}
              <AnimatePresence>
                {step >= 6 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.4, type: "spring" }}
                    className="max-w-[280px] ml-auto"
                  >
                    <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-[#356C37] rounded-xl flex items-center justify-center flex-shrink-0">
                          <Bell className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold">MyNotice Alert</p>
                          <p className="text-xs text-slate-300 mt-1">New notice detected! Tap to view details.</p>
                        </div>
                        <span className="text-[10px] text-slate-500">Now</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Empty State */}
              {step < 4 && (
                <motion.div
                  className="flex flex-col items-center justify-center py-12 text-slate-400"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Zap className="w-12 h-12 mb-3 text-slate-300" />
                  </motion.div>
                  <p className="text-sm text-center">Waiting for notices...<br />You'll be notified instantly</p>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
