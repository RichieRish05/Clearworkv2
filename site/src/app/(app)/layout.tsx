import { Fraunces } from "next/font/google";

import { AppSidebar } from "@/components/app/app-sidebar";
import { GridPattern } from "@/components/ui/grid-pattern";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz", "SOFT"],
});

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className={fraunces.variable}>
          <GridPattern
            width={56}
            height={56}
            className="stroke-slate-300/25 fill-transparent mask-[radial-gradient(ellipse_at_center,black_95%)]"
          />
          <header className="relative flex h-12 items-center gap-2 px-3 md:hidden">
            <SidebarTrigger />
          </header>
          <div className="relative flex flex-1 flex-col">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
