"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import {
  ChevronsUpDown,
  CreditCard,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  MessagesSquare,
  PanelLeft,
  Receipt,
  Settings,
  User2,
} from "lucide-react";

import { logout } from "@/app/(main)/auth/logout/actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Leads", href: "/dashboard/leads", icon: FolderKanban },
] as const;

const LEAD_DETAIL_TABS = [
  { label: "Overview", segment: "", icon: LayoutDashboard },
  { label: "Invoices", segment: "/invoices", icon: Receipt },
  { label: "Communication", segment: "/communication", icon: MessagesSquare },
] as const;

type AppSidebarClientProps = {
  fullName: string | null;
  email: string | null;
  hasProfile: boolean;
};

export function AppSidebarClient({
  fullName,
  email,
  hasProfile,
}: AppSidebarClientProps) {
  const pathname = usePathname();
  const { toggleSidebar } = useSidebar();
  const currentLeadId = useParams<{ id?: string }>().id;

  const displayName = fullName ?? email ?? "Account";

  return (
    <Sidebar
      variant="floating"
      collapsible="icon"
      className={cn(
        "**:data-[slot=sidebar-inner]:rounded-2xl",
        "**:data-[slot=sidebar-inner]:bg-white",
        "**:data-[slot=sidebar-inner]:shadow-none",
        "**:data-[slot=sidebar-inner]:ring-neutral-200/70",
      )}
    >
      <SidebarHeader className="px-3 pt-3 pb-2 group-data-[collapsible=icon]:px-1.5">
        <div
          className={cn(
            "flex items-center justify-between",
            "group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-1.5",
          )}
        >
          <Link
            href="/dashboard"
            className="flex size-8 items-center justify-center rounded-md transition-opacity hover:opacity-80"
            aria-label="Home"
          >
            <Image
              src="/logo.png"
              alt="Logo"
              width={28}
              height={28}
              className="size-7 object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={toggleSidebar}
            className="flex size-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200/60 hover:text-neutral-900"
            aria-label="Toggle sidebar"
          >
            <PanelLeft
              className={cn(
                "size-4 transition-transform duration-200",
                "group-data-[collapsible=icon]:rotate-180",
              )}
            />
          </button>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 group-data-[collapsible=icon]:px-1.5">
        <SidebarGroup className="px-0">
          <SidebarGroupLabel className="px-2 text-[11px] font-medium tracking-[0.08em] text-neutral-400 uppercase">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === item.href
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                const showLeadTabs =
                  item.href === "/dashboard/leads" && currentLeadId;
                const leadBase = `/dashboard/leads/${currentLeadId}`;

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.label}
                      className={cn(
                        "h-8 gap-2.5 rounded-md text-[13px] text-neutral-700",
                        "data-[active=true]:bg-neutral-200/70 data-[active=true]:text-neutral-900",
                      )}
                    >
                      <Link href={item.href}>
                        <Icon className="size-3.75 text-neutral-500 group-data-[active=true]/menu-button:text-neutral-800" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                    {showLeadTabs && (
                      <SidebarMenuSub className="gap-0.5">
                        {LEAD_DETAIL_TABS.map((tab) => {
                          const TabIcon = tab.icon;
                          const href = `${leadBase}${tab.segment}`;
                          const tabActive =
                            tab.segment === ""
                              ? pathname === leadBase
                              : pathname === href ||
                                pathname.startsWith(`${href}/`);
                          return (
                            <SidebarMenuSubItem key={tab.segment}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={tabActive}
                                className={cn(
                                  "text-[13px] text-neutral-600 [&>svg]:size-3.5 [&>svg]:text-neutral-500",
                                  "data-[active=true]:bg-neutral-200/70 data-[active=true]:text-neutral-900",
                                  "data-[active=true]:[&>svg]:text-neutral-800",
                                )}
                              >
                                <Link href={href}>
                                  <TabIcon />
                                  <span>{tab.label}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                      </SidebarMenuSub>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {hasProfile && (
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-neutral-200/70"
                  >
                    <Avatar size="sm" />
                    <span className="flex-1 truncate text-[13px] font-medium text-neutral-900">
                      {displayName}
                    </span>
                    <ChevronsUpDown className="ml-auto size-3.5 shrink-0 text-neutral-400" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  side="top"
                  align="start"
                  sideOffset={8}
                  className="w-64 rounded-xl p-0"
                >
                  <div className="flex items-center gap-3 p-3">
                    <Avatar size="lg" />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-semibold text-neutral-900">
                        {displayName}
                      </span>
                      {email && fullName && (
                        <span className="truncate text-xs text-neutral-500">
                          {email}
                        </span>
                      )}
                    </div>
                  </div>

                  <DropdownMenuSeparator className="mx-0" />

                  <div className="p-1">
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/account">
                        <Settings />
                        <span>Account</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/billing">
                        <CreditCard />
                        <span>Billing</span>
                      </Link>
                    </DropdownMenuItem>
                  </div>

                  <DropdownMenuSeparator className="mx-0" />

                  <div className="p-1">
                    <DropdownMenuItem onSelect={() => logout()}>
                      <LogOut />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}

function Avatar({ size }: { size: "sm" | "lg" }) {
  const sizeClass = size === "sm" ? "size-7" : "size-9";
  const iconClass = size === "sm" ? "size-4" : "size-5";

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-violet-500 via-fuchsia-500 to-orange-400 text-white",
        sizeClass,
      )}
    >
      <User2 className={iconClass} />
    </div>
  );
}
