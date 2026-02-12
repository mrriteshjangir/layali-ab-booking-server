import { Router } from "express";
import { verify } from "@src/v1/assets/auth";
import * as valid from "@src/v1/validations/user";
import * as UserCtrl from "@src/v1/controllers/user";
import { isReqValid } from "@src/v1/assets/libs/json-validator";

// Initialize Router
const router = Router();

// User Auth Routes

/**
 * @swagger
 * /user/login:
 *   post:
 *     summary: User login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *               rememberMe:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.post("/user/login", isReqValid(valid.AuthVal), UserCtrl.loginUser);

/**
 * @swagger
 * /user/email/verify-otp:
 *   post:
 *     summary: Verify Email OTP
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - otpId
 *               - otp
 *             properties:
 *               otpId:
 *                 type: string
 *               otp:
 *                 type: string
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *       400:
 *         description: Invalid OTP
 */
router.post("/user/email/verify-otp", isReqValid(valid.VerifyOtpVal), UserCtrl.verifyOtpAPI);

/**
 * @swagger
 * /user/email/send-otp:
 *   post:
 *     summary: Send Email OTP
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               type:
 *                 type: string
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *       400:
 *         description: Invalid input
 */
router.post("/user/email/send-otp", isReqValid(valid.SendEmailOtpVal), UserCtrl.sendEmailOtpAPI);

/**
 * @swagger
 * /user/signup:
 *   post:
 *     summary: User signup
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - name
 *             properties:
 *               profileImage:
 *                 type: string
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               bic:
 *                 type: string
 *               iban:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [HOST, USER]
 *               password:
 *                 type: string
 *                 format: password
 *               address:
 *                 type: object
 *                 properties:
 *                   firstName:
 *                     type: string
 *                   street:
 *                     type: string
 *                   houseNumber:
 *                     type: string
 *                   addressAddition:
 *                     type: string
 *                   zip:
 *                     type: string
 *     responses:
 *       200:
 *         description: Signup successful
 *       400:
 *         description: Invalid input
 */
router.post("/user/signup", isReqValid(valid.SignupVal), UserCtrl.signup, UserCtrl.sendEmailOtpAPI);

// User Routes

/**
 * @swagger
 * /user:
 *   get:
 *     summary: Get current user profile
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile
 *       401:
 *         description: Unauthorized
 */
router.get("/user", verify, UserCtrl.getUserAPI);

/**
 * @swagger
 * /user/email/update:
 *   post:
 *     summary: Verify and update email
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - newEmail
 *               - newEmailOtp
 *             properties:
 *               newEmail:
 *                 type: string
 *                 format: email
 *               newEmailOtp:
 *                 type: string
 *               currentEmailOtp:
 *                 type: string
 *     responses:
 *       200:
 *         description: Email updated successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.post("/user/email/update", verify, UserCtrl.verifyAndUpdateEmailAPI);

/**
 * @swagger
 * /user:
 *   put:
 *     summary: Update user profile
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               profileImage:
 *                 type: string
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               bic:
 *                 type: string
 *               iban:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [HOST, USER]
 *               address:
 *                 type: object
 *                 properties:
 *                   firstName:
 *                     type: string
 *                   street:
 *                     type: string
 *                   houseNumber:
 *                     type: string
 *                   addressAddition:
 *                     type: string
 *                   zip:
 *                     type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.put("/user", verify, isReqValid(valid.UpdateUserVal), UserCtrl.updateUserAPI);

/**
 * @swagger
 * /user/change-password:
 *   put:
 *     summary: Change user password
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - oldPassword
 *               - newPassword
 *             properties:
 *               oldPassword:
 *                 type: string
 *                 format: password
 *               newPassword:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.put("/user/change-password", verify, isReqValid(valid.ChangePasswordVal), UserCtrl.changePasswordAPI);

// FCM Token Routes

/**
 * @swagger
 * /user/fcm-token:
 *   post:
 *     summary: Save FCM token
 *     tags: [FCM]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fcmToken
 *             properties:
 *               fcmToken:
 *                 type: string
 *               deviceType:
 *                 type: string
 *     responses:
 *       200:
 *         description: Token saved successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.post("/user/fcm-token", verify, isReqValid(valid.SaveFcmTokenVal), UserCtrl.saveFcmTokenAPI);

/**
 * @swagger
 * /user/fcm-token:
 *   delete:
 *     summary: Remove FCM token
 *     tags: [FCM]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fcmToken
 *             properties:
 *               fcmToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Token removed successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.delete("/user/fcm-token", verify, isReqValid(valid.RemoveFcmTokenVal), UserCtrl.removeFcmTokenAPI);

// Export router
export default router;
