import { LuSearch } from "react-icons/lu";
import { HeaderProps } from "../types/ui";
import { AppleTypewriterText } from "@/app/components/ui/AppleTypewriterText";

export default function Header({ heading }: HeaderProps) {
    return (
        <header className="flex items-center justify-between p-3 border-b border-white/10">
            <AppleTypewriterText text={heading} className="text-2xl" />
            <button
                type="button"
                aria-label="Search..."
                className="size-10 cursor-pointer grid place-items-center border rounded-full border-neutral-800 text-neutral-300 hover:text-white transition-all"
            >
                <LuSearch size={15} />
            </button>
        </header>
    );
}
