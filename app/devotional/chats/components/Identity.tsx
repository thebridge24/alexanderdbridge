"use client";

import type { IdentityProps } from "../types/props";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";

export default function Identity({
    name,
    badgeName,
    badgeSize,
    badgeClass,
    className = "",
    textClass = "",
    verificationTier,
}: IdentityProps) {
    return (
        <span className={`inline-flex items-center min-w-0 gap-1 ${className}`}>
            <span className={`min-w-0 truncate font-bold text-white ${textClass}`}>
                {name}
            </span>

            {verificationTier && (
                <VerifiedBadge
                    size={badgeSize}
                    className={badgeClass}
                    tier={verificationTier}
                    name={badgeName ?? name}
                />
            )}
        </span>
    );
}
