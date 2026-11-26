"use client";

import type { GroupSettingsProps } from "../types/props";
import { LuCalendar, LuGlobe, LuLock } from "react-icons/lu";

export default function GroupSettings({
    onChange,
    visibility,
    scheduledDate,
    onScheduleToggle,
}: GroupSettingsProps) {
    const isGlobal = visibility === "public";

    return (
        <section>
            <h3 className="mb-3 font-medium">
                Settings
            </h3>

            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                <button
                    type="button"
                    onClick={onScheduleToggle}
                    className="flex cursor-pointer p-4 size-40 shrink-0 flex-col justify-between rounded-3xl bg-neutral-900 border border-neutral-800/70 text-left transition-colors hover:bg-neutral-800/80"
                >
                    <span className="flex size-9 items-center justify-center text-neutral-200">
                        <LuCalendar size={22} />
                    </span>

                    <div>
                        <p className="text-base font-medium leading-snug text-neutral-100">
                            Schedule Meeting
                        </p>

                        {scheduledDate && (
                            <p className="mt-1 text-[11px] font-medium text-rose-400">
                                {scheduledDate}
                            </p>
                        )}
                    </div>
                </button>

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
                                size-8 items-center justify-center transition-transform duration-300
                                flex ease-out ${isGlobal ? "-translate-x-8" : "translate-x-0"}
                            `}
                        >
                            {isGlobal ? <LuGlobe color="white" /> : <LuLock color="#f5f5f5 " />}
                        </span>
                    </button>
                </div>
            </div>
        </section>
    );
}
