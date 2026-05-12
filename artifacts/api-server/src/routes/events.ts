import { Router } from "express";
import { db, eventsTable } from "@workspace/db";
import { eq, desc, gte, lte, and } from "drizzle-orm";
import {
  CreateEventBody,
  UpdateEventBody,
  UpdateEventParams,
  DeleteEventParams,
  ListEventsQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/events", async (req, res) => {
  const parsed = ListEventsQueryParams.safeParse(req.query);
  const from = parsed.success ? parsed.data.from : undefined;
  const to = parsed.success ? parsed.data.to : undefined;

  const conditions = [];
  if (from) conditions.push(gte(eventsTable.startAt, new Date(from)));
  if (to) conditions.push(lte(eventsTable.endAt, new Date(to)));

  const events = await db
    .select()
    .from(eventsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(eventsTable.startAt));

  res.json(events);
});

router.post("/events", async (req, res) => {
  const body = CreateEventBody.parse(req.body);
  const [event] = await db
    .insert(eventsTable)
    .values({
      title: body.title,
      description: body.description ?? null,
      startAt: new Date(body.startAt),
      endAt: new Date(body.endAt),
      allDay: body.allDay ?? false,
      category: body.category ?? "other",
      location: body.location ?? null,
    })
    .returning();
  res.status(201).json(event);
});

router.patch("/events/:id", async (req, res) => {
  const { id } = UpdateEventParams.parse({ id: Number(req.params.id) });
  const body = UpdateEventBody.parse(req.body);
  const updateData: Record<string, unknown> = { ...body };
  if (body.startAt) updateData.startAt = new Date(body.startAt);
  if (body.endAt) updateData.endAt = new Date(body.endAt);
  const [event] = await db
    .update(eventsTable)
    .set(updateData)
    .where(eq(eventsTable.id, id))
    .returning();
  if (!event) return res.status(404).json({ error: "Event not found" });
  res.json(event);
});

router.delete("/events/:id", async (req, res) => {
  const { id } = DeleteEventParams.parse({ id: Number(req.params.id) });
  await db.delete(eventsTable).where(eq(eventsTable.id, id));
  res.status(204).send();
});

export default router;
