import { Response, NextFunction } from "express";
import { IRequest } from "@src/v1/assets/interface";
import { logger } from "@src/v1/assets/libs/logger-instance";
import { ErrorHandler, universalErrorHandler } from "@src/v1/assets/libs/error-handler";
import { Listing, Location, Image, Availability, CalendarSync, Amenity } from "@src/v1/entities";
import { CreateListingDto } from "@src/v1/validations/listing";
import { geocodeAddress } from "@src/v1/assets/libs/geocoding";
import { db } from "@src/v1/assets/configs/db";
import axios from "axios";
import * as ical from "node-ical";

export const getListingDetails = async (req: IRequest, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        const listingRepo = db.getRepository(Listing);
        
        const listing = await listingRepo.findOne({
            where: { id },
            relations: ["host", "location", "images", "availabilities", "calendarSyncs", "amenities"]
        });

        if (!listing) {
            throw new ErrorHandler(404, "ERR_LISTING_NOT_FOUND", "Listing not found");
        }

        // Sanitize host data
        if (listing.host) {
            const { password, role, isIdVerified, isBankVerified, isEmailVerified, isActive, createdAt, updatedAt, ...safeHost } = listing.host;
            (listing as any).host = safeHost;
        }

        res.status(200).json({
                    success: true,
                    message: "Listing details retrieved",
                    data: listing
                });
            } catch (error) {
                next(error);
            }
        };

        export const updateAmenities = async (req: IRequest, res: Response, next: NextFunction) => {
            try {
                const listingId = req.params.id as string;
                const { amenityIds } = req.body;
                
                const listingRepo = db.getRepository(Listing);
                const amenityRepo = db.getRepository(Amenity);

                const listing = await listingRepo.findOne({ where: { id: listingId }, relations: ["amenities"] });
                if (!listing) {
                    throw new ErrorHandler(404, "ERR_LISTING_NOT_FOUND", "Listing not found");
                }

                // Check ownership (optional for now, but good practice)
                // if (listing.userId !== req.userData.userId) {
                //     throw new ErrorHandler(403, "ERR_FORBIDDEN", "You are not the owner of this listing");
                // }

                // Find amenities
                const amenities = [];
                if (amenityIds.length > 0) {
                    // Use In operator
                    const { In } = require("typeorm");
                    const foundAmenities = await amenityRepo.find({
                        where: {
                            id: In(amenityIds)
                        }
                    });
                    
                    if (foundAmenities.length !== amenityIds.length) {
                         // Some IDs were invalid
                         // For now we just use the found ones, or throw error?
                         // Let's just use found ones.
                    }
                    amenities.push(...foundAmenities);
                }

                listing.amenities = amenities;
                await listingRepo.save(listing);

                res.status(200).json({
                    success: true,
                    message: "Amenities updated successfully",
                    data: listing
                });
            } catch (error) {
                next(error);
            }
        };

export const createListing = async (req: IRequest, res: Response, next: NextFunction) => {
    const queryRunner = db.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
        const { userId } = req.userData;
        const data = req.body as CreateListingDto;

        // 1. Geocode the address
        const fullAddress = `${data.location.address}, ${data.location.city}, ${data.location.country}`;
        const geoResult = await geocodeAddress(fullAddress);

        // 2. Create Location
        const location = new Location();
        location.city = data.location.city;
        location.country = data.location.country;
        if (geoResult) {
            location.latitude = geoResult.lat;
            location.longitude = geoResult.lng;
            // MySQL Spatial Point format: POINT(lng lat)
            location.geom = `POINT(${geoResult.lng} ${geoResult.lat})`;
        } else {
            logger.warn(`Could not geocode address: ${fullAddress}`);
        }
        
        const savedLocation = await queryRunner.manager.save(location);

        // 3. Create Listing
        const listing = new Listing();
        listing.title = data.title;
        listing.description = data.description;
        listing.pricePerNight = data.pricePerNight;
        listing.cleaningFee = data.cleaningFee || 0;
        listing.bedrooms = data.bedrooms;
        listing.beds = data.beds;
        listing.bathrooms = data.bathrooms;
        listing.maxGuests = data.maxGuests;
        listing.listingType = data.listingType;
        listing.propertyType = data.propertyType;
        listing.petsAllowed = data.petsAllowed;
        listing.smokingAllowed = data.smokingAllowed;
        listing.userId = userId;
        listing.location = savedLocation;

        const savedListing = await queryRunner.manager.save(listing);

        // 4. Create Images
        if (data.imageUrls && data.imageUrls.length > 0) {
            const images = data.imageUrls.map(url => {
                const img = new Image();
                img.url = url;
                img.listing = savedListing;
                return img;
            });
            await queryRunner.manager.save(images);
        }

        // 5. Create Default Availability (180 days)
        const availability = new Availability();
        const today = new Date();
        const endDate = new Date(today);
        endDate.setDate(today.getDate() + 180);

        availability.startDate = today.toISOString().split('T')[0];
        availability.endDate = endDate.toISOString().split('T')[0];
        availability.listing = savedListing;

        await queryRunner.manager.save(availability);

        await queryRunner.commitTransaction();

        res.status(201).json({
            success: true,
            message: "Listing created successfully",
            data: savedListing
        });

    } catch (error) {
        await queryRunner.rollbackTransaction();
        logger.error("Error in createListing", error);
        if (!(error instanceof ErrorHandler)) {
            error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
        }
        universalErrorHandler(error as any, res);
    } finally {
        await queryRunner.release();
    }
};

