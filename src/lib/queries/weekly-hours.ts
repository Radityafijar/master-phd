import { prisma } from "@/lib/db";
import { fromDbPrepType } from "@/lib/prep-meta";
import {
  formatHours,
  hoursFromMinutes,
  lastNWeeks,
  sessionInWeek,
  weekRangeFor,
} from "@/lib/weekly-hours";

export type WeeklyHoursSummary = {
  thisWeekHours: number;
  thisWeekLabel: string;
  empty: boolean;
  modules: Array<{
    id: string;
    title: string;
    type: string;
    hours: number;
    hoursLabel: string;
  }>;
  history: Array<{
    week: string;
    monday: string;
    sunday: string;
    total: number;
    byModule: Record<string, number>;
  }>;
  lastFourWeeks: Array<{ week: string; total: number }>;
};

export async function getWeeklyHours(now = new Date()): Promise<WeeklyHoursSummary> {
  const weeks = lastNWeeks(8, now);
  const oldest = weeks[weeks.length - 1]?.start ?? weekRangeFor(now).start;
  const [modules, sessions] = await Promise.all([
    prisma.prepModule.findMany({
      select: { id: true, title: true, type: true },
      orderBy: { title: "asc" },
    }),
    prisma.studySession.findMany({
      where: { startedAt: { gte: oldest } },
      select: { prepModuleId: true, startedAt: true, durationMin: true },
    }),
  ]);

  const current = weeks[0] ?? weekRangeFor(now);
  const thisWeekMinutes = sessions
    .filter((session) => sessionInWeek(session.startedAt, current))
    .reduce((sum, session) => sum + session.durationMin, 0);
  const thisWeekHours = hoursFromMinutes(thisWeekMinutes);

  const moduleHours = modules.map((prepModule) => {
    const minutes = sessions
      .filter(
        (session) =>
          session.prepModuleId === prepModule.id && sessionInWeek(session.startedAt, current),
      )
      .reduce((sum, session) => sum + session.durationMin, 0);
    const hours = hoursFromMinutes(minutes);
    return {
      id: prepModule.id,
      title: prepModule.title,
      type: fromDbPrepType(prepModule.type),
      hours,
      hoursLabel: `${formatHours(hours)}h this week`,
    };
  });

  const history = weeks.map((week) => {
    const byModule: Record<string, number> = {};
    let totalMinutes = 0;
    for (const prepModule of modules) {
      const minutes = sessions
        .filter(
          (session) =>
            session.prepModuleId === prepModule.id && sessionInWeek(session.startedAt, week),
        )
        .reduce((sum, session) => sum + session.durationMin, 0);
      byModule[prepModule.id] = hoursFromMinutes(minutes);
      totalMinutes += minutes;
    }
    return {
      week: week.label,
      monday: week.monday,
      sunday: week.sunday,
      total: hoursFromMinutes(totalMinutes),
      byModule,
    };
  });

  return {
    thisWeekHours,
    thisWeekLabel: `${formatHours(thisWeekHours)} hours`,
    empty: thisWeekHours === 0,
    modules: moduleHours,
    history,
    lastFourWeeks: history.slice(0, 4).map((row) => ({ week: row.week, total: row.total })),
  };
}
