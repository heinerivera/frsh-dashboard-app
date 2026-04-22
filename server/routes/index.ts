import { Router } from "express";
import { locationsRouter } from "./locations";
import { productsRouter } from "./products";
import { purchaseOrdersRouter } from "./purchaseOrders";
import { inventoryRouter } from "./inventory";
import { sizeMatrixRouter } from "./sizeMatrix";
import { salesRouter } from "./sales";
import { ordersRouter } from "./orders";
import { statsRouter } from "./stats";
import { provenanceRouter } from "./provenance";

// /api/health and /api/auth are mounted directly in server/index.ts so
// they stay public (no requireAuth). Everything here is behind auth.
export const apiRouter = Router();

apiRouter.use("/locations", locationsRouter);
apiRouter.use("/products", productsRouter);
apiRouter.use("/purchase-orders", purchaseOrdersRouter);
apiRouter.use("/inventory", inventoryRouter);
apiRouter.use("/size-matrix", sizeMatrixRouter);
apiRouter.use("/sales", salesRouter);
apiRouter.use("/orders", ordersRouter);
apiRouter.use("/stats", statsRouter);
apiRouter.use("/provenance", provenanceRouter);

export { healthRouter } from "./health";
export { authRouter } from "./auth";
