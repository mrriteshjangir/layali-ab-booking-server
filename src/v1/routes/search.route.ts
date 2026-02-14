import { Router } from "express";
import { isReqValid } from "@src/v1/libs/jsonValidator";
import * as valid from "@src/v1/validations/search.validation";
import * as SearchCtrl from "@src/v1/controllers/search.controller";

/**
 * Search routes.
 * Provides listing search with geospatial, date, guest, price, and amenity filters.
 */
const router = Router();

// Search endpoints
router.get("/search", isReqValid(valid.SearchListingVal, "query"), SearchCtrl.searchListings);

/**
 * Export configured search router.
 */
export default router;
