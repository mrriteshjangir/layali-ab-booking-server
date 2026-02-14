import { db } from "@src/v1/config/db";
import { Amenity } from "@src/v1/entities";
import { IRequest } from "@src/v1/interfaces";
import { Response, NextFunction } from "express";

/**
 * Get all amenities.
 * Returns the full amenity list for filter and display purposes.
 * @param req - Request object
 * @param res - Express response
 * @param next - Next function for error propagation
 */
export const getAmenities = async (req: IRequest, res: Response, next: NextFunction) => {
	try {
		const amenityRepo = db.getRepository(Amenity);
		const amenities = await amenityRepo.find();

		res.status(200).json({
			success: true,
			data: amenities,
		});
	} catch (error) {
		next(error);
	}
};
