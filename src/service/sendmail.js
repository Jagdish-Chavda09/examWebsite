// import { SMTP_MAIL, SMTP_PASSWORD } from "../config/config.js";
import { error, success } from "../library/Logging.js";
// import { createTransport } from "nodemailer";
import {
  EMAILJS_PRIVATE_KEY,
  EMAILJS_PUBLIC_KEY,
  EMAILJS_SERVICE_ID,
  EMAILJS_TEMPLATE_ID,
} from "../config/config.js";
import emailjs from "@emailjs/nodejs";

// CREATE TRANSPORTER OBJECT FOR SENDING EMAIL USING SMTP SERVER OF GMAIL SERVICE
// const transport = createTransport({
//   service: "gmail",
//   auth: {
//     user: SMTP_MAIL,
//     pass: SMTP_PASSWORD,
//   },
// });

const sendMail = async (link, email, Type, data, next) => {
  let subject = "";
  let htmlContent = "";

  // Generate email content based on the Type
  switch (Type) {
    case "signup":
      subject = "Welcome to Ai_Exam - Complete Your Signup!";
      htmlContent = `
        <div class="hero">
          <p>Thanks for joining us! Click the button below to complete your signup:</p>
          <div class="verification-options">
            <a href="${link}" class="verify-button">Complete Signup</a>
          </div>
        </div>
        <div class="message">
          <p>Welcome to Ai_Exam! We're excited to have you on board. If you didn't request this email, you can safely ignore it.</p>
        </div>`;
      break;

    case "forgotpassword":
      subject = "Reset Your Password - Ai_Exam";
      htmlContent = `
        <div class="hero">
          <p>We received a request to reset your password. Click the button below to reset it:</p>
          <div class="verification-options">
            <a href="${link}" class="verify-button">Reset Password</a>
          </div>
        </div>
        <div class="message">
          <p>If you didn't request a password reset, you can safely ignore this email. Your account security is important to us.</p>
        </div>`;
      break;

    case "emailverification":
      subject = "Verify Your Email - Ai_Exam";
      htmlContent = `
        <div class="hero">
          <p>Please verify your email address by clicking the button below:</p>
          <div class="verification-options">
            <a href="${link}" class="verify-button">Verify Email</a>
          </div>
        </div>
        <div class="message">
          <p>If you didn't request this verification, you can safely ignore this email.</p>
        </div>`;
      break;

    case "expense":
      // Define category colors
      const categoryColors = {
        Food: "#FF5733", // Orange
        Transportation: "#33B5FF", // Blue
        Entertainment: "#8E44AD", // Purple
        Healthcare: "#28B463", // Green
        Shopping: "#FFC300", // Yellow
        Bills: "#E74C3C", // Red
        Other: "#95A5A6", // Gray
      };

      // Get the color for the category, default to gray if not found
      const categoryColor = categoryColors[data.category] || "#95A5A6";

      subject = `Expense Notification - ${data.user.name}`;
      htmlContent = `
    <div class="hero" style="font-family: Arial, sans-serif; line-height: 1.6; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 20px;">
      <div style="border-left: 3px solid ${categoryColor}; padding-left: 15px; margin-bottom: 20px;">
        <p style="font-size: 22px; font-weight: bold; margin-bottom: 5px;">Hello ${
          data.user.name
        },</p>
        <p style="font-size: 16px;">An expense has been added to your group. Here are the details:</p>
      </div>

      <table style="width: 100%; border-collapse: separate; border-spacing: 0; margin: 20px 0; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
        <thead>
          <tr style="background-color: #4c51bf; color: white; text-align: left;">
            <th style="padding: 14px; font-size: 16px;">Field</th>
            <th style="padding: 14px; font-size: 16px;">Details</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 14px; border-top: 1px solid #e2e8f0; font-size: 15px; font-weight: 500;">Amount</td>
            <td style="padding: 14px; border-top: 1px solid #e2e8f0; color: #FF0000; font-weight: bold; font-size: 16px;">₹${data.amount.toLocaleString()}</td>
          </tr>
          <tr style="background-color: #f7fafc;">
            <td style="padding: 14px; border-top: 1px solid #e2e8f0; font-size: 15px; font-weight: 500;">Description</td>
            <td style="padding: 14px; border-top: 1px solid #e2e8f0; font-size: 15px;">${
              data.description || "No description provided"
            }</td>
          </tr>
          <tr>
            <td style="padding: 14px; border-top: 1px solid #e2e8f0; font-size: 15px; font-weight: 500;">Date</td>
            <td style="padding: 14px; border-top: 1px solid #e2e8f0; font-size: 15px;">${new Date(
              data.date,
            ).toLocaleDateString()}</td>
          </tr>
          <tr style="background-color: #f7fafc;">
            <td style="padding: 14px; border-top: 1px solid #e2e8f0; font-size: 15px; font-weight: 500;">Category</td>
            <td style="padding: 14px; border-top: 1px solid #e2e8f0; font-size: 15px;">
              <span style="color: ${categoryColor}; font-weight: bold; padding: 5px 10px; border-radius: 12px; background-color: #fff; border: 1px solid ${categoryColor};">${
                data.category
              }</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 14px; border-top: 1px solid #e2e8f0; font-size: 15px; font-weight: 500;">Paid By</td>
            <td style="padding: 14px; border-top: 1px solid #e2e8f0; font-size: 15px;">${
              data.paidBy
            }</td>
          </tr>
        </tbody>
      </table>

      <div style="background-color: #ebf4ff; border-radius: 8px; padding: 15px; margin-top: 20px; border: 1px solid #3b82f6;">
        <p style="font-size: 16px; margin: 0;">Please log in to your account to view more details or make changes.</p>
      </div>
    </div>

    <div class="message" style="margin-top: 25px; text-align: center; padding: 15px; border-top: 1px solid #e2e8f0;">
      <p style="font-size: 14px;">If you have any questions, feel free to contact us.</p>
    </div>`;
      break;

    default:
      subject = "Ai_Exam Notification";
      htmlContent = `
        <div class="hero">
          <p>This is a notification from Ai_Exam. Please contact support if you have any questions.</p>
        </div>`;
      break;
  }

  // Email options
  const mailOptions = `<!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        /* Base styles that work in both light and dark modes */
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          margin: 0;
          padding: 20px;
          line-height: 1.6;
          background-color: #f5f7fa;
          color: #2d3748;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
          overflow: hidden;
          border: 1px solid #e2e8f0;
        }
        .header {
          background: linear-gradient(135deg, #0066ff, #0052cc);
          padding: 25px;
          text-align: center;
          color: #ffffff;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 600;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
        }
        .hero {
          background-color: #f8faff;
          padding: 35px 30px;
          text-align: center;
          border-bottom: 1px solid #e2e8f0;
        }
        .hero p {
          font-size: 18px;
          color: #2d3748;
          margin: 0 0 20px 0;
        }
        .verification-options {
          margin: 25px auto;
          text-align: center;
        }
        .verify-button {
          display: inline-block;
          background-color: #22c55e;
          color: #ffffff !important;
          padding: 16px 32px;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 600;
          margin: 10px 0;
          transition: all 0.2s;
          font-size: 16px;
          border: 1px solid #16a34a;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .verify-button:hover {
          background-color: #16a34a;
          transform: translateY(-2px);
          box-shadow: 0 6px 8px rgba(0, 0, 0, 0.15);
        }
        .message {
          padding: 30px;
          color: #4a5568;
          font-size: 16px;
          line-height: 1.8;
          background-color: #ffffff;
        }
        .footer {
          background-color: #f9fafb;
          padding: 25px;
          text-align: center;
          border-top: 1px solid #e2e8f0;
        }
        .footer p {
          margin: 8px 0;
          color: #718096;
          font-size: 14px;
        }
        .social-links {
          margin-top: 20px;
        }
        .social-links a {
          color: #0066ff;
          text-decoration: none;
          margin: 0 10px;
          font-weight: 500;
        }
        .social-links a:hover {
          text-decoration: underline;
        }
        .email-address {
          color: #0066ff;
          text-decoration: none;
          font-weight: 500;
        }

        /* Lighter table styling for better user experience */
        table {
          border: 1px solid #e2e8f0;
        }
        th {
          background-color: #4c51bf;
          color: white;
          font-weight: bold;
        }
        td {
          border-top: 1px solid #e2e8f0;
          color: #2d3748;
        }
        tr:nth-child(even) {
          background-color: #f7fafc;
        }
        /* Make links more visible */
        a {
          color: #0066ff !important;
          font-weight: 500;
        }

        /* Force high contrast in dark mode clients */
        @media (prefers-color-scheme: dark) {
          /* These styles won't apply in most email clients,
           but will help in those that support media queries */
          .container {
            background-color: #1a202c !important;
            border-color: #4a5568 !important;
          }
          .hero, .message {
            background-color: #2d3748 !important;
            color: #f7fafc !important;
          }
          .hero p, .message p {
            color: #e2e8f0 !important;
          }
          .footer {
            background-color: #1a202c !important;
            border-color: #4a5568 !important;
          }
          .footer p {
            color: #cbd5e0 !important;
          }
          table {
            border-color: #4a5568 !important;
          }
          td {
            border-color: #4a5568 !important;
            color: #e2e8f0 !important;
          }
          tr:nth-child(even) {
            background-color: #2d3748 !important;
          }
          tr:nth-child(odd) {
            background-color: #1a202c !important;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Ai_Exam</h1>
        </div>
        ${htmlContent}
        <div class="footer">
          <p>Need help? Contact us:</p>
          <p>Email: <a href="mailto:spendwithme03@gmail.com" class="email-address">examportal@gmail.com</a></p>
          <div class="social-links">
            <a href="https://facebook.com" target="_blank">Facebook</a>
            <a href="https://twitter.com" target="_blank">Twitter</a>
            <a href="https://instagram.com" target="_blank">Instagram</a>
          </div>
          <p>© 2024 Ai_Exam. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>`;

  try {
    console.log("Sending email to:");
    // await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
    //   title: subject,
    //   email: email,
    //   My_Custom: mailOptions,
    // });
    await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        title: subject,
        email,
        My_Custom: mailOptions,
      },
      {
        publicKey: EMAILJS_PUBLIC_KEY,
        privateKey: EMAILJS_PRIVATE_KEY,
      },
    );
    success("Email Sent");
  } catch (err) {
    error("Email Error:");
    error(err);
  }
};

