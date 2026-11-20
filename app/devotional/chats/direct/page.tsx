"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import ChatTile from "../components/ChatTile";
import GroupTile from "../components/GroupTile";
import { LuSearch, LuChevronRight } from "react-icons/lu";
import { AppleTypewriterText } from "@/app/components/ui/AppleTypewriterText";

export default function Direct() {
    return (
        <motion.div
            className="min-h-dvh bg-black text-white flex flex-col py-6 relative overflow-hidden"
        >
            <div className="flex items-center justify-between px-3">
                <AppleTypewriterText text="Messages" className="text-2xl" />
                <LuSearch />
            </div>

            <div className="space-y-2 px-3">
                <div className="flex items-center justify-between">
                    <AppleTypewriterText text="Groups" />
                    <Link href="/groups">
                        <LuChevronRight />
                    </Link>
                </div>
                <div className="flex items-center gap-3 overflow-x-auto py-2">
                    <GroupTile
                        id="1"
                        unread={0}
                        sender="Alice Smith"
                        name="Jesus Community"
                        avatar="/stack_menu_logo.png"
                        lastMessage="Hello, everyone!"
                        participants={[
                            "/stack_menu_logo.png",
                            "/stact-gate_black_on_white.png",
                            "/stack_menu_logo.png",
                            "/stact-gate_black_on_white.png",
                            "/stack_menu_logo.png",
                            "/stact-gate_black_on_white.png",
                            "/stack_menu_logo.png",
                            "/stact-gate_black_on_white.png"
                        ]}
                    />
                    <GroupTile
                        id="2"
                        unread={3}
                        sender="John Smith"
                        name="Winners circle"
                        avatar="/business.png"
                        lastMessage="The time is not here"
                        participants={[
                            "/stack_menu_logo.png",
                            "/stact-gate_black_on_white.png"
                        ]}
                    />
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <ul className="mt-6 px-3 dark:bg-zinc-800 rounded-lg shadow-md">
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
                        id="2"
                        sender="John Doe"
                        unread={0}
                        message="Hello, how are you doing today that is that message?"
                        timestamp={new Date()}
                        isRead={true}
                        avatar="/stact-gate_black_on_white.png"
                    />
                    <ChatTile
                        id="3"
                        sender="John Doe"
                        unread={0}
                        message="Hello, how are you doing?"
                        timestamp={new Date()}
                        isRead={true}
                        avatar="/stack_menu_logo.png"
                    />
                    <ChatTile
                        id="4"
                        sender="John Doe"
                        unread={3}
                        message="Hello, how are you doing?"
                        timestamp={new Date()}
                        isRead={false}
                        avatar="/stact-gate_black_on_white.png"
                    />
                </ul>
            </motion.div>
        </motion.div>
    );
}
