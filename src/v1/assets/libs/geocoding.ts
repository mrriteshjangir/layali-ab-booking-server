import axios from "axios";
import { logger } from "./logger-instance";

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
            key: "9900db40-eb39-487e-8e0c-fc220a5963b3", // Using the key from Python code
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
        logger.error("Error in geocodeAddress", error);
        return null;
    }
};
