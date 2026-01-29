import Link from "next/link";
import { Button } from "@/components/ui/button";

export function CtaSection() {
    return (
        <section id="vision" className="relative overflow-hidden bg-white py-24 md:py-32">
            <div className="absolute inset-0 z-0 opacity-[0.03]">
                {/* Abstract pattern background placeholder */}
                <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path d="M0 100 C 20 0 50 0 100 100 Z" fill="currentColor" />
                </svg>
            </div>

            <div className="container relative z-10 flex flex-col items-center text-center">
                {/* Decorative Icons */}
                <div className="mb-8 flex gap-4 opacity-10">
                    {/* Simple shapes mirroring the background decorative elements */}
                    <div className="h-16 w-16 rounded-full bg-zinc-900" />
                    <div className="h-16 w-16 rotate-45 bg-zinc-900" />
                </div>

                <h2 className="max-w-3xl text-4xl font-serif font-medium leading-tight text-zinc-900 md:text-5xl lg:text-6xl italic">
                    The Epilogue: Insights from the Heart
                </h2>

                <p className="mt-8 max-w-2xl text-lg text-zinc-500 font-light">
                    Every night concludes with a story of success. Our dashboard isn&apos;t just data; it&apos;s the autobiography of your restaurant&apos;s growth, showing you where you shone and where tomorrow&apos;s opportunities lie.
                </p>

                <div className="mt-10 flex flex-wrap justify-center gap-4">
                    <div className="rounded-full border border-zinc-200 bg-white px-6 py-2 text-xs font-bold uppercase tracking-widest text-zinc-500">
                        Real-Time Pulse
                    </div>
                    <div className="rounded-full border border-zinc-200 bg-white px-6 py-2 text-xs font-bold uppercase tracking-widest text-zinc-500">
                        Cloud Wisdom
                    </div>
                </div>

                <div className="mt-12">
                    <Link href="/signup">
                        <Button size="lg" className="h-14 rounded-full bg-orange-500 px-10 text-white shadow-xl shadow-orange-500/20 hover:bg-orange-600 hover:shadow-orange-500/40 text-sm font-bold tracking-widest uppercase">
                            Start Your Next Chapter
                        </Button>
                    </Link>
                </div>
            </div>
        </section>
    );
}
