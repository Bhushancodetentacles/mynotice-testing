'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Bell } from 'lucide-react';
import logo from '../images/logo.png';

// Module-level variable to track if the app has already loaded in this session
// This resets on refresh but persists during internal route changes
let hasAppLoaded = false;

const WebsiteLoader = () => {
  const [isLoading, setIsLoading] = useState(() => {
    // If we've already loaded in this SPA session, skip the loader
    return !hasAppLoaded;
  });
  const [loadingProgress, setLoadingProgress] = useState(0);

  useEffect(() => {
    if (!isLoading) return;

    // Simulate loading progress
    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          // Hide loader after a short delay
          setTimeout(() => {
            setIsLoading(false);
            hasAppLoaded = true;
          }, 500);
          return 100;
        }
        return prev + Math.random() * 15 + 5; // Random increment between 5-20
      });
    }, 150);

    return () => clearInterval(interval);
  }, [isLoading]);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="fixed inset-0 z-[10000] bg-white flex items-center justify-center overflow-hidden"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0">
            <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[#356C37]/5 rounded-full filter blur-3xl opacity-50 animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#FFAC33]/5 rounded-full filter blur-3xl opacity-50 animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>

          <div className="text-center space-y-10 relative z-10 w-full max-w-md px-6">
            {/* Logo Animation */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="flex justify-center"
            >
              <div className="relative">
                <div className="w-24 h-24 bg-white rounded-[2rem] shadow-2xl flex items-center justify-center border border-gray-100">
                  <Shield className="w-12 h-12 text-[#356C37] fill-current" />
                  <motion.div
                    animate={{
                      rotate: [0, 15, -15, 0],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -top-2 -right-2 w-10 h-10 bg-[#FFAC33] rounded-xl shadow-lg flex items-center justify-center text-white"
                  >
                    <Bell className="w-5 h-5 fill-current" />
                  </motion.div>
                </div>

                {/* Spinning Rings */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute -inset-4 border-2 border-dashed border-[#356C37]/20 rounded-[2.5rem]"
                />
              </div>
            </motion.div>

            {/* Brand Intro */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="space-y-3"
            >
              <div className="flex justify-center items-center">
                <img src={logo} alt="MyNotice Alert" className="h-14 w-auto object-contain" />
              </div>
              <p className="text-gray-500 font-medium tracking-wide text-sm uppercase">Securing your tax compliance</p>
            </motion.div>

            {/* Loading Progress */}
            <div className="space-y-6">
              {/* Progress Bar Container */}
              <div className="relative">
                <div className="flex justify-between items-center text-xs font-bold text-[#356C37] mb-2 px-1">
                  <span className="uppercase tracking-widest">{loadingProgress < 100 ? "Loading System" : "System Ready"}</span>
                  <span className="font-mono">{Math.round(loadingProgress)}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#356C37] to-[#FFAC33] rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(loadingProgress, 100)}%` }}
                    transition={{ duration: 0.2 }}
                  />
                </div>
              </div>

              {/* Dynamic Loading Text */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={Math.floor(loadingProgress / 25)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-sm text-gray-400 font-medium"
                >
                  {loadingProgress < 25 && "Connecting to secure servers..."}
                  {loadingProgress >= 25 && loadingProgress < 50 && "Syncing with tax portals..."}
                  {loadingProgress >= 50 && loadingProgress < 75 && "Applying deep-scan monitoring..."}
                  {loadingProgress >= 75 && "Finalizing dashboard layout..."}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Security Footer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1 }}
              className="flex items-center justify-center space-x-2 text-xs text-[#356C37] font-bold"
            >
              <div className="w-1.5 h-1.5 bg-[#356C37] rounded-full animate-ping"></div>
              <span className="uppercase tracking-widest">End-to-End Encrypted</span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WebsiteLoader;