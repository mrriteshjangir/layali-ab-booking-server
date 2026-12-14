import { Router } from "express";
import { verify } from "@src/v1/middleware/auth";
import { isReqValid } from "@src/v1/libs/jsonValidator";
import * as valid from "@src/v1/validations/listing.validation";
import * as ListingCtrl from "@src/v1/controllers/listing.controller";
import { CreateListingVal, UpdateAmenitiesVal } from "@src/v1/validations/listing.validation";

/**
 * Listing routes.
 * Create listings, fetch details and availability, update amenities, and sync external calendars.
 */
const router = Router();

// Listing endpoints
router.get("/listing/:id", ListingCtrl.getListingDetails);
router.get("/listing/:id/availability", ListingCtrl.getAvailability);
router.post("/listing/:id/sync-calendar", verify, ListingCtrl.syncCalendar);
router.post("/listing", verify, isReqValid(valid.CreateListingVal), ListingCtrl.createListing);
router.put("/listing/:id/amenities", verify, isReqValid(UpdateAmenitiesVal), ListingCtrl.updateAmenities);

/**
 * Export configured listing router.
 */
export default router;
