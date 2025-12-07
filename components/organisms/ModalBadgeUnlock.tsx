import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../atoms/Button";
import { XIcon, Share2Icon, AwardIcon } from "lucide-react";

interface ModalBadgeUnlockProps {
  show: boolean;
  onClose: () => void;
  badge: {
    label: string;
    description: string;
    days: number;
  };
}

export const ModalBadgeUnlock = ({
  show,
  onClose,
  badge,
}: ModalBadgeUnlockProps) => {
  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-[--color-surface-01] rounded-[--radius] border border-[--color-border] shadow-[var(--shadow-elevated)] z-50 overflow-hidden"
          >
            {/* Confetti */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[...Array(12)].map((_, i) => {
                const colors = [
                  "var(--confetti-1)",
                  "var(--confetti-2)",
                  "var(--confetti-3)",
                  "var(--confetti-4)",
                ];
                const color = colors[i % 4];
                const x = Math.random() * 100;
                const delay = i * 0.1;

                return (
                  <motion.div
                    key={i}
                    initial={{ y: -20, x: `${x}%`, opacity: 1, rotate: 0 }}
                    animate={{
                      y: 600,
                      rotate: 360 * (Math.random() > 0.5 ? 1 : -1),
                      opacity: 0,
                    }}
                    transition={{
                      duration: 2,
                      delay,
                      ease: "easeIn",
                    }}
                    className="absolute w-2 h-3 rounded-sm"
                    style={{ backgroundColor: color, left: `${x}%` }}
                  />
                );
              })}
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-[--color-card] rounded transition-colors z-10"
            >
              <XIcon />
            </button>

            {/* Content */}
            <div className="p-12 flex flex-col items-center text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-32 h-32 rounded-full bg-gradient-to-br from-[--color-gold] to-yellow-600 flex items-center justify-center shadow-2xl shadow-[--color-gold]/30 mb-6"
              >
                <AwardIcon className="text-white !w-16 !h-16" />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mb-2"
              >
                {badge.label}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-[--color-text-muted] mb-8 max-w-sm"
              >
                {badge.description}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex gap-3"
              >
                <Button variant="secondary" onClick={onClose}>
                  <Share2Icon />
                  Share
                </Button>
                <Button variant="primary" onClick={onClose}>
                  Close
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
