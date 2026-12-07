"use client";

import Image from "next/image";
import { useState } from "react";
import type { AvatarProps } from "../types/props";

export default function Avatar({
    alt,
    src,
    name,
    size = 48,
    className = "",
}: AvatarProps) {
    const [hasError, setHasError] = useState(false);

    const showImage = Boolean(src) && !hasError;
    const initials = name?.trim().charAt(0).toUpperCase() || "?";

    return (
        <div
            style={{ width: size, height: size }}
            className={`
                relative grid shrink-0 place-items-center overflow-hidden rounded-full
                bg-neutral-900 text-base font-semibold text-neutral-200 ${className}
            `}
        >
            {showImage ? (
                <Image
                    fill
                    src={src!}
                    loading="eager"
                    sizes={`${size}px`}
                    alt={alt || name || "Avatar"}
                    style={{ objectFit: "cover" }}
                    onError={() => setHasError(true)}
                />
            ) : (
                <span aria-hidden="true">{initials}</span>
            )}
        </div>
    );
}
