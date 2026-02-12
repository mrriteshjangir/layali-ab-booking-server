// Imports
import { IRequest } from "@src/v1/assets/interface";
import { UnknownObject, FilterQuery } from "@src/v1/assets/types";
import { NextFunction, Request, Response } from "express";
import { logger } from "@src/v1/assets/libs/logger-instance";
import { DEFAULT_LIMIT, MAX_PAGE_LIMIT } from "@src/v1/assets/constants";

/**
 * Creates a searchable list by adding search conditions to a query object
 * @param query - The base query object to modify
 * @param search - Array of search conditions to add to the query
 * @returns Modified query object with search conditions
 */
const createSearchableList = (query: UnknownObject, search: UnknownObject[]) => {
  try {
    // Add search to query
    query.$or = search;

    // Return query
    return query;
  } catch (error) {
    logger.error("Error creating searchable list => ", error);
    return query;
  }
};

/**
 * Creates a filter and search handler for database queries
 * Handles search, filter, and tags filtering from request parameters
 * @param req - Express request object containing query parameters
 * @param query_clause - Base MongoDB query clause to modify
 * @param masterArr - Array of search conditions for $or queries
 * @param tagsFieldName - Name of the tags field in the database (default: "tags")
 * @returns Modified query clause with search, filter, and tags conditions
 */
export const createFilterAndSearchHandler = (
  req: Request,
  query_clause: FilterQuery<unknown>,
  masterArr: UnknownObject[] = [],
  tagsFieldName = "tags"
): FilterQuery<unknown> => {
  try {
    // Handle search
    if (!req) return query_clause;

    // Initialize search
    let search = req.query?.search || req.body?.search || null;

    // Initialize filter
    let filter: string | UnknownObject = req.query?.filter || req.body?.filter || null;

    // Initialize tags
    let tagsfilter: string | UnknownObject = req.query?.tagsfilter || req.body?.tagsfilter || null;

    // Handle search
    if (search && masterArr.length > 0) query_clause = createSearchableList(query_clause, masterArr);

    // Handle tags
    if (tagsfilter) {
      try {
        // if tagsfilter is a string, parse it
        tagsfilter = typeof tagsfilter === "string" ? (JSON.parse(tagsfilter) as UnknownObject) : tagsfilter;

        // Add tags to query
        let { tags } = tagsfilter as { tags?: string | unknown };

        // if tags is a string, parse it
        if (tags) {
          // if tags is a string, parse it
          tags = typeof tags === "string" ? JSON.parse(tags) : tags;

          // Validate tags array
          if (Array.isArray(tags) && tags.length > 0) {
            // Sanitize tags to prevent injection
            const sanitizedTags = tags.filter((tag) => typeof tag === "string" && tag.length <= 100 && /^[a-zA-Z0-9\s\-_]+$/.test(tag));
            if (sanitizedTags.length > 0) query_clause[tagsFieldName] = { $in: sanitizedTags };
          }
        }
      } catch (error) {
        logger.error("Error parsing tagsfilter => ", error);
      }
    }

    // Handle filter
    if (filter) {
      try {
        // if filter is a string, parse it
        filter = typeof filter === "string" ? JSON.parse(filter) : filter;

        // Validate filter object
        if (typeof filter === "object" && filter !== null) {
          // Sanitize filter keys to prevent injection
          const sanitizedFilter: any = {};
          for (const [key, value] of Object.entries(filter)) {
            if (typeof key === "string" && key.length <= 50 && /^[a-zA-Z0-9_]+$/.test(key)) {
              sanitizedFilter[key] = value;
            }
          }

          // Add filter to query
          query_clause = { ...(query_clause as UnknownObject), ...sanitizedFilter };
        }
      } catch (error) {
        logger.error("Error parsing filter => ", error);
      }
    }

    // Return query
    return query_clause;
  } catch (error) {
    logger.error("Error creating filter and search handler => ", error);
    return query_clause;
  }
};

