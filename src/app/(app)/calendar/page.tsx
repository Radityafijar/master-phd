import { listDeadlines } from "@/lib/queries/deadlines";
import { DeadlineCalendar } from "@/components/calendar/deadline-calendar";
import { PageHeader } from "@/components/ui/page-header";

export default async function CalendarPage() {
  const deadlines = await listDeadlines();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Kalender Deadline"
        description="Kalender WIB untuk deadline program, beasiswa, dan prasyarat. Tingkat keyakinan tetap ditampilkan di daftar samping."
      />
      <DeadlineCalendar
        deadlines={deadlines.map((deadline) => ({
          id: deadline.id,
          date: deadline.date.toISOString(),
          title: deadline.title,
          confidence: deadline.confidence,
          program: deadline.program
            ? { id: deadline.program.id, name: deadline.program.name }
            : null,
          scholarship: deadline.scholarship
            ? { id: deadline.scholarship.id, name: deadline.scholarship.name }
            : null,
        }))}
      />
    </section>
  );
}
