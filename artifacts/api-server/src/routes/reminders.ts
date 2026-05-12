import { Router } from "express";
import { db, remindersTable } from "@workspace/db";
import { eq, desc, gte, and } from "drizzle-orm";
import {
  CreateReminderBody,
  UpdateReminderBody,
  UpdateReminderParams,
  DeleteReminderParams,
  DismissReminderParams,
  ListRemindersQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/reminders", async (req, res) => {
  const parsed = ListRemindersQueryParams.safeParse(req.query);
  const upcoming = parsed.success ? parsed.data.upcoming : undefined;

  const conditions = [];
  if (upcoming) {
    conditions.push(gte(remindersTable.dueAt, new Date()));
    conditions.push(eq(remindersTable.dismissed, false));
  }

  const reminders = await db
    .select()
    .from(remindersTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(remindersTable.dueAt));

  res.json(reminders);
});

router.post("/reminders", async (req, res) => {
  const body = CreateReminderBody.parse(req.body);
  const [reminder] = await db
    .insert(remindersTable)
    .values({
      title: body.title,
      description: body.description ?? null,
      dueAt: new Date(body.dueAt),
      dismissed: false,
      repeat: body.repeat ?? "none",
    })
    .returning();
  res.status(201).json(reminder);
});

router.patch("/reminders/:id", async (req, res) => {
  const { id } = UpdateReminderParams.parse({ id: Number(req.params.id) });
  const body = UpdateReminderBody.parse(req.body);
  const updateData: Record<string, unknown> = { ...body };
  if (body.dueAt) updateData.dueAt = new Date(body.dueAt);
  const [reminder] = await db
    .update(remindersTable)
    .set(updateData)
    .where(eq(remindersTable.id, id))
    .returning();
  if (!reminder) return res.status(404).json({ error: "Reminder not found" });
  res.json(reminder);
});

router.delete("/reminders/:id", async (req, res) => {
  const { id } = DeleteReminderParams.parse({ id: Number(req.params.id) });
  await db.delete(remindersTable).where(eq(remindersTable.id, id));
  res.status(204).send();
});

router.patch("/reminders/:id/dismiss", async (req, res) => {
  const { id } = DismissReminderParams.parse({ id: Number(req.params.id) });
  const [reminder] = await db
    .update(remindersTable)
    .set({ dismissed: true })
    .where(eq(remindersTable.id, id))
    .returning();
  if (!reminder) return res.status(404).json({ error: "Reminder not found" });
  res.json(reminder);
});

export default router;
