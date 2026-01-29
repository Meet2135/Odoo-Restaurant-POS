"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Mail, Lock, Moon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthSidePanel } from "@/components/auth/AuthSidePanel"

export default function SignupPage() {
    const router = useRouter()
    const [firstName, setFirstName] = useState("")
    const [lastName, setLastName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)
        setIsSubmitting(true)

        const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ")

        try {
            const response = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, name }),
            })

            const payload = await response.json()
            if (!response.ok) {
                setError(payload?.error ?? "Unable to create your account. Please try again.")
                return
            }

            router.push("/dashboard")
        } catch (err) {
            console.error("Signup error", err)
            setError("Unexpected error. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="w-full h-screen grid lg:grid-cols-2">
            <AuthSidePanel />

            <div className="flex items-center justify-center p-8 bg-white relative">
                <div className="max-w-[400px] w-full space-y-8">
                    <div className="flex flex-col space-y-2 text-center lg:text-left">
                        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Create an account</h1>
                        <p className="text-zinc-500">Enter your information below to create your account</p>
                    </div>

                    <form className="grid gap-6" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="first-name" className="font-semibold text-zinc-700">First name</Label>
                                <Input
                                    id="first-name"
                                    placeholder="John"
                                    required
                                    value={firstName}
                                    onChange={(event) => setFirstName(event.target.value)}
                                    autoComplete="given-name"
                                    className="h-11 bg-zinc-50 border-zinc-200"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="last-name" className="font-semibold text-zinc-700">Last name</Label>
                                <Input
                                    id="last-name"
                                    placeholder="Doe"
                                    required
                                    value={lastName}
                                    onChange={(event) => setLastName(event.target.value)}
                                    autoComplete="family-name"
                                    className="h-11 bg-zinc-50 border-zinc-200"
                                />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email" className="font-semibold text-zinc-700">Email Address</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    required
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    autoComplete="email"
                                    className="pl-9 h-11 bg-zinc-50 border-zinc-200"
                                />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="password" className="font-semibold text-zinc-700">Password</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    autoComplete="new-password"
                                    placeholder="••••••••"
                                    className="pl-9 h-11 bg-zinc-50 border-zinc-200"
                                />
                            </div>
                        </div>

                        {error ? <p className="text-sm text-destructive font-medium">{error}</p> : null}

                        <Button className="w-full h-11 bg-orange-500 hover:bg-orange-600 text-white font-bold shadow-sm" size="lg" type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Creating account..." : "Create Account"}
                        </Button>
                    </form>

                    <p className="px-8 text-center text-sm text-muted-foreground leading-relaxed">
                        By clicking continue, you agree to our{" "}
                        <Link href="#" className="underline underline-offset-4 hover:text-orange-600 font-medium">
                            Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link href="#" className="underline underline-offset-4 hover:text-orange-600 font-medium">
                            Privacy Policy
                        </Link>
                        .
                    </p>

                    <p className="text-center text-sm text-zinc-500">
                        Already have an account?{" "}
                        <Link href="/login" className="font-semibold text-orange-600 hover:text-orange-500">
                            Sign in
                        </Link>
                    </p>
                </div>

                {/* Floating Action Button */}
                <button className="absolute bottom-8 right-8 p-3 bg-white rounded-full shadow-lg border border-zinc-100 hover:shadow-xl transition-shadow text-zinc-600">
                    <Moon className="h-5 w-5" />
                </button>
            </div>
        </div>
    )
}
