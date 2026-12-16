"use client";

import { LuLock, LuGlobe } from "react-icons/lu";
import type { GroupSettingsProps } from "../types/props";

export default function GroupSettings({
    onChange,
    visibility,
}: GroupSettingsProps) {
    const isGlobal = visibility === "public";

    return (
        <section>
            <h3 className="mb-3 font-medium">
                Settings
            </h3>

            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                <div className="flex p-4 size-40 shrink-0 flex-col justify-between rounded-3xl bg-neutral-900 border border-neutral-800/80">
                    <p className="text-base font-medium text-neutral-100">
                        Visibility
                    </p>

                    <p className="mt-1 text-xs leading-normal text-neutral-400">
                        {isGlobal
                            ? "Anybody can discover this group"
                            : "Only invited members can find this group"}
                    </p>

                    <button
                        type="button"
                        role="switch"
                        aria-checked={isGlobal}
                        aria-label="Group visibility"
                        onClick={() => onChange(isGlobal ? "private" : "public")}
                        className={`
                            relative cursor-pointer h-10 items-center rounded-full transition-colors flex
                            p-1 w-20 duration-300 ${isGlobal ? "bg-[#800020]" : "bg-neutral-800"}
                        `}
                    >
                        <span
                            className={`
                                z-10 rounded-full bg-neutral-100 ease-out shadow-sm transition-transform
                                duration-300 size-8 ${isGlobal ? "translate-x-10" : "translate-x-0"}
                            `}
                        />

                        <span
                            className={`
                                text-white items-center justify-center transition-transform duration-300
                                size-8 flex ease-out ${isGlobal ? "-translate-x-8" : "translate-x-0"}
                            `}
                        >
                            {isGlobal ? <LuGlobe /> : <LuLock />}
                        </span>
                    </button>
                </div>
            </div>
        </section>
    );
}
