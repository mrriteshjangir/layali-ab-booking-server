import axios from "axios";
import { logger } from "./loggerInstance";

/**
 * Geocode an address using GraphHopper API
 * @param address The address to geocode
 * @returns { lat: number, lng: number } | null
 */
export const geocodeAddress = async (address: string): Promise<{ lat: number; lng: number } | null> => {
    try {
        const url = "https://graphhopper.com/api/1/geocode";
        const params = {
            q: address,
            key: process.env.GEOCODING_API_KEY,
            limit: 1,
        };

        const response = await axios.get(url, { params });
        const data = response.data;

        if (!data.hits || data.hits.length === 0) {
            return null;
        }

        const location = data.hits[0];
        return {
            lat: location.point.lat,
            lng: location.point.lng,
        };
    } catch (error) {
        logger.error("Error in geocodeAddress for address: ", address, error);
        return null;
    }
};
