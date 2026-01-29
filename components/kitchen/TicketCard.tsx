import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    status: 'pending' | 'prepared';
    category: string;
}

export interface Order {
    id: string; // "#2205"
    orderNumber?: string;
    tableNumber?: string;
    status: 'to_cook' | 'preparing' | 'completed';
    items: OrderItem[];
    timestamp: Date;
}

interface TicketCardProps {
    order: Order;
    onItemClick: (orderId: string, itemId: string) => void;
    onUpdateStatus: (orderId: string, status: 'to_cook' | 'preparing' | 'completed') => void;
    onCancel: (orderId: string) => void;
}

import { Button } from "@/components/ui/button";
import { XCircle, Play, CheckCircle, RotateCcw } from "lucide-react";

export function TicketCard({ order, onItemClick, onUpdateStatus, onCancel }: TicketCardProps) {
    const isCompleted = order.status === 'completed';

    return (
        <div
            className={cn(
                "flex flex-col bg-white rounded-xl overflow-hidden shadow-sm border hover:shadow-md transition-all",
                isCompleted && "opacity-80 bg-zinc-50"
            )}
        >
            {/* Header */}
            <div className={cn(
                "p-3 flex justify-between items-center border-b",
                order.status === 'to_cook' ? "bg-red-50/50 border-red-100" :
                order.status === 'preparing' ? "bg-amber-50/50 border-amber-100" : "bg-green-50/50 border-green-100"
            )}>
                <div className="flex flex-col">
                    <h3 className="text-xl font-bold font-serif text-zinc-900 leading-none">{order.orderNumber || order.id}</h3>
                    <span className="text-xs text-muted-foreground mt-1">
                        Table: {order.tableNumber || "N/A"} • {order.items.length} Items
                    </span>
                </div>
                <div className="text-xs font-mono text-muted-foreground bg-white/50 px-2 py-1 rounded">
                    {new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
            </div>

            {/* Items */}
            <div className="p-4 flex flex-col gap-3 max-h-[300px] overflow-y-auto">
                {order.items.map((item) => (
                    <div
                        key={item.id}
                        onClick={(e) => {
                            e.stopPropagation();
                            onItemClick(order.id, item.id);
                        }}
                        className={cn(
                            "flex items-start gap-3 text-sm transition-all select-none hover:bg-zinc-50 p-1.5 -mx-1.5 rounded cursor-pointer",
                            item.status === 'prepared' ? "text-zinc-400" : "text-zinc-900"
                        )}
                    >
                        <span className={cn(
                            "font-bold min-w-[24px] text-center rounded bg-zinc-100 text-zinc-700 h-6 leading-6",
                             item.status === 'prepared' && "bg-zinc-50 text-zinc-300"
                        )}>{item.quantity}</span>
                        <div className="flex-1">
                            <span className={cn(
                                "font-medium blocking",
                                item.status === 'prepared' && "line-through decoration-zinc-300"
                            )}>{item.name}</span>
                        </div>
                        {item.status === 'prepared' && <CheckCircle2 className="h-4 w-4 ml-auto text-green-500 shrink-0" />}
                    </div>
                ))}
            </div>

            {/* Action Footer */}
            <div className="p-3 bg-zinc-50 border-t flex gap-2 mt-auto">
                {order.status === 'to_cook' && (
                    <>
                        <Button 
                            variant="destructive" 
                            size="sm" 
                            className="flex-1 bg-white text-destructive border border-destructive/20 hover:bg-destructive/10 hover:border-destructive/30 shadow-sm"
                            onClick={() => onCancel(order.id)}
                        >
                            <XCircle className="h-4 w-4 mr-1.5" /> Cancel
                        </Button>
                        <Button 
                            size="sm" 
                            className="flex-[2] bg-red-600 hover:bg-red-700 text-white shadow-sm"
                            onClick={() => onUpdateStatus(order.id, 'preparing')}
                        >
                            <Play className="h-4 w-4 mr-1.5" /> Start Cooking
                        </Button>
                    </>
                )}

                {order.status === 'preparing' && (
                    <>
                         <Button 
                            variant="outline" 
                            size="icon" 
                            className="text-muted-foreground border-zinc-200"
                            onClick={() => onUpdateStatus(order.id, 'to_cook')}
                            title="Back to To Cook"
                        >
                            <RotateCcw className="h-4 w-4" />
                        </Button>
                        <Button 
                            variant="destructive" 
                            size="icon" 
                            className="bg-white text-destructive border border-destructive/20 hover:bg-destructive/10"
                            onClick={() => onCancel(order.id)}
                            title="Cancel Order"
                        >
                            <XCircle className="h-4 w-4" />
                        </Button>
                       
                        <Button 
                            size="sm" 
                            className="flex-1 bg-green-600 hover:bg-green-700 text-white shadow-sm"
                            onClick={() => onUpdateStatus(order.id, 'completed')}
                        >
                            <CheckCircle className="h-4 w-4 mr-1.5" /> Complete
                        </Button>
                    </>
                )}

                {order.status === 'completed' && (
                     <div className="w-full text-center text-xs font-medium text-green-600 py-1.5 bg-green-50 rounded border border-green-100 flex items-center justify-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Completed
                     </div>
                )}
            </div>
        </div>
    );
}
