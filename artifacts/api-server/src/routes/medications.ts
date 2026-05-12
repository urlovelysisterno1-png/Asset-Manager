import { Router } from "express";
import { db, medicationsTable, medicationLogsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreateMedicationBody,
  UpdateMedicationBody,
  UpdateMedicationParams,
  DeleteMedicationParams,
  LogMedicationDoseParams,
  LogMedicationDoseBody,
  GetMedicationLogsParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/medications", async (_req, res) => {
  const medications = await db
    .select()
    .from(medicationsTable)
    .orderBy(desc(medicationsTable.createdAt));
  res.json(medications);
});

router.post("/medications", async (req, res) => {
  const body = CreateMedicationBody.parse(req.body);
  const [medication] = await db
    .insert(medicationsTable)
    .values({
      name: body.name,
      dosage: body.dosage,
      frequency: body.frequency,
      times: body.times,
      notes: body.notes ?? null,
      active: true,
    })
    .returning();
  res.status(201).json(medication);
});

router.patch("/medications/:id", async (req, res) => {
  const { id } = UpdateMedicationParams.parse({ id: Number(req.params.id) });
  const body = UpdateMedicationBody.parse(req.body);
  const [medication] = await db
    .update(medicationsTable)
    .set(body)
    .where(eq(medicationsTable.id, id))
    .returning();
  if (!medication) return res.status(404).json({ error: "Medication not found" });
  res.json(medication);
});

router.delete("/medications/:id", async (req, res) => {
  const { id } = DeleteMedicationParams.parse({ id: Number(req.params.id) });
  await db.delete(medicationsTable).where(eq(medicationsTable.id, id));
  res.status(204).send();
});

router.post("/medications/:id/log", async (req, res) => {
  const { id } = LogMedicationDoseParams.parse({ id: Number(req.params.id) });
  const body = LogMedicationDoseBody.safeParse(req.body);
  const takenAt = (body.success && body.data.takenAt) ? new Date(body.data.takenAt) : new Date();
  const note = (body.success && body.data.note) ? body.data.note : null;

  const [log] = await db
    .insert(medicationLogsTable)
    .values({ medicationId: id, takenAt, note })
    .returning();
  res.status(201).json(log);
});

router.get("/medications/:id/logs", async (req, res) => {
  const { id } = GetMedicationLogsParams.parse({ id: Number(req.params.id) });
  const logs = await db
    .select()
    .from(medicationLogsTable)
    .where(eq(medicationLogsTable.medicationId, id))
    .orderBy(desc(medicationLogsTable.takenAt));
  res.json(logs);
});

export default router;
