import { Router } from "express";
import { verify } from "@src/v1/middleware/auth";
import { isReqValid } from "@src/v1/libs/jsonValidator";
import * as valid from "@src/v1/validations/user.validation";
import * as UserCtrl from "@src/v1/controllers/user.controller";

/**
 * User routes.
 * Includes authentication, profile management, email verification, and FCM token endpoints.
 */
const router = Router();

// User Auth Routes
router.post("/user/login", isReqValid(valid.AuthVal), UserCtrl.loginUser);
router.post("/user/email/verify-otp", isReqValid(valid.VerifyOtpVal), UserCtrl.verifyOtpAPI);
router.post("/user/email/send-otp", verify, isReqValid(valid.SendEmailOtpVal), UserCtrl.sendEmailOtpAPI);
router.post("/user/signup", isReqValid(valid.SignupVal), UserCtrl.signup, UserCtrl.sendEmailOtpAPI);
router.post("/user/account/forgot", isReqValid(valid.ForgotAccountVal), UserCtrl.forgotAccountAPI);
router.post("/user/email/resend-otp", isReqValid(valid.ResendEmailOtpVal), UserCtrl.resendEmailOTP);

// User Routes
router.get("/user", verify, UserCtrl.getUserAPI);
router.delete("/user/account", verify, UserCtrl.deleteAccountAPI);
router.post("/user/account/deactivate", verify, UserCtrl.deactivateAccountAPI);
router.put("/user", verify, isReqValid(valid.UpdateUserVal), UserCtrl.updateUserAPI);
router.put("/user/change-password", verify, isReqValid(valid.ChangePasswordVal), UserCtrl.changePasswordAPI);
router.post("/user/email/update", verify, isReqValid(valid.EmailUpdateVal), UserCtrl.verifyAndUpdateEmailAPI);

// FCM Token Routes
router.post("/user/fcm-token", verify, isReqValid(valid.SaveFcmTokenVal), UserCtrl.saveFcmTokenAPI);
router.delete("/user/fcm-token", verify, isReqValid(valid.RemoveFcmTokenVal), UserCtrl.removeFcmTokenAPI);

/**
 * Export configured user router.
 */
export default router;
