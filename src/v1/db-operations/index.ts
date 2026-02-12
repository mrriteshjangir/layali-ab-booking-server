import {
  FindResolver,
  CreateResolver,
  DeleteResolver,
  UpdateResolver,
  FindOneResolver,
  CreateManyResolver,
  DocumentCountResolver,
} from "@src/v1/assets/interface";
import { UnknownObject } from "@src/v1/assets/types";
import { AppDataSource } from "@src/v1/assets/configs/db";
import { logger } from "@src/v1/assets/libs/logger-instance";
import { ErrorHandler } from "@src/v1/assets/libs/error-handler";
import { getListOptions, getSingleOptions } from "@src/v1/interfaces";
import { DEFAULT_LIMIT, MAX_PAGE_LIMIT } from "@src/v1/assets/constants";
import { EntityTarget, ObjectLiteral, FindManyOptions, In, MoreThan, MoreThanOrEqual, LessThan, LessThanOrEqual, Like, Repository } from "typeorm";

// Helper to convert filter
const convertFilter = (filter: any): any => {
    if (!filter) return {};
    const where: any = {};
    for (const key in filter) {
        let value = filter[key];
        // Map _id to id
        const targetKey = key === "_id" ? "id" : key;
        
        if (value instanceof RegExp) {
             const pattern = value.source.replace(/^\^|\$$/g, '').replace(/[%_\\]/g, '\\$&');
             where[targetKey] = Like(`${pattern}`);
        } else if (value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)) {
            if (value.$in) where[targetKey] = In(value.$in);
            else if (value.$gt) where[targetKey] = MoreThan(value.$gt);
            else if (value.$gte) where[targetKey] = MoreThanOrEqual(value.$gte);
            else if (value.$lt) where[targetKey] = LessThan(value.$lt);
            else if (value.$lte) where[targetKey] = LessThanOrEqual(value.$lte);
            else if (value.$regex) {
                const raw = String(value.$regex).replace(/^\^|\$$/g, '').replace(/[%_\\]/g, '\\$&');
                where[targetKey] = Like(`%${raw}%`);
            }
            else where[targetKey] = value; 
        } else {
            where[targetKey] = value;
        }
    }
    return where;
};

const getRepo = <T extends ObjectLiteral>(model: EntityTarget<T>): Repository<T> => {
    return AppDataSource.getRepository(model);
};

/** Strip undefined and disallow updating primary key. */
const sanitizeUpdateData = (data: any): Record<string, any> => {
    if (!data || typeof data !== "object") return {};
    const out: Record<string, any> = {};
    for (const key of Object.keys(data)) {
        if (key === "id" || key === "_id") continue;
        if (data[key] === undefined) continue;
        out[key] = data[key];
    }
    return out;
};

export const countDocs = async <T extends ObjectLiteral>(model: EntityTarget<T>, filter: any): Promise<DocumentCountResolver> => {
    try {
        const repo = getRepo(model);
        const count = await repo.count({ where: convertFilter(filter) });
        return { success: true, message: "ok", count, isEmpty: count === 0 };
    } catch (err: any) {
        logger.error(`Error counting docs: ${err.message}`);
        throw new ErrorHandler(400, err.message, err);
    }
};

export const find = async <T extends ObjectLiteral>(
  model: EntityTarget<T>,
  filter: any,
  projections?: any,
  populateMarkers?: any, // relations
  options?: getListOptions
): Promise<FindResolver> => {
    try {
        const repo = getRepo(model);
        const where = convertFilter(filter);
        const { request, isSort } = options || {};
        const { page = "1", limit = DEFAULT_LIMIT, sorting } = request?.query || {};
        
        const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
        const limitNum = Math.min(MAX_PAGE_LIMIT, Math.max(1, parseInt(String(limit), 10) || DEFAULT_LIMIT));
        const take = limitNum;
        const skip = (pageNum - 1) * take;
        
        const findOptions: FindManyOptions<T> = {
            where,
            take,
            skip,
            order: isSort && sorting ? { [sorting as string]: "DESC" } as any : { createdAt: "DESC" } as any,
        };
        
        // Handle relations (populate)
        if (populateMarkers && Array.isArray(populateMarkers)) {
             findOptions.relations = populateMarkers.reduce((acc, curr) => {
                 if (typeof curr === 'string') acc[curr] = true;
                 else if (curr.path) acc[curr.path] = true;
                 return acc;
             }, {});
        }

        // Handle projections (MongoDB-style: 1/true = include, 0/false = exclude)
        if (projections) {
            const hasExclusion = Object.values(projections).some((v) => v === 0 || v === false);
            const hasInclusion = Object.values(projections).some((v) => v === 1 || v === true);
            if (hasExclusion) {
                const allColumns = repo.metadata.columns.map((c) => c.propertyName);
                const excludeKeys = Object.keys(projections)
                    .filter((k) => projections[k] === 0 || projections[k] === false)
                    .map((k) => (k === "_id" ? "id" : k));
                findOptions.select = allColumns
                    .filter((col) => !excludeKeys.includes(col))
                    .reduce((acc, col) => ({ ...acc, [col]: true }), {} as any);
            } else if (hasInclusion) {
                const select: any = { id: true };
                for (const k in projections) {
                    const key = k === "_id" ? "id" : k;
                    if (projections[k] === 1 || projections[k] === true) select[key] = true;
                }
                findOptions.select = select;
            }
        }

        const [docs, count] = await repo.findAndCount(findOptions);

        return {
            success: true,
            isEmpty: count === 0,
            message: "ok",
            docs,
            count,
            page: String(pageNum),
            limit: String(limitNum),
        };
    } catch (err: any) {
        logger.error(`Error finding docs: ${err.message}`);
        return {
             success: false,
             message: err.message,
             docs: [],
             count: 0,
             page: "1",
             limit: String(DEFAULT_LIMIT),
             error: err
        };
    }
};

