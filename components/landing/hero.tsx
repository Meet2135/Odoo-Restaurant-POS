import Link from "next/link";
import { MoveDown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
    return (
        <section className="relative h-screen w-full overflow-hidden">
            {/* Background Image Overlay */}
            <div
                className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuD43V1vF0L54N0n40y0a8-6q-LWxJMv33N7FrVmja7JECMsIdPHX1zvsxzy_Rneu7ZaaX3c9CljtKb4VoYJgoFQBJbaxJn6rF8iMf8sC9xmCgz2TkROW5gGs12MQx-7qDZHS6-xr7lP0JxmoUqC3eZNMG7xySf882WHSLdp9bwE-ZOOoxRg5elYavu2xvowbOTh8RbREzmEn9Yk1nzWXOvXijUm1RZPjQ_ZMQDW4ZlMNCky7ZT6xCxnJv3MdO37po0JXYqvQXDE07o")',
                }}
            >
                <div className="absolute inset-0 bg-black/60" /> {/* Dark overlay */}
            </div>

            <div className="container relative z-10 flex h-full flex-col items-center justify-center text-center text-white pt-20">

                <h1 className="mb-8 max-w-5xl text-5xl font-medium leading-[1.1] sm:text-6xl md:text-7xl lg:text-8xl font-serif">
                    <span className="italic font-normal block mb-2">Every masterpiece</span>
                    deserves a <span className="text-orange-500 font-semibold">seamless</span>
                    <br />
                    <span className="text-orange-500 font-semibold">rhythm.</span>
                </h1>

                <p className="mb-10 max-w-2xl text-lg text-white/80 sm:text-xl font-light italic">
                    &ldquo;We don&apos;t just process orders; we translate passion from the kitchen to the guest&apos;s heart.&rdquo;
                </p>

                <Link href="#features">
                    <Button
                        className="h-14 rounded-full bg-white px-8 text-black hover:bg-white/90 transition-all text-sm font-bold tracking-widest uppercase hover:scale-105"
                    >
                        Discover the Difference
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </Link>

                {/* Scroll Indicator */}
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-white/50">
                    <MoveDown className="h-6 w-6" />
                </div>
            </div>
        </section>
    );
}
