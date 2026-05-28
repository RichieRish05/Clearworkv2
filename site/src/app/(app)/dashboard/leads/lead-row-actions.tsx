"use client";

import { Archive, Mail, MoreVertical, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type Lead } from "@/lib/leads/types";

type Props = {
  lead: Lead;
  onEdit: () => void;
  onArchive: () => void;
};

export function LeadRowActions({ lead, onEdit, onArchive }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Actions for ${lead.name}`}
        >
          <MoreVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem onSelect={onEdit}>
          <Pencil />
          Edit lead
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={`mailto:${lead.primaryClient.email}`}>
            <Mail />
            Email client
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={onArchive}
          className="text-destructive focus:text-destructive [&_svg]:text-destructive!"
        >
          <Archive />
          Archive lead
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
