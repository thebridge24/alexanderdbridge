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
            <h3 className="mb-3 text-base font-medium text-neutral-500">
                Settings
            </h3>

            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                <button
                    type="button"
                    onClick={onScheduleToggle}
                    className="flex cursor-pointer size-40 shrink-0 flex-col justify-between rounded-3xl bg-neutral-100/90 p-4 text-left transition-colors hover:bg-neutral-200/70"
                >
                    <span className="flex size-9 items-center justify-center text-neutral-800">
                        <LuCalendar size={22} />
                    </span>

                    <div>
                        <p className="text-base font-medium leading-snug text-neutral-900">
                            Schedule Meeting
                        </p>

                        {scheduledDate && (
                            <p className="mt-1 text-[11px] font-medium text-[#800020]">
                                {scheduledDate}
                            </p>
                        )}
                    </div>
                </button>

                <div className="flex size-40 shrink-0 flex-col justify-between rounded-3xl bg-neutral-100/90 p-4">
                    <p className="text-base font-medium text-neutral-900">
                        Visibility
                    </p>

                    <p className="mt-1 text-xs leading-normal text-neutral-500">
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
                            p-1 w-20 duration-300 ${isGlobal ? "bg-[#800020]" : "bg-neutral-300"}
                        `}
                    >
                        <span
                            className={`
                                z-10 rounded-full bg-white ease-out shadow-sm transition-transform
                                duration-300 size-8 ${isGlobal ? "translate-x-10" : "translate-x-0"}
                            `}
                        />

                        <span
                            className={`
                                size-8 items-center justify-center transition-transform duration-300
                                flex ease-out ${isGlobal ? "-translate-x-8" : "translate-x-0"}
                            `}
                        >
                            {isGlobal ? <LuGlobe color="white" /> : <LuLock color="#525252 " />}
                        </span>
                    </button>
                </div>
            </div>
        </section>
    );
}
