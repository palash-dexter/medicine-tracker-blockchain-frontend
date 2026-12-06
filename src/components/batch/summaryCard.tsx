import type { LucideIcon } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SummaryCard({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value: number;
    icon: LucideIcon;
}) {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardDescription>{label}</CardDescription>
                    <Icon className="size-4 text-muted-foreground" strokeWidth={1.75} />
                </div>
                <CardTitle className="text-3xl font-semibold tabular-nums tracking-tight">
                    {value.toLocaleString("en-IN")}
                </CardTitle>
            </CardHeader>
        </Card>
    );
}