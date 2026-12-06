import type { Organization } from "../../api/organization";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

interface ActingAsPickerProps {
    orgs: Organization[];
    selectedId: string | null;
    isLoading?: boolean;
    onSelect: (id: string) => void;
}

export default function ActingAsPicker({
    orgs,
    selectedId,
    isLoading,
    onSelect,
}: ActingAsPickerProps) {
    if (isLoading) return <Skeleton className="h-9 w-52" />;
    if (orgs.length === 0) return null;

    const items = orgs.map((org) => ({ value: org.id, label: org.name }));

    return (
        <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted-foreground sm:inline">
                Acting as
            </span>
            <Select
                items={items}
                value={selectedId}
                onValueChange={(value) => {
                    if (value) onSelect(value);
                }}
            >
                <SelectTrigger className="w-52" aria-label="Acting as company">
                    <SelectValue placeholder="Select company" />
                </SelectTrigger>
                <SelectContent>
                    {orgs.map((org) => (
                        <SelectItem key={org.id} value={org.id}>
                            {org.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}