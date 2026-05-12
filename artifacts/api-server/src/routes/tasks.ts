import { Router } from "express";
import { db, tasksTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import {
  CreateTaskBody,
  UpdateTaskBody,
  UpdateTaskParams,
  DeleteTaskParams,
  CompleteTaskParams,
  ListTasksQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/tasks", async (req, res) => {
  const parsed = ListTasksQueryParams.safeParse(req.query);
  const completed = parsed.success ? parsed.data.completed : undefined;
  const priority = parsed.success ? parsed.data.priority : undefined;

  const conditions = [];
  if (completed !== undefined) conditions.push(eq(tasksTable.completed, completed));
  if (priority) conditions.push(eq(tasksTable.priority, priority));

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tasksTable.createdAt));

  res.json(tasks);
});

router.post("/tasks", async (req, res) => {
  const body = CreateTaskBody.parse(req.body);
  const [task] = await db
    .insert(tasksTable)
    .values({
      title: body.title,
      description: body.description ?? null,
      completed: false,
      priority: body.priority ?? "medium",
      dueDate: body.dueDate ?? null,
    })
    .returning();
  res.status(201).json(task);
});

router.patch("/tasks/:id", async (req, res) => {
  const { id } = UpdateTaskParams.parse({ id: Number(req.params.id) });
  const body = UpdateTaskBody.parse(req.body);
  const [task] = await db
    .update(tasksTable)
    .set(body)
    .where(eq(tasksTable.id, id))
    .returning();
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json(task);
});

router.delete("/tasks/:id", async (req, res) => {
  const { id } = DeleteTaskParams.parse({ id: Number(req.params.id) });
  await db.delete(tasksTable).where(eq(tasksTable.id, id));
  res.status(204).send();
});

router.patch("/tasks/:id/complete", async (req, res) => {
  const { id } = CompleteTaskParams.parse({ id: Number(req.params.id) });
  const [existing] = await db.select().from(tasksTable).where(eq(tasksTable.id, id));
  if (!existing) return res.status(404).json({ error: "Task not found" });
  const [task] = await db
    .update(tasksTable)
    .set({ completed: !existing.completed })
    .where(eq(tasksTable.id, id))
    .returning();
  res.json(task);
});

export default router;
