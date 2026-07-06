const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  const isEmailConfigured = process.env.EMAIL_USER && process.env.EMAIL_PASS;

  if (isEmailConfigured) {
    try {
      // Create transporter (standard SMTP config or customizable host)
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587'),
        secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      const mailOptions = {
        from: `HMS Care <${process.env.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        html: options.html,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log(`Real Email sent to ${options.email}: ${info.messageId}`);
      return info;
    } catch (error) {
      console.error('Error sending real email:', error.message);
      // Return null rather than breaking the application flow
      return null;
    }
  } else {
    // Print clear visual logs in terminal console for debugging verification
    console.log('\n┌──────────────── MOCK EMAIL OUTBOX ────────────────┐');
    console.log(`│ TO      : ${options.email.padEnd(40)} │`);
    console.log(`│ SUBJECT : ${options.subject.padEnd(40)} │`);
    console.log('├───────────────────────────────────────────────────┤');
    // Strip basic html tags to print a legible text summary
    const cleanBody = options.html
      .replace(/<\/div>/g, '\n')
      .replace(/<\/p>/g, '\n')
      .replace(/<br\s*\/?>/g, '\n')
      .replace(/<[^>]*>/g, '')
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .join('\n');
    console.log(cleanBody);
    console.log('└───────────────────────────────────────────────────┘\n');
    return { mock: true, messageId: `mock-id-${Date.now()}` };
  }
};

module.exports = sendEmail;
