// Import Ajv and AjvSchemaBP
import { AjvSchemaBP } from "@src/v1/assets/interface";
import { ajvInstance } from "@src/v1/assets/libs/ajv-instance";

// Auth schema
export const AuthVal = ajvInstance.compile({
    type: "object",
    properties: {
        email: { type: "string", minLength: 5, maxLength: 100 },
        password: { type: "string", minLength: 6, maxLength: 18 },
        rememberMe: { type: "boolean" },
    },
    required: ["email", "password"],
    additionalProperties: false,
} as AjvSchemaBP);

// Signup schema
export const SignupVal = ajvInstance.compile({
    type: "object",
    properties: {
        profileImage: { type: "string", maxLength: 500 },
        name: { type: "string", minLength: 2, maxLength: 100 },
        email: { type: "string", minLength: 5, maxLength: 100 },
        bic: { type: "string", minLength: 5, maxLength: 50 },
        iban: { type: "string", minLength: 5, maxLength: 50 },
        role: { type: "string", enum: ["HOST", "USER"] },
        password: { type: "string", minLength: 6, maxLength: 18 },
        address: {
            type: "object",
            properties: {
                firstName: { type: "string", minLength: 2, maxLength: 100 },
                street: { type: "string", minLength: 2, maxLength: 100 },
                houseNumber: { type: "string", minLength: 1, maxLength: 10 },
                addressAddition: { type: "string", minLength: 2, maxLength: 100 },
                zip: { type: "string", minLength: 3, maxLength: 10 },
            },
            additionalProperties: false,
        },
    },
    required: ["email", "password", "name"],
    if: {
        properties: { role: { const: "HOST" } },
    },
    then: {
        required: ["bic", "iban"],
    },
    additionalProperties: false,
} as AjvSchemaBP);

// Update User schema
export const UpdateUserVal = ajvInstance.compile({
    type: "object",
    properties: {
        profileImage: { type: "string", maxLength: 500 },
        name: { type: "string", minLength: 2, maxLength: 100 },
        email: { type: "string", minLength: 5, maxLength: 100 },
        bic: { type: "string", minLength: 5, maxLength: 50 },
        iban: { type: "string", minLength: 5, maxLength: 50 },
        role: { type: "string", enum: ["HOST", "USER"] },
        address: {
            type: "object",
            properties: {
                firstName: { type: "string", minLength: 2, maxLength: 100 },
                street: { type: "string", minLength: 2, maxLength: 100 },
                houseNumber: { type: "string", minLength: 1, maxLength: 10 },
                addressAddition: { type: "string", minLength: 2, maxLength: 100 },
                zip: { type: "string", minLength: 3, maxLength: 10 },
            },
            additionalProperties: false,
        },
    },
    additionalProperties: false,
} as AjvSchemaBP);

// Save FCM Token schema
export const SaveFcmTokenVal = ajvInstance.compile({
    type: "object",
    properties: {
        fcmToken: { type: "string", minLength: 10, maxLength: 500 },
        deviceType: { type: "string", minLength: 2, maxLength: 20 },
    },
    required: ["fcmToken"],
    additionalProperties: false,
} as AjvSchemaBP);

// Remove FCM Token schema
export const RemoveFcmTokenVal = ajvInstance.compile({
    type: "object",
    properties: {
        fcmToken: { type: "string", minLength: 10, maxLength: 500 },
    },
    required: ["fcmToken"],
    additionalProperties: false,
} as AjvSchemaBP);

// Verify OTP schema
export const VerifyOtpVal = ajvInstance.compile({
    type: "object",
    properties: {
        otp: { type: "string", minLength: 6, maxLength: 6 },
        otpId: { type: "string", minLength: 10, maxLength: 500 },
    },
    required: ["otpId", "otp"],
    additionalProperties: false,
} as AjvSchemaBP);

// Change Password schema
export const ChangePasswordVal = ajvInstance.compile({
    type: "object",
    properties: {
        oldPassword: { type: "string", minLength: 6, maxLength: 18 },
        newPassword: { type: "string", minLength: 6, maxLength: 18 },
    },
    required: ["oldPassword", "newPassword"],
    additionalProperties: false,
} as AjvSchemaBP);

// Send Email OTP schema
export const SendEmailOtpVal = ajvInstance.compile({
    type: "object",
    properties: {
        email: { type: "string", minLength: 5, maxLength: 100 },
        type: { type: "string", minLength: 2, maxLength: 50 },
    },
    required: ["type"],
    additionalProperties: false,
} as AjvSchemaBP);