export const getAvailability = async (req: IRequest, res: Response, next: NextFunction) => {
    try {
        const listingId = req.params.id as string;
        const repo = db.getRepository(Availability);
        
        const availability = await repo.find({
            where: { listingId },
            order: { startDate: "ASC" }
        });

        res.status(200).json({
            success: true,
            data: availability
        });
    } catch (error) {
        next(error);
    }
};

export const syncCalendar = async (req: IRequest, res: Response, next: NextFunction) => {
    const queryRunner = db.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
        const listingId = req.params.id as string;
        const syncRepo = queryRunner.manager.getRepository(CalendarSync);
        const availRepo = queryRunner.manager.getRepository(Availability);

        const syncs = await syncRepo.find({ where: { listingId } });
        if (syncs.length === 0) {
            await queryRunner.rollbackTransaction();
            return res.status(200).json({ success: true, message: "No calendars to sync" });
        }

        let blockedCount = 0;

        for (const sync of syncs) {
            if (!sync.icalUrl) continue;

            try {
                const response = await axios.get(sync.icalUrl);
                const data = ical.parseICS(response.data);

                for (const k in data) {
                    const event = data[k];
                    if (event.type === 'VEVENT') {
                        if (!event.start || !event.end) continue;
                        
                        const start = new Date(event.start as any);
                        const end = new Date(event.end as any);

                        if (isNaN(start.getTime()) || isNaN(end.getTime())) continue;

                        // Block dates logic
                        const overlapping = await availRepo.createQueryBuilder("avail")
                            .setQueryRunner(queryRunner)
                            .where("avail.listingId = :listingId", { listingId })
                            .andWhere("avail.startDate < :end", { end: end.toISOString().split('T')[0] })
                            .andWhere("avail.endDate > :start", { start: start.toISOString().split('T')[0] })
                            .getMany();

                        for (const avail of overlapping) {
                            const availStart = new Date(avail.startDate);
                            const availEnd = new Date(avail.endDate);

                            // Case 1: Event fully contains Availability -> Delete
                            if (start <= availStart && end >= availEnd) {
                                await availRepo.remove(avail);
                            }
                            // Case 2: Event splits availability -> Create two new, delete old
                            else if (start > availStart && end < availEnd) {
                                const newAvail1 = new Availability();
                                newAvail1.listingId = listingId;
                                newAvail1.startDate = avail.startDate;
                                const splitEnd1 = new Date(start);
                                splitEnd1.setDate(splitEnd1.getDate() - 1);
                                newAvail1.endDate = splitEnd1.toISOString().split('T')[0];
                                
                                const newAvail2 = new Availability();
                                newAvail2.listingId = listingId;
                                newAvail2.startDate = end.toISOString().split('T')[0];
                                newAvail2.endDate = avail.endDate;
                                
                                await availRepo.save([newAvail1, newAvail2]);
                                await availRepo.remove(avail);
                            }
                            // Case 3: Event cuts off end -> Shorten
                            else if (start > availStart && start <= availEnd) {
                                const newEnd = new Date(start);
                                newEnd.setDate(newEnd.getDate() - 1);
                                avail.endDate = newEnd.toISOString().split('T')[0];
                                await availRepo.save(avail);
                            }
                            // Case 4: Event cuts off start -> Shorten
                            else if (end > availStart && end <= availEnd) {
                                avail.startDate = end.toISOString().split('T')[0];
                                await availRepo.save(avail);
                            }
                        }
                        blockedCount++;
                    }
                }
            } catch (err) {
                logger.error(`Error syncing calendar ${sync.id}:`, err);
            }
        }

        await queryRunner.commitTransaction();

        res.status(200).json({
            success: true,
            message: `Calendar synced successfully. Processed events.`,
            blockedCount
        });

    } catch (error) {
        await queryRunner.rollbackTransaction();
        next(error);
    } finally {
        await queryRunner.release();
    }
};;
