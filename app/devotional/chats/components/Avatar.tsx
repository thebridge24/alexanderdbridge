import Image from "next/image";
import type { AvatarProps } from "../types/props";

export default function Avatar({ src, alt, size = 48, className = "" }: AvatarProps) {
    return (
        <div className={`relative shrink-0 rounded-full overflow-hidden ${className}`} style={{ width: size, height: size }}>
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