// FUNCTION TO SEND EMAIL TO USER
// const sendMail = (link, email, Type, data, next) => {
//   let subject = "";
//   let htmlContent = "";

//   // Generate email content based on the Type
//   switch (Type) {
//     case "signup":
//       subject = "Welcome to AI _ Exzam - Complete Your Signup!";
//       htmlContent = `
//         <div style="padding: 35px 30px; text-align: center; border-bottom: 1px solid #1e293b;">
//           <p style="font-size: 17px; color: #cbd5e1; margin: 0 0 25px 0;">
//             Thanks for joining <strong style="color: #60a5fa;">AI _ Exzam</strong>! Click the button below to verify your email and activate your account:
//           </p>
//           <div style="margin: 25px auto;">
//             <a href="${link}" style="display: inline-block; background: linear-gradient(135deg, #2563eb, #7c3aed); color: #ffffff !important; padding: 14px 34px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 15px; border: 1px solid #6366f1; box-shadow: 0 6px 18px rgba(37, 99, 235, 0.35);">
//               Complete Signup
//             </a>
//           </div>
//         </div>
//         <div style="padding: 25px 30px; color: #94a3b8; font-size: 14px; line-height: 1.7;">
//           <p style="margin: 0;">Welcome to AI _ Exzam! We are thrilled to empower your learning with AI. If you didn't create an account, you can safely ignore this email.</p>
//         </div>`;
//       break;

