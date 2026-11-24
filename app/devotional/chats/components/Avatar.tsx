import Image from "next/image";
import type { AvatarProps } from "../types/props";

export default function Avatar({ src, alt, size = 48, className = "" }: AvatarProps) {
    return (
        <div className={`relative rounded-full overflow-hidden ${className}`} style={{ width: size, height: size }}>
            <Image
                fill
                src={src}
                alt={alt || "image"}
                style={{ objectFit: "cover" }}
            />
        </div>
    );
}
