import User from "../db.js";
import transporter from "./email.config.js";
import { Verification_Email_Template } from "./emailTemplate.js";

const sendVerificationCode = async (email, verificationCode, res) => {
  try {
    // send mail with defined transport object
    const response = await transporter.sendMail({
      from: '"Coding Genie" <sumitsabarwal5@gmail.com>', // sender address
      to: email, // list of receivers
      subject: "Verify your email", // Subject line
      text: "Verify your email", // plain text body
      html: Verification_Email_Template.replace(
        "{verificationCode}",
        verificationCode
      ), // html body
    });

    console.log("Code sent successfully", response);
  } catch (error) {
    res.status(400).json({
      msg: "internal server error",
    });
  }
};

export default sendVerificationCode;
