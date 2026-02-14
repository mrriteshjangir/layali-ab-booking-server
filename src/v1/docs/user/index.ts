import { components, buildErrorResponse } from "@src/v1/docs/common/schemas";

export const userPaths = {
	"/user/login": {
		post: {
			summary: "Login",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.LoginRequest } } },
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.LoginResponse } } },
				"400": buildErrorResponse(["ERR_INVALID_INPUT"]),
				"401": buildErrorResponse(["PASSWORD_INVALID", "AUTHENTICATION_FAILED"]),
				"403": buildErrorResponse(["NOT_ACTIVE", "EMAIL_NOT_VERIFIED"]),
				"404": buildErrorResponse(["USER_NOT_FOUND"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/user/signup": {
		post: {
			summary: "Signup",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.SignupRequest } } },
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.ApiResponse } } },
				"400": buildErrorResponse(["ERR_INVALID_INPUT"]),
				"409": buildErrorResponse(["ERR_DUPLICATION"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER", "EMAIL_SEND_FAILED"]),
			},
		},
	},
	"/user": {
		get: {
			security: [{ bearerAuth: [] }],
			summary: "Get current user",
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, doc: { $ref: "#/components/schemas/User" } } } } } },
				"401": buildErrorResponse(["AUTHENTICATION_FAILED"]),
				"404": buildErrorResponse(["USER_NOT_FOUND"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
		put: {
			security: [{ bearerAuth: [] }],
			summary: "Update user",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.UpdateUserRequest } } },
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.ApiResponse } } },
				"400": buildErrorResponse(["ERR_INVALID_INPUT", "NOTHING_TO_UPDATE"]),
				"401": buildErrorResponse(["AUTHENTICATION_FAILED"]),
				"404": buildErrorResponse(["USER_NOT_FOUND"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/user/change-password": {
		put: {
			security: [{ bearerAuth: [] }],
			summary: "Change password",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.ChangePasswordRequest } } },
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.ApiResponse } } },
				"400": buildErrorResponse(["ERR_INVALID_INPUT"]),
				"401": buildErrorResponse(["PASSWORD_INVALID", "AUTHENTICATION_FAILED"]),
				"404": buildErrorResponse(["USER_NOT_FOUND"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/user/email/send-otp": {
		post: {
			summary: "Send email OTP",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.SendEmailOtpRequest } } },
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.ApiResponse } } },
				"400": buildErrorResponse(["ERR_INVALID_INPUT", "EMAIL_REQUIRED"]),
				"429": buildErrorResponse(["OTP_LIMIT_EXCEEDED"]),
				"500": buildErrorResponse(["EMAIL_SEND_FAILED", "ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/user/email/verify-otp": {
		post: {
			summary: "Verify email OTP",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.VerifyOtpRequest } } },
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.ApiResponse } } },
				"400": buildErrorResponse(["ERR_INVALID_INPUT"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/user/email/resend-otp": {
		post: {
			summary: "Resend email OTP",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.SendEmailOtpRequest } } },
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.ApiResponse } } },
				"400": buildErrorResponse(["ERR_INVALID_INPUT"]),
				"404": buildErrorResponse(["USER_NOT_FOUND"]),
				"429": buildErrorResponse(["OTP_LIMIT_EXCEEDED"]),
				"500": buildErrorResponse(["EMAIL_SEND_FAILED", "ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/user/email/update": {
		post: {
			security: [{ bearerAuth: [] }],
			summary: "Verify OTPs and update email",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.EmailUpdateRequest } } },
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.ApiResponse } } },
				"400": buildErrorResponse(["ERR_INVALID_INPUT"]),
				"401": buildErrorResponse(["AUTHENTICATION_FAILED"]),
				"404": buildErrorResponse(["USER_NOT_FOUND"]),
				"409": buildErrorResponse(["EMAIL_ALREADY_REGISTERED"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/user/fcm-token": {
		post: {
			security: [{ bearerAuth: [] }],
			summary: "Save FCM token",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.SaveFcmTokenRequest } } },
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.ApiResponse } } },
				"400": buildErrorResponse(["ERR_INVALID_INPUT"]),
				"401": buildErrorResponse(["AUTHENTICATION_FAILED"]),
				"404": buildErrorResponse(["USER_NOT_FOUND"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
		delete: {
			security: [{ bearerAuth: [] }],
			summary: "Remove FCM token",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.RemoveFcmTokenRequest } } },
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.ApiResponse } } },
				"400": buildErrorResponse(["ERR_INVALID_INPUT"]),
				"401": buildErrorResponse(["AUTHENTICATION_FAILED"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/user/account/deactivate": {
		post: {
			security: [{ bearerAuth: [] }],
			summary: "Deactivate account",
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.ApiResponse } } },
				"400": buildErrorResponse(["USER_ALREADY_DEACTIVATED"]),
				"401": buildErrorResponse(["AUTHENTICATION_FAILED"]),
				"404": buildErrorResponse(["USER_NOT_FOUND"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/user/account": {
		delete: {
			security: [{ bearerAuth: [] }],
			summary: "Delete account",
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.ApiResponse } } },
				"401": buildErrorResponse(["AUTHENTICATION_FAILED"]),
				"404": buildErrorResponse(["USER_NOT_FOUND"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
};
