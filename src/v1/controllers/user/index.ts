import jwt from "jsonwebtoken";
import { IUser } from "@src/v1/interfaces";
import { NextFunction, Response } from "express";
import { IRequest } from "@src/v1/assets/interface";
import { EMAIL_OTP_TYPES, JWT_SECRET } from "@src/v1/assets/constants";
import { logger } from "@src/v1/assets/libs/logger-instance";
import bcrypt from "bcryptjs";
import { User, OTP, UserFcmToken } from "@src/v1/entities";
import {
  ErrorHandler,
  universalErrorHandler,
} from "@src/v1/assets/libs/error-handler";
import {
  findOne,
  updateOne,
  deleteOne,
  create,
  find,
} from "@src/v1/db-operations";
import { checkOtpRateLimit, sendEmailOtp } from "@src/v1/helper-function";
import { FilterQuery } from "@src/v1/assets/types";
import { findDuplicate } from "@src/v1/assets/filter-duplicates";

// API: Check if user exists
export const isExists = async (
  filter: FilterQuery<IUser>,
  returnFields?: Record<string, number>,
): Promise<{ success: boolean; doc?: IUser; code?: string }> => {
  try {
    // Get the user
    const { success, doc } = await findOne(
      User,
      filter,
      returnFields || {},
      [],
      {
        lean: true,
      },
    );

    // Return the user
    return success && doc
      ? { success: true, doc }
      : { success: false, code: "USER_NOT_FOUND" };
  } catch (error) {
    // Log error
    logger.error("Error at isExists => ", error);

    // Handle error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    throw error;
  }
};

// API: Get User
export const getUserAPI = async (
  req: IRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Get user ID from request
    const { userId } = req.userData;
    if (!userId)
      return res.status(401).json({ success: false, code: "USER_ID_REQUIRED" });

    // Get user (excluding password field)
    const result = await findOne(User, { _id: userId }, { password: 0 }, null, {
      request: req,
    });
    if (!result.success || !result.doc)
      return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

    // Return user with normalized deposit status
    res.status(200).json(result);
  } catch (error) {
    // Log error
    logger.error("Error at getUser => ", error);

    // Handle the error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
};

// API: Get Users
export const getUsersAPI = async (
  req: IRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Get users (excluding password field)
    const result = await find(User, {}, { password: 0 }, [], { request: req });

    // Return users
    res.status(200).json(result);
  } catch (error) {
    // Log error
    logger.error("Error at getUsers => ", error);

    // Handle the error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
};

