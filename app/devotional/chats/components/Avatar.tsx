import Image from "next/image";
import { AvatarProps } from "../types/ui";
import placeholder from "@/public/alexander_logo.png";

export default function Avatar({ src, alt, size = 50, className = "" }: AvatarProps) {
    return (
        <div className={`relative rounded-full overflow-hidden ${className}`} style={{ width: size, height: size }}>
            <Image
                layout="fill"
                objectFit="cover"
                alt={alt || "image"}
                src={src || placeholder}
            />
        </div>
    );
}
