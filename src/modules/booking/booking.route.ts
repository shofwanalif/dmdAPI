import { Router } from "express";
import { bookingController } from "./booking.controller";
import { validate } from "../../middleware/validate";
import { createBookingSchema, updateBookingSchema } from "./booking.schema";
import { authenticate } from "../../middleware/authmiddleware";

const bookingRoute = Router();

// public
bookingRoute.post(
  "/create",
  validate(createBookingSchema),
  bookingController.createBooking,
);

// public
bookingRoute.get("/:bookingCode/receipt", bookingController.getReceipt);

bookingRoute.get("/get-all", authenticate, bookingController.getAllBooking);

bookingRoute.patch(
  "/update/:id",
  validate(updateBookingSchema),
  authenticate,
  bookingController.updateBooking,
);

export default bookingRoute;
