export const DEMO_CREDENTIALS = {
  student: { email: "alex.morgan@college.edu", password: "Password123!" },
  admin: { email: "admin@college.edu", password: "Admin123!" }
};

export const seedUsers = [
  {
    id: "usr-student-1",
    name: "Alex Morgan",
    email: "alex.morgan@college.edu",
    // SHA-256 of "campusconnect::Password123!"
    passwordHash: "3bb68535b8a5ab1c721a7baffb7584048e16451a08210642cddbd14203677c97",
    role: "student",
    studentId: "CC2025-1042",
    department: "Computer Science",
    year: "3rd Year",
    phone: "+1 (555) 234-8910",
    bio: "CS undergrad passionate about AI hackathons, product design, and campus photography.",
    emailAlerts: true,
    createdAt: "2026-09-01T09:00:00.000Z"
  },
  {
    id: "usr-student-2",
    name: "Maya Patel",
    email: "maya.patel@college.edu",
    passwordHash: "3bb68535b8a5ab1c721a7baffb7584048e16451a08210642cddbd14203677c97",
    role: "student",
    studentId: "CC2025-1088",
    department: "Business Administration",
    year: "2nd Year",
    phone: "+1 (555) 310-4421",
    bio: "Co-lead at the Entrepreneurship Cell and coffee enthusiast.",
    emailAlerts: true,
    createdAt: "2026-09-04T11:20:00.000Z"
  },
  {
    id: "usr-student-3",
    name: "Jordan Lee",
    email: "jordan.lee@college.edu",
    passwordHash: "3bb68535b8a5ab1c721a7baffb7584048e16451a08210642cddbd14203677c97",
    role: "student",
    studentId: "CC2024-0814",
    department: "Electrical Engineering",
    year: "4th Year",
    phone: "+1 (555) 488-7712",
    bio: "Robotics club mentor and intramural runner.",
    emailAlerts: false,
    createdAt: "2026-09-08T14:40:00.000Z"
  },
  {
    id: "usr-admin-1",
    name: "Campus Admin",
    email: "admin@college.edu",
    // SHA-256 of "campusconnect::Admin123!"
    passwordHash: "1fb1fe60226cf98f04a252fab38ae02d467d988126cbce15fee110c7859e54de",
    role: "admin",
    studentId: "STAFF-001",
    department: "Student Affairs",
    year: "Staff",
    phone: "+1 (555) 900-1200",
    bio: "Event operations lead overseeing clubs, auditoriums, and student life.",
    emailAlerts: true,
    createdAt: "2026-08-15T08:00:00.000Z"
  }
];