/**
 * Creates pagination parameters for MongoDB queries
 * Handles page and limit parameters with validation and defaults
 * @param page - Page number (default: 1)
 * @param limit - Number of items per page (default: from DEFAULT_LIMIT env var)
 * @param mongoQuery - MongoDB query object to apply pagination to
 * @returns Modified MongoDB query with skip and limit applied
 */
export const createPaginationReqQuery = (page: number = 1, limit: number = Number(DEFAULT_LIMIT), mongoQuery: any) => {
  try {
    // Handle pagination
    if (page && limit) {
      // if page is a string, parse it
      page = typeof page === "string" ? parseInt(page) : page;

      // if limit is a string, parse it
      limit = typeof limit === "string" ? parseInt(limit) : limit;

      // Check if limit is less than max page limit
      if (limit > Number(MAX_PAGE_LIMIT)) limit = Number(MAX_PAGE_LIMIT);

      // Add pagination to query
      const skip = (page - 1) * limit;

      // Add pagination to query
      mongoQuery.skip(skip).limit(limit);
    }

    // Return query
    return mongoQuery;
  } catch (error) {
    logger.error("Error creating pagination query => ", error);
    return mongoQuery;
  }
};

/**
 * Applies sorting to a MongoDB query based on request parameters
 * Parses sorting object from request and validates sort values
 * @param request - Express request object containing sorting parameters
 * @param query - MongoDB query object to apply sorting to
 * @returns Modified MongoDB query with sorting applied
 */
export const addSortingToQuery = (request: Request, query: any) => {
  try {
    // Get the sorting object from the request query
    const sorting = request.query.sorting;

    // If sorting is present, parse it and apply it to the query
    if (sorting) {
      // Initialize the sorting object
      const sortingObject = typeof sorting === "string" ? JSON.parse(sorting) : sorting;

      // Get the sort keys
      const sortKeys = Object.keys(sortingObject) as Array<keyof typeof sortingObject>;

      // Loop through the sort keys and add them to the query
      const sortQuery = sortKeys.reduce(
        (acc, key: number) => {
          const value = sortingObject[key];

          // If the value is not a number, skip it
          if (typeof value !== "number" || Number.isNaN(value)) return acc;

          // If the value is not -1, 0, or 1, skip it
          if (value < -1 || value > 1 || value === 0) return acc;

          // Add the key and value to the query
          acc[key] = value;

          return acc;
        },
        {} as Record<string, number>
      );

      // Apply the sort query to the mongo query
      query.sort(sortQuery);
    }

    // Return the modified query
    return query;
  } catch (error) {
    logger.error("Error adding sorting to query => ", error);
    return query;
  }
};

/**
 * Adds population options to a MongoDB query
 * Applies multiple populate operations to the query
 * @param populateArray - Array of populate options to apply
 * @param query - MongoDB query object to apply population to
 * @returns Modified MongoDB query with population applied
 */
/** @deprecated MongoDB-specific; use TypeORM relations in db-operations */
export const addPopulateToQuery = (populateArray: Array<string | { path: string }>, query: any): any => {
  try {
    if (populateArray && Array.isArray(populateArray) && populateArray.length > 0) {
      // Loop through the populate array and populate the query
      for (const populate of populateArray) query = query.populate(populate);
    }

    // Return the query
    return query;
  } catch (error) {
    logger.error("Error adding populate to query => ", error);
    return query;
  }
};

/**
 * Middleware to check if the current user is an admin
 * Validates user authentication and admin role from request
 * @param req - Express request object with user data
 * @param res - Express response object
 * @param next - Express next function
 */
export const isAdmin = (req: IRequest, res: Response, next: NextFunction) => {
  try {
    // Get user data from request
    const userData = req.userData;

    // Check if user data is missing or invalid
    if (!userData || !userData.role) {
      return res.status(401).json({
        success: false,
        message: "Access Denied: User data is missing or invalid",
      });
    }

    // Check if the user is an admin
    if (userData.role === "ADMIN") return next();

    // Return unauthorized if user is not an admin
    res.status(401).json({ success: false, message: "Access Denied: Unauthorized" });
  } catch (error) {
    logger.error("Error while checking if user is an admin => ", error);
    res.status(401).json({ success: false, message: "Access Denied: Unauthorized" });
  }
};

