import { Outlet } from "react-router-dom";
import ActingAsPicker from "../components/shared/ActingASPicker";
import AppSidebar from "../components/shared/AppSidebar";
import ErrorBox from "../components/shared/ErrorBox";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { ROLES, type RoleKey } from "@/config/roles";
import { useActingOrg } from "@/hooks/use-acting-org";

export default function CompanyLayout({ role }: { role: RoleKey }) {
    const config = ROLES[role];
    const acting = useActingOrg(config.orgType);

    return (
        <SidebarProvider>
            <AppSidebar role={role} />
            <SidebarInset>
                <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
                    <span className="text-sm font-medium">{config.label}</span>
                    {config.orgType && (
                        <div className="ml-auto">
                            <ActingAsPicker
                                orgs={acting.orgs}
                                selectedId={acting.selectedId}
                                isLoading={acting.isLoading}
                                onSelect={acting.select}
                            />
                        </div>
                    )}
                </header>

                <div className="flex-1 p-6 md:p-8">
                    {acting.error ? (
                        <ErrorBox message={acting.error.message} onRetry={() => acting.refetch()} />
                    ) : acting.ready ? (
                        <Outlet key={acting.activeId ?? "none"} />
                    ) : (
                        <div className="space-y-4">
                            <Skeleton className="h-8 w-64" />
                            <Skeleton className="h-40 w-full" />
                        </div>
                    )}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}