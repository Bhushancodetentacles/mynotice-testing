import { motion } from 'framer-motion';
import { Shield, Bell, ChevronRight } from 'lucide-react';

const Scene3Dashboard = () => {
  return (
    <div className="h-full flex flex-col bg-background">
      {/* App Header */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="bg-primary px-4 py-3 flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-primary-foreground">MyNotice Alert</span>
        </div>

        {/* Live indicator */}
        <motion.div
          className="flex items-center gap-1.5"
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <motion.div
            className="w-2 h-2 rounded-full bg-accent"
            animate={{
              boxShadow: ['0 0 0 0 rgba(255, 172, 51, 0.4)', '0 0 0 6px rgba(255, 172, 51, 0)', '0 0 0 0 rgba(255, 172, 51, 0)']
            }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span className="text-[10px] font-medium text-primary-foreground/80">Monitoring Active</span>
        </motion.div>
      </motion.div>

      {/* Dashboard Stats */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="px-4 py-3 flex gap-2"
      >
        <div className="flex-1 bg-secondary rounded-xl p-2 text-center">
          <div className="text-[10px] text-muted-foreground">Today's Checks</div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
            className="text-lg font-bold text-primary"
          >
            847
          </motion.div>
        </div>
        <div className="flex-1 bg-destructive/10 rounded-xl p-2 text-center">
          <div className="text-[10px] text-muted-foreground">Active Alerts</div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.6, type: 'spring' }}
            className="text-lg font-bold text-destructive"
          >
            2
          </motion.div>
        </div>
      </motion.div>

      {/* Notifications Section */}
      <div className="flex-1 px-4 pb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-foreground">Recent Alerts</span>
          <Bell className="w-4 h-4 text-muted-foreground" />
        </div>

        {/* GST Notice Card - Red/Urgent */}
        <motion.div
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5, type: 'spring', stiffness: 100 }}
          className="bg-destructive/10 border-l-4 border-destructive rounded-xl p-3 mb-3 shadow-card"
        >
          <div className="flex items-start justify-between mb-1">
            <div className="flex items-center gap-2">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.7, type: 'spring' }}
                className="bg-destructive text-destructive-foreground text-[8px] font-bold px-1.5 py-0.5 rounded"
              >
                NEW
              </motion.span>
              <span className="text-[10px] font-semibold text-destructive">GST Notice</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </div>
          <p className="text-xs font-medium text-foreground">Show Cause Notice Detected</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-[9px] text-destructive font-medium">⚠ Due in 7 days</span>
            <span className="text-[9px] text-muted-foreground">•</span>
            <span className="text-[9px] text-muted-foreground">GSTIN: 27AAA****1Z5</span>
          </div>
        </motion.div>

        {/* Income Tax Card - Amber/Warning */}
        <motion.div
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5, type: 'spring', stiffness: 100 }}
          className="bg-warning/10 border-l-4 border-warning rounded-xl p-3 shadow-card"
        >
          <div className="flex items-start justify-between mb-1">
            <div className="flex items-center gap-2">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.9, type: 'spring' }}
                className="bg-warning text-warning-foreground text-[8px] font-bold px-1.5 py-0.5 rounded"
              >
                INTIMATION
              </motion.span>
              <span className="text-[10px] font-semibold text-warning">Income Tax</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </div>
          <p className="text-xs font-medium text-foreground">Section 143(3) Processing</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-[9px] text-warning font-medium">Refund: ₹12,450</span>
            <span className="text-[9px] text-muted-foreground">•</span>
            <span className="text-[9px] text-muted-foreground">PAN: AAAP****1K</span>
          </div>
        </motion.div>
      </div>

      {/* Text Overlay */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.4 }}
        className="absolute bottom-4 left-0 right-0 text-center"
      >
        <div className="bg-foreground/90 text-background px-4 py-2 mx-6 rounded-xl">
          <span className="text-sm font-semibold">Instant detection</span>
        </div>
      </motion.div>
    </div>
  );
};

export default Scene3Dashboard;
