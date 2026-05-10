import { Router, type IRouter } from "express";
import healthRouter from "./health";
import configRouter from "./config";
import transactionsRouter from "./transactions";
import moonpayRouter from "./moonpay";

const router: IRouter = Router();

router.use(healthRouter);
router.use(configRouter);
router.use(transactionsRouter);
router.use(moonpayRouter);

export default router;
