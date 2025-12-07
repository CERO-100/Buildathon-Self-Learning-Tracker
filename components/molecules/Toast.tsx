"use client";

import { AnimatePresence, motion } from "framer-motion";
import { SparklesIcon } from "lucide-react";

interface ToastProps {
  show: boolean;
  points: number;
  onClose: () => void;
}

export const Toast = ({ show, points, onClose }: ToastProps) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -20, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: -20, x: "-50%" }}
          className="fixed top-6 left-1/2 z-50 px-4 py-3 rounded-[--radius] bg-[--color-success] text-white shadow-lg flex items-center gap-2"
        >
          <SparklesIcon className="text-white" />
          <span>+{points} points</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
