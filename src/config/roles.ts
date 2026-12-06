import {
    Factory,
    Flag,
    LayoutDashboard,
    PackagePlus,
    Pill,
    ShieldCheck,
    ShoppingBag,
    Truck,
    type LucideIcon,
} from "lucide-react";
import type { OrgType } from "../api/organization";

export type RoleKey = "manufacturer" | "distributor" | "pharmacy" | "regulator";

export interface NavItem {
    label: string;
    to: string;
    icon: LucideIcon;
}

export interface RoleConfig {
    label: string;
    icon: LucideIcon;
    /** Which companies the "Acting as" picker lists. Regulator has none. */
    orgType?: OrgType;
    nav: NavItem[];
}

export const ROLES: Record<RoleKey, RoleConfig> = {
    manufacturer: {
        label: "Manufacturer",
        icon: Factory,
        orgType: "MANUFACTURER",
        nav: [
            { label: "Dashboard", to: "/manufacturer", icon: LayoutDashboard },
            { label: "Create batch", to: "/manufacturer/batches/new", icon: PackagePlus },
        ],
    },
    distributor: {
        label: "Distributor",
        icon: Truck,
        orgType: "DISTRIBUTOR",
        nav: [{ label: "Dashboard", to: "/distributor", icon: LayoutDashboard }],
    },
    pharmacy: {
        label: "Pharmacy",
        icon: Pill,
        orgType: "PHARMACY",
        nav: [
            { label: "Dashboard", to: "/pharmacy", icon: LayoutDashboard },
            { label: "Mark as sold", to: "/pharmacy/sell", icon: ShoppingBag },
        ],
    },
    regulator: {
        label: "Regulator",
        icon: ShieldCheck,
        nav: [
            { label: "Dashboard", to: "/regulator", icon: LayoutDashboard },
            { label: "Reports", to: "/regulator/reports", icon: Flag },
        ],
    },
};