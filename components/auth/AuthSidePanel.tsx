import { BarChart3, Package, Smartphone } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function AuthSidePanel() {
    return (
        <div className="hidden lg:flex flex-col justify-between p-12 bg-[#FDF4EC] text-zinc-900 h-full relative overflow-hidden">
            {/* Logo */}
            <div className="z-10 flex items-center gap-2 mb-12">
                <div className="p-2 bg-orange-500 rounded-lg shadow-sm">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-6 h-6 text-white"
                    >
                        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                        <path d="M7 2v20" />
                        <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                    </svg>
                </div>
                <span className="text-xl font-bold tracking-tight text-zinc-900">RestroBit</span>
            </div>

            <div className="z-10 max-w-lg mb-auto">
                <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 mb-4 leading-tight">
                    Master your restaurant operations <span className="text-orange-500">seamlessly.</span>
                </h1>
                <p className="text-lg text-zinc-500 mb-12">
                    The all-in-one POS solution designed specifically for modern culinary environments.
                </p>

                <div className="space-y-6">
                    <FeatureItem
                        icon={<BarChart3 className="w-5 h-5 text-orange-600" />}
                        title="Real-time Analytics"
                        description="Track sales, popular items, and peak hours as they happen."
                    />
                    <FeatureItem
                        icon={<Package className="w-5 h-5 text-orange-600" />}
                        title="Inventory Management"
                        description="Automated stock alerts and ingredient-level tracking."
                    />
                    <FeatureItem
                        icon={<Smartphone className="w-5 h-5 text-orange-600" />}
                        title="Table Side Ordering"
                        description="Mobile-ready interface for faster service and higher accuracy."
                    />
                </div>
            </div>

            {/* Testimonial */}
            <div className="z-10 mt-12 bg-white/50 backdrop-blur-sm p-6 rounded-2xl border border-white/50">
                <div className="flex gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <svg key={i} className="w-4 h-4 text-orange-500 fill-orange-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                        </svg>
                    ))}
                </div>
                <blockquote className="space-y-4">
                    <p className="text-sm font-medium text-zinc-700 italic">
                        "This POS system has completely transformed how we manage our restaurant. The speed and reliability are unmatched in the industry."
                    </p>
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 bg-zinc-200">
                            <AvatarImage src="/placeholder-user.jpg" />
                            <AvatarFallback>AH</AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="text-sm font-bold text-zinc-900">Ahmed Halid</div>
                            <div className="text-xs text-zinc-500">Head Chef at Gourmet Kitchen</div>
                        </div>
                    </div>
                </blockquote>
            </div>

            {/* Background Gradient Effect - subtle generic gradient */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[500px] h-[500px] bg-orange-100/50 rounded-full blur-[100px]" />
        </div>
    );
}

function FeatureItem({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
    return (
        <div className="flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center border border-zinc-100">
                {icon}
            </div>
            <div>
                <h3 className="font-semibold text-zinc-900">{title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{description}</p>
            </div>
        </div>
    );
}
