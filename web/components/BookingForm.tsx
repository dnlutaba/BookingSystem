'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";
import { bookingSchema, type BookingInput } from "@/lib/validation/booking";
import { createBooking } from "@/app/booking/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function BookingForm({
  roomId,
  user,
  defaultCheckIn,
  defaultCheckOut,
  defaultGuests,
}: {
  roomId: number;
  user: User | null;
  defaultCheckIn?: string;
  defaultCheckOut?: string;
  defaultGuests?: number;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      roomId,
      checkInDate: defaultCheckIn ?? "",
      checkOutDate: defaultCheckOut ?? "",
      numGuests: defaultGuests ?? 2,
      guestName: "",
      guestEmail: "",
      guestPhone: "",
      specialRequests: "",
    },
  });

  async function onSubmit(values: BookingInput) {
    setSubmitting(true);
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined && value !== "") formData.set(key, String(value));
    });

    const result = await createBooking(formData);
    setSubmitting(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Booking confirmed!");
    router.push("/");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="checkInDate">Check in</Label>
          <Input id="checkInDate" type="date" min={today} {...register("checkInDate")} />
          {errors.checkInDate && (
            <p className="text-sm text-destructive">{errors.checkInDate.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="checkOutDate">Check out</Label>
          <Input id="checkOutDate" type="date" min={today} {...register("checkOutDate")} />
          {errors.checkOutDate && (
            <p className="text-sm text-destructive">{errors.checkOutDate.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="numGuests">Number of guests</Label>
        <Input id="numGuests" type="number" min={1} {...register("numGuests")} />
        {errors.numGuests && (
          <p className="text-sm text-destructive">{errors.numGuests.message}</p>
        )}
      </div>

      {!user && (
        <div className="space-y-4 rounded-lg border border-border p-4">
          <p className="text-sm font-medium text-secondary">Your details</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="guestName">Full name</Label>
              <Input id="guestName" {...register("guestName")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="guestEmail">Email</Label>
              <Input id="guestEmail" type="email" {...register("guestEmail")} />
              {errors.guestEmail && (
                <p className="text-sm text-destructive">{errors.guestEmail.message}</p>
              )}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="guestPhone">Phone (optional)</Label>
            <Input id="guestPhone" {...register("guestPhone")} />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="specialRequests">Special requests (optional)</Label>
        <Textarea id="specialRequests" rows={3} {...register("specialRequests")} />
      </div>

      <Button type="submit" size="lg" disabled={submitting} className="w-full">
        {submitting ? "Booking..." : "Confirm Booking"}
      </Button>
    </form>
  );
}
