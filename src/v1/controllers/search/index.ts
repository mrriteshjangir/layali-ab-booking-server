import { Response, NextFunction } from "express";
import { IRequest } from "@src/v1/assets/interface";
import { logger } from "@src/v1/assets/libs/logger-instance";
import { ErrorHandler, universalErrorHandler } from "@src/v1/assets/libs/error-handler";
import { Listing } from "@src/v1/entities";
import { SearchListingDto } from "@src/v1/validations/search";
import { db } from "@src/v1/assets/configs/db";
import { Brackets } from "typeorm";

export const searchListings = async (req: IRequest, res: Response, next: NextFunction) => {
    try {
        const params = req.query as unknown as SearchListingDto;
        const page = params.page ? Number(params.page) : 1;
        const limit = params.limit ? Number(params.limit) : 10;
        const offset = (page - 1) * limit;

        // Parse amenityIds safely
        let amenityIds: number[] = [];
        if (params.amenityIds) {
            if (Array.isArray(params.amenityIds)) {
                amenityIds = params.amenityIds.map(id => Number(id)).filter(id => !isNaN(id));
            } else {
                const id = Number(params.amenityIds);
                if (!isNaN(id)) {
                    amenityIds = [id];
                }
            }
        }

        const queryBuilder = db.getRepository(Listing).createQueryBuilder("listing");

        // Join relations
        queryBuilder
            .leftJoinAndSelect("listing.location", "location")
            .leftJoinAndSelect("listing.images", "images")
            .leftJoinAndSelect("listing.host", "host") // Note: Be careful exposing host data
            .leftJoinAndSelect("listing.amenities", "amenities");

        // Date Filters (moved here to handle join logic)
        if (params.checkIn && params.checkOut) {
            const flexibleDays = params.flexibleDates ? Number(params.flexibleDates) : 0;
            const checkInDate = new Date(params.checkIn);
            const checkOutDate = new Date(params.checkOut);

            let searchStart: string;
            let searchEnd: string;

            if (flexibleDays > 0) {
                // Expand the search window
                checkInDate.setDate(checkInDate.getDate() - flexibleDays);
                checkOutDate.setDate(checkOutDate.getDate() + flexibleDays);
                searchStart = checkInDate.toISOString().split('T')[0];
                searchEnd = checkOutDate.toISOString().split('T')[0];

                // Calculate requested duration in days
                const requestedDuration = (new Date(params.checkOut).getTime() - new Date(params.checkIn).getTime()) / (1000 * 60 * 60 * 24);
                
                // For flexible dates, we look for overlapping availability that is long enough
                // Intersection = [max(start, searchStart), min(end, searchEnd)]
                // Length = DATEDIFF(min_end, max_start)
                // We need Length >= requestedDuration
                
                queryBuilder.innerJoinAndSelect("listing.availabilities", "availabilities", 
                    `availabilities.startDate <= :searchEnd 
                    AND availabilities.endDate >= :searchStart
                    AND DATEDIFF(LEAST(availabilities.endDate, :searchEnd), GREATEST(availabilities.startDate, :searchStart)) >= :requestedDuration`,
                    { searchEnd, searchStart, requestedDuration }
                );
            } else {
                // Exact Match
                searchStart = params.checkIn;
                searchEnd = params.checkOut;
                
                // For exact match, availability must fully cover the requested range
                // Availability covers if: avail.startDate <= checkIn AND avail.endDate >= checkOut
                queryBuilder.innerJoinAndSelect("listing.availabilities", "availabilities",
                    "availabilities.startDate <= :searchStart AND availabilities.endDate >= :searchEnd",
                    { searchStart, searchEnd }
                );
            }
        } else {
            // Default join if no date filter
            queryBuilder.leftJoinAndSelect("listing.availabilities", "availabilities");
        }

        // Geospatial Search (ST_Distance_Sphere)
        if (params.latitude && params.longitude) {
            const lat = Number(params.latitude);
            const lng = Number(params.longitude);
            const radiusKm = Number(params.radiusKm || 10);
            const radiusMeters = radiusKm * 1000;

            queryBuilder.where(
                `ST_Distance_Sphere(location.geom, ST_GeomFromText('POINT(${lng} ${lat})', 4326)) <= :radiusMeters`,
                { radiusMeters }
            );
        }

        // City Filter
        if (params.city) {
            queryBuilder.andWhere("location.city LIKE :city", { city: `%${params.city}%` });
        }

        // Guest Filters
        if (params.minGuests) {
            queryBuilder.andWhere("listing.maxGuests >= :minGuests", { minGuests: params.minGuests });
        }
        if (params.maxGuests) {
            queryBuilder.andWhere("listing.maxGuests <= :maxGuests", { maxGuests: params.maxGuests });
        }

        // Price Filters
        if (params.minPrice) {
            queryBuilder.andWhere("listing.pricePerNight >= :minPrice", { minPrice: params.minPrice });
        }
        if (params.maxPrice) {
            queryBuilder.andWhere("listing.pricePerNight <= :maxPrice", { maxPrice: params.maxPrice });
        }

        // Feature Filters
        if (params.petsAllowed !== undefined) {
            // Convert string "true"/"false" to boolean if necessary, or rely on validation
            const isAllowed = String(params.petsAllowed) === 'true';
            queryBuilder.andWhere("listing.petsAllowed = :petsAllowed", { petsAllowed: isAllowed });
        }
        if (params.smokingAllowed !== undefined) {
            const isAllowed = String(params.smokingAllowed) === 'true';
            queryBuilder.andWhere("listing.smokingAllowed = :smokingAllowed", { smokingAllowed: isAllowed });
        }

        // Amenity Filters
        if (amenityIds.length > 0) {
            // Ensure all selected amenities are present
            // We need to use a subquery or HAVING COUNT logic
            // Using a subquery to find listing IDs that have all these amenities
            
            const subQuery = db.getRepository(Listing).createQueryBuilder("subListing")
                .select("subListing.id")
                .innerJoin("subListing.amenities", "subAmenity")
                .where("subAmenity.id IN (:...amenityIds)", { amenityIds })
                .groupBy("subListing.id")
                .having("COUNT(DISTINCT subAmenity.id) = :amenityCount", { amenityCount: amenityIds.length });
            
            queryBuilder.andWhere(`listing.id IN (${subQuery.getQuery()})`);
            // We need to set parameters for the subquery as well, but TypeORM handles this better if we don't mix getQuery() string injection with params.
            // However, getQuery() returns the SQL string. We need to pass the parameters to the main queryBuilder.
            queryBuilder.setParameters({ amenityIds, amenityCount: amenityIds.length });
        }

        // Pagination
        const [listings, total] = await queryBuilder
            .skip(offset)
            .take(limit)
            .getManyAndCount();

        // Format Response
        const results = listings.map(listing => ({
            id: listing.id,
            title: listing.title,
            description: listing.description,
            pricePerNight: listing.pricePerNight,
            cleaningFee: listing.cleaningFee,
            rating: 0, // Placeholder
            reviewsCount: 0, // Placeholder
            maxGuests: listing.maxGuests,
            bedrooms: listing.bedrooms,
            beds: listing.beds,
            bathrooms: listing.bathrooms,
            listingType: listing.listingType,
            propertyType: listing.propertyType,
            location: {
                city: listing.location?.city,
                country: listing.location?.country,
                // Do not expose exact lat/lng for privacy if needed, but Python does expose it
                // lat: listing.location?.latitude,
                // lng: listing.location?.longitude
            },
            host: {
                name: listing.host?.name,
                avatar: listing.host?.profileImage
            },
            images: listing.images?.map(img => ({
                id: img.id,
                url: img.url
            })) || [],
            amenities: listing.amenities ? listing.amenities.map(a => ({
                id: a.id,
                name: a.name,
                icon: a.icon
            })) : []
        }));

        res.status(200).json({
            success: true,
            message: "Listings retrieved successfully",
            data: {
                page,
                limit,
                total,
                results
            }
        });

    } catch (error) {
        logger.error("Error in searchListings", error);
        universalErrorHandler(error as any, res);
    }
};
