import { motion } from 'framer-motion';
import { Shield, Check, ArrowRight, Activity, Bell, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import logo from '../../images/logo.png';

const AnimatedCounter = ({ end, delay = 0 }: { end: number; delay?: number }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const duration = 800;
      const steps = 20;
      const increment = end / steps;
      let current = 0;

      const interval = setInterval(() => {
        current += increment;
        if (current >= end) {
          setCount(end);
          clearInterval(interval);
        } else {
          setCount(Math.floor(current));
        }
      }, duration / steps);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(timer);
  }, [end, delay]);

  return <span>{count.toLocaleString()}</span>;
};

const Scene5Success = () => {
  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-primary/5 via-background to-secondary/20 relative overflow-hidden">
      {/* Animated background blobs */}
      <motion.div
        className="absolute w-40 h-40 rounded-full bg-primary/10 blur-3xl"
        style={{ top: '10%', left: '-20%' }}
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div
        className="absolute w-32 h-32 rounded-full bg-accent/10 blur-3xl"
        style={{ bottom: '20%', right: '-15%' }}
        animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
        transition={{ duration: 6, repeat: Infinity }}
      />

      {/* Success Checkmark */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 15 }}
        className="flex justify-center pt-8"
      >
        <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center shadow-lg">
          <motion.div
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <Check className="w-8 h-8 text-primary-foreground" strokeWidth={3} />
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="flex-1 px-4 py-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-4"
        >
          <div className="bg-background rounded-xl p-3 text-center shadow-card border border-border/50">
            <Activity className="w-5 h-5 text-primary mx-auto mb-1" />
            <div className="text-xl font-bold text-primary">
              <AnimatedCounter end={847} delay={400} />
            </div>
            <div className="text-[8px] text-muted-foreground">Checks today</div>
          </div>
          <div className="bg-background rounded-xl p-3 text-center shadow-card border border-border/50">
            <Bell className="w-5 h-5 text-accent mx-auto mb-1" />
            <div className="text-xl font-bold text-accent">
              <AnimatedCounter end={3} delay={600} />
            </div>
            <div className="text-[8px] text-muted-foreground">Alerts sent</div>
          </div>
          <div className="bg-background rounded-xl p-3 text-center shadow-card border border-border/50">
            <Clock className="w-5 h-5 text-success mx-auto mb-1" />
            <div className="text-xl font-bold text-success">
              <AnimatedCounter end={100} delay={800} />%
            </div>
            <div className="text-[8px] text-muted-foreground">Uptime</div>
          </div>
        </motion.div>

        {/* Final Logo Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="flex flex-col items-center mt-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <img src={logo} alt="MyNotice Alert Logo" className="w-full h-full object-contain" />

          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-xs text-muted-foreground text-center mb-4"
          >
            Never Miss a Tax Notice Again
          </motion.p>

          {/* CTA Button */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, type: 'spring' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-lg"
          >
            Get Started
            <ArrowRight className="w-4 h-4" />
          </motion.button>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="text-[9px] text-muted-foreground mt-2"
          >
            www.mynoticealert.com
          </motion.p>
        </motion.div>
      </div>

      {/* Final Tagline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="absolute bottom-4 left-0 right-0 text-center"
      >
        <div className="bg-foreground/90 text-background px-4 py-2 mx-6 rounded-xl">
          <span className="text-sm font-semibold">Never miss a notice</span>
        </div>
      </motion.div>
    </div>
  );
};

export default Scene5Success;
