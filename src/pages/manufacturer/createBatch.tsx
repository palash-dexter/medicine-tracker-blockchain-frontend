import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useCreateBatch } from "@/api/batches";
import ErrorBox from "../../components/shared/ErrorBox";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z
    .object({
        medicineName: z.string().trim().min(1, "Medicine name is required"),
        strength: z.string().trim().optional(),
        batchNumber: z.string().trim().min(1, "Batch number is required"),
        manufactureDate: z.string().min(1, "Manufacture date is required"),
        expiryDate: z.string().min(1, "Expiry date is required"),
        quantity: z
            .number({ error: "Enter a quantity" })
            .int("Quantity must be a whole number")
            .min(1, "Quantity must be at least 1"),
        mrp: z
            .number({ error: "Enter the MRP" })
            .positive("MRP must be greater than 0"),
    })
    .refine((v) => !v.manufactureDate || !v.expiryDate || v.expiryDate > v.manufactureDate, {
        message: "Expiry date must be after the manufacture date",
        path: ["expiryDate"],
    });

type FormValues = z.infer<typeof schema>;

function Field({
    id,
    label,
    optional,
    hint,
    error,
    className,
    children,
}: {
    id: string;
    label: string;
    optional?: boolean;
    hint?: string;
    error?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={`space-y-2 ${className ?? ""}`}>
            <Label htmlFor={id}>
                {label}
                {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
            </Label>
            {children}
            {error ? (
                <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            ) : (
                hint && <p className="text-xs text-muted-foreground">{hint}</p>
            )}
        </div>
    );
}

export default function CreateBatch() {
    const navigate = useNavigate();
    const mutation = useCreateBatch();

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            medicineName: "",
            strength: "",
            batchNumber: "",
            manufactureDate: "",
            expiryDate: "",
        },
    });

    const manufactureDate = watch("manufactureDate");

    const bind = (name: keyof FormValues) => ({
        id: name,
        "aria-invalid": errors[name] ? true : undefined,
        "aria-describedby": errors[name] ? `${name}-error` : undefined,
    });

    const onSubmit = (values: FormValues) => {
        mutation.mutate(
            { ...values, strength: values.strength || undefined },
            {
                onSuccess: (batch) =>
                    navigate(`/manufacturer/batches/${batch.id}`, { state: { justCreated: true } }),
            },
        );
    };

    return (
        <div className="mx-auto max-w-2xl space-y-8">
            <div>
                <Link
                    to="/manufacturer"
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ArrowLeft className="size-4" strokeWidth={1.75} />
                    Back to dashboard
                </Link>
                <h1 className="mt-4 text-2xl font-semibold tracking-tight">Create batch</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Register a new medicine batch. You can generate serials and send it to a
                    distributor next.
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                    <Field
                        id="medicineName"
                        label="Medicine name"
                        error={errors.medicineName?.message}
                        className="sm:col-span-2"
                    >
                        <Input
                            placeholder="e.g. Paracetamol"
                            {...bind("medicineName")}
                            {...register("medicineName")}
                        />
                    </Field>

                    <Field id="strength" label="Strength" optional error={errors.strength?.message}>
                        <Input placeholder="e.g. 500 mg" {...bind("strength")} {...register("strength")} />
                    </Field>

                    <Field id="batchNumber" label="Batch number" error={errors.batchNumber?.message}>
                        <Input
                            placeholder="e.g. PCM-2026-114"
                            {...bind("batchNumber")}
                            {...register("batchNumber")}
                        />
                    </Field>

                    <Field
                        id="manufactureDate"
                        label="Manufacture date"
                        error={errors.manufactureDate?.message}
                    >
                        <Input type="date" {...bind("manufactureDate")} {...register("manufactureDate")} />
                    </Field>

                    <Field id="expiryDate" label="Expiry date" error={errors.expiryDate?.message}>
                        <Input
                            type="date"
                            min={manufactureDate || undefined}
                            {...bind("expiryDate")}
                            {...register("expiryDate")}
                        />
                    </Field>

                    <Field id="quantity" label="Quantity" error={errors.quantity?.message}>
                        <Input
                            type="number"
                            inputMode="numeric"
                            placeholder="e.g. 10000"
                            {...bind("quantity")}
                            {...register("quantity", { valueAsNumber: true })}
                        />
                    </Field>

                    <Field
                        id="mrp"
                        label="MRP (max retail price)"
                        hint="Price per pack"
                        error={errors.mrp?.message}
                    >
                        <Input
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            placeholder="e.g. 45.00"
                            {...bind("mrp")}
                            {...register("mrp", { valueAsNumber: true })}
                        />
                    </Field>
                </div>

                {mutation.error && <ErrorBox message={mutation.error.message} />}

                <div className="flex items-center gap-3">
                    <Button type="submit" disabled={mutation.isPending}>
                        {mutation.isPending && (
                            <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                        )}
                        {mutation.isPending ? "Creating..." : "Create batch"}
                    </Button>
                    <Link to="/manufacturer" className={buttonVariants({ variant: "ghost" })}>
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
}