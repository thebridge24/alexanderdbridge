"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Avatar from "../components/Avatar";
import { AppleTypewriterText } from "@/app/components/ui/AppleTypewriterText";

export default function Direct() {
    return (
        <div className="min-h-dvh bg-black text-white flex flex-col px-3 py-6 relative overflow-hidden">
            <div>
                <AppleTypewriterText text="Messages" />
            </div>
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Link href="/devotional/chats/direct/chat" className="text-2xl font-bold text-white hover:text-gray-300 transition-colors duration-300">
                    <Avatar src="/alexander_logo.png" alt="Alexander Logo" />
                </Link>
            </motion.div>
        </div>
    );
}
