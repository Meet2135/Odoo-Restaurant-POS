import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Moon } from "lucide-react";

export function Navbar() {
    return (
        <header className="fixed top-0 z-50 w-full transition-all">
            <div className="container flex h-20 items-center justify-between">
                <Link href="/" className="flex items-center space-x-2">
                    {/* Logo Icon */}
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-5 w-5"
                        >
                            <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                            <path d="M7 2v20" />
                            <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                        </svg>
                    </div>
                    <span className="text-xl font-bold tracking-tight text-white font-serif">RestroBit</span>
                </Link>

                <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-white/90">
                    <Link
                        href="#features"
                        className="transition-colors hover:text-orange-500 uppercase tracking-wide text-xs"
                    >
                        The Chapters
                    </Link>
                    <Link
                        href="#vision"
                        className="transition-colors hover:text-orange-500 uppercase tracking-wide text-xs"
                    >
                        Our Vision
                    </Link>
                    <button className="text-white/80 hover:text-white transition-colors">
                        <Moon className="h-5 w-5" />
                    </button>
                </nav>

                <div className="flex items-center gap-4">
                    <Link href="/signup">
                        <Button size="sm" className="rounded-full bg-orange-500 hover:bg-orange-600 text-white font-medium px-6 h-10 shadow-lg shadow-orange-500/20">
                            Begin Your Story
                        </Button>
                    </Link>
                </div>
            </div>
        </header>
    );
}
