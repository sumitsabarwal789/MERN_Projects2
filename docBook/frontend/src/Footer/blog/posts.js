
// Guides for the DocBook blog. Each one describes how DocBook really works, or gives
// general advice that holds for anyone in India. Nothing here replaces a doctor's advice.

export const TOPICS = [
  { value: "all", label: "All guides" },
  { value: "booking", label: "Booking" },
  { value: "video", label: "Video consults" },
  { value: "health", label: "Your health" },
  { value: "doctors", label: "For doctors" },
];

export const POSTS = [
  {
    slug: "prepare-for-a-video-consultation",
    image: "/images/blog/video-consult.svg",
    title: "Getting ready for your video consultation",
    summary: "A ten-minute checklist so the call goes smoothly and you get the most from your time with the doctor.",
    topic: "video",
    cta: { label: "See online doctors", href: "/online-doctors" },
    sections: [
      {
        heading: "When and where to join",
        paragraphs: [
          "Your consultation room opens on the date you booked, during your time slot, and not before. Open My bookings and choose Join video consult on that booking. The doctor gets a notification with the room code as soon as you're in.",
          "Don't leave it until the end of your slot: once the slot is over, the room can't be joined.",
        ],
      },
      {
        heading: "Check your phone or computer",
        list: [
          "Use a recent version of Chrome, Edge, Safari or Firefox. There's nothing to install.",
          "Allow the camera and microphone when your browser asks.",
          "Charge your phone, or keep it plugged in.",
          "Wi-Fi is usually steadier than mobile data. If the picture freezes, turning your camera off keeps the voice going.",
        ],
      },
      {
        heading: "Have these ready",
        list: [
          "What's bothering you, when it started, and whether it's getting better or worse.",
          "Every medicine you take, with the dose, including supplements and home remedies.",
          "Allergies, and any long-term conditions such as diabetes, high blood pressure or asthma.",
          "Recent reports or prescriptions, as photos on your phone.",
          "For skin, eye or wound problems, clear photos taken in daylight.",
          "A thermometer, or a blood pressure or sugar monitor, if you have one.",
        ],
      },
      {
        heading: "During the call",
        paragraphs: [
          "Sit somewhere quiet and well lit, with the light in front of you rather than behind. Wearing earphones helps you hear clearly and keeps the conversation private.",
          "Write down what the doctor advises, including medicine names and doses, and ask them to repeat anything you're unsure of. If you're consulting for a child or an older relative, have them with you on the call.",
        ],
      },
    ],
  },
  {
    slug: "video-or-in-person",
    image: "/images/blog/video-or-in-person.svg",
    title: "Video consult or hospital visit: which do you need?",
    summary: "Video works well for many problems, but some need a doctor in the room, and some need an ambulance right away.",
    topic: "health",
    cta: { label: "Find a hospital", href: "/search" },
    sections: [
      {
        heading: "Call for help immediately",
        isWarning: true, // warning icons instead of check marks
        paragraphs: ["Don't book anything for these. Call 112, India's emergency number, or 108 for an ambulance, or go to the nearest emergency department:"],
        list: [
          "Chest pain or pressure, especially with sweating or breathlessness.",
          "Severe difficulty breathing.",
          "Sudden weakness or numbness on one side, a drooping face, or slurred speech.",
          "Heavy bleeding that won't stop, or a serious injury.",
          "Fainting, a seizure, or confusion that comes on suddenly.",
          "Thoughts of harming yourself.",
        ],
      },
      {
        heading: "Usually fine over video",
        list: [
          "Coughs, colds, fevers and stomach upsets that aren't severe.",
          "Skin problems such as rashes, acne or itching, with good photos.",
          "Follow-ups on a long-term condition, and going through test reports.",
          "Questions about a medicine you've been prescribed.",
          "A first opinion on whether you need to be seen in person.",
        ],
      },
      {
        heading: "Better at a hospital",
        paragraphs: [
          "Anything that needs the doctor to examine you, listen to your chest, or take a sample is better in person. So are injuries, lumps, ongoing pain, and problems that came back after treatment.",
          "If a video doctor says you need to be seen, book a hospital visit: you can find hospitals near you and book a doctor on DocBook.",
        ],
      },
    ],
  },
  {
    slug: "book-a-hospital-visit",
    image: "/images/blog/book-hospital-visit.svg",
    title: "How to book a hospital visit on DocBook",
    summary: "From finding a hospital to the booking confirmation, step by step.",
    topic: "booking",
    cta: { label: "Find a hospital", href: "/search" },
    sections: [
      {
        heading: "Find a hospital",
        paragraphs: [
          "Choose Find care and search by hospital name, area, pincode or specialty, or narrow the list by state and city. Each hospital has Directions, and View doctors shows who you can book there.",
        ],
      },
      {
        heading: "Pick a doctor, a day and a time",
        list: [
          "Save the patient's details first: full name, age and phone number. They're attached to the booking.",
          "Pick a day: today or one of the next two days.",
          "Pick one of the doctor's time slots.",
          "Check the fee on the card. It's the amount you pay.",
        ],
      },
      {
        heading: "Pay and confirm",
        paragraphs: [
          "Payment goes through Razorpay, so you can pay by UPI, card or net banking. Once it succeeds, the thank-you page shows your booking with the patient's details.",
          "Every booking is kept in My bookings, with the hospital, doctor, date and time. Take a photo ID with you to the hospital.",
        ],
      },
    ],
  },
  {
    slug: "choosing-a-hospital",
    image: "/images/blog/choosing-a-hospital.svg",
    title: "Choosing the right hospital",
    summary: "General or specialty, near or far: what to weigh up before you book.",
    topic: "booking",
    cta: { label: "Find a hospital", href: "/search" },
    sections: [
      {
        heading: "General or specialty hospital",
        paragraphs: [
          "General hospitals see most problems and are a good first stop when you're not sure what's wrong. Specialty hospitals, for example for the heart, eyes or cancer, are the place to go once you know what you need, or when a doctor refers you.",
        ],
      },
      {
        heading: "Closer is often better",
        paragraphs: [
          "For regular follow-ups, a hospital you can reach easily matters more than a famous name far away. You're more likely to keep appointments, and family can come with you.",
        ],
      },
      {
        heading: "Before you book",
        list: [
          "Check that the hospital has the department you need.",
          "Look at the doctor's timings and pick a slot you can reach on time.",
          "Compare fees, which every doctor shows on DocBook before you book.",
          "If you have health insurance, ask your insurer whether the hospital is in its network.",
        ],
      },
    ],
  },
  {
    slug: "fees-and-payment",
    image: "/images/blog/fees-and-payment.svg",
    title: "Fees and payment on DocBook",
    summary: "What you pay, when you pay it, and where to find your booking afterwards.",
    topic: "booking",
    cta: { label: "My bookings", href: "/bookings" },
    sections: [
      {
        heading: "The price you see is the price you pay",
        paragraphs: [
          "Hospital doctors show their visit fee, and online doctors show their video consultation fee, on their card before you book. The same amount is shown on the booking button and on the payment screen.",
        ],
      },
      {
        heading: "How payment works",
        list: [
          "You pay once, when you book, through Razorpay.",
          "UPI, cards and net banking are supported.",
          "DocBook doesn't see or store your card details.",
          "The booking is confirmed only after the payment succeeds.",
        ],
      },
      {
        heading: "After you pay",
        paragraphs: [
          "The thank-you page shows the booking, and My bookings keeps every booking you've made. For a video consultation, that's also where you join the call when your slot starts.",
          "If a payment went through but no booking appears, contact us with the payment reference from your bank or UPI app.",
        ],
      },
    ],
  },
  {
    slug: "keep-a-health-record",
    image: "/images/blog/health-record.svg",
    title: "Keep a simple health record",
    summary: "One page on your phone that saves time at every consultation, online or in person.",
    topic: "health",
    cta: { label: "Book a consultation", href: "/online-doctors" },
    sections: [
      {
        heading: "Why it helps",
        paragraphs: [
          "Doctors make better decisions when they know your history, and it's easy to forget details when you're unwell. A short record you keep up to date answers most of their questions in a minute.",
        ],
      },
      {
        heading: "What to write down",
        list: [
          "Long-term conditions, and when each was diagnosed.",
          "Current medicines, with doses and how often you take them.",
          "Allergies to medicines or foods, and what happened.",
          "Operations and hospital stays, with dates.",
          "Vaccinations, including recent ones.",
          "Your blood group, if you know it.",
          "An emergency contact.",
        ],
      },
      {
        heading: "Keep it handy",
        paragraphs: [
          "Keep it as a note on your phone and photograph your reports into one album, so you can share them during a video call. Update it after every consultation, and make one for each family member you look after.",
        ],
      },
    ],
  },
  {
    slug: "consult-online-as-a-doctor",
    image: "/images/blog/doctors-online.svg",
    title: "For doctors: consulting online with DocBook",
    summary: "How registration, approval and video consultations work for doctors.",
    topic: "doctors",
    cta: { label: "Register as a doctor", href: "/settings/doctor" },
    sections: [
      {
        heading: "Register",
        paragraphs: [
          "Sign in, open For doctors and fill in your details: name, mobile number, experience, languages, specialty, qualifications, medical registration number, your video consultation fee and the time slots you offer. Upload your UG and PG degree certificates as PDF or JPG files.",
        ],
      },
      {
        heading: "Approval",
        paragraphs: [
          "A DocBook admin checks your details and certificates. Once you're approved, patients can find and book you on the Online doctors page. If something needs fixing, you'll see the reason on your profile; update it and it goes back for review.",
          "Changing your fee or slots doesn't need a new review. Changing your name, specialty, qualifications or registration number, or replacing a certificate, does.",
        ],
      },
      {
        heading: "Consulting",
        list: [
          "Every doctor gets a unique doctor ID, shown on their profile.",
          "When a patient opens their room, the bell in the navigation bar shows the room code. Choose Join to start.",
          "Your doctor profile also lists every booked consultation.",
          "Pause bookings at any time from your profile, without losing it.",
        ],
      },
    ],
  },
];

// Minutes to read, at about 200 words a minute.
export const readingMinutes = (post) => {
  const words = post.sections
    .flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.list ?? [])])
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
};

export const sectionId = (heading) => heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const topicLabel = (value) => TOPICS.find((t) => t.value === value)?.label ?? "";
