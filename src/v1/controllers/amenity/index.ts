import { Response, NextFunction } from "express";
import { IRequest } from "@src/v1/assets/interface";
import { Amenity } from "@src/v1/entities";
import { db } from "@src/v1/assets/configs/db";

export const getAmenities = async (req: IRequest, res: Response, next: NextFunction) => {
    try {
        const amenityRepo = db.getRepository(Amenity);
        const amenities = await amenityRepo.find();

        res.status(200).json({
            success: true,
            message: "Amenities retrieved successfully",
            data: amenities
        });
    } catch (error) {
        next(error);
    }
};
