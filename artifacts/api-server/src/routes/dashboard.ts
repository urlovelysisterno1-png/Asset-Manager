import { Router } from "express";
import { db, notesTable, remindersTable, medicationsTable, tasksTable, eventsTable } from "@workspace/db";
import { eq, count, gte, lte, and } from "drizzle-orm";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/dashboard/summary", async (_req, res) => {
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  const [
    notesTotal,
    notesPinned,
    tasksTotal,
    tasksCompleted,
    remindersTotal,
    remindersActive,
    medicationsTotal,
    medicationsActive,
    eventsToday,
  ] = await Promise.all([
    db.select({ count: count() }).from(notesTable),
    db.select({ count: count() }).from(notesTable).where(eq(notesTable.pinned, true)),
    db.select({ count: count() }).from(tasksTable),
    db.select({ count: count() }).from(tasksTable).where(eq(tasksTable.completed, true)),
    db.select({ count: count() }).from(remindersTable),
    db.select({ count: count() }).from(remindersTable).where(eq(remindersTable.dismissed, false)),
    db.select({ count: count() }).from(medicationsTable),
    db.select({ count: count() }).from(medicationsTable).where(eq(medicationsTable.active, true)),
    db.select({ count: count() }).from(eventsTable).where(
      and(gte(eventsTable.startAt, todayStart), lte(eventsTable.startAt, todayEnd))
    ),
  ]);

  res.json({
    totalNotes: notesTotal[0].count,
    pinnedNotes: notesPinned[0].count,
    totalTasks: tasksTotal[0].count,
    completedTasks: tasksCompleted[0].count,
    pendingTasks: tasksTotal[0].count - tasksCompleted[0].count,
    totalReminders: remindersTotal[0].count,
    activeReminders: remindersActive[0].count,
    totalMedications: medicationsTotal[0].count,
    activeMedications: medicationsActive[0].count,
    upcomingEventsToday: eventsToday[0].count,
  });
});

router.get("/dashboard/upcoming", async (_req, res) => {
  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const [reminders, medications, events] = await Promise.all([
    db
      .select()
      .from(remindersTable)
      .where(
        and(
          gte(remindersTable.dueAt, now),
          lte(remindersTable.dueAt, in24h),
          eq(remindersTable.dismissed, false)
        )
      )
      .limit(5),
    db
      .select()
      .from(medicationsTable)
      .where(eq(medicationsTable.active, true))
      .limit(5),
    db
      .select()
      .from(eventsTable)
      .where(
        and(
          gte(eventsTable.startAt, now),
          lte(eventsTable.startAt, in24h)
        )
      )
      .limit(5),
  ]);

  res.json({ reminders, medications, events });
});

export default router;
