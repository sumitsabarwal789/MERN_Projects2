import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // true for port 465, false for other ports
  auth: {
    user: "sumitsabarwal5@gmail.com",
    pass: "jiji wstu amjj czse",
  },
});

// const sendEmail = async () => {
//   try {
//     // send mail with defined transport object
//     const info = await transporter.sendMail({
//       from: '"Coding Genie" <sumitsabarwal5@gmail.com>', // sender address
//       to: "sumitsabarwal7@gmail.com", // list of receivers
//       subject: "Hello ✔", // Subject line
//       text: "Hello world?", // plain text body
//       html: "<b>Hello world?</b>", // html body
//     });
//     console.log(info);
//     console.log("Message sent: %s", info.messageId);
//   } catch (error) {}
// };
// sendEmail();

export default transporter;
