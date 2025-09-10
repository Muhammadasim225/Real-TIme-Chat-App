const nodemailer = require("nodemailer");

const sendEmail = async (to, subject, text) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      host: 'smtp.gmail.com',
      auth: {
        user: "muhammadasim4927@gmail.com",
        pass: "mcxpmynvginstouc",
      },
      secure: true, // Use TLS
    });

    const info = await transporter.sendMail({
      from: "muhammadasim4927@gmail.com",
      to,
      subject,
      text,
    });

    console.log("Email sent successfully:", info.response);  // This will now log the response from the email
  } catch (error) {
    console.error("Email sending error:", error);
  }
};


module.exports = sendEmail;
