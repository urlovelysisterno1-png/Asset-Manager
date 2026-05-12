import { Router } from "express";
import { db, notesTable } from "@workspace/db";
import { eq, desc, ilike, and } from "drizzle-orm";
import {
  CreateNoteBody,
  UpdateNoteBody,
  GetNoteParams,
  DeleteNoteParams,
  ToggleNotePinParams,
  ListNotesQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/notes", async (req, res) => {
  const parsed = ListNotesQueryParams.safeParse(req.query);
  const search = parsed.success ? parsed.data.search : undefined;
  const pinned = parsed.success ? parsed.data.pinned : undefined;

  const conditions = [];
  if (search) conditions.push(ilike(notesTable.title, `%${search}%`));
  if (pinned !== undefined) conditions.push(eq(notesTable.pinned, pinned));

  const notes = await db
    .select()
    .from(notesTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(notesTable.pinned), desc(notesTable.updatedAt));

  res.json(notes);
});

router.post("/notes", async (req, res) => {
  const body = CreateNoteBody.parse(req.body);
  const [note] = await db
    .insert(notesTable)
    .values({
      title: body.title,
      content: body.content ?? "",
      pinned: body.pinned ?? false,
      tags: body.tags ?? null,
    })
    .returning();
  res.status(201).json(note);
});

router.get("/notes/:id", async (req, res) => {
  const { id } = GetNoteParams.parse({ id: Number(req.params.id) });
  const [note] = await db.select().from(notesTable).where(eq(notesTable.id, id));
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(note);
});

router.patch("/notes/:id", async (req, res) => {
  const { id } = GetNoteParams.parse({ id: Number(req.params.id) });
  const body = UpdateNoteBody.parse(req.body);
  const [note] = await db
    .update(notesTable)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(notesTable.id, id))
    .returning();
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(note);
});

router.delete("/notes/:id", async (req, res) => {
  const { id } = DeleteNoteParams.parse({ id: Number(req.params.id) });
  await db.delete(notesTable).where(eq(notesTable.id, id));
  res.status(204).send();
});

router.patch("/notes/:id/pin", async (req, res) => {
  const { id } = ToggleNotePinParams.parse({ id: Number(req.params.id) });
  const [existing] = await db.select().from(notesTable).where(eq(notesTable.id, id));
  if (!existing) return res.status(404).json({ error: "Note not found" });
  const [note] = await db
    .update(notesTable)
    .set({ pinned: !existing.pinned, updatedAt: new Date() })
    .where(eq(notesTable.id, id))
    .returning();
  res.json(note);
});

export default router;
