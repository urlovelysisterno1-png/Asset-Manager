import { Router, type IRouter } from "express";
import healthRouter from "./health";
import notesRouter from "./notes";
import remindersRouter from "./reminders";
import medicationsRouter from "./medications";
import tasksRouter from "./tasks";
import eventsRouter from "./events";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(notesRouter);
router.use(remindersRouter);
router.use(medicationsRouter);
router.use(tasksRouter);
router.use(eventsRouter);
router.use(dashboardRouter);

export default router;
