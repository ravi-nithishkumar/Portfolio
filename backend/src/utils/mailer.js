import nodemailer from 'nodemailer';

let transporter = null;

const getTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASSWORD;

  if (!user || !pass) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user,
        pass,
      },
    });
  }

  return transporter;
};

/**
 * Sends notification email when a new message is received via the contact form
 */
export const sendContactNotification = async ({ name, email, message, submittedAt }) => {
  const receiver = process.env.CONTACT_RECEIVER_EMAIL || process.env.EMAIL_USER;
  const mailTransporter = getTransporter();

  const formattedDate = submittedAt ? new Date(submittedAt).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }) : new Date().toLocaleString();

  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #0b0f19; color: #f3f4f6; border-radius: 12px; border: 1px solid #3b82f6; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #1e1b4b, #312e81); padding: 24px; text-align: center; border-bottom: 2px solid #8b5cf6;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 1px;">⚡ New Portfolio Message Received</h1>
        <p style="color: #93c5fd; margin: 8px 0 0 0; font-size: 14px;">Portfolio Contact System • Ravinithishkumr S</p>
      </div>
      
      <div style="padding: 24px; line-height: 1.6;">
        <div style="background: #111827; padding: 16px; border-radius: 8px; border-left: 4px solid #8b5cf6; margin-bottom: 20px;">
          <p style="margin: 0 0 8px 0;"><strong>Sender Name:</strong> <span style="color: #60a5fa;">${name}</span></p>
          <p style="margin: 0 0 8px 0;"><strong>Sender Email:</strong> <a href="mailto:${email}" style="color: #a855f7; text-decoration: none;">${email}</a></p>
          <p style="margin: 0;"><strong>Received At:</strong> <span style="color: #9ca3af;">${formattedDate} IST</span></p>
        </div>
        
        <h3 style="color: #38bdf8; margin: 20px 0 8px 0; font-size: 16px; text-transform: uppercase; letter-spacing: 0.5px;">Message Content:</h3>
        <div style="background: #1f2937; padding: 18px; border-radius: 8px; border: 1px solid #374151; white-space: pre-wrap; font-size: 15px; color: #e5e7eb;">
          ${message}
        </div>
        
        <div style="margin-top: 24px; text-align: center;">
          <a href="mailto:${email}?subject=Re:%20Portfolio%20Inquiry%20from%20Ravinithishkumr%20S" style="display: inline-block; background: linear-gradient(135deg, #8b5cf6, #3b82f6); color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 14px; box-shadow: 0 4px 14px rgba(139, 92, 246, 0.4);">Reply Directly to ${name}</a>
        </div>
      </div>
      
      <div style="background: #030712; padding: 14px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #1f2937;">
        Sent automatically from Ravinithishkumr S Portfolio Contact API
      </div>
    </div>
  `;

  if (!mailTransporter || !receiver) {
    console.log('\n📧 [Nodemailer Notice] Email credentials not fully configured in .env (EMAIL_USER / EMAIL_PASSWORD).');
    console.log(`[Simulated Dispatch] New message logged for receiver (${receiver || 'N/A'}):`);
    console.log(`From: ${name} <${email}>`);
    console.log(`Message: ${message}\n`);
    return { dispatched: false, reason: 'unconfigured_credentials' };
  }

  try {
    const info = await mailTransporter.sendMail({
      from: `"Portfolio Contact Alert" <${process.env.EMAIL_USER}>`,
      to: receiver,
      replyTo: email,
      subject: `⚡ [Portfolio Lead] Message from ${name}`,
      html: htmlContent,
      text: `New Portfolio Message from ${name} (${email}):\n\n${message}`,
    });

    console.log(`✅ Contact notification email sent: ${info.messageId}`);
    return { dispatched: true, messageId: info.messageId };
  } catch (err) {
    console.error(`⚠️ Failed to dispatch email notification: ${err.message}`);
    return { dispatched: false, error: err.message };
  }
};
