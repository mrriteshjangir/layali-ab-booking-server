/**
 * Firebase Cloud Messaging (FCM) Handler
 * Handles push notifications for mobile apps
 */

import * as fs from "fs";
import * as path from "path";
import * as admin from "firebase-admin";
import { deleteMany } from "@src/v1/db-operations";
import { UserFcmToken } from "@src/v1/entities/UserFcmToken";
import { logger } from "@src/v1/assets/libs/logger-instance";

// Initialize Firebase Admin SDK
let firebaseApp: admin.app.App | null = null;

const deactivateFcmToken = async (fcmToken: string): Promise<void> => {
  try {
    await deleteMany(UserFcmToken, { fcmToken });
  } catch (error) {
    logger.error(`Failed to deactivate FCM token ${fcmToken} => ${error}`);
  }
};

/**
 * Initialize Firebase Admin SDK
 * @function initializeFirebase
 * @returns {void}
 * @description Initializes Firebase Admin SDK with service account credentials from file
 */
export const initializeFirebase = (): void => {
  try {
    // Check if Firebase is already initialized
    if (firebaseApp) {
      logger.info("Firebase Admin SDK already initialized");
      return;
    }

    const candidates: string[] = [];

    if (process.env.FIREBASE_CREDENTIAL_PATH) {
      candidates.push(process.env.FIREBASE_CREDENTIAL_PATH);
    }

    const cwd = process.cwd();
    candidates.push(path.resolve(cwd, "firebase-adminsdk.json"));
    candidates.push(path.resolve(cwd, "..", "firebase-adminsdk.json"));

    let credentialPath: string | null = null;

    for (const p of candidates) {
      if (fs.existsSync(p)) {
        credentialPath = p;
        break;
      }
    }

    if (!credentialPath) {
      logger.warn(
        `Firebase service account file not found. Checked: ${candidates.join(
          ", "
        )}. FCM notifications will be disabled.`
      );
      return;
    }

    const serviceAccount = JSON.parse(fs.readFileSync(credentialPath, "utf8"));

    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });

    logger.info("Firebase Admin SDK initialized successfully");
  } catch (error) {
    logger.error(`Failed to initialize Firebase Admin SDK => ${error}`);
  }
};

/**
 * Interface for FCM notification data
 */
export interface FCMNotificationData {
  title: string;
  body: string;
  data?: {
    [key: string]: string;
  };
  imageUrl?: string;
}

/**
 * Interface for FCM target options
 */
export interface FCMTargetOptions {
  userId?: string;
  fcmToken?: string;
  topic?: string;
  condition?: string;
}

/**
 * Send FCM notification to a single device
 * @async
 * @function sendToDevice
 * @param {string} fcmToken - FCM token of the target device
 * @param {FCMNotificationData} notification - Notification data
 * @returns {Promise<{success: boolean, messageId?: string}>}
 * @description Sends a push notification to a single device using its FCM token
 */
export const sendToDevice = async (
  fcmToken: string,
  notification: FCMNotificationData
): Promise<{ success: boolean; messageId?: string }> => {
  try {
    if (!firebaseApp) {
      logger.error("Firebase Admin SDK not initialized");
      return { success: false };
    }

    if (!fcmToken) {
      logger.error("FCM token is required");
      return { success: false };
    }

    const message: admin.messaging.Message = {
      token: fcmToken,
      notification: {
        title: notification.title,
        body: notification.body,
        imageUrl: notification.imageUrl,
      },
      data: notification.data || {},
      android: {
        priority: "high" as admin.messaging.AndroidConfig["priority"],
        notification: {
          sound: "default",
          channelId: "default",
        },
      },
      apns: {
        payload: {
          aps: {
            sound: "default",
            badge: 1,
          },
        },
      },
    };

    const response = await admin.messaging().send(message);
    logger.info(`FCM notification sent successfully. Message ID: ${response}`);

    return { success: true, messageId: response };
  } catch (error: any) {
    logger.error(`Failed to send FCM notification => ${error.message}`);

    if (
      error.code === "messaging/invalid-registration-token" ||
      error.code === "messaging/registration-token-not-registered"
    ) {
      logger.warn(`Invalid or unregistered FCM token: ${fcmToken}`);
      await deactivateFcmToken(fcmToken);
    }

    return { success: false };
  }
};

/**
 * Send FCM notification to multiple devices
 * @async
 * @function sendToMultipleDevices
 * @param {string[]} fcmTokens - Array of FCM tokens
 * @param {FCMNotificationData} notification - Notification data
 * @returns {Promise<{success: boolean, successCount: number, failureCount: number}>}
 * @description Sends push notifications to multiple devices
 */