export const seedEvents = [
  {
    id: "evt-101",
    title: "TechNova 2027",
    category: "Technology",
    date: "2027-01-18",
    time: "10:00 AM",
    registrationDeadline: "2027-01-16",
    venue: "Main Auditorium",
    capacity: 180,
    organizer: "Computer Science Department",
    contactEmail: "cs-events@college.edu",
    status: "Published",
    featured: true,
    tags: ["AI", "Hackathon", "Networking", "Keynote"],
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
    description:
      "A full-day technology festival featuring student project showcases, live coding challenges, alumni engineering panels, and hands-on product demos. Certificates of participation are awarded to all checked-in attendees.",
    agenda: [
      { time: "10:00 AM", title: "Opening Keynote: Building Resilient AI Apps" },
      { time: "11:30 AM", title: "Student Project Expo & Live Demos" },
      { time: "1:30 PM", title: "Lunch Break & Mentor Speed Networking" },
      { time: "2:30 PM", title: "90-Minute Rapid Coding Challenge" },
      { time: "4:30 PM", title: "Awards Ceremony & Closing Remarks" }
    ]
  },
  {
    id: "evt-102",
    title: "Rhythm & Roots",
    category: "Cultural",
    date: "2027-01-24",
    time: "5:30 PM",
    registrationDeadline: "2027-01-23",
    venue: "Open Air Theatre",
    capacity: 250,
    organizer: "Cultural Committee",
    contactEmail: "culture@college.edu",
    status: "Published",
    featured: false,
    tags: ["Music", "Dance", "Live Show"],
    image:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
    description:
      "An unforgettable evening of live bands, folk fusion, acoustic sets, and dance performances celebrating the creative spirit of our campus community. Food stalls open at 5:00 PM.",
    agenda: [
      { time: "5:30 PM", title: "Acoustic Open Mic Warm-Up" },
      { time: "6:15 PM", title: "Contemporary & Folk Dance Showcase" },
      { time: "7:30 PM", title: "Battle of the Campus Bands" },
      { time: "8:45 PM", title: "Headline Finale & Lantern Walk" }
    ]
  },
  {
    id: "evt-103",
    title: "Future Founders Meetup",
    category: "Business",
    date: "2027-02-02",
    time: "11:00 AM",
    registrationDeadline: "2027-02-01",
    venue: "Innovation Hub",
    capacity: 4,
    organizer: "Entrepreneurship Cell",
    contactEmail: "ecell@college.edu",
    status: "Published",
    featured: false,
    tags: ["Startups", "Pitch", "Mentorship"],
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=80",
    description:
      "Meet student founders and alumni investors, learn how to validate an early idea, and pitch your startup concept in a supportive roundtable. Intimate cohort capped so every team gets feedback.",
    agenda: [
      { time: "11:00 AM", title: "Founder Fireside Chat" },
      { time: "11:45 AM", title: "Customer Discovery Sprint" },
      { time: "12:30 PM", title: "3-Minute Lightning Pitches" }
    ]
  },
  {
    id: "evt-104",
    title: "Campus 5K Run",
    category: "Sports",
    date: "2027-02-10",
    time: "7:00 AM",
    registrationDeadline: "2027-02-08",
    venue: "University Sports Ground",
    capacity: 120,
    organizer: "Sports Council",
    contactEmail: "sports@college.edu",
    status: "Published",
    featured: false,
    tags: ["Fitness", "Outdoors", "Community"],
    image:
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=1200&q=80",
    description:
      "Start the morning with a scenic 5K loop around campus. All fitness levels are welcome—walk, jog, or race. Hydration stations, timing bibs, and finisher badges are included.",
    agenda: [
      { time: "6:30 AM", title: "Bib Pickup & Dynamic Warm-Up" },
      { time: "7:00 AM", title: "5K Race Flag-Off" },
      { time: "8:15 AM", title: "Refreshments & Finisher Medals" }
    ]
  },
  {
    id: "evt-105",
    title: "Full-Stack React & API Workshop",
    category: "Workshop",
    date: "2027-01-12",
    time: "2:00 PM",
    registrationDeadline: "2027-01-11",
    venue: "Design Lab 3B",
    capacity: 2,
    organizer: "Web Dev Society",
    contactEmail: "webdev@college.edu",
    status: "Published",
    featured: false,
    tags: ["React", "Hands-on", "Career"],
    image:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    description:
      "A practical build-along lab covering modern React state patterns, REST integration, responsive CSS layouts, and deploying production apps to Vercel. Bring your laptop!",
    agenda: [
      { time: "2:00 PM", title: "Component Architecture & Hooks Deep Dive" },
      { time: "3:00 PM", title: "Hands-On API Integration Lab" },
      { time: "4:15 PM", title: "Live Deployment & Code Review" }
    ]
  },
  {
    id: "evt-106",
    title: "AI Ethics & Policy Symposium",
    category: "Academic",
    date: "2027-02-19",
    time: "3:00 PM",
    registrationDeadline: "2027-02-17",
    venue: "Senate Seminar Hall",
    capacity: 110,
    organizer: "School of Humanities & Tech",
    contactEmail: "symposium@college.edu",
    status: "Published",
    featured: false,
    tags: ["Research", "Policy", "Panel"],
    image:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80",
    description:
      "Faculty researchers, legal scholars, and student journalists examine fairness, privacy, and accountability in generative AI systems deployed across education and healthcare.",
    agenda: [
      { time: "3:00 PM", title: "Faculty Opening Panel" },
      { time: "4:00 PM", title: "Audience Q&A & Case Studies" },
      { time: "4:45 PM", title: "Networking Tea" }
    ]
  },
  {
    id: "evt-107",
    title: "Autumn Design Jam 2026",
    category: "Workshop",
    date: "2026-11-14",
    time: "1:00 PM",
    registrationDeadline: "2026-11-12",
    venue: "Creative Studio 204",
    capacity: 60,
    organizer: "UX & Design Collective",
    contactEmail: "design@college.edu",
    status: "Published",
    featured: false,
    tags: ["UX", "Figma", "Archive"],
    image:
      "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80",
    description:
      "Our annual 4-hour product design sprint where interdisciplinary teams reimagined everyday campus experiences and pitched interactive prototypes to industry mentors.",
    agenda: [
      { time: "1:00 PM", title: "Problem Brief Reveal" },
      { time: "1:30 PM", title: "Team Prototyping Sprint" },
      { time: "4:15 PM", title: "Final Jury Critique & Showcase" }
    ]
  },
  {
    id: "evt-108",
    title: "Spring Career Fair 2027 (Draft)",
    category: "Business",
    date: "2027-03-08",
    time: "9:30 AM",
    registrationDeadline: "2027-03-06",
    venue: "Convention Atrium",
    capacity: 300,
    organizer: "Career Services",
    contactEmail: "careers@college.edu",
    status: "Draft",
    featured: false,
    tags: ["Internships", "Placements"],
    image:
      "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80",
    description:
      "Draft listing for the upcoming employer networking fair. Publish this event from the Admin Console once recruiter booth assignments are finalized.",
    agenda: [
      { time: "9:30 AM", title: "Check-In & Resume Review Booths" },
      { time: "10:30 AM", title: "Recruiter Expo Opens" }
    ]
  }
];

