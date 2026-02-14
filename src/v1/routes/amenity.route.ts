import { Router } from "express";
import * as AmenityCtrl from "@src/v1/controllers/amenity.controller";

/**
 * Amenity routes.
 * Returns the full amenity catalog for filtering and display.
 */
const router = Router();

router.get("/amenities", AmenityCtrl.getAmenities);

/**
 * Export configured amenity router.
 */
export default router;
