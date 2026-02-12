// Import logger and sendEmail function
import { EmailData } from "@src/v1/assets/interface";
import { logger } from "@src/v1/assets/libs/logger-instance";
import { sendEmail } from "@src/v1/assets/email-handler/resend";

// Make template function
const makeTemplate = (type: string) => {
    try {
        switch (type) {
            case "EMAIL_VERIFICATION":
                return {
                    subject: "Verify your email",
                    file: "email-verification.html",
                };

            case "LOGIN":
                return {
                    subject: "Login to your account",
                    file: "login.html",
                };

            case "CHANGE_EMAIL":
                return {
                    subject: "Change your email",
                    file: "change-email.html",
                };

            case "EMAIL_CHANGE_SUCCESS":
                return {
                    subject: "Email changed successfully",
                    file: "email-change-success.html",
                };

            case "WELCOME_EMAIL":
                return {
                    subject: "Welcome to Layali",
                    file: "welcome.html",
                };

            case "REPORT_COMPLETED":
                return {
                    subject: "Your report is ready",
                    file: "report-completed.html",
                };

            case "REPORT_FAILED":
                return {
                    subject: "Your report generation failed",
                    file: "report-failed.html",
                };

            case "EMAIL_OTP":
                return {
                    subject: "Verify your email",
                    file: "email-otp.html",
                };

            default:
                return null;
        }
    } catch (err) {
        logger.error("Error in makeTemplate function => ", err);
    }
};

/*
 * Function to send an email using Resend.
 * @param type - Type of email to send (e.g., "LOGIN").
 * @param email - Recipient email address.
 * @param data - Data to replace in the email template.
 * @returns { success: boolean; message: string } - Result of the email sending operation.
 */
export const makeEmail = async (type: string, email: string, data: EmailData): Promise<{ success: boolean; message: string }> => {
    try {
        // Get the email template
        const { subject, file } = makeTemplate(type);
        if (!subject || !file) return { success: false, message: "Invalid email type provided." };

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
