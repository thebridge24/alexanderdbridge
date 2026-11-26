import Image from "next/image";
import type { AvatarProps } from "../types/props";

export default function Avatar({ src, alt, size = 48, className = "" }: AvatarProps) {
    return (
        <div
            style={{ width: size, height: size }}
            className={`relative shrink-0 rounded-full bg-neutral-800 overflow-hidden ${className}`}
        >
            <Image
                fill
                src={src}
                unoptimized
                sizes={`${size}px`}
                alt={alt || "image"}
                style={{ objectFit: "cover" }}
            />
        </div>
    );
}
