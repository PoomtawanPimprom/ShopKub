import nodemailer, { type SendMailOptions } from "nodemailer";

export async function sendMail(options: SendMailOptions): Promise<void> {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  await transporter.sendMail(options);
}
