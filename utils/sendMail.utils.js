import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();
// create transport 
// mailOptions
// send mail

// 1. create transport
const transport = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: Number(process.env.MAILTRAP_PORT),
    auth: {
        user: process.env.MAILTRAP_USERNAME,
        pass: process.env.MAILTRAP_PASSWORD,
    }
});

const sendVerificationEmail = async (user, token) => {
    try {
        const mailOption = {
            from: process.env.MAILTRAP_SENDEREMAIL,
            to: user.email,
            subject: "Verify your email",
            text: `Please click on the following link:
${process.env.BASE_URL}/api/v1/user/verify/${token}`,
        };
        await transport.sendMail(mailOption);

    } catch (error) {
        console.log("Email error:", error);
        throw new Error("Email sending failed");
    }
};

export {sendVerificationEmail};