import { Router } from "express";
import { verify } from "@src/v1/assets/auth";
import * as valid from "@src/v1/validations/listing";
import { CreateListingVal, UpdateAmenitiesVal } from "@src/v1/validations/listing";
import * as ListingCtrl from "@src/v1/controllers/listing";
import { isReqValid } from "@src/v1/assets/libs/json-validator";

const router = Router();

/**
 * @swagger
 * /listing:
 *   post:
 *     summary: Create a new listing
 *     tags: [Listing]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - pricePerNight
 *               - bedrooms
 *               - beds
 *               - bathrooms
 *               - maxGuests
 *               - listingType
 *               - propertyType
 *               - petsAllowed
 *               - smokingAllowed
 *               - location
 *               - imageUrls
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               pricePerNight:
 *                 type: number
 *               cleaningFee:
 *                 type: number
 *               bedrooms:
 *                 type: integer
 *               beds:
 *                 type: integer
 *               bathrooms:
 *                 type: number
 *               maxGuests:
 *                 type: integer
 *               listingType:
 *                 type: string
 *               propertyType:
 *                 type: string
 *               petsAllowed:
 *                 type: boolean
 *               smokingAllowed:
 *                 type: boolean
 *               location:
 *                 type: object
 *                 properties:
 *                   city:
 *                     type: string
 *                   country:
 *                     type: string
 *                   address:
 *                     type: string
 *               imageUrls:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Listing created successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.post("/listing", verify, isReqValid(valid.CreateListingVal), ListingCtrl.createListing);

/**
 * @swagger
 * /listing/{id}:
 *   get:
 *     summary: Get listing details
 *     tags: [Listing]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Listing ID
 *     responses:
 *       200:
 *         description: Listing details retrieved
 *       404:
 *         description: Listing not found
 */
router.get("/listing/:id", ListingCtrl.getListingDetails);

/**
 * @swagger
 * /listing/{id}/amenities:
 *   put:
 *     summary: Update listing amenities
 *     tags: [Listing]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Listing ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amenityIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *             required:
 *               - amenityIds
 *     responses:
 *       200:
 *         description: Amenities updated successfully
 *       404:
 *         description: Listing not found
 *       403:
 *         description: Forbidden
 */
router.put("/listing/:id/amenities", isReqValid(UpdateAmenitiesVal), ListingCtrl.updateAmenities);

/**
 * @swagger
 * /listing/{id}/availability:
 *   get:
 *     summary: Get listing availability
 *     tags: [Listing]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Listing ID
 *     responses:
 *       200:
 *         description: Availability retrieved
 *       404:
 *         description: Listing not found
 */
router.get("/listing/:id/availability", ListingCtrl.getAvailability);

/**
 * @swagger
 * /listing/{id}/sync-calendar:
 *   post:
 *     summary: Sync listing calendar with iCal
 *     tags: [Listing]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Listing ID
 *     responses:
 *       200:
 *         description: Calendar synced successfully
 *       404:
 *         description: Listing not found
 */
router.post("/listing/:id/sync-calendar", verify, ListingCtrl.syncCalendar);

export default router;
