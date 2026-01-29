"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Navbar } from "@/components/dashboard/Navbar"
import { FloorPlanSettings } from "@/components/dashboard/settings/FloorPlanSettings"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Loader2, Save } from "lucide-react"

// Types matching Prisma Enum
type PaymentType = 'CASH' | 'DIGITAL' | 'UPI_QR';

interface PaymentMethod {
    id: string;
    name: string;
    type: PaymentType;
    isEnabled: boolean;
    upiId?: string | null;
}

export default function SettingsPage() {
    const params = useParams<{ terminalId?: string | string[] }>();
    const terminalId = Array.isArray(params?.terminalId) ? params.terminalId[0] : params?.terminalId ?? null;

    const [methods, setMethods] = useState<PaymentMethod[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch Initial Data
    useEffect(() => {
        async function loadSettings() {
            if (!terminalId) {
                setError("Terminal ID is required to load settings.");
                setIsLoading(false);
                return;
            }

            try {
                const res = await fetch(`/api/settings?terminalId=${encodeURIComponent(terminalId)}`);
                if (!res.ok) throw new Error('Failed to load settings');
                const data = await res.json();

                // Sort to keep consistent order: Cash -> Digital -> UPI
                const order = { 'CASH': 1, 'DIGITAL': 2, 'UPI_QR': 3 };
                data.sort((a: PaymentMethod, b: PaymentMethod) => order[a.type] - order[b.type]);

                setMethods(data);
            } catch (err) {
                console.error(err);
                setError("Could not load settings. Is the database connected?");
            } finally {
                setIsLoading(false);
            }
        }
        loadSettings();
    }, [terminalId]);

    // Handlers
    const toggleMethod = (id: string, checked: boolean) => {
        setMethods(prev => prev.map(m =>
            m.id === id ? { ...m, isEnabled: checked } : m
        ));
    };

    const updateUpiId = (id: string, val: string) => {
        setMethods(prev => prev.map(m =>
            m.id === id ? { ...m, upiId: val } : m
        ));
    };

    const handleSave = async () => {
        setIsSaving(true);
        setError(null);

        // Client-side validation
        if (!methods.some(m => m.isEnabled)) {
            setError("At least one payment method must be enabled.");
            setIsSaving(false);
            return;
        }

        try {
            if (!terminalId) {
                setError("Terminal ID is required to save settings.");
                setIsSaving(false);
                return;
            }

            const res = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ methods, terminalId })
            });

            const result = await res.json();
            if (!res.ok) throw new Error(result.error || 'Failed to save');

            alert("Settings saved successfully!"); // Simple feedback
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteRestaurant = async () => {
        if (!confirm("CRITICAL WARNING: This will delete ALL data (Products, Orders, History). Are you absolutely sure?")) {
            return;
        }

        setIsSaving(true);
        try {
            const res = await fetch('/api/settings/reset', { method: 'DELETE' });
            if (!res.ok) throw new Error("Failed to reset data");

            alert("Restaurant data has been wiped.");
            alert("Restaurant data has been wiped.");
            // Redirect to dashboard root to trigger fresh state/onboarding
            window.location.href = '/dashboard';
        } catch (error) {
            console.error(error);
            setError("Failed to delete data. Check console.");
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-50 flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading settings...
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50 flex flex-col">
            <Navbar />

            <main className="flex-1 p-8 container mx-auto max-w-6xl">
                <div className="mb-8 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Point of Sale &gt; Settings</h1>
                            <p className="text-muted-foreground">Manage your restaurant configuration</p>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-md border border-red-200">
                        {error}
                    </div>
                )}

                <div className="space-y-6">
                    <Tabs defaultValue="payments" className="w-full">
                        <TabsList className="mb-4">
                            <TabsTrigger value="payments">Payment Methods</TabsTrigger>
                            <TabsTrigger value="floor-plan">Floor Plan & Tables</TabsTrigger>
                        </TabsList>

                        <TabsContent value="payments" className="space-y-6">
                            <div className="flex items-center justify-end mb-4">
                                <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                    Save Changes
                                </Button>
                            </div>

                            <Card>
                                <CardHeader className="bg-[#f0f0f0] py-3 px-6">
                                    <CardTitle className="text-lg font-medium">Payment Configuration</CardTitle>
                                </CardHeader>
                                <CardContent className="p-6 space-y-6">

                                    {/* Render Cash & Digital first */}
                                    <div className="grid gap-6 md:grid-cols-2">
                                        {methods.filter(m => m.type !== 'UPI_QR').map((method) => (
                                            <div key={method.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-zinc-50 transition-colors">
                                                <Checkbox
                                                    id={method.id}
                                                    checked={method.isEnabled}
                                                    onCheckedChange={(c) => toggleMethod(method.id, c as boolean)}
                                                />
                                                <div className="grid gap-1.5 leading-none">
                                                    <Label htmlFor={method.id} className="text-sm font-medium cursor-pointer">
                                                        {method.name}
                                                    </Label>
                                                    <p className="text-sm text-muted-foreground">
                                                        {method.type === 'CASH'
                                                            ? "Standard cash drawer operation."
                                                            : "External card terminal or bank transfer."}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <Separator />

                                    {/* Render UPI Section */}
                                    {methods.filter(m => m.type === 'UPI_QR').map((method) => (
                                        <div key={method.id} className="flex flex-col gap-4 p-3 rounded-lg hover:bg-zinc-50 transition-colors">
                                            <div className="flex items-start space-x-3">
                                                <Checkbox
                                                    id={method.id}
                                                    checked={method.isEnabled}
                                                    onCheckedChange={(c) => toggleMethod(method.id, c as boolean)}
                                                />
                                                <div className="grid gap-1.5 leading-none">
                                                    <Label htmlFor={method.id} className="text-sm font-medium cursor-pointer">
                                                        {method.name}
                                                    </Label>
                                                    <p className="text-sm text-muted-foreground">
                                                        Generate a dynamic QR code at checkout.
                                                    </p>
                                                </div>
                                            </div>

                                            {method.isEnabled && (
                                                <div className="ml-7 flex items-center gap-4 animate-in slide-in-from-top-2 fade-in">
                                                    <Label htmlFor={`upi-${method.id}`} className="whitespace-nowrap font-medium">
                                                        Link UPI ID:
                                                    </Label>
                                                    <Input
                                                        id={`upi-${method.id}`}
                                                        value={method.upiId || ''}
                                                        onChange={(e) => updateUpiId(method.id, e.target.value)}
                                                        className="max-w-[300px] h-9 border-zinc-300 focus:border-primary"
                                                        placeholder="e.g. business@okicici"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    ))}


                                    {/* Danger Zone */}
                                    <Separator className="my-6" />

                                    <div className="rounded-md border border-red-200 bg-red-50 p-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h3 className="text-sm font-medium text-red-900">Delete Restaurant Data</h3>
                                                <p className="text-sm text-red-700 mt-1">
                                                    Permanently delete all products, orders, and sessions. This cannot be undone.
                                                </p>
                                            </div>
                                            <Button
                                                variant="destructive"
                                                onClick={handleDeleteRestaurant}
                                                disabled={isSaving}
                                            >
                                                Delete Data
                                            </Button>
                                        </div>
                                    </div>

                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="floor-plan">
                            <FloorPlanSettings terminalId={terminalId} />
                        </TabsContent>
                    </Tabs>
                </div>
            </main>
        </div>
    )
}
