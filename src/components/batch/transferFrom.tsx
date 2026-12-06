import { LoaderCircle, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useOrganizations, type OrgType } from "../../api/organization";
import { useCreateTransfer } from "../../api/transfers";
import ErrorBox from "../shared/ErrorBox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

interface TransferFormProps {
    batchId: string;
    /** Which kind of company the batch is sent to */
    toType: OrgType;
    title: string;
    /** e.g. "distributor" or "pharmacy" */
    recipientLabel: string;
    onSent?: (recipientName: string) => void;
}

/** Shared by manufacturer (-> distributor) and distributor (-> pharmacy). */
export default function TransferForm({
    batchId,
    toType,
    title,
    recipientLabel,
    onSent,
}: TransferFormProps) {
    const orgsQuery = useOrganizations(toType);
    const transfer = useCreateTransfer();
    const [toOrgId, setToOrgId] = useState<string | null>(null);

    const orgs = orgsQuery.data ?? [];
    const items = orgs.map((org) => ({ value: org.id, label: org.name }));

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!toOrgId) return;
        transfer.mutate(
            { batchId, toOrgId },
            {
                onSuccess: () => {
                    const name = orgs.find((org) => org.id === toOrgId)?.name ?? recipientLabel;
                    onSent?.(name);
                },
            },
        );
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>
                    The {recipientLabel} will need to confirm receipt.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {orgsQuery.error ? (
                    <ErrorBox message={orgsQuery.error.message} onRetry={() => orgsQuery.refetch()} />
                ) : orgsQuery.isLoading ? (
                    <Skeleton className="h-9 w-full" />
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="recipient" className="capitalize">
                                {recipientLabel}
                            </Label>
                            <Select items={items} value={toOrgId} onValueChange={setToOrgId}>
                                <SelectTrigger id="recipient" className="w-full">
                                    <SelectValue placeholder={`Choose a ${recipientLabel}`} />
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

                        {transfer.error && <ErrorBox message={transfer.error.message} />}

                        <Button type="submit" disabled={!toOrgId || transfer.isPending}>
                            {transfer.isPending ? (
                                <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                            ) : (
                                <Send strokeWidth={1.75} />
                            )}
                            {transfer.isPending ? "Sending..." : "Send"}
                        </Button>
                    </form>
                )}
            </CardContent>
        </Card>
    );
}