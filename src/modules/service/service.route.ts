import { Router } from "express";
import { serviceController } from "./service.controller";
import { authenticate } from "../../middleware/authmiddleware";
import { validate } from "../../middleware/validate";
import { CreateServiceSchema, UpdateServiceSchema } from "./service.schema";

const serviceRoute = Router();

serviceRoute.post(
  "/create",
  authenticate,
  validate(CreateServiceSchema),
  serviceController.createService,
);

serviceRoute.get("/all", serviceController.getAllService);

serviceRoute.get("/:id", serviceController.getServiceById);

serviceRoute.put(
  "/update/:id",
  authenticate,
  validate(UpdateServiceSchema),
  serviceController.updateService,
);

serviceRoute.delete(
  "/delete/:id",
  authenticate,
  serviceController.deleteService,
);

export default serviceRoute;