// API: Update User
export const updateUserAPI = async (req: IRequest, res: Response) => {
  try {
    // Get user ID from request
    const { userId, role } = req.userData;
    if (!userId)
      return res.status(401).json({ success: false, code: "USER_ID_REQUIRED" });

    // Check if user exists
    const { success, doc } = await findOne(
      User,
      { _id: userId },
      { _id: 1, role: 1 },
      [],
      { lean: true },
    );
    if (!success || !doc)
      return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

    // Flatten address if present (entity has flattened columns)
    const body = { ...req.body };
    if (body.address && typeof body.address === "object") {
      body.addressFirstName = body.address.firstName;
      body.addressStreet = body.address.street;
      body.addressHouseNumber = body.address.houseNumber;
      body.addressAddition = body.address.addressAddition;
      body.addressZip = body.address.zip;
      delete body.address;
    }

    // Initialize update data
    const updateData: any = {
      $set: {
        ...body,
        updatedAt: new Date(),
      },
    };

    // Check if there are any fields to update (beyond updatedAt)
    if (Object.keys(updateData.$set).length <= 1)
      return res.status(400).json({ success: true, code: "NOTHING_TO_UPDATE" });

    // Update user
    const { success: updateSuccess } = await updateOne(
      User,
      { _id: userId },
      updateData
    );

    if (!updateSuccess) 
      return res.status(500).json({ success: false, code: "UPDATE_FAILED" });

    // Return success response
    return res.status(200).json({ success: true, message: "ok" });
  } catch (error) {
    // Log error
    logger.error("Error at updateUser => ", error);

    // Handle the error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
};

// API: Change Password
export const changePasswordAPI = async (req: IRequest, res: Response) => {
  try {
    // Get user ID from request
    const { userId } = req.userData;
    if (!userId) return res.status(401).json({ success: false, code: "USER_ID_REQUIRED" });

    // Get body parameters
    const { oldPassword, newPassword } = req.body;

    // Check if user exists
    const { success, doc } = await findOne(
      User,
      { _id: userId },
      { password: 1 },
      [],
      { lean: true }
    );
    if (!success || !doc)
      return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

    // Check if old password matches
    const isPasswordValid = await bcrypt.compare(oldPassword, doc.password);
    if (!isPasswordValid)
      return res.status(401).json({ success: false, code: "PASSWORD_INVALID" });

    // Update password
    await updateOne(
      User,
      { _id: userId },
      { password: await bcrypt.hash(newPassword, 10), updatedAt: new Date() }
    );

    // Return success response
    return res.status(200).json({ success: true, message: "ok" });
  } catch (error) {
    // Log error
    logger.error("Error at changePasswordAPI => ", error);

    // Handle the error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
};

// API : Login User
export const loginUser = async (
  req: IRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Get body parameters
    const password = req.body?.password?.trim();
    const email = req.body.email?.toLowerCase()?.trim();

    // Get remember me
    const rememberMe = req.body?.rememberMe === true ? true : false;

    // Check if user exists
    const userResult = await isExists(
      { email },
      {
        role: 1,
        name: 1,
        isActive: 1,
        profileImage: 1,
        isEmailVerified: 1,
        password: 1,
      },
    );
    if (!userResult.success) return res.status(404).json(userResult);

    // Destructure user object
    const {
      _id,
      role,
      name,
      isActive,
      profileImage,
      isEmailVerified,
      password: exPass,
    } = userResult.doc;

    // Validate user active status
    if (!isActive)
      return res.status(403).json({ success: false, code: "NOT_ACTIVE" });

    // Check if user entered correct password
    const isPasswordValid = await bcrypt.compare(password, exPass);
    if (!isPasswordValid)
      return res.status(401).json({ success: false, code: "PASSWORD_INVALID" });

    // Validate email is verified
    if (email && !isEmailVerified)
      return res
        .status(403)
        .json({ success: false, code: "EMAIL_NOT_VERIFIED" });

    // Create a JWT token
    const userData: IRequest["userData"] = {
      role,
      name,
      email,
      isActive,
      userId: _id,
      profileImage,
      isEmailVerified,
    };

    // Set token expiration
    const expiration = rememberMe ? "30d" : "7d";

    // Create a token
    const token = jwt.sign(userData, JWT_SECRET, { expiresIn: expiration });

    // Update user last logged in
    await updateOne(
      User,
      { _id },
      { lastLoggedIn: new Date(), ipAddress: req.ip },
    );

    // Return result
    return res
      .status(200)
      .json({ success: true, token, message: "ok", uId: _id });
  } catch (error) {
    logger.error("Error at loginUser => ", error);

    // Handle the error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
};

// API : Signup
export const signup = async (
  req: IRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Get body parameters
    const { role, name, email: rawEmail, password, profileImage, bic, iban, address } =
      req.body;
    const email = typeof rawEmail === "string" ? rawEmail.toLowerCase().trim() : rawEmail;

    // Initialize fields
    const fields = [];

    // Push fields to update
    if (email)
      fields.push({
        field: "email",
        value: email,
        nAlias: "email",
        mAlias: "user",
      });

    // Call function to check duplicate
    const duplicates = await findDuplicate(User, fields);

    // If duplicate found
    if (!duplicates.success) return res.status(409).json(duplicates);

    // Flatten address for MySQL (entity has addressFirstName, addressStreet, etc.)
    const flatAddress = address
      ? {
          addressFirstName: address.firstName,
          addressStreet: address.street,
          addressHouseNumber: address.houseNumber,
          addressAddition: address.addressAddition,
          addressZip: address.zip,
        }
      : {};

    // Create a new user
    const userData: Record<string, any> = {
      bic,
      iban,
      role,
      name,
      email,
      profileImage,
      isActive: true,
      ipAddress: req.ip,
      createdAt: new Date(),
      password: await bcrypt.hash(password, 10),
      ...flatAddress,
    };

    // Create user
    const { doc, success } = await create(User, userData, true);
    if (!success || !doc)
      return res
        .status(500)
        .json({ success: false, code: "SOMETHING_WENT_WRONG" });

    // Attach email and type to req.body
    req.body = { email, type: "ACCOUNT_VERIFICATION" };

    // Send OTP
    next();
  } catch (error) {
    logger.error("Error at signup => ", error);

    // Handle the error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
};

// API: Send Email OTP
export const sendEmailOtpAPI = async (
  req: IRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Get data
    let { email, type, userId: bodyUserId } = req.body;

    // Validate data
    if (!type || !EMAIL_OTP_TYPES.includes(type))
      return res.status(400).json({ success: false, code: "INVALID_OTP_TYPE" });

    // Handle authentication for protected OTP types
    if (["EMAIL_VERIFICATION_CURRENT", "EMAIL_VERIFICATION_NEW"].includes(type)) {
      const token = req.header("Authorization")?.split(" ")[1];
      if (!token)
        return res
          .status(401)
          .json({ success: false, code: "AUTHENTICATION_FAILED" });

      try {
        const decoded = jwt.verify(
          token,
          JWT_SECRET,
        ) as IRequest["userData"];
        if (!decoded || !decoded.userId) throw new Error("Invalid token");
        
        // Set user ID from token
        if (!req.userData) req.userData = decoded;
      } catch (err) {
        return res
          .status(401)
          .json({ success: false, code: "AUTHENTICATION_FAILED" });
      }
    }

    // Get user ID from request (now populated if auth was required)
    const { userId } = req.userData || {};
    const _id = userId || bodyUserId;

    // Determine find by field based on type
    const findBy = ["EMAIL_VERIFICATION_CURRENT", "EMAIL_VERIFICATION_NEW"].includes(type)
      ? { _id }
      : { email };

    // Fetch user from database to get current email (don't rely on JWT token which can be stale)
    const { success: userSuccess, doc: user } = await findOne(User, findBy, {
      email: 1,
    });
    if (!userSuccess || !user)
      return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

    // Set email to user's current email if type is verification current
    if (type === "EMAIL_VERIFICATION_CURRENT") email = user.email;

    // Determine target email based on type
    if (!email)
      return res.status(400).json({ success: false, code: "EMAIL_REQUIRED" });

    // Check rate limit
    const isLimited = await checkOtpRateLimit(email, type, OTP);
    if (isLimited)
      return res
        .status(429)
        .json({ success: false, code: "OTP_LIMIT_EXCEEDED" });

    // Send OTP
    const { success: emailSuccess, otpId } = await sendEmailOtp(
      email,
      type,
      String(user._id),
    );
    if (!emailSuccess || !otpId)
      return res
        .status(500)
        .json({ success: false, code: "EMAIL_SEND_FAILED" });

    // Return success
    res
      .status(200)
      .json({ success: true, message: "OTP sent successfully", otpId });
  } catch (error) {
    // Log error
    logger.error("Error at sendEmailOtp => ", error);

    // Handle error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
};

// API: Verify OTP
export const verifyOtpAPI = async (
  req: IRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Get data
    const { otpId, otp } = req.body;

    // Get otp document
    const { doc: otpDoc } = await findOne(OTP, { otpId });
    if (!otpDoc)
      return res.status(404).json({ success: false, code: "NOT_FOUND" });
    if (otpDoc.otp == null || String(otpDoc.otp).trim() === "")
      return res.status(400).json({ success: false, code: "OTP_DATA_INVALID", message: "Stored OTP is missing; request a new OTP" });
    if (!(await bcrypt.compare(otp, otpDoc.otp)))
      return res.status(400).json({ success: false, code: "INVALID_OTP" });
    if (otpDoc.expiryAt < new Date())
      return res.status(400).json({ success: false, code: "OTP_EXPIRED" });
    if (otpDoc.isVerified)
      return res
        .status(400)
        .json({ success: false, code: "OTP_ALREADY_VERIFIED" });

    // Mark OTP as verified
    await updateOne(OTP, { _id: otpDoc._id }, { isVerified: true });
    
    // if type is ACCOUNT_VERIFICATION, then update user isActive to true
    if (otpDoc.type === "ACCOUNT_VERIFICATION")
      await updateOne(User, { _id: otpDoc.userId }, { isEmailVerified: true });

    // Return success
    res
      .status(200)
      .json({ success: true, message: "OTP verified successfully" });
  } catch (error) {
    // Log error
    logger.error("Error at verifyOtpAPI => ", error);

    // Handle error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
};

// API: Verify and Update Email
export const verifyAndUpdateEmailAPI = async (
  req: IRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Get user ID from request
    const { userId } = req.userData;
    const { newEmail, newEmailOtp, currentEmailOtp } = req.body;

    // Return error if user ID is missing
    if (!userId)
      return res.status(401).json({ success: false, code: "USER_ID_REQUIRED" });
    if (!newEmail || !newEmailOtp)
      return res.status(400).json({ success: false, code: "INVALID_INPUT" });

    // Get Access to Current User
    const { doc: user } = await findOne(User, { _id: userId });
    if (!user)
      return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

    // 1. Verify Current Email OTP (if user has an email)
    if (user.email) {
      if (!currentEmailOtp)
        return res
          .status(400)
          .json({ success: false, code: "CURRENT_EMAIL_OTP_REQUIRED" });

      const { docs: currentOtpDocs } = await find(OTP, {
        userId,
        email: user.email,
        type: "EMAIL_VERIFICATION_CURRENT",
        isVerified: false
      });
      const currentOtpDoc = currentOtpDocs?.[0];

      if (!currentOtpDoc)
        return res
          .status(404)
          .json({ success: false, code: "CURRENT_EMAIL_OTP_NOT_FOUND" });
      if (!(await bcrypt.compare(currentEmailOtp, currentOtpDoc.otp)))
        return res
          .status(400)
          .json({ success: false, code: "INVALID_CURRENT_EMAIL_OTP" });
      if (currentOtpDoc.expiryAt < new Date())
        return res
          .status(400)
          .json({ success: false, code: "CURRENT_EMAIL_OTP_EXPIRED" });
      if (currentOtpDoc.isVerified)
        return res
          .status(400)
          .json({ success: false, code: "CURRENT_EMAIL_OTP_ALREADY_VERIFIED" });

      // Mark as used (optional, but good practice)
      await updateOne(OTP, { _id: currentOtpDoc._id }, { isVerified: true });
    }

    // 2. Verify New Email OTP
    const { docs: newOtpDocs } = await find(OTP, {
      userId,
      email: newEmail,
      type: "EMAIL_VERIFICATION_NEW",
      isVerified: false
    });
    const newOtpDoc = newOtpDocs?.[0];

    if (!newOtpDoc)
      return res
        .status(404)
        .json({ success: false, code: "NEW_EMAIL_OTP_NOT_FOUND" });
    if (!(await bcrypt.compare(newEmailOtp, newOtpDoc.otp)))
      return res
        .status(400)
        .json({ success: false, code: "INVALID_NEW_EMAIL_OTP" });
    if (newOtpDoc.expiryAt < new Date())
      return res
        .status(400)
        .json({ success: false, code: "NEW_EMAIL_OTP_EXPIRED" });
    if (newOtpDoc.isVerified)
      return res
        .status(400)
        .json({ success: false, code: "CURRENT_EMAIL_OTP_ALREADY_VERIFIED" });

    // 3. Check if new email is already registered by another user
    const { success: emailCheckSuccess, doc: existingUser } = await findOne(
      User,
      { email: newEmail },
    );
    if (
      emailCheckSuccess &&
      existingUser &&
      existingUser._id.toString() !== userId
    ) {
      return res
        .status(409)
        .json({ success: false, code: "EMAIL_ALREADY_REGISTERED" });
    }

    // 4. Update Email
    await updateOne(User, { _id: userId }, { email: newEmail });

    // Mark new OTP as used
    await updateOne(OTP, { _id: newOtpDoc._id }, { isVerified: true });

    // Send response
    res
      .status(200)
      .json({ success: true, message: "Email updated successfully" });
  } catch (error) {
    // Log error
    logger.error("Error at verifyAndUpdateEmail => ", error);

    // Handle error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
};

// API: Save FCM Token
export const saveFcmTokenAPI = async (req: IRequest, res: Response) => {
  try {
    // Get user ID from request
    const { userId } = req.userData;
    if (!userId)
      return res.status(401).json({ success: false, code: "USER_ID_REQUIRED" });

    // Get FCM token and device type from request body
    const { fcmToken, deviceType } = req.body;

    // Check if user exists
    const { success, doc } = await findOne(
      User,
      { _id: userId },
      { _id: 1 },
      [],
      { lean: true },
    );
    if (!success || !doc)
      return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

    // Update or insert FCM token
    const filter = { userId, fcmToken };
    
    const existing = await findOne(UserFcmToken, filter);

    if (existing.success && existing.doc) {
         await updateOne(UserFcmToken, { id: existing.doc.id }, { 
             updatedAt: new Date(),
             ...(deviceType ? { deviceType } : {})
         });
    } else {
         await create(UserFcmToken, {
             userId,
             fcmToken,
             createdAt: new Date(),
             updatedAt: new Date(),
             ...(deviceType ? { deviceType } : {})
         });
    }

    // Return success
    return res.status(200).json({ success: true, message: "ok" });
  } catch (error) {
    // Log error
    logger.error("Error at saveFcmToken => ", error);

    // Handle error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
};

// API: Remove FCM Token
export const removeFcmTokenAPI = async (req: IRequest, res: Response) => {
  try {
    // Get user ID from request
    const { userId } = req.userData;
    if (!userId)
      return res.status(401).json({ success: false, code: "USER_ID_REQUIRED" });

    // Get FCM token from request body
    const { fcmToken } = req.body;

    // Check if user exists
    const { success, doc } = await findOne(
      User,
      { _id: userId },
      { _id: 1 },
      [],
      { lean: true },
    );
    if (!success || !doc)
      return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

    // Delete FCM token
    await deleteOne(UserFcmToken, { userId, fcmToken });

    // Return success
    return res.status(200).json({ success: true, message: "ok" });
  } catch (error) {
    // Log error
    logger.error("Error at removeFcmToken => ", error);

    // Handle error
    if (!(error instanceof ErrorHandler))
      error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
};
