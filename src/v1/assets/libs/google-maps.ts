import { ErrorHandler } from "@src/v1/assets/libs/error-handler";
import { logger } from "@src/v1/assets/libs/logger-instance";

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

export interface GeocodedAddress {
  placeId: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
}

const getComponent = (components: any[], type: string): string | undefined =>
  components.find((component) => component?.types?.includes(type))?.long_name;

/**
 * Geocode a Google place ID to structured address details.
 */
export const geocodePlaceId = async (placeId: string): Promise<GeocodedAddress> => {
  if (!placeId) throw new ErrorHandler(400, "PLACE_ID_REQUIRED", "Place ID is required");
  if (!GOOGLE_MAPS_API_KEY) throw new ErrorHandler(500, "GOOGLE_MAPS_API_KEY_MISSING", "Google Maps API key is not configured");

  const url = `https://maps.googleapis.com/maps/api/geocode/json?place_id=${encodeURIComponent(placeId)}&key=${GOOGLE_MAPS_API_KEY}`;

  const response = await fetch(url);
  if (!response.ok) {
    logger.error(`Google geocode failed => status ${response.status}`);
    throw new ErrorHandler(502, "GEOCODE_FAILED", "Unable to reach Google Maps");
  }

  const data: any = await response.json();
  if (data?.status !== "OK" || !data?.results?.length) {
    logger.error(`Google geocode invalid response => ${JSON.stringify(data)}`);
    throw new ErrorHandler(400, "INVALID_PLACE_ID", "Could not geocode provided place ID");
  }

  const result = data.results[0];
  const components = result?.address_components || [];
  const location = result?.geometry?.location;

  if (typeof location?.lat !== "number" || typeof location?.lng !== "number") {
    throw new ErrorHandler(400, "GEOCODE_LOCATION_MISSING", "Coordinates not found for place ID");
  }

  const city =
    getComponent(components, "locality") ||
    getComponent(components, "administrative_area_level_2") ||
    getComponent(components, "postal_town") ||
    getComponent(components, "sublocality");

  const state = getComponent(components, "administrative_area_level_1");
  const country = getComponent(components, "country");
  const pincode = getComponent(components, "postal_code");

  return {
    placeId: result.place_id || placeId,
    formattedAddress: result.formatted_address,
    latitude: location.lat,
    longitude: location.lng,
    city,
    state,
    country,
    pincode,
  };
};
