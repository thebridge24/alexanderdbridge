"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import ChatTile from "../components/ChatTile";
import { LuSearch, LuChevronRight } from "react-icons/lu";
import { AppleTypewriterText } from "@/app/components/ui/AppleTypewriterText";

export default function Direct() {
    return (
        <div className="min-h-dvh bg-black text-white flex flex-col px-3 py-6 relative overflow-hidden">
            <div className="flex items-center justify-between">
                <AppleTypewriterText text="Messages" className="text-2xl" />
                <LuSearch />
            </div>

            <div className="">
                <div className="flex items-center justify-between">
                    <AppleTypewriterText text="Groups" />
                    <LuChevronRight />
                </div>
                <div className="flex items-center justify-between">
                    <h3>Groups</h3>
                    <LuChevronRight />
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <ul className="mt-6 space-y-3">
                    <ChatTile
                        id="1"
                        sender="John Doe"
                        unread={0}
                        message="Hello, how are you doing?"
                        timestamp={new Date()}
                        isRead={false}
                        avatar="/stack_menu_logo.png"
                    />
                    <ChatTile
                        id="1"
                        sender="John Doe"
                        unread={0}
                        message="Hello, how are you doing today that is that message?"
                        timestamp={new Date()}
                        isRead={true}
                        avatar="/stact-gate_black_on_white.png"
                    />
                    <ChatTile
                        id="1"
                        sender="John Doe"
                        unread={0}
                        message="Hello, how are you doing?"
                        timestamp={new Date()}
                        isRead={true}
                        avatar="/stack_menu_logo.png"
                    />
                    <ChatTile
                        id="1"
                        sender="John Doe"
                        unread={3}
                        message="Hello, how are you doing?"
                        timestamp={new Date()}
                        isRead={false}
                        avatar="/stact-gate_black_on_white.png"
                    />
                </ul>
            </motion.div>
        </div>
    );
}
