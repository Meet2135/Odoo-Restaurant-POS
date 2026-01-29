import Link from "next/link";
import { Twitter, Instagram, Facebook, Linkedin } from "lucide-react";

export function Footer() {
    return (
        <footer className="bg-white border-t border-zinc-100 py-12 md:py-16">
            <div className="container">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                    <div className="flex items-center gap-2">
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
                        <span className="text-xl font-bold tracking-tight text-zinc-900 font-serif">RestroBit</span>
                    </div>

                    <div className="flex flex-wrap gap-8 md:gap-12">
                        <div className="flex flex-col gap-4">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-900">The Kitchen Manual</h4>
                            <Link href="#" className="text-xs text-zinc-500 hover:text-orange-500 uppercase tracking-wide">Features</Link>
                            <Link href="#" className="text-xs text-zinc-500 hover:text-orange-500 uppercase tracking-wide">Pricing</Link>
                            <Link href="#" className="text-xs text-zinc-500 hover:text-orange-500 uppercase tracking-wide">Guide</Link>
                        </div>

                        <div className="flex flex-col gap-4">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-900">Service Guidelines</h4>
                            <Link href="#" className="text-xs text-zinc-500 hover:text-orange-500 uppercase tracking-wide">Privacy</Link>
                            <Link href="#" className="text-xs text-zinc-500 hover:text-orange-500 uppercase tracking-wide">Terms</Link>
                        </div>

                        <div className="flex flex-col gap-4">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-900">Connect With Us</h4>
                            <div className="flex gap-4">
                                <Link href="#" className="text-zinc-400 hover:text-orange-500"><Twitter className="h-4 w-4" /></Link>
                                <Link href="#" className="text-zinc-400 hover:text-orange-500"><Instagram className="h-4 w-4" /></Link>
                                <Link href="#" className="text-zinc-400 hover:text-orange-500"><Facebook className="h-4 w-4" /></Link>
                                <Link href="#" className="text-zinc-400 hover:text-orange-500"><Linkedin className="h-4 w-4" /></Link>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-16 border-t border-zinc-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-[10px] text-zinc-400 uppercase tracking-widest">
                        Crafting digital tools that honor the art of hospitality. Since 2024.
                    </p>
                    <p className="text-[10px] text-zinc-300 uppercase tracking-widest">
                        © {new Date().getFullYear()} RestroBit. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
