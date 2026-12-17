import {
  Ban,
  BadgeCheck,
  CreditCard,
  FileLock2,
  Gavel,
  HeartPulse,
  KeyRound,
  Scale,
  Stethoscope,
  UserCheck,
  VideoOff,
} from "lucide-react";

// DocBook's legal documents. Each section is a list of blocks:
//   { p: "text" }                      a paragraph
//   { list: ["text", ...] }            a bulleted list
//   { terms: [{ term, text }, ...] }   labelled items
//   { note: "text" }                   a highlighted note
// The descriptions of how DocBook works match the app; keep them in step when it changes.

export const SUPPORT_EMAIL = "support@docbook.com";
const UPDATED = "18 December 2026";

export const DOCUMENTS = [
  {
    slug: "policy",
    label: "Privacy policy",
    title: "Privacy policy",
    summary: "What we collect, who sees it and your rights.",
    updated: UPDATED,
    intro:
      "This policy explains what information DocBook collects when you book a hospital visit or a video consultation, why we collect it, who can see it, and the choices you have.",
    glance: [
      { icon: Ban, title: "We don't sell your data", text: "Your information is used to run DocBook, never sold." },
      { icon: VideoOff, title: "Calls aren't recorded", text: "Video consultations aren't recorded or stored by DocBook." },
      { icon: CreditCard, title: "No card details", text: "Payments go through Razorpay; card and UPI details never reach us." },
      { icon: UserCheck, title: "You stay in control", text: "Ask us at any time to see, correct or delete your data." },
    ],
    sections: [
      {
        title: "Who we are",
        blocks: [
          {
            p: "DocBook is an online platform for finding hospitals in India, booking doctors, and consulting registered doctors over video. In this policy, \"DocBook\", \"we\" and \"us\" mean the DocBook service, and \"you\" means anyone who uses it: patients, family members booking for them, and doctors.",
          },
        ],
      },
      {
        title: "Information we collect",
        blocks: [
          { p: "We collect only what we need to run your bookings and consultations:" },
          {
            terms: [
              { term: "Your account", text: "Your first and last name, email address and password. Your password is stored only as a one-way hash, so no one at DocBook can read it." },
              { term: "Patient details", text: "The full name, age and phone number you save before booking. They're attached to the booking." },
              { term: "Bookings", text: "The hospital or online doctor, the date and time slot, whether it's a hospital visit or a video consultation, the fee, and the payment reference." },
              { term: "Payments", text: "Razorpay processes every payment. We receive the payment ID and whether it succeeded, not your card, bank or UPI details." },
              { term: "Doctor profiles", text: "For doctors who register: full name, mobile number, years of experience, languages, specialty, qualifications, medical registration number, video consultation fee, time slots, an optional description, and UG and PG degree certificates." },
              { term: "Messages to us", text: "The name, email address and message you send through the contact form." },
              { term: "Technical information", text: "Your sign-in token and theme preference, kept in your browser. Our servers see your IP address when you use DocBook, which we use to limit abuse such as repeated failed requests." },
            ],
          },
        ],
      },
      {
        title: "What we don't collect",
        blocks: [
          {
            list: [
              "We don't use advertising trackers or third-party analytics.",
              "We don't record video consultations.",
              "We don't ask for your medical history up front. Anything you tell a doctor during a call stays in that conversation unless you save it yourself.",
            ],
          },
        ],
      },
      {
        title: "How we use your information",
        blocks: [
          {
            list: [
              "To create and manage your account and sign you in.",
              "To make, confirm and show your bookings in My bookings.",
              "To let you and the doctor you booked join the same video consultation, and only during the booked time slot.",
              "To process payments and resolve payment problems.",
              "To check doctors' details and certificates before they can be booked.",
              "To answer messages you send us.",
              "To keep DocBook secure and prevent fraud and misuse.",
              "To meet our legal obligations.",
            ],
          },
        ],
      },
      {
        title: "Video consultations",
        blocks: [
          {
            p: "Video consultations run in your browser. Your camera and microphone connect directly to the doctor's device wherever possible, and the call is encrypted between the two devices, as every browser video call is.",
          },
          {
            list: [
              "Each booking gets its own room. For online doctors, only the patient who booked and the doctor who was booked can join it.",
              "To find a route between the two devices, browsers contact public connection servers run by Google and Twilio. These see network addresses, not the call itself. If a direct route isn't possible, the call may pass through a relay server, still encrypted.",
              "Chat messages and notes sent during a call are kept in our server's memory only while the room is open, and are deleted when it closes. They're never saved to our database.",
              "The consultation summary you can download at the end is created on your device and stays there.",
            ],
          },
        ],
      },
      {
        title: "Who can see your information",
        blocks: [
          {
            terms: [
              { term: "You", text: "Your account, patient details and bookings, in your dashboard and My bookings." },
              { term: "Doctors you book online", text: "The patient's name and age, and the booking's date and time slot, so they can prepare and join the consultation." },
              { term: "Patients", text: "For doctors: your name, specialty, qualifications, registration number, experience, languages, description, fee, time slots and doctor ID. Your mobile number and certificates are never shown to patients." },
              { term: "DocBook admins", text: "Doctors' full profiles, including mobile numbers and certificates, to approve or reject registrations." },
              { term: "Service providers", text: "Razorpay for payments, EmailJS for sending booking confirmation emails, and the companies that host our servers and database. They use your information only to provide their service to us." },
              { term: "Authorities", text: "When the law requires it, or to protect the safety of our users." },
            ],
          },
          { note: "We do not sell, rent or trade your personal information, and we don't share it for advertising." },
        ],
      },
      {
        title: "How we protect your information",
        blocks: [
          {
            list: [
              "Passwords are stored as one-way hashes, never as plain text.",
              "Every request for your account, bookings or doctor profile needs your sign-in token.",
              "Admin pages and admin information are checked on our server, not only in the app.",
              "Doctors' certificates can be opened only by the doctor who uploaded them and by DocBook admins.",
              "Limits on repeated requests protect sign-in and the contact form from abuse.",
            ],
          },
          { p: "No system is perfectly secure. If we learn of a breach that affects your information, we'll tell you and the authorities as the law requires." },
        ],
      },
      {
        title: "How long we keep it",
        blocks: [
          {
            p: "We keep your account and booking history while your account is open, so you can see past bookings. If you ask us to delete your account, we delete your personal information, except where we must keep records such as payment references for legal, tax or accounting reasons.",
          },
        ],
      },
      {
        title: "Your rights",
        blocks: [
          { p: "Under India's Digital Personal Data Protection Act, 2023, and other laws that apply to you, you can:" },
          {
            terms: [
              { term: "See your information", text: "Ask for a summary of the personal information we hold about you." },
              { term: "Correct it", text: "Update your name and details in your dashboard, or ask us to correct anything else." },
              { term: "Delete it", text: "Ask us to delete your account and personal information." },
              { term: "Withdraw consent", text: "Stop using DocBook and ask us to delete your data at any time." },
              { term: "Complain", text: "Raise a concern with us first, and if you're not satisfied, with the Data Protection Board of India." },
            ],
          },
          { p: `To use any of these rights, email ${SUPPORT_EMAIL} from the email address on your account.` },
        ],
      },
      {
        title: "Children",
        blocks: [
          { p: "DocBook accounts are for adults. A parent or guardian can book and attend consultations for a child using their own account." },
        ],
      },
      {
        title: "Cookies and browser storage",
        blocks: [
          {
            p: "DocBook doesn't use tracking cookies. We keep two things in your browser's storage: your sign-in token, so you stay signed in, and your light or dark theme choice. Signing out removes the token. You can clear both at any time in your browser's settings.",
          },
        ],
      },
      {
        title: "Links to other websites",
        blocks: [
          { p: "DocBook links to other websites, such as maps for hospital directions and social media. Their own privacy policies apply when you visit them." },
        ],
      },
      {
        title: "Changes to this policy",
        blocks: [
          { p: "We'll update this policy when DocBook changes how it uses information, and change the date at the top. For significant changes, we'll let you know on DocBook before they take effect." },
        ],
      },
    ],
  },
  {
    slug: "terms",
    label: "Terms",
    title: "Terms and conditions",
    summary: "Using DocBook, booking, payments and medical advice.",
    updated: UPDATED,
    intro:
      "These terms are the agreement between you and DocBook when you use our website and services. By using DocBook, you agree to them. If you don't agree, please don't use DocBook.",
    glance: [
      { icon: HeartPulse, title: "Not for emergencies", text: "In an emergency, call 112, or 108 for an ambulance." },
      { icon: Stethoscope, title: "Doctors give the advice", text: "DocBook connects you with doctors; it doesn't give medical advice itself." },
      { icon: CreditCard, title: "Pay when you book", text: "You pay the fee shown, once, when you book." },
      { icon: BadgeCheck, title: "Doctors are checked", text: "Online doctors are listed only after an admin approves their details." },
    ],
    sections: [
      {
        title: "Using DocBook",
        blocks: [
          {
            p: "By creating an account or booking through DocBook, you confirm that you've read and agree to these terms and to our privacy policy.",
          },
        ],
      },
      {
        title: "What DocBook does",
        blocks: [
          {
            list: [
              "Lists hospitals in India, based on the National Hospital Directory published on data.gov.in.",
              "Lets you book hospital visits with listed doctors.",
              "Lets you book video consultations with doctors who registered for online consultations.",
              "Publishes general health guides.",
            ],
          },
          { note: "DocBook is a booking and consultation platform. It doesn't provide medical advice, diagnosis or treatment itself, and it isn't an emergency service." },
        ],
      },
      {
        title: "Sample information",
        blocks: [
          {
            p: "Some hospitals show sample doctor profiles while their real doctors are being added. These are clearly marked as sample data, are not real doctors at that hospital, and are there to demonstrate booking. Hospital details come from public government data and may be out of date; check with the hospital before you travel.",
          },
        ],
      },
      {
        title: "Who can use DocBook",
        blocks: [
          { p: "You must be at least 18 years old to create an account. A parent or guardian can book and attend consultations for a child using their own account." },
        ],
      },
      {
        title: "Your account",
        blocks: [
          {
            list: [
              "Give accurate information, including the patient's details when you book.",
              "Keep your password private, and don't share your account.",
              "Tell us straight away if you think someone else has used your account.",
              "You're responsible for bookings made from your account.",
            ],
          },
        ],
      },
      {
        title: "Acceptable use",
        blocks: [
          { p: "When you use DocBook, you agree not to:" },
          {
            list: [
              "Use it for anything unlawful.",
              "Pretend to be someone else, or give false information about yourself or a patient.",
              "Record, share or publish a consultation without the other person's permission.",
              "Harass, abuse or threaten doctors, patients or our team.",
              "Interfere with DocBook, try to get around its security, or collect data from it with automated tools.",
            ],
          },
        ],
      },
      {
        title: "Booking and video consultations",
        blocks: [
          {
            list: [
              "You can book a day and time slot from the doctor's timings, up to two days ahead.",
              "A video consultation room opens on the booked date, during the booked time slot. Join it from My bookings. It can't be joined before the slot starts or after it ends.",
              "You need a working camera, microphone and internet connection. DocBook isn't responsible for consultations missed because of problems with your device or connection.",
              "For hospital visits, arrive in good time and take photo ID.",
            ],
          },
        ],
      },
      {
        title: "Medical advice",
        blocks: [
          {
            list: [
              "Doctors are independent professionals and are responsible for the advice they give.",
              "A video consultation has limits: the doctor can't examine you in person. If they advise an in-person visit or tests, please follow that advice.",
              "Our health guides are general information, not advice for your situation.",
              "Never ignore or delay professional medical advice because of something you read on DocBook.",
            ],
          },
        ],
      },
      {
        title: "Fees and payment",
        blocks: [
          {
            list: [
              "Each doctor shows their fee before you book. It's the amount you pay.",
              "You pay once, when you book, through Razorpay. The booking is confirmed only when the payment succeeds.",
              "Your bank or payment provider may charge its own fees, which DocBook doesn't control.",
            ],
          },
        ],
      },
      {
        title: "Cancellations and refunds",
        blocks: [
          {
            p: `Bookings can't yet be cancelled from the website. To ask about cancelling a booking or a refund, or if a doctor didn't join your consultation, email ${SUPPORT_EMAIL} with your booking details, and we'll look into it.`,
          },
        ],
      },
      {
        title: "Doctors on DocBook",
        blocks: [
          { p: "If you register as a doctor, you also agree that:" },
          {
            list: [
              "Your details, registration number and degree certificates are true, current and your own.",
              "You hold a valid registration to practise medicine in India, and you'll follow the Telemedicine Practice Guidelines and the rules of your medical council.",
              "DocBook admins check your details and certificates, and may approve, reject or remove your listing.",
              "You'll be available during the time slots you offer, or pause bookings from your profile.",
              "You'll keep patients' information confidential.",
            ],
          },
        ],
      },
      {
        title: "Privacy",
        blocks: [{ p: "How we handle your information is explained in our privacy policy, which is part of these terms." }],
      },
      {
        title: "Limitation of liability",
        blocks: [
          { p: "As far as the law allows, DocBook isn't liable for:" },
          {
            list: [
              "The medical advice, diagnosis or treatment a doctor gives.",
              "Times when DocBook is unavailable because of technical problems or maintenance.",
              "Losses caused by someone else using your account because your password wasn't kept private.",
              "Mistakes in hospital information taken from public sources.",
            ],
          },
        ],
      },
      {
        title: "Suspending or closing accounts",
        blocks: [
          { p: "We may suspend or close an account, or remove a doctor's listing, if these terms are broken or to protect other users. You can stop using DocBook and ask us to delete your account at any time." },
        ],
      },
      {
        title: "Changes to these terms",
        blocks: [
          { p: "We may update these terms as DocBook changes, and we'll change the date at the top when we do. If you keep using DocBook after a change, the new terms apply." },
        ],
      },
      {
        title: "Governing law",
        blocks: [
          { p: "These terms are governed by the laws of India." },
        ],
      },
    ],
  },
  {
    slug: "license",
    label: "License",
    title: "License agreement",
    summary: "How you may use DocBook, and the software it's built on.",
    updated: UPDATED,
    intro:
      "This agreement covers how you may use the DocBook website, its content and its features. It works alongside our terms and conditions.",
    glance: [
      { icon: KeyRound, title: "Personal use", text: "You may use DocBook to book and attend your own care, or a family member's." },
      { icon: FileLock2, title: "Our content stays ours", text: "The DocBook name, logo, design, guides and illustrations belong to DocBook." },
      { icon: Scale, title: "Open-source credits", text: "DocBook is built with open-source software, listed below." },
      { icon: Gavel, title: "Fair use only", text: "No copying, scraping or reselling DocBook or its data." },
    ],
    sections: [
      {
        title: "What you may do",
        blocks: [
          {
            p: "DocBook gives you a limited, personal, non-exclusive, non-transferable licence to use the website to find hospitals, book doctors and attend consultations, for yourself or for people you care for. Doctors may also use it to offer their own consultations. We may withdraw this licence if this agreement or our terms are broken.",
          },
        ],
      },
      {
        title: "What you may not do",
        blocks: [
          {
            list: [
              "Copy, change or distribute DocBook's website, design or content, or make products based on them.",
              "Sell, rent or sublicense access to DocBook.",
              "Use bots, scrapers or other automated tools to collect data from DocBook, including hospital and doctor listings.",
              "Reverse-engineer or try to get around DocBook's security.",
              "Use DocBook in a way that breaks medical regulations or privacy laws.",
            ],
          },
        ],
      },
      {
        title: "DocBook's content",
        blocks: [
          {
            list: [
              "The DocBook name and logo, the website's design, the health guides and their illustrations belong to DocBook. Don't use them without our written permission.",
              "Doctors keep ownership of what they write in their profiles and of the advice they give. By publishing a profile, they let DocBook display it.",
            ],
          },
        ],
      },
      {
        title: "Hospital information",
        blocks: [
          {
            p: "Hospital names, addresses and contact details come from the National Hospital Directory, published by the Government of India on the Open Government Data Platform (data.gov.in) under the Government Open Data License – India. That information isn't owned by DocBook.",
          },
        ],
      },
      {
        title: "Open-source software",
        blocks: [
          { p: "DocBook is built with open-source software. We're grateful to the people who make it. Each is used under its own licence:" },
          {
            terms: [
              { term: "Website", text: "React, React Router, Vite, Tailwind CSS, Motion, three.js with React Three Fiber and Drei, Zustand, Axios, Socket.IO, Lucide and React Icons." },
              { term: "Server", text: "Node.js, Express, Mongoose with MongoDB, Socket.IO, Zod, jsonwebtoken, bcrypt and express-rate-limit." },
              { term: "Design system", text: "Astryx." },
            ],
          },
        ],
      },
      {
        title: "Third-party services",
        blocks: [
          { p: "DocBook uses Razorpay for payments and EmailJS for confirmation emails. When you use those parts of DocBook, their own terms apply as well." },
        ],
      },
      {
        title: "Disclaimers",
        blocks: [
          {
            list: [
              "DocBook is a technology platform. It doesn't provide medical services.",
              "We work to keep DocBook accurate and available, but provide it as it is, without guarantees that it will always be error-free or uninterrupted.",
            ],
          },
        ],
      },
      {
        title: "Changes to this agreement",
        blocks: [
          { p: "We may update this agreement from time to time and will change the date at the top when we do. If you keep using DocBook after a change, the updated agreement applies." },
        ],
      },
    ],
  },
];

export const sectionId = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
