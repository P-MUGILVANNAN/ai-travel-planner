import nodemailer from 'nodemailer';

export const sendOTPEmail = async (email, otp) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER || 'mugilvannanpichai02@gmail.com',
      pass: process.env.EMAIL_PASS || 'iisqrdrlnlrpvgwg'
    }
  });

  const mailOptions = {
    from: `"AI Travel Planner" <${process.env.EMAIL_USER || 'mugilvannanpichai02@gmail.com'}>`,
    to: email,
    subject: 'AI Travel Planner - Reset Password OTP',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 25px; max-width: 500px; margin: auto; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #0EA5E9; margin: 0; font-size: 24px; font-weight: 800;">AI Travel Planner</h2>
          <p style="color: #64748b; font-size: 14px; margin-top: 5px;">Secure Password Reset OTP</p>
        </div>
        <div style="color: #334155; font-size: 14px; line-height: 1.6; margin-bottom: 20px;">
          <p>Hello Traveler,</p>
          <p>We received a request to reset your account password. Please use the following 6-digit One-Time Password (OTP) to complete your verification. This code is valid for **10 minutes**.</p>
        </div>
        <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; padding: 15px; border-radius: 12px; text-align: center; margin: 25px 0;">
          <span style="font-size: 32px; font-weight: 900; letter-spacing: 6px; color: #0EA5E9; font-family: monospace;">${otp}</span>
        </div>
        <div style="color: #64748b; font-size: 12px; line-height: 1.5; margin-bottom: 20px;">
          <p>If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
        </div>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 10px; color: #94a3b8; text-align: center; margin: 0;">AI Travel Planner © 2026. All rights reserved.</p>
      </div>
    `
  };

  return transporter.sendMail(mailOptions);
};