export const sendToMultipleDevices = async (
  fcmTokens: string[],
  notification: FCMNotificationData
): Promise<{
  success: boolean;
  successCount: number;
  failureCount: number;
}> => {
  try {
    if (!firebaseApp) {
      logger.error("Firebase Admin SDK not initialized");
      return {
        success: false,
        successCount: 0,
        failureCount: fcmTokens.length,
      };
    }

    if (!fcmTokens || fcmTokens.length === 0) {
      logger.error("FCM tokens array is required");
      return { success: false, successCount: 0, failureCount: 0 };
    }

    const message: admin.messaging.MulticastMessage = {
      tokens: fcmTokens,
      notification: {
        title: notification.title,
        body: notification.body,
        imageUrl: notification.imageUrl,
      },
      data: notification.data || {},
      android: {
        priority: "high" as admin.messaging.AndroidConfig["priority"],
        notification: {
          sound: "default",
          channelId: "default",
        },
      },
      apns: {
        payload: {
          aps: {
            sound: "default",
            badge: 1,
          },
        },
      },
    };

    const response = await admin.messaging().sendEachForMulticast(message);
    logger.info(
      `FCM notifications sent. Success: ${response.successCount}, Failure: ${response.failureCount}`
    );

    if (response.failureCount > 0) {
      const invalidTokenCodes = new Set([
        "messaging/invalid-registration-token",
        "messaging/registration-token-not-registered",
      ]);

      const tasks: Promise<void>[] = [];

      response.responses.forEach((result, index) => {
        const error = result.error as { code?: string } | undefined;
        if (
          !result.success &&
          error &&
          error.code &&
          invalidTokenCodes.has(error.code)
        ) {
          const token = fcmTokens[index];
          if (token) {
            logger.warn(`Invalid or unregistered FCM token: ${token}`);
            tasks.push(deactivateFcmToken(token));
          }
        }
      });

      if (tasks.length) {
        await Promise.all(tasks);
      }
    }

    return {
      success: response.successCount > 0,
      successCount: response.successCount,
      failureCount: response.failureCount,
    };
  } catch (error: any) {
    logger.error(`Failed to send FCM notifications => ${error.message}`);
    return { success: false, successCount: 0, failureCount: fcmTokens.length };
  }
};

/**
 * Send FCM notification to a topic
 * @async
 * @function sendToTopic
 * @param {string} topic - Topic name
 * @param {FCMNotificationData} notification - Notification data
 * @returns {Promise<{success: boolean, messageId?: string}>}
 * @description Sends push notification to all devices subscribed to a topic
 */
export const sendToTopic = async (
  topic: string,
  notification: FCMNotificationData
): Promise<{ success: boolean; messageId?: string }> => {
  try {
    if (!firebaseApp) {
      logger.error("Firebase Admin SDK not initialized");
      return { success: false };
    }

    if (!topic) {
      logger.error("Topic is required");
      return { success: false };
    }

    const message: admin.messaging.Message = {
      topic: topic,
      notification: {
        title: notification.title,
        body: notification.body,
        imageUrl: notification.imageUrl,
      },
      data: notification.data || {},
      android: {
        priority: "high" as admin.messaging.AndroidConfig["priority"],
        notification: {
          sound: "default",
          channelId: "default",
        },
      },
      apns: {
        payload: {
          aps: {
            sound: "default",
            badge: 1,
          },
        },
      },
    };

    const response = await admin.messaging().send(message);
    logger.info(
      `FCM notification sent to topic '${topic}'. Message ID: ${response}`
    );

    return { success: true, messageId: response };
  } catch (error: any) {
    logger.error(
      `Failed to send FCM notification to topic => ${error.message}`
    );
    return { success: false };
  }
};

/**
 * Send FCM notification with flexible targeting
 * @async
 * @function sendNotification
 * @param {FCMTargetOptions} target - Target options (userId, fcmToken, topic, or condition)
 * @param {FCMNotificationData} notification - Notification data
 * @returns {Promise<{success: boolean, messageId?: string}>}
 * @description Sends push notification with flexible targeting options
 */
export const sendNotification = async (
  target: FCMTargetOptions,
  notification: FCMNotificationData
): Promise<{ success: boolean; messageId?: string }> => {
  try {
    // Priority: fcmToken > topic > condition > userId
    if (target.fcmToken) {
      return await sendToDevice(target.fcmToken, notification);
    }

    if (target.topic) {
      return await sendToTopic(target.topic, notification);
    }

    if (target.condition) {
      // Send to condition (e.g., "'topic1' in topics && 'topic2' in topics")
      if (!firebaseApp) {
        logger.error("Firebase Admin SDK not initialized");
        return { success: false };
      }

      const message: admin.messaging.Message = {
        condition: target.condition,
        notification: {
          title: notification.title,
          body: notification.body,
          imageUrl: notification.imageUrl,
        },
        data: notification.data || {},
        android: {
          priority: "high" as admin.messaging.AndroidConfig["priority"],
          notification: {
            sound: "default",
            channelId: "default",
          },
        },
        apns: {
          payload: {
            aps: {
              sound: "default",
              badge: 1,
            },
          },
        },
      };

      const response = await admin.messaging().send(message);
      logger.info(
        `FCM notification sent to condition '${target.condition}'. Message ID: ${response}`
      );

      return { success: true, messageId: response };
    }

    // If only userId is provided, we need to fetch FCM token from database
    // This would require importing User model - for now, return error
    if (target.userId) {
      logger.error(
        "FCM token must be provided when using userId. Please fetch token from database first."
      );
      return { success: false };
    }

    logger.error("No valid target specified for FCM notification");
    return { success: false };
  } catch (error: any) {
    logger.error(`Failed to send FCM notification => ${error.message}`);
    return { success: false };
  }
};

// Initialize Firebase on module load
initializeFirebase();
