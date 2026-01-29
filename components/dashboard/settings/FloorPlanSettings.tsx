
"use client"

import { useEffect, useMemo, useState } from "react"
import { Plus, LayoutGrid, Loader2, X, Armchair, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { TableCard } from "./TableCard"

interface Table {
    id: string;
    number: string;
    seats: number;
    isActive?: boolean;
    status?: "AVAILABLE" | "OCCUPIED" | "RESERVED";
}

interface Floor {
    id: string;
    name: string;
    tables: Table[];
    posTerminalId?: string | null;
}

export function FloorPlanSettings({ terminalId }: { terminalId: string | null }) {
    const [floors, setFloors] = useState<Floor[]>([]);
    const [activeFloorId, setActiveFloorId] = useState<string>("");
    const [isAddFloorOpen, setIsAddFloorOpen] = useState(false);
    const [newFloorName, setNewFloorName] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    const activeFloor = useMemo(() => {
        if (!activeFloorId) return floors[0];
        return floors.find((f) => f.id === activeFloorId) || floors[0];
    }, [floors, activeFloorId]);

    useEffect(() => {
        async function loadFloors() {
            if (!terminalId) {
                setError('terminalId is required to load floor plans');
                setLoading(false);
                return;
            }
            setLoading(true);
            setError(null);
            try {
                const res = await fetch(`/api/floors?terminalId=${encodeURIComponent(terminalId)}`, { cache: 'no-store' });
                if (!res.ok) throw new Error('Failed to load floors');
                const data: Floor[] = await res.json();
                setFloors(data);
                if (data.length > 0) {
                    setActiveFloorId(data[0].id);
                }
            } catch (err: any) {
                console.error(err);
                setError(err.message || 'Unable to load floors');
            } finally {
                setLoading(false);
            }
        }

        loadFloors();
    }, [terminalId]);

    // Actions
    const addFloor = async () => {
        const name = newFloorName.trim();
        if (!terminalId) {
            setError('terminalId is required to create a floor');
            return;
        }
        if (!name) return;
        setActionLoading(true);
        setError(null);
        try {
            const res = await fetch('/api/floors', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, posTerminalId: terminalId }),
            });

            const payload = await res.json();
            if (!res.ok) throw new Error(payload.error || 'Failed to create floor');

            const newFloor: Floor = payload;
            setFloors((prev) => [...prev, newFloor]);
            setActiveFloorId(newFloor.id);
            setNewFloorName("");
            setIsAddFloorOpen(false);
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to create floor');
        } finally {
            setActionLoading(false);
        }
    };

    const deleteFloor = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (floors.length <= 1) {
            alert("You must have at least one floor.");
            return;
        }
        if (!confirm("Delete this floor and all its tables?")) return;

        setActionLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/floors/${id}?terminalId=${encodeURIComponent(terminalId ?? '')}`, { method: 'DELETE' });
            const payload = await res.json();
            if (!res.ok) throw new Error(payload.error || 'Failed to delete floor');

            const remaining = floors.filter(f => f.id !== id);
            setFloors(remaining);
            if (activeFloorId === id && remaining[0]) {
                setActiveFloorId(remaining[0].id);
            }
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to delete floor');
        } finally {
            setActionLoading(false);
        }
    };

    const addTable = async () => {
        if (!activeFloor || !terminalId) return;

        // Auto-increment logic
        const existingNumbers = activeFloor.tables.map(t => parseInt(t.number.replace(/\D/g, '')) || 0);
        const nextNum = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;

        const newTable = {
            number: `T${nextNum}`,
            seats: 4, // Default
        };

        setActionLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/floors/${activeFloor.id}/tables?terminalId=${encodeURIComponent(terminalId)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newTable),
            });
            const payload = await res.json();
            if (!res.ok) throw new Error(payload.error || 'Failed to add table');

            const created: Table = payload;
            const updatedFloors = floors.map(f => {
                if (f.id === activeFloor.id) {
                    return { ...f, tables: [...f.tables, created] };
                }
                return f;
            });
            setFloors(updatedFloors);
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to add table');
        } finally {
            setActionLoading(false);
        }
    };

    const removeTable = async (tableId: string) => {
        setActionLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/tables/${tableId}`, { method: 'DELETE' });
            const payload = await res.json();
            if (!res.ok) throw new Error(payload.error || 'Failed to delete table');

            const updatedFloors = floors.map(f => {
                if (f.id === activeFloor?.id) {
                    return { ...f, tables: f.tables.filter(t => t.id !== tableId) };
                }
                return f;
            });
            setFloors(updatedFloors);
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to delete table');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <Card className="border-border shadow-sm overflow-hidden bg-white">
                <CardHeader className="bg-white border-b py-5 px-6">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <LayoutGrid className="h-5 w-5 text-primary" />
                        Floor Plan Manager
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-8 flex items-center gap-3 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading floor plan...
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-border shadow-sm overflow-hidden bg-white">
            <CardHeader className="bg-white border-b py-5 px-6">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <LayoutGrid className="h-5 w-5 text-primary" />
                            Floor Plan Manager
                        </CardTitle>
                        <CardDescription className="mt-1">
                            Configure layout for dining areas and tables.
                        </CardDescription>
                    </div>

                    <Dialog open={isAddFloorOpen} onOpenChange={setIsAddFloorOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-primary hover:bg-primary/90 text-white shadow-sm gap-2">
                                <Plus className="h-4 w-4" /> Add Floor
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New Floor</DialogTitle>
                                <DialogDescription>Create a new section for your restaurant.</DialogDescription>
                            </DialogHeader>
                            <div className="py-4">
                                <Label htmlFor="name" className="mb-2 block">Floor Name</Label>
                                <Input
                                    id="name"
                                    placeholder="e.g. Roof Top"
                                    value={newFloorName}
                                    onChange={(e) => setNewFloorName(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <DialogFooter>
                                <Button onClick={addFloor} disabled={actionLoading}>
                                    {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Floor'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </CardHeader>

            <CardContent className="p-0">
                {error && (
                    <div className="px-6 py-4 bg-red-50 border-b border-red-200 text-sm text-red-700 flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 mt-0.5" />
                        <div>{error}</div>
                    </div>
                )}
                <Tabs value={activeFloorId || floors[0]?.id} onValueChange={setActiveFloorId} className="w-full">

                    {/* Tabs Header - Styled to handle few or many items gracefully */}
                    <div className="border-b bg-white">
                        <TabsList className="h-14 w-full justify-start gap-1 rounded-none bg-transparent p-0 px-6 overflow-x-auto no-scrollbar scroll-smooth">
                            {floors.map(floor => (
                                <TabsTrigger
                                    key={floor.id}
                                    value={floor.id}
                                    className="relative h-14 rounded-none border-b-2 border-transparent px-6 font-medium text-muted-foreground transition-all 
                                    hover:text-foreground 
                                    data-[state=active]:border-primary data-[state=active]:bg-primary/5 data-[state=active]:text-primary"
                                >
                                    {floor.name}
                                    <span
                                        role="button"
                                        onClick={(e) => deleteFloor(floor.id, e)}
                                        className="ml-2 rounded-full p-0.5 opacity-0 hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100 transition-all"
                                    >
                                        <X className="h-3 w-3" />
                                    </span>
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </div>

                    <div className="p-8 bg-zinc-50/50 min-h-[500px]">
                        {floors.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-zinc-200 rounded-xl bg-zinc-50/30">
                                <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                                    <LayoutGrid className="h-8 w-8 text-zinc-300" />
                                </div>
                                <h3 className="text-lg font-medium text-zinc-900">No floors yet</h3>
                                <p className="text-sm text-zinc-500 max-w-sm mt-1 mb-6">
                                    Add a floor to start creating table layouts.
                                </p>
                                <Button onClick={() => setIsAddFloorOpen(true)} variant="secondary">
                                    Add Floor
                                </Button>
                            </div>
                        ) : (
                            floors.map(floor => (
                                <TabsContent key={floor.id} value={floor.id} className="mt-0 space-y-8 focus-visible:ring-0">

                                    {/* Floor Header / Toolbar */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
                                            <Armchair className="h-4 w-4" />
                                            <span>{floor.tables.length} Tables</span>
                                        </div>
                                        <Button
                                            onClick={addTable}
                                            variant="outline"
                                            className="bg-white border-primary/20 hover:border-primary hover:bg-primary/5 text-primary gap-2 shadow-sm"
                                            disabled={actionLoading}
                                        >
                                            {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                                            Add Table
                                        </Button>
                                    </div>

                                    {/* Grid Area */}
                                    {floor.tables.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-zinc-200 rounded-xl bg-zinc-50/30">
                                            <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                                                <LayoutGrid className="h-8 w-8 text-zinc-300" />
                                            </div>
                                            <h3 className="text-lg font-medium text-zinc-900">No tables yet</h3>
                                            <p className="text-sm text-zinc-500 max-w-sm mt-1 mb-6">
                                                Start by adding tables to this floor. They will be auto-numbered.
                                            </p>
                                            <Button onClick={addTable} variant="secondary" disabled={actionLoading}>
                                                {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Add First Table'}
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 animate-in fade-in zoom-in-95 duration-300">
                                            {floor.tables.map((table) => (
                                                <TableCard
                                                    key={table.id}
                                                    id={table.id}
                                                    number={table.number}
                                                    seats={table.seats}
                                                    isActive={table.isActive}
                                                    status={table.status}
                                                    onDelete={removeTable}
                                                    onUnreserve={async (id) => {
                                                        if (!confirm(`Unreserve table ${table.number}?`)) return;
                                                        try {
                                                            const res = await fetch("/api/pos/tables/reset-status", {
                                                                method: "POST",
                                                                headers: { "Content-Type": "application/json" },
                                                                body: JSON.stringify({ tableId: id, status: "AVAILABLE" })
                                                            });
                                                            if (res.ok) {
                                                                // Optimistic update
                                                                setFloors(prev => prev.map(f => {
                                                                    if (f.id === floor.id) {
                                                                        return { ...f, tables: f.tables.map(t => t.id === id ? { ...t, status: "AVAILABLE" as const } : t) }
                                                                    }
                                                                    return f;
                                                                }));
                                                            }
                                                        } catch (e) {
                                                            console.error("Failed to unreserve table", e)
                                                        }
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    )}

                                </TabsContent>
                            ))
                        )}
                    </div>
                </Tabs>
            </CardContent>
        </Card>
    )
}
