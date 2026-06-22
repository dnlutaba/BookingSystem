'use client'

import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { User as UserIcon } from "lucide-react";
import { logout } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/UserAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function displayName(user: User) {
  const first = (user.user_metadata?.first_name as string | undefined) ?? "";
  const last = (user.user_metadata?.last_name as string | undefined) ?? "";
  const name = `${first} ${last}`.trim();
  return name || user.email || "Guest";
}

export function UserMenu({ user }: { user: User | null }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          user ? (
            <button
              type="button"
              aria-label="Account menu"
              className="rounded-full transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          ) : (
            <Button variant="outline" size="icon" aria-label="Account menu" />
          )
        }
      >
        {user ? <UserAvatar name={displayName(user)} /> : <UserIcon className="size-4" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {user ? (
          <>
            <div className="flex items-center gap-2.5 px-1.5 py-1.5">
              <UserAvatar name={displayName(user)} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{displayName(user)}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => logout()}>Sign out</DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem render={<Link href="/login" />}>Sign in</DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/register" />}>Create account</DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