export const seedRegistrations = [
  {
    id: "reg-seed-1",
    eventId: "evt-101",
    ticketCode: "CC-TN1042",
    studentName: "Alex Morgan",
    email: "alex.morgan@college.edu",
    studentId: "CC2025-1042",
    department: "Computer Science",
    year: "3rd Year",
    phone: "+1 (555) 234-8910",
    notes: "Interested in the AI track",
    status: "Confirmed",
    checkedIn: false,
    checkedInAt: null,
    registeredAt: "2026-12-10T10:15:00.000Z"
  },
  {
    id: "reg-seed-2",
    eventId: "evt-101",
    ticketCode: "CC-TN1088",
    studentName: "Maya Patel",
    email: "maya.patel@college.edu",
    studentId: "CC2025-1088",
    department: "Business Administration",
    year: "2nd Year",
    phone: "+1 (555) 310-4421",
    notes: "",
    status: "Confirmed",
    checkedIn: true,
    checkedInAt: "2026-12-15T09:50:00.000Z",
    registeredAt: "2026-12-11T14:30:00.000Z"
  },
  {
    id: "reg-seed-3",
    eventId: "evt-102",
    ticketCode: "CC-RR0814",
    studentName: "Jordan Lee",
    email: "jordan.lee@college.edu",
    studentId: "CC2024-0814",
    department: "Electrical Engineering",
    year: "4th Year",
    phone: "+1 (555) 488-7712",
    notes: "Bringing acoustic guitar",
    status: "Confirmed",
    checkedIn: false,
    checkedInAt: null,
    registeredAt: "2026-12-12T16:20:00.000Z"
  },
  {
    id: "reg-seed-4",
    eventId: "evt-103",
    ticketCode: "CC-FF1088",
    studentName: "Maya Patel",
    email: "maya.patel@college.edu",
    studentId: "CC2025-1088",
    department: "Business Administration",
    year: "2nd Year",
    phone: "+1 (555) 310-4421",
    notes: "Pitching campus book swap app",
    status: "Confirmed",
    checkedIn: false,
    checkedInAt: null,
    registeredAt: "2026-12-13T11:05:00.000Z"
  },
  {
    id: "reg-seed-5",
    eventId: "evt-103",
    ticketCode: "CC-FF0814",
    studentName: "Jordan Lee",
    email: "jordan.lee@college.edu",
    studentId: "CC2024-0814",
    department: "Electrical Engineering",
    year: "4th Year",
    phone: "+1 (555) 488-7712",
    notes: "",
    status: "Confirmed",
    checkedIn: false,
    checkedInAt: null,
    registeredAt: "2026-12-14T08:45:00.000Z"
  },
  {
    id: "reg-seed-6",
    eventId: "evt-103",
    ticketCode: "CC-FF2099",
    studentName: "Sofia Kim",
    email: "sofia.kim@college.edu",
    studentId: "CC2025-2099",
    department: "Design",
    year: "1st Year",
    phone: "+1 (555) 602-3319",
    notes: "Interested in co-founder networking",
    status: "Confirmed",
    checkedIn: false,
    checkedInAt: null,
    registeredAt: "2026-12-15T12:00:00.000Z"
  },
  {
    id: "reg-seed-7",
    eventId: "evt-105",
    ticketCode: "CC-WD1088",
    studentName: "Maya Patel",
    email: "maya.patel@college.edu",
    studentId: "CC2025-1088",
    department: "Business Administration",
    year: "2nd Year",
    phone: "+1 (555) 310-4421",
    notes: "",
    status: "Confirmed",
    checkedIn: false,
    checkedInAt: null,
    registeredAt: "2026-12-14T10:00:00.000Z"
  },
  {
    id: "reg-seed-8",
    eventId: "evt-105",
    ticketCode: "CC-WD0814",
    studentName: "Jordan Lee",
    email: "jordan.lee@college.edu",
    studentId: "CC2024-0814",
    department: "Electrical Engineering",
    year: "4th Year",
    phone: "+1 (555) 488-7712",
    notes: "",
    status: "Confirmed",
    checkedIn: false,
    checkedInAt: null,
    registeredAt: "2026-12-14T10:30:00.000Z"
  },
  {
    id: "reg-seed-9",
    eventId: "evt-107",
    ticketCode: "CC-DJ1042",
    studentName: "Alex Morgan",
    email: "alex.morgan@college.edu",
    studentId: "CC2025-1042",
    department: "Computer Science",
    year: "3rd Year",
    phone: "+1 (555) 234-8910",
    notes: "",
    status: "Confirmed",
    checkedIn: true,
    checkedInAt: "2026-11-14T12:55:00.000Z",
    registeredAt: "2026-11-01T15:20:00.000Z"
  }
];

