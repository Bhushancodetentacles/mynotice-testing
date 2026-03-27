import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import logo from '../../images/logo.png';


const Scene2Solution = () => {
  return (
    <motion.div
      className="h-full flex flex-col items-center justify-center relative overflow-hidden"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-primary/20" />
      
      {/* Animated glow ring */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.5, 1.2] }}
        transition={{ duration: 0.8, times: [0, 0.6, 1] }}
      >
        <div className="w-40 h-40 rounded-full bg-primary/10 blur-xl" />
      </motion.div>
      
      {/* Logo animation */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ 
          delay: 0.2,
          duration: 0.7, 
          type: 'spring',
          stiffness: 200,
          damping: 15
        }}
        className="relative z-10 flex flex-col items-center"
      >
        {/* Shield icon */}
        <div className="w-20 h-20 bg-primary rounded-2xl flex items-center justify-center shadow-lg mb-4">
          <Shield className="w-10 h-10 text-primary-foreground" />
        </div>
        
        {/* App name */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="text-center"
        >
                               <img src={logo} alt="MyNotice Alert Logo" className="w-full h-full object-contain" />

        </motion.div>
      </motion.div>
      
      {/* Text overlay */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="absolute bottom-20 left-0 right-0 text-center"
      >
        <div className="bg-primary text-primary-foreground px-4 py-2 mx-6 rounded-xl shadow-lg">
          <span className="text-sm font-semibold">Meet MyNotice Alert</span>
        </div>
      </motion.div>
      
      {/* Sparkle effects */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-accent rounded-full"
          style={{
            left: `${20 + (i * 12)}%`,
            top: `${30 + (i % 3) * 15}%`,
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ 
            scale: [0, 1, 0],
            opacity: [0, 1, 0]
          }}
          transition={{
            delay: 0.4 + (i * 0.1),
            duration: 0.8,
            repeat: Infinity,
            repeatDelay: 1
          }}
        />
      ))}
    </motion.div>
  );
};

export default Scene2Solution;