/**
 * Middleware to check if the current user is an admin or member
 * Validates user authentication and checks for admin or member role
 * @param req - Express request object with user data
 * @param res - Express response object
 * @param next - Express next function
 */
export const isAdminOrMember = (req: IRequest, res: Response, next: NextFunction) => {
  try {
    // Get user data from request
    const userData = req.userData;

    // Check if user data is missing or invalid
    if (!userData || !userData.role) {
      return res.status(401).json({
        success: false,
        message: "Access Denied: User data is missing or invalid",
      });
    }

    // Check if the user is an admin or member
    if (userData.role === "ADMIN" || userData.role === "MEMBER") return next();

    // Return unauthorized if user is not an admin or root
    res.status(401).json({ success: false, message: "Access Denied: Unauthorized" });
  } catch (error) {
    logger.error("Error while checking if user is an admin and member => ", error);
    res.status(401).json({ success: false, message: "Access Denied: Unauthorized" });
  }
};

/**
 * Safely parses data to JSON format
 * Handles both string and object inputs
 * @param data - Data to parse (string or object)
 * @returns Parsed JSON object or original data if already an object
 * @throws Error if parsing fails
 */
export const parseToJSON = async (data: any) => {
  try {
    return typeof data === "string" ? JSON.parse(data) : data;
  } catch (error) {
    throw new Error(error);
  }
};

/**
 * Generates a random string of specified length using given characters
 * @param length - Length of the random string to generate
 * @param chars - Character set to use for generation (default: lowercase letters a-z)
 * @returns Random string of specified length
 */
export const generateRandomChars = (length: number, chars = "abcdefghijklmnopqrstuvwxyz") => {
  try {
    // Initialize result
    let result = "";

    // Generate random string
    for (let i = 0; i < length; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));

    // Return result
    return result;
  } catch (error) {
    logger.error("Error generating random characters => ", error);
    return "default";
  }
};

/**
 * Generates a random string with a prefix in uppercase format
 * Combines a prefix with random alphanumeric characters
 * @param prefix - Prefix to add before the random string
 * @param length - Length of the random part of the string
 * @returns Uppercase string in format "PREFIX-RANDOMSTRING"
 */
export const geneRandStrWithPrefix = async (prefix: string, length: number) => {
  try {
    // Generate random string
    const randomString = generateRandomChars(length);

    // Return result
    return `${prefix}_${randomString}`.toUpperCase();
  } catch (error) {
    // Log error
    logger.error("Error generating random string with prefix => ", error);

    // Throw error
    throw new Error("Failed to generate random string with prefix");
  }
};

/**
 * Generates a random OTP (One-Time Password) of specified length
 * @param length - Length of the OTP to generate (default: 6)
 * @returns Random numeric OTP string
 */
export const generateOtp = (length: number = 6): string => {
  try {
    // Generate random OTP
    let otp = "";
    for (let i = 0; i < length; i++) {
      otp += Math.floor(Math.random() * 10).toString();
    }
    return otp;
  } catch (error) {
    // Log error
    logger.error("Error generating OTP => ", error);

    // Return a default OTP if generation fails
    return "123456";
  }
};

/**
 * Converts an object's values to an array
 * Useful for creating enum arrays from constant objects
 * @param obj - Object to extract values from
 * @returns Array of object values
 */
export const toValues = <T extends Record<string, any>>(obj: T): Array<T[keyof T]> => {
  try {
    return Object.values(obj);
  } catch (error) {
    logger.error("Error converting object to values => ", error);
    return [];
  }
};

/**
 * Capitalizes the first letter of each word in a string
 * @param str - String to capitalize
 * @returns Capitalized string
 */
export const capitalizeFirstLetter = (str: string = ""): string => str.replace(/\b\w/g, char => char.toUpperCase());
