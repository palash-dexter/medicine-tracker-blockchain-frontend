import { House } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar";
import { ROLES, type RoleKey } from "@/config/roles";

export default function AppSidebar({ role }: { role: RoleKey }) {
    const { pathname } = useLocation();
    const config = ROLES[role];
    const RoleIcon = config.icon;

    return (
        <Sidebar variant="inset" collapsible="icon">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" render={<Link to="/" />} tooltip="MedTrace home">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <RoleIcon className="size-4" strokeWidth={1.75} />
                            </span>
                            <span className="flex flex-col leading-tight">
                                <span className="text-sm font-semibold tracking-tight">MedTrace</span>
                                <span className="text-xs text-muted-foreground">{config.label}</span>
                            </span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Menu</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {config.nav.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <SidebarMenuItem key={item.to}>
                                        <SidebarMenuButton
                                            render={<Link to={item.to} />}
                                            isActive={pathname === item.to}
                                            tooltip={item.label}
                                        >
                                            <Icon strokeWidth={1.75} />
                                            <span>{item.label}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton render={<Link to="/" />} tooltip="Back to home">
                            <House strokeWidth={1.75} />
                            <span>Back to home</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}