import { Router } from "express";
import * as AmenityCtrl from "@src/v1/controllers/amenity";

const router = Router();

/**
 * @swagger
 * /amenities:
 *   get:
 *     summary: Get all amenities
 *     tags: [Amenity]
 *     responses:
 *       200:
 *         description: Amenities retrieved successfully
 */
router.get("/amenities", AmenityCtrl.getAmenities);

export default router;