export const seedReviews = [
  {
    id: "rev-1",
    eventId: "evt-107",
    authorName: "Alex Morgan",
    authorEmail: "alex.morgan@college.edu",
    rating: 5,
    comment:
      "Loved the rapid prototyping format and mentor feedback! Left with a portfolio-ready case study.",
    createdAt: "2026-11-15T18:10:00.000Z"
  },
  {
    id: "rev-2",
    eventId: "evt-107",
    authorName: "Maya Patel",
    authorEmail: "maya.patel@college.edu",
    rating: 4,
    comment:
      "Great energy and teamwork. Would love an extra hour next semester for usability testing.",
    createdAt: "2026-11-16T09:30:00.000Z"
  }
];

export const seedNotifications = [
  {
    id: "notif-1",
    title: "TechNova 2027 schedule is live",
    message:
      "Full keynote lineup and rapid coding challenge rules have been posted. Check in opens at 9:30 AM.",
    eventId: "evt-101",
    type: "announcement",
    createdAt: "2026-12-19T14:00:00.000Z",
    readBy: []
  },
  {
    id: "notif-2",
    title: "Last seat remaining for Future Founders Meetup",
    message:
      "Only 1 seat left before the waitlist opens. Save your spot early if you plan to pitch.",
    eventId: "evt-103",
    type: "alert",
    createdAt: "2026-12-20T11:30:00.000Z",
    readBy: []
  }
];
