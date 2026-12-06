import { Menu } from "@base-ui/react/menu";
import {
    ChevronDown,
    Factory,
    Pill,
    ScanLine,
    ShieldCheck,
    Truck,
    type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

type Role = {
    label: string;
    description: string;
    to: string;
    icon: LucideIcon;
};

const COMPANY_ROLES: Role[] = [
    {
        label: "Manufacturer",
        description: "Create batches and ship them out",
        to: "/manufacturer",
        icon: Factory,
    },
    {
        label: "Distributor",
        description: "Receive stock and pass it on",
        to: "/distributor",
        icon: Truck,
    },
    {
        label: "Pharmacy",
        description: "Receive stock and sell packs",
        to: "/pharmacy",
        icon: Pill,
    },
    {
        label: "Regulator",
        description: "Track batches and handle recalls",
        to: "/regulator",
        icon: ShieldCheck,
    },
];

const CONSUMER_ROLE: Role = {
    label: "Check a medicine",
    description: "Scan a pack to see if it's genuine",
    to: "/verify",
    icon: ScanLine,
};

const NAV_LINKS = [
    { label: "How it works", href: "#how-it-works" },
    { label: "Verify a medicine", href: "/verify" },
    { label: "About", href: "#about" },
];

const itemClass =
    "group/item flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 outline-none " +
    "transition-colors data-[highlighted]:bg-accent";

function RoleItem({ role, emphasis = false }: { role: Role; emphasis?: boolean }) {
    const Icon = role.icon;
    return (
        <Menu.Item render={<Link to={role.to} />} className={itemClass}>
            <span
                className={
                    "flex size-8 shrink-0 items-center justify-center rounded-md border " +
                    (emphasis
                        ? "border-primary/20 bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground")
                }
            >
                <Icon className="size-4" strokeWidth={1.75} />
            </span>
            <span className="flex min-w-0 flex-col">
                <span
                    className={
                        "text-sm font-medium leading-tight " +
                        (emphasis ? "text-primary" : "text-foreground")
                    }
                >
                    {role.label}
                </span>
                <span className="text-xs leading-snug text-muted-foreground">
                    {role.description}
                </span>
            </span>
        </Menu.Item>
    );
}

export default function Navbar() {
    return (
        <header className="fixed inset-x-0 top-0 z-50">
            <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-6">
                {/* Logo placeholder: swap this block for the real logo later */}
                <Link
                    to="/"
                    className="justify-self-start rounded-md text-[17px] font-bold tracking-tight text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                >
                    Vayro
                </Link>

                {/* Centre links */}
                <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
                    {NAV_LINKS.map((link) => {
                        const className =
                            "rounded-full px-3.5 py-1.5 text-sm text-muted-foreground outline-none transition-colors " +
                            "hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
                        return link.href.startsWith("/") ? (
                            <Link key={link.label} to={link.href} className={className}>
                                {link.label}
                            </Link>
                        ) : (
                            <a key={link.label} href={link.href} className={className}>
                                {link.label}
                            </a>
                        );
                    })}
                </nav>

                {/* Role dropdown */}
                <div className="col-start-3 justify-self-end">
                    <Menu.Root>
                        <Menu.Trigger className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-transparent px-4 py-1.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:bg-foreground/5">
                            Open as
                            <ChevronDown
                                className="size-4 text-muted-foreground transition-transform duration-200 group-data-[popup-open]:rotate-180 motion-reduce:transition-none"
                                strokeWidth={1.75}
                            />
                        </Menu.Trigger>

                        <Menu.Portal>
                            <Menu.Positioner side="bottom" align="end" sideOffset={10}>
                                <Menu.Popup className="w-72 origin-[var(--transform-origin)] rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none transition-[opacity,transform] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 motion-reduce:transition-none">
                                    <Menu.Group>
                                        <Menu.GroupLabel className="px-2.5 pb-1.5 pt-2 text-xs text-muted-foreground">
                                            Open the demo as
                                        </Menu.GroupLabel>
                                        {COMPANY_ROLES.map((role) => (
                                            <RoleItem key={role.to} role={role} />
                                        ))}
                                    </Menu.Group>

                                    <Menu.Separator className="mx-2.5 my-1.5 h-px bg-border" />

                                    <RoleItem role={CONSUMER_ROLE} emphasis />
                                </Menu.Popup>
                            </Menu.Positioner>
                        </Menu.Portal>
                    </Menu.Root>
                </div>
            </div>
        </header>
    );
}