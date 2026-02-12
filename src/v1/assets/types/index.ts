// Export unknown object type
export type UnknownObject = { [key: string]: any };

// Relation/populate marker (TypeORM-style: string or { path })
export type PopulateOption = string | { path: string };
export type PopulateMarkers = PopulateOption[] | null | undefined;

// Export role types type
export type RoleTypes = "ROOT" | "ADMIN" | "USER" | "MEMBER";

// Export election types type
export type ElectionTypes = "NAGAR_PARISHAD" | "GRAM_PANCHAYAT" | "LOCK_SABHA" | "RAJYA_SABHA";

// Export AJV types
export type AJVTypes = "number" | "integer" | "string" | "boolean" | "array" | "object" | "null";

// Sort direction
export type SortOrder = 1 | -1 | "asc" | "desc";
export type SortOption = string | { [key: string]: SortOrder } | [string, SortOrder][] | undefined | null;

// Filter/where clause for DB queries
export type FilterQuery<T> = Partial<T> | { [key: string]: any };
