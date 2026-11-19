"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { HiChat, HiHeart } from "react-icons/hi";
import Avatar from "./components/Avatar";

export default function ChatsComingSoon() {
  return (
    <div className="min-h-[85vh] bg-black text-white flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">
      {/* Background Ambient Red Glow */}
      <div className="absolute size-96 rounded-full bg-primary/10 blur-[120px] pointer-events-none -z-10" />

      <div className="w-full max-w-md mx-auto text-center space-y-8 relative z-10">
        {/* Animated Icon Container */}
        <div className="relative flex items-center justify-center mx-auto">
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, damping: 20, stiffness: 260, type: "spring" }}
            className="size-28 rounded-full backdrop-blur-xl flex items-center justify-center relative"
          >
            <HiChat className="size-20 text-primary" />
          </motion.div>
        </div>

        <Avatar />

        {/* Content Section */}
        <motion.div
          className="space-y-3"
          animate={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          <span className="text-[11px] font-mono uppercase tracking-[0.3em] text-primary font-bold inline-block">
            Live Chat Feature
          </span>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Chat with friends
          </h1>

          <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-md mx-auto">
            Connect, share, and grow together in our new chat feature.{" "}
            Engage in meaningful conversations with your community and friends.
          </p>
        </motion.div>

        {/* Support Call-to-Action */}
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Link
            href="/support"
            className="w-full py-3.5 px-4 rounded-full bg-primary hover:bg-primary/90 text-white text-xs font-bold flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg shadow-red-950/50 cursor-pointer"
          >
            <HiHeart className="size-4 fill-current" />
            <span>Support Bridge Daily</span>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
