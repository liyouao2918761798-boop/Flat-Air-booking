import { notFound } from "next/navigation";
import BookingForm from "@/components/BookingForm";
import { getScheduleById } from "@/lib/schedules";

export const dynamic = "force-dynamic";

export default async function BookPage({ params }: { params: Promise<{ scheduleId: string }> }) {
  const { scheduleId } = await params;
  const schedule = await getScheduleById(scheduleId);

  if (!schedule) notFound();

  return <BookingForm schedule={schedule} />;
}
