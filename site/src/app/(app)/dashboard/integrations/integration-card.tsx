import { type ReactNode } from "react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type IntegrationState = "available" | "connected" | "coming_soon";

type Props = {
  name: string;
  description: string;
  logo: ReactNode | string;
  state: IntegrationState;
  accent?: "teal" | "neutral";
  onConnect?: () => void;
  pending?: boolean;
};

export function IntegrationCard({
  name,
  description,
  logo,
  state,
  accent = "neutral",
  onConnect,
  pending,
}: Props) {


  return (
    <div
      className={cn(
        "group relative flex items-center gap-4 overflow-hidden rounded-xl bg-white p-4 ring-1 ring-neutral-200/80 transition",
        state !== "coming_soon" && "hover:ring-neutral-300",
        state === "coming_soon" && "opacity-80",
      )}
    >
      <span
        aria-hidden
        className={cn("absolute inset-y-0 left-0 w-[3px]")}
      />
      <div className="shrink-0 pl-1">
        {typeof logo === "string" ? (
          <Image
            src={logo}
            alt={name}
            width={44}
            height={44}
            className="size-11 rounded-lg object-cover"
          />
        ) : (
          logo
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-[15px] leading-tight font-medium tracking-tight text-neutral-900">
            {name}
          </h3>
          {state === "connected" && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium tracking-[0.14e uppercase">
              Connected
            </span>
          )}
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-neutral-500">
          {description}
        </p>
      </div>
      <div className="shrink-0">
        {state === "coming_soon" ? (
          <span className="rounded-full px-3 py-1 text-[10px] font-medium tracking-[0.14em] text-neutral-400 uppercase ring-1 ring-neutral-200">
            Coming soon
          </span>
        ) : state === "connected" ? (
          <Button
            type="button"
            onClick={onConnect}
            disabled={pending}
            className="h-8 rounded-full bg-white px-3.5 text-xs font-medium text-neutral-700 shadow-none ring-1 ring-neutral-200 hover:bg-neutral-50 hover:text-neutral-900 disabled:opacity-60"
          >
            {pending ? "Loading…" : "Manage"}
          </Button>
        ) : (
          <Button
            type="button"
            onClick={onConnect}
            disabled={pending}
            className={cn(
              "h-8 gap-1.5 rounded-full px-3.5 text-xs font-medium shadow-sm disabled:opacity-60",
            )}
          >
            {pending ? "Connecting…" : "Connect"}
          </Button>
        )}
      </div>
    </div>
  );
}