//     case "forgotpassword":
//       subject = "Reset Your Password - AI _ Exzam";
//       htmlContent = `
//         <div style="padding: 35px 30px; text-align: center; border-bottom: 1px solid #1e293b;">
//           <p style="font-size: 17px; color: #cbd5e1; margin: 0 0 25px 0;">
//             We received a request to reset your password for <strong style="color: #60a5fa;">AI _ Exzam</strong>. Click the button below:
//           </p>
//           <div style="margin: 25px auto;">
//             <a href="${link}" style="display: inline-block; background: linear-gradient(135deg, #2563eb, #7c3aed); color: #ffffff !important; padding: 14px 34px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 15px; border: 1px solid #6366f1; box-shadow: 0 6px 18px rgba(37, 99, 235, 0.35);">
//               Reset Password
//             </a>
//           </div>
//         </div>
//         <div style="padding: 25px 30px; color: #94a3b8; font-size: 14px; line-height: 1.7;">
//           <p style="margin: 0;">If you didn't request a password reset, your credentials remain secure and you can disregard this message.</p>
//         </div>`;
//       break;

//     case "emailverification":
//       subject = "Verify Your Email - AI _ Exzam";
//       htmlContent = `
//         <div style="padding: 35px 30px; text-align: center; border-bottom: 1px solid #1e293b;">
//           <p style="font-size: 17px; color: #cbd5e1; margin: 0 0 25px 0;">
//             Please verify your email address to continue accessing <strong style="color: #60a5fa;">AI _ Exzam</strong>:
//           </p>
//           <div style="margin: 25px auto;">
//             <a href="${link}" style="display: inline-block; background: linear-gradient(135deg, #2563eb, #7c3aed); color: #ffffff !important; padding: 14px 34px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 15px; border: 1px solid #6366f1; box-shadow: 0 6px 18px rgba(37, 99, 235, 0.35);">
//               Verify Email
//             </a>
//           </div>
//         </div>
//         <div style="padding: 25px 30px; color: #94a3b8; font-size: 14px; line-height: 1.7;">
//           <p style="margin: 0;">If you did not request this verification link, no further action is required.</p>
//         </div>`;
//       break;

