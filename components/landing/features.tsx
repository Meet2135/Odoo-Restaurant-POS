import Image from "next/image";
import { Star } from "lucide-react";

export function Features() {
    return (
        <section id="features" className="bg-zinc-50 py-24 md:py-32">
            <div className="container space-y-32">
                {/* Feature 1: Pizza / Precision */}
                <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
                    <div className="relative mx-auto w-full max-w-[600px]">
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl shadow-2xl">
                            <Image
                                src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1981&auto=format&fit=crop"
                                alt="Perfect Pizza"
                                fill
                                className="object-cover transition-transform duration-700 hover:scale-105"
                            />
                        </div>
                        {/* Floating Star Badge */}
                        <div className="absolute -bottom-6 -right-6 flex h-20 w-20 items-center justify-center rounded-xl bg-orange-500 shadow-lg text-white">
                            <Star className="h-10 w-10 fill-current" />
                        </div>
                    </div>

                    <div className="flex flex-col justify-center space-y-6 lg:pl-10">
                        <h2 className="text-4xl font-serif font-medium leading-tight text-zinc-900 md:text-5xl">
                            The perfect plate,
                            <br />
                            <span className="text-orange-500 italic">every single time.</span>
                        </h2>
                        <p className="text-lg text-zinc-600 leading-relaxed font-light">
                            In the heat of service, precision is your best ally. Our visual-first interface ensures that what the chef envisions is exactly what the server delivers. No more whispers lost in translation—just pure culinary execution.
                        </p>
                        <div className="pt-4">
                            <span className="inline-block border-b-2 border-orange-200 pb-1 text-xs font-bold uppercase tracking-widest text-orange-500">
                                Culinary Precision
                            </span>
                        </div>
                    </div>
                </div>

                {/* Feature 2: Pasta / Evolution */}
                <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
                    <div className="order-2 lg:order-1 flex flex-col justify-center space-y-6 lg:pr-10">
                        <h2 className="text-4xl font-serif font-medium leading-tight text-zinc-900 md:text-5xl">
                            A menu that
                            <br />
                            <span className="text-orange-500 italic">breathes and evolves.</span>
                        </h2>
                        <p className="text-lg text-zinc-600 leading-relaxed font-light">
                            Your kitchen is alive. Why shouldn&apos;t your system be? RestroBit adapts to your daily specials and seasonal shifts instantly, whispering updates to your staff so they can tell the story of your ingredients with confidence.
                        </p>
                        <div className="pt-4">
                            <span className="inline-block border-b-2 border-orange-200 pb-1 text-xs font-bold uppercase tracking-widest text-orange-500">
                                Dynamic Gastronomy
                            </span>
                        </div>
                    </div>

                    <div className="order-1 lg:order-2 relative mx-auto w-full max-w-[600px]">
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl shadow-2xl">
                            <Image
                                src="https://images.unsplash.com/photo-1473093295043-cdd812d0e601?q=80&w=2070&auto=format&fit=crop"
                                alt="Delicious Pasta"
                                fill
                                className="object-cover transition-transform duration-700 hover:scale-105"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
