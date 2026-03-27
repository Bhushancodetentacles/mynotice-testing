import { motion } from "framer-motion";

const Scene1Problem = () => {
  return (
    <div className="h-full bg-muted/50 flex flex-col">
      {/* Desaturated overlay */}
      <div
        className="absolute inset-0 bg-muted/30"
        style={{ filter: "grayscale(50%)" }}
      />

      {/* Split Screen - Email Chaos */}
      <div className="flex-1 flex flex-col relative">
        {/* Email Inbox Section */}
        <div className="flex-1 p-3 overflow-hidden relative">
          <div className="text-[10px] font-medium text-muted-foreground mb-2 opacity-60">
            Inbox (47)
          </div>

          {/* Stacked emails with pile-up animation */}
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.div
              key={i}
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 0.7 }}
              transition={{ delay: i * 0.1, duration: 0.3 }}
              className="bg-background/60 rounded-lg p-2 mb-1.5 border border-border/50"
              style={{
                transform: `rotate(${(i % 2 === 0 ? 1 : -1) * (i * 0.5)}deg)`,
                opacity: 1 - i * 0.15,
              }}
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-muted-foreground/20" />
                <div className="flex-1">
                  <div className="h-2 bg-muted-foreground/30 rounded w-3/4 mb-1" />
                  <div className="h-1.5 bg-muted-foreground/20 rounded w-1/2" />
                </div>
              </div>
            </motion.div>
          ))}

          {/* Unread badge */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 500 }}
            className="absolute top-2 right-3 bg-destructive text-destructive-foreground text-[8px] font-bold px-1.5 py-0.5 rounded-full"
          >
            23 unread
          </motion.div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border/50" />

        {/* GST Portal Error Section */}
        <div className="flex-1 p-3 flex flex-col items-center justify-center relative">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center"
          >
            <div className="text-[10px] text-muted-foreground mb-2">
              GST Portal
            </div>

            {/* Error box */}
            <motion.div
              animate={{
                boxShadow: [
                  "0 0 0 0 rgba(239, 68, 68, 0)",
                  "0 0 20px 5px rgba(239, 68, 68, 0.3)",
                  "0 0 0 0 rgba(239, 68, 68, 0)",
                ],
              }}
              transition={{ duration: 1, repeat: Infinity }}
              className="bg-destructive/10 border border-destructive/30 rounded-lg p-3"
            >
              <div className="w-8 h-8 mx-auto mb-2 text-destructive">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4M12 16h.01" />
                </svg>
              </div>
              <div className="text-[9px] text-destructive font-medium">
                Session Expired
              </div>
              <div className="text-[8px] text-muted-foreground mt-1">
                Please login again
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Text Overlay */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="absolute bottom-16 left-0 right-0 text-center"
      >
        <div className="bg-foreground/90 text-background px-4 py-2 mx-6 rounded-xl">
          <span className="text-sm font-semibold">Missing tax notices?</span>
        </div>
      </motion.div>
    </div>
  );
};

export default Scene1Problem;
