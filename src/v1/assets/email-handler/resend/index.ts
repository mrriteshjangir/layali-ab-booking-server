import fs from "fs";
import path from "path";
import { Resend } from "resend";
import { EmailData } from "@src/v1/assets/interface";
import { logger } from "@src/v1/assets/libs/logger-instance";
import { SUPPORT_EMAIL, COPY_YEAR, LOGO_URL } from "@src/v1/assets/constants";

// Load environment variables
const { EMAIL_NAME, RESEND_API_KEY, EMAIL_ADDRESS } = process.env;

/**
 * Send an email using Resend.
 * @param email - Recipient email address.
 * @param subject - Email subject.
 * @param templateFile - Path to the HTML template file.
 * @param data - Data to replace in the template.
 * @returns { success: boolean; error?: any; messageId?: string } - Result of the email sending operation.
 * @throws { Error } - Throws an error if the email sending fails.
 */
export const sendEmail = async (
    email: string,
    subject: string,
    templateFile: string,
    data: EmailData = {}
): Promise<{ success: boolean; error?: any; messageId?: string }> => {
    try {
        // Initialize Resend with your API key
        const resend = new Resend(RESEND_API_KEY as string);

        // Load the HTML template
        const templatePath = path.join(process.cwd(), "templates", templateFile);
        let html = fs.readFileSync(templatePath, "utf-8");

        // Build the template data
        const templateData = {
            ...data,
            LOGO_URL,
            COPY_YEAR,
            SUPPORT_EMAIL,
        };

        // Replace placeholders with actual data
        Object.keys(templateData).forEach((key) => {
            const value = String(templateData[key]);
            // Sanitize HTML to prevent XSS
            const sanitizedValue = value
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#x27;")
                .replace(/\//g, "&#x2F;");
            html = html.replace(new RegExp(`{{${key}}}`, "g"), sanitizedValue);
        });

        // Define the email content
        let mailOptions: any = {};

        // If the email is a contact email, send it to the contact email address
        if (data?.type === "contact") {
            mailOptions = {
                html,
                subject,
                to: EMAIL_ADDRESS,
                replyTo: EMAIL_ADDRESS,
                from: `"${data?.name}" <${EMAIL_ADDRESS}>`,
            };
        } else {
            mailOptions = {
                html,
                subject,
                to: email,
                from: `"${EMAIL_NAME}" <${EMAIL_ADDRESS}>`,
            };
        }

        // Send the email using Resend
        const response = await resend.emails.send(mailOptions);

        // Check if the response is successful
        return { success: Boolean(response?.data?.id), messageId: response?.data?.id || "N/A" };
    } catch (error) {
        logger.error("Error while sending email => ", error);
        return { success: false, error: error.message };
    }
};