//     case "expense":
//       // Category colors tailored for deep dark themes
//       const categoryColors = {
//         Food: "#fb923c",
//         Transportation: "#38bdf8",
//         Entertainment: "#c084fc",
//         Healthcare: "#4ade80",
//         Shopping: "#facc15",
//         Bills: "#f87171",
//         Other: "#94a3b8",
//       };

//       const categoryColor = categoryColors[data.category] || "#94a3b8";

//       subject = `Expense Notification - ${data.user.name} | AI _ Exzam`;
//       htmlContent = `
//         <div style="padding: 28px 25px; border-bottom: 1px solid #1e293b;">
//           <div style="border-left: 4px solid ${categoryColor}; padding-left: 15px; margin-bottom: 22px;">
//             <p style="font-size: 20px; font-weight: 700; color: #f1f5f9; margin: 0 0 6px 0;">Hello ${data.user.name},</p>
//             <p style="font-size: 15px; color: #94a3b8; margin: 0;">A new entry has been recorded in your group. Here are the details:</p>
//           </div>

//           <table style="width: 100%; border-collapse: separate; border-spacing: 0; margin: 20px 0; border: 1px solid #1e293b; border-radius: 10px; overflow: hidden; background-color: #090f23;">
//             <thead>
//               <tr style="background: linear-gradient(135deg, #1e3a8a, #4338ca); color: #ffffff; text-align: left;">
//                 <th style="padding: 13px 16px; font-size: 14px; letter-spacing: 0.5px; text-transform: uppercase;">Field</th>
//                 <th style="padding: 13px 16px; font-size: 14px; letter-spacing: 0.5px; text-transform: uppercase;">Details</th>
//               </tr>
//             </thead>
//             <tbody>
//               <tr>
//                 <td style="padding: 14px 16px; border-top: 1px solid #1e293b; color: #94a3b8; font-size: 14px; font-weight: 500;">Amount</td>
//                 <td style="padding: 14px 16px; border-top: 1px solid #1e293b; color: #f87171; font-weight: 700; font-size: 16px;">₹${data.amount.toLocaleString()}</td>
//               </tr>
//               <tr style="background-color: #0d152d;">
//                 <td style="padding: 14px 16px; border-top: 1px solid #1e293b; color: #94a3b8; font-size: 14px; font-weight: 500;">Description</td>
//                 <td style="padding: 14px 16px; border-top: 1px solid #1e293b; color: #e2e8f0; font-size: 14px;">${data.description || "No description provided"}</td>
//               </tr>
//               <tr>
//                 <td style="padding: 14px 16px; border-top: 1px solid #1e293b; color: #94a3b8; font-size: 14px; font-weight: 500;">Date</td>
//                 <td style="padding: 14px 16px; border-top: 1px solid #1e293b; color: #e2e8f0; font-size: 14px;">${new Date(data.date).toLocaleDateString()}</td>
//               </tr>
//               <tr style="background-color: #0d152d;">
//                 <td style="padding: 14px 16px; border-top: 1px solid #1e293b; color: #94a3b8; font-size: 14px; font-weight: 500;">Category</td>
//                 <td style="padding: 14px 16px; border-top: 1px solid #1e293b; font-size: 14px;">
//                   <span style="color: ${categoryColor}; font-weight: 600; padding: 4px 10px; border-radius: 999px; background-color: rgba(13, 21, 45, 0.9); border: 1px solid ${categoryColor}; display: inline-block;">
//                     ${data.category}
//                   </span>
//                 </td>
//               </tr>
//               <tr>
//                 <td style="padding: 14px 16px; border-top: 1px solid #1e293b; color: #94a3b8; font-size: 14px; font-weight: 500;">Paid By</td>
//                 <td style="padding: 14px 16px; border-top: 1px solid #1e293b; color: #cbd5e1; font-size: 14px;">${data.paidBy}</td>
//               </tr>
//             </tbody>
//           </table>

