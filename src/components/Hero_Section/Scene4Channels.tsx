import { motion } from 'framer-motion';
import { Bell, Mail, MessageCircle, Check } from 'lucide-react';

const Scene4Channels = () => {
  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-background to-secondary/30 relative overflow-hidden">
      {/* Header */}
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="bg-primary px-4 py-3 flex items-center justify-center"
      >
        <span className="text-sm font-semibold text-primary-foreground">Alert Channels</span>
      </motion.div>

      {/* Channels Container */}
      <div className="flex-1 flex flex-col justify-center px-4 gap-4 py-4">
        {/* Push Notification */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4, type: 'spring' }}
          className="relative"
        >
          <div className="bg-foreground rounded-2xl p-3 shadow-notification">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-6 h-6 bg-primary rounded-lg flex items-center justify-center">
                <Bell className="w-3 h-3 text-primary-foreground" />
              </div>
              <span className="text-[10px] font-medium text-background/60">MYNOTICE ALERT</span>
              <span className="text-[10px] text-background/40 ml-auto">now</span>
            </div>
            <p className="text-xs font-semibold text-background">New GST Notice Detected!</p>
            <p className="text-[10px] text-background/70">Show Cause Notice requires immediate attention</p>
          </div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
            className="absolute -right-1 -top-1 bg-accent rounded-full p-1"
          >
            <Check className="w-3 h-3 text-foreground" />
          </motion.div>
        </motion.div>

        {/* WhatsApp Message */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4, type: 'spring' }}
          className="relative"
        >
          <div className="bg-whatsapp/10 border border-whatsapp/30 rounded-2xl p-3 shadow-card">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-whatsapp rounded-full flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-whatsapp-foreground" />
              </div>
              <div>
                <p className="text-[10px] font-semibold text-foreground">WhatsApp</p>
                <p className="text-[9px] text-muted-foreground">MyNotice Alert</p>
              </div>
            </div>
            <div className="bg-whatsapp/20 rounded-xl p-2 ml-6">
              <p className="text-[10px] text-foreground">🚨 <strong>Alert:</strong> New GST notice detected for GSTIN 27AAA****1Z5</p>
              <p className="text-[8px] text-muted-foreground mt-1 text-right">✓✓ 9:41 AM</p>
            </div>
          </div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.7, type: 'spring' }}
            className="absolute -right-1 -top-1 bg-whatsapp rounded-full p-1"
          >
            <Check className="w-3 h-3 text-whatsapp-foreground" />
          </motion.div>
        </motion.div>

        {/* Email Notification */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4, type: 'spring' }}
          className="relative"
        >
          <div className="bg-secondary border border-border rounded-2xl p-3 shadow-card">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Mail className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-semibold text-foreground">Email Alert</p>
                <p className="text-[9px] text-muted-foreground">info@mynoticealert.com</p>
              </div>
            </div>
            <div className="ml-6">
              <p className="text-[10px] font-medium text-foreground">Subject: 🔔 Urgent: GST Notice Requires Action</p>
              <p className="text-[9px] text-muted-foreground mt-0.5 line-clamp-1">A new show cause notice has been detected...</p>
            </div>
          </div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.9, type: 'spring' }}
            className="absolute -right-1 -top-1 bg-primary rounded-full p-1"
          >
            <Check className="w-3 h-3 text-primary-foreground" />
          </motion.div>
        </motion.div>
      </div>

      {/* Text Overlay */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="absolute bottom-4 left-0 right-0 text-center"
      >
        <div className="bg-primary text-primary-foreground px-4 py-2 mx-6 rounded-xl shadow-lg">
          <span className="text-sm font-semibold">WhatsApp + Email + Push</span>
        </div>
      </motion.div>
    </div>
  );
};

export default Scene4Channels;
