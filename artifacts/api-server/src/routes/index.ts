import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import trainsRouter from "./trains.js";
import bookingsRouter from "./bookings.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(trainsRouter);
router.use(bookingsRouter);

export default router;