//           <div style="background: rgba(37, 99, 235, 0.12); border-radius: 8px; padding: 14px; margin-top: 20px; border: 1px solid rgba(96, 165, 250, 0.3);">
//             <p style="font-size: 14px; color: #93c5fd; margin: 0; text-align: center;">
//               Log in to your <strong>AI _ Exzam</strong> dashboard to view full analysis or adjustments.
//             </p>
//           </div>
//         </div>
//         <div style="padding: 20px 25px; text-align: center;">
//           <p style="font-size: 13px; color: #64748b; margin: 0;">Have queries about this transaction? Feel free to reach out to our team.</p>
//         </div>`;
//       break;

//     default:
//       subject = "Notification from AI _ Exzam";
//       htmlContent = `
//         <div style="padding: 35px 30px; text-align: center;">
//           <p style="font-size: 16px; color: #cbd5e1; margin: 0;">
//             This is an automated notification from <strong>AI _ Exzam</strong>. Please contact support if you need assistance.
//           </p>
//         </div>`;
//       break;
//   }

//   // Email payload
//   const mailOptions = {
//     from: SMTP_MAIL,
//     to: email,
//     subject: subject,
//     html: `<!DOCTYPE html>
//     <html lang="en">
//     <head>
//       <meta charset="UTF-8">
//       <meta name="viewport" content="width=device-width, initial-scale=1.0">
//       <title>${subject}</title>
//       <style>
//         body {
//           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
//           margin: 0;
//           padding: 24px 12px;
//           line-height: 1.6;
//           background-color: #070b19;
//           color: #e2e8f0;
//         }
//         .container {
//           max-width: 580px;
//           margin: 0 auto;
//           background-color: #0d152d;
//           border-radius: 16px;
//           overflow: hidden;
//           border: 1px solid #1e293b;
//           box-shadow: 0 10px 35px rgba(2, 6, 23, 0.7);
//         }
//         .header {
//           background: linear-gradient(135deg, #1e40af, #6366f1, #7e22ce);
//           padding: 28px 20px;
//           text-align: center;
//         }
//         .header h1 {
//           margin: 0;
//           font-size: 26px;
//           font-weight: 800;
//           letter-spacing: 0.5px;
//           color: #ffffff;
//           text-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
//         }
//         .header p {
//           margin: 6px 0 0 0;
//           font-size: 13px;
//           color: #e0e7ff;
//           opacity: 0.85;
//           letter-spacing: 0.3px;
//         }
//         .footer {
//           background-color: #090f23;
//           padding: 24px 20px;
//           text-align: center;
//           border-top: 1px solid #1e293b;
//         }
//         .footer p {
//           margin: 6px 0;
//           color: #64748b;
//           font-size: 13px;
//         }
//         .footer a {
//           color: #818cf8 !important;
//           text-decoration: none;
//           font-weight: 500;
//         }
//         .footer a:hover {
//           text-decoration: underline;
//         }
//         .social-links {
//           margin: 14px 0;
//         }
//         .social-links a {
//           margin: 0 8px;
//           font-size: 13px;
//         }
//       </style>
//     </head>
//     <body style="background-color: #070b19; margin: 0; padding: 24px 12px;">
//       <div class="container" style="max-width: 580px; margin: 0 auto; background-color: #0d152d; border-radius: 16px; overflow: hidden; border: 1px solid #1e293b;">
//         <!-- Header -->
//         <div class="header" style="background: linear-gradient(135deg, #1e40af, #6366f1, #7e22ce); padding: 28px 20px; text-align: center;">
//           <h1 style="margin: 0; font-size: 26px; font-weight: 800; color: #ffffff;">AI _ Exzam</h1>
//           <p style="margin: 6px 0 0 0; font-size: 13px; color: #e0e7ff;">Smart Assessment & Learning Platform</p>
//         </div>

