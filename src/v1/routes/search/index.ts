import { Router } from "express";
import * as valid from "@src/v1/validations/search";
import * as SearchCtrl from "@src/v1/controllers/search";
import { isReqValid } from "@src/v1/assets/libs/json-validator";

const router = Router();

/**
 * @swagger
 * /search:
 *   get:
 *     summary: Search for listings
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: latitude
 *         schema:
 *           type: number
 *         description: User's latitude
 *       - in: query
 *         name: longitude
 *         schema:
 *           type: number
 *         description: User's longitude
 *       - in: query
 *         name: radiusKm
 *         schema:
 *           type: number
 *           default: 10
 *         description: Search radius in km
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *         description: Filter by city name
 *       - in: query
 *         name: minGuests
 *         schema:
 *           type: integer
 *       - in: query
 *         name: maxGuests
 *         schema:
 *           type: integer
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: petsAllowed
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: smokingAllowed
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of listings
 *       400:
 *         description: Invalid input
 */
router.get("/search", isReqValid(valid.SearchListingVal, "query"), SearchCtrl.searchListings);

export default router;