export const findOne = async <T extends ObjectLiteral>(
  model: EntityTarget<T>,
  filter: any,
  projections?: any,
  populateMarkers?: any,
  options?: getSingleOptions
): Promise<FindOneResolver> => {
    try {
        const repo = getRepo(model);
        const where = convertFilter(filter);
        
        const findOptions: any = { where };
        
        if (populateMarkers && Array.isArray(populateMarkers)) {
             findOptions.relations = populateMarkers.reduce((acc, curr) => {
                 if (typeof curr === 'string') acc[curr] = true;
                 else if (curr.path) acc[curr.path] = true;
                 return acc;
             }, {});
        }
        
        if (projections) {
            const hasExclusion = Object.values(projections).some((v) => v === 0 || v === false);
            const hasInclusion = Object.values(projections).some((v) => v === 1 || v === true);
            if (hasExclusion) {
                const allColumns = repo.metadata.columns.map((c) => c.propertyName);
                const excludeKeys = Object.keys(projections)
                    .filter((k) => projections[k] === 0 || projections[k] === false)
                    .map((k) => (k === "_id" ? "id" : k));
                findOptions.select = allColumns
                    .filter((col) => !excludeKeys.includes(col))
                    .reduce((acc, col) => ({ ...acc, [col]: true }), {} as any);
            } else if (hasInclusion) {
                const select: any = { id: true };
                for (const k in projections) {
                    const key = k === "_id" ? "id" : k;
                    if (projections[k] === 1 || projections[k] === true) select[key] = true;
                }
                findOptions.select = select;
            }
        }

        const doc = await repo.findOne(findOptions);
        
        return { success: true, message: "ok", doc, isEmpty: !doc };
    } catch (err: any) {
        logger.error(`Error finding one doc: ${err.message}`);
        return { success: false, message: err.message, doc: null, error: err };
    }
};

export const create = async <T extends ObjectLiteral>(model: EntityTarget<T>, data: UnknownObject, returnDoc: boolean = false): Promise<CreateResolver> => {
    try {
        const repo = getRepo(model);
        // Create entity instance to handle default values and hooks
        const entity = repo.create(data as any);
        const doc = await repo.save(entity);
        return { success: true, message: "ok", ...(returnDoc ? { doc } : {}) };
    } catch (err: any) {
        logger.error(`Error creating doc: ${err.message}`);
        return { success: false, message: err.message, error: err };
    }
};

export const createMany = async <T extends ObjectLiteral>(model: EntityTarget<T>, data: UnknownObject[]): Promise<CreateManyResolver> => {
    try {
        const repo = getRepo(model);
        const entities = repo.create(data as any);
        const docs = await repo.save(entities);
        return { success: true, message: "ok" };
    } catch (err: any) {
        logger.error(`Error creating many docs: ${err.message}`);
        return { success: false, message: err.message, error: err };
    }
};

export const updateOne = async <T extends ObjectLiteral>(model: EntityTarget<T>, filter: any, update?: any, options?: any): Promise<UpdateResolver> => {
    try {
        const repo = getRepo(model);
        const where = convertFilter(filter);
        const raw = update && update.$set ? { ...update.$set, ...update } : update;
        if (raw) {
            delete raw.$set;
            delete raw.$inc;
        }
        const data = sanitizeUpdateData(raw);

        const result = Object.keys(data).length ? await repo.update(where, data) : { affected: 0 };
        return { success: Boolean(result.affected), message: "ok" };
    } catch (err: any) {
        logger.error(`Error updating one: ${err.message}`);
        return { success: false, message: err.message, error: err };
    }
};

export const updateMany = async <T extends ObjectLiteral>(model: EntityTarget<T>, filter: any, update: any): Promise<UpdateResolver> => {
     try {
        const repo = getRepo(model);
        const where = convertFilter(filter);
        const raw = update && update.$set ? { ...update.$set, ...update } : update;
        if (raw) {
            delete raw.$set;
            delete raw.$inc;
        }
        const data = sanitizeUpdateData(raw);

        const result = Object.keys(data).length ? await repo.update(where, data) : { affected: 0 };
        return { success: Boolean(result.affected), message: "ok" };
    } catch (err: any) {
        logger.error(`Error updating many: ${err.message}`);
        return { success: false, message: err.message, error: err };
    }
};

export const deleteOne = async <T extends ObjectLiteral>(model: EntityTarget<T>, filter: any): Promise<DeleteResolver> => {
    try {
        const repo = getRepo(model);
        const where = convertFilter(filter);
        const result = await repo.delete(where);
        return { success: Boolean(result.affected), message: "ok" };
    } catch (err: any) {
        logger.error(`Error deleting one: ${err.message}`);
        return { success: false, message: err.message, error: err };
    }
};

export const deleteMany = async <T extends ObjectLiteral>(model: EntityTarget<T>, filter: any): Promise<DeleteResolver> => {
    try {
        const repo = getRepo(model);
        const where = convertFilter(filter);
        const result = await repo.delete(where);
        return { success: Boolean(result.affected), message: "ok" };
    } catch (err: any) {
         logger.error(`Error deleting many: ${err.message}`);
        return { success: false, message: err.message, error: err };
    }
};