//         <!-- Dynamic Body Content -->
//         ${htmlContent}

//         <!-- Footer -->
//         <div class="footer" style="background-color: #090f23; padding: 24px 20px; text-align: center; border-top: 1px solid #1e293b;">
//           <p style="margin: 4px 0; color: #64748b; font-size: 13px;">Need assistance? Contact our support team:</p>
//           <p style="margin: 4px 0; font-size: 13px;">
//             <a href="mailto:support@aiexzam.com" style="color: #818cf8; text-decoration: none; font-weight: 500;">support@aiexzam.com</a>
//           </p>
//           <div class="social-links" style="margin: 14px 0;">
//             <a href="https://twitter.com" target="_blank" style="color: #818cf8; text-decoration: none; margin: 0 8px; font-size: 13px;">Twitter</a>
//             <span style="color: #334155;">•</span>
//             <a href="https://linkedin.com" target="_blank" style="color: #818cf8; text-decoration: none; margin: 0 8px; font-size: 13px;">LinkedIn</a>
//             <span style="color: #334155;">•</span>
//             <a href="https://github.com" target="_blank" style="color: #818cf8; text-decoration: none; margin: 0 8px; font-size: 13px;">GitHub</a>
//           </div>
//           <p style="margin: 8px 0 0 0; font-size: 12px; color: #475569;">© 2026 AI _ Exzam. All rights reserved.</p>
//         </div>
//       </div>
//     </body>
//     </html>`,
//   };

//   // Send email
//   transport.sendMail(mailOptions, function (err, info) {
//     if (err) {
//       if (typeof error === "function") {
//         error("Error sending email");
//         error(err);
//       } else {
//         console.error("Error sending email:", err);
//       }
//       if (typeof next === "function") next(err);
//     } else {
//       if (typeof success === "function") {
//         success("Email sent");
//         success(info.response);
//       } else {
//         console.log("Email sent:", info.response);
//       }
//     }
//   });
// };
export default sendMail;
