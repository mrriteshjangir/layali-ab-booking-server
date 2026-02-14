// Import logger and sendEmail function
import { EmailData } from "@src/v1/interfaces";
import { logger } from "@src/v1/libs/loggerInstance";
import { sendEmail } from "@src/v1/helpers/email/resend";

/**
 * Resolve email template metadata (subject and template file) by type.
 * Supported types:
 * - WELCOME_EMAIL: Welcome message to new users
 * - EMAIL_OTP: Email verification OTP message
 * @param type - Template identifier
 * @returns Object with subject and file, or null if type is unsupported
 */
const makeTemplate = (type: string) => {
    try {
        switch (type) {
            case "WELCOME_EMAIL":
                return {
                    subject: "Welcome to Layali",
                    file: "welcome.html",
                };

            case "EMAIL_OTP":
                return {
                    subject: "Verify your email",
                    file: "emailOtp.html",
                };

            default:
                return null;
        }
    } catch (err) {
        logger.error("Error in makeTemplate function => ", err);
    }
};

/**
 * Send an email using Resend with a selected template.
 * Uses makeTemplate to resolve subject and template file, then sends email with provided data.
 * @param type - Email type identifier (e.g., WELCOME_EMAIL, EMAIL_OTP)
 * @param email - Recipient address
 * @param data - Template data for placeholders
 * @returns Result object with success flag and message
 */
export const makeEmail = async (type: string, email: string, data: EmailData): Promise<{ success: boolean; message: string }> => {
    try {
        // Get the email template safely
        const template = makeTemplate(type);
        if (!template) return { success: false, message: "Invalid email type provided." };
        const { subject, file } = template;

        // Send the email using the sendEmail function
        let mailSent = await sendEmail(email, subject, file, data);

        // Return success or failure message
        if (mailSent.success) {
            return { success: true, message: "Email sent successfully." };
        } else {
            return { success: false, message: "Failed to send email after multiple attempts." };
        }
    } catch (err) {
        // Log the error
        logger.error("Error in makeEmail function => ", err);
        return { success: false, message: "An error occurred while processing the email." };
    }
};
