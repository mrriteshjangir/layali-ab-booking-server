// Imports
import { Request } from "express";
import { AJVTypes, UnknownObject, ElectionTypes, RoleTypes } from "@src/v1/assets/types";

// User Interface
export interface IRequest extends Request {
  userData: {
    name?: string;
    role?: string;
    email?: string;
    isActive?: boolean;
    profileImage?: string;
    userId?: string;
    isEmailVerified?: boolean;
  };
}

// Define a more flexible IFields type that works for any model
export interface IFields<T> {
  field: keyof T;
  value: string | number | boolean | Date;
  nAlias: string;
  mAlias: string;
}

// Response Interface
export interface IResponse {
  message: string;
  error?: unknown;
  success: boolean;
}

// Pagination Response Interface
export interface PaginationResponse extends IResponse {
  page: string;
  limit: string;
  count: number;
}

// AJV Schema Interface
export interface AjvSchemaBP {
  type: AJVTypes;
  if?: UnknownObject;
  required?: string[];
  not?: UnknownObject;
  then?: UnknownObject;
  else?: UnknownObject;
  properties: UnknownObject;
  dependencies?: UnknownObject;
  additionalProperties: boolean;
}

// Email Template Interface
export interface EmailTemplate {
  to: string;
  subject: string;
  fromname: string;
  templateId: string;
  from: { email: string; name: string };
  dynamic_template_data: { user: { email: string; name: string } };
}

/***** resolver interfaces for some common database operations *****/

/** for document count */
export interface DocumentCountResolver extends IResponse {
  count: number;
  isEmpty: boolean;
}

/** for updateOne & updateMany */
export interface UpdateResolver extends IResponse {}

/** for deleteOne & deleteMany */
export interface DeleteResolver extends IResponse {}

/** for bulk write operation */
export interface BulkWriteResolver extends IResponse {}

/** For Express request to hold additional properties and information */
export interface IExtendedRequest extends IRequest {
  [key: string]: any;
}

// Email Data Interface
export interface EmailData {
  [key: string]: string | number | boolean | object | undefined | null | string | Date;
}

/** for find */
export interface FindResolver extends IResponse {
  docs: any[];
  count: number;
  error?: unknown;
  message: string;
  success: boolean;
  isEmpty?: boolean;
  page: string | null;
  limit: string | null;
}

/** for findOne */
export interface FindOneResolver extends IResponse {
  doc: any;
  error?: unknown;
  message: string;
  success: boolean;
  isEmpty?: boolean;
}

/** for create */
export interface CreateResolver extends IResponse {
  doc?: any;
  error?: unknown;
  message: string;
  success: boolean;
}

/** for createMany */
export interface CreateManyResolver extends IResponse {
  error?: unknown;
  message: string;
  success: boolean;
}
