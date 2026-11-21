"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import ChatTile from "../components/ChatTile";
import GroupTile from "../components/GroupTile";
import { LuSearch, LuChevronRight } from "react-icons/lu";
import { AppleTypewriterText } from "@/app/components/ui/AppleTypewriterText";

export default function Direct() {
    return (
        <motion.div className="py-6">
            <header className="flex items-center justify-between px-3">
                <AppleTypewriterText text="Messages" className="text-2xl" />
                <button
                    type="button"
                    aria-label="Search..."
                    className="size-10 cursor-pointer grid place-items-center border rounded-full border-neutral-800 text-neutral-300 hover:text-white transition-all"
                >
                    <LuSearch size={15} />
                </button>
            </header>

            <div className="space-y-3 px-3 my-4">
                <div className="flex items-center justify-between">
                    <AppleTypewriterText text="Groups" />
                    <Link href="/groups">
                        <LuChevronRight size={22} />
                    </Link>
                </div>
                <div className="flex snap-x snap-mandatory scrollbar-none gap-4 overflow-x-auto">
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
                        lastMessage="The time is not here and I am not waiting for the time to show up now"
                        participants={[
                            "/stack_menu_logo.png",
                            "/stact-gate_black_on_white.png"
                        ]}
                    />
                    <GroupTile
                        id="3"
                        unread={5}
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
                </div>
            </div>

            <motion.ul
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="rounded-t-3xl bg-neutral-950 border border-neutral-900 overflow-hidden divide-y divide-neutral-900"
            >
                <ChatTile
                    id="1"
                    sender="John Doe Is Man Your Boat"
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
            </motion.ul>
        </motion.div>
    );
}
