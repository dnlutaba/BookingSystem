'use client'

import { useRouter, useSearchParams } from "next/navigation";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROOM_TYPES = [
  { value: "all", label: "All types" },
  { value: "suite", label: "Suite" },
  { value: "deluxe", label: "Deluxe" },
  { value: "standard", label: "Standard" },
];

const SORT_OPTIONS = [
  { value: "name_asc", label: "Name (A-Z)" },
  { value: "name_desc", label: "Name (Z-A)" },
  { value: "price_asc", label: "Price (low to high)" },
  { value: "price_desc", label: "Price (high to low)" },
  { value: "capacity_asc", label: "Capacity (low to high)" },
  { value: "capacity_desc", label: "Capacity (high to low)" },
];

export function RoomFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  function update(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`/rooms?${params.toString()}`);
  }

  return (
    <div className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-5">
      <div className="space-y-1.5">
        <Label>Room type</Label>
        <Select
          key={searchParams.get("type") ?? "all"}
          defaultValue={searchParams.get("type") ?? "all"}
          onValueChange={(value) => update("type", value)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROOM_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="min-price">Min price</Label>
        <Input
          key={searchParams.get("minPrice") ?? ""}
          id="min-price"
          type="number"
          min={0}
          placeholder="0"
          defaultValue={searchParams.get("minPrice") ?? ""}
          onBlur={(e) => update("minPrice", e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="max-price">Max price</Label>
        <Input
          key={searchParams.get("maxPrice") ?? ""}
          id="max-price"
          type="number"
          min={0}
          placeholder="Any"
          defaultValue={searchParams.get("maxPrice") ?? ""}
          onBlur={(e) => update("maxPrice", e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="capacity">Guests</Label>
        <Input
          key={searchParams.get("capacity") ?? ""}
          id="capacity"
          type="number"
          min={1}
          placeholder="Any"
          defaultValue={searchParams.get("capacity") ?? ""}
          onBlur={(e) => update("capacity", e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label>Sort by</Label>
        <Select
          key={searchParams.get("sort") ?? "name_asc"}
          defaultValue={searchParams.get("sort") ?? "name_asc"}
          onValueChange={(value) => update("sort", value)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
