import { EventConfig, RoundConfig, Announcement, HouseScore, Registration, QuizQuestion } from '../types';

export const INITIAL_EVENT_CONFIG: EventConfig = {
  title: "Codathon 2K26",
  subtitle: "Make a Record Or Break a Record",
  edition: "Department of Computer Application (UG & PG) • AYYA NADAR JANAKI AMMAL COLLEGE",
  dates: "January 10, 2026",
  venue: "PG Lab, Ayya Nadar Janaki Ammal College",
  mode: "Offline",
  registrationOpen: true,
  registrationDeadline: "2026-01-08T23:59:59Z",
  eventStartDate: "2026-01-10T09:00:00Z",
  eventEndDate: "2026-01-10T18:00:00Z",
  entryFee: 600,
  upiId: "8508730390-1@nyes",
  upiPayeeName: "MAGESHWARAN B",
  qrCodeUrl: "/hp-assets/navi-upi-qr.jpg",
  contactEmail: "codathon2k26@anjac.ac.in",
  contactPhone: "+91 94420 00000",
  whatsappGroupUrl: "https://chat.whatsapp.com/anjac-codathon-2k26",
  discordUrl: "https://discord.gg/anjac-codathon",
  mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15746.260634687445!2d77.7487698!3d9.4715343!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b06cf85d5a9c21d%3A0xa3062c58f8f3bdb!2sAyya%20Nadar%20Janaki%20Ammal%20College!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
  faqs: [],
  contacts: [
    {
      id: "c-1",
      category: "Registration & Payment",
      role: "Faculty Coordinator",
      name: "Dr. K. Coordinator",
      designation: "Assistant Professor, Dept of Computer Application",
      phone: "7358810478",
      email: "softtech.admin.st@gmail.com",
    },
    {
      id: "c-2",
      category: "Registration & Payment",
      role: "Student Coordinator",
      name: "Mageshwaran B",
      designation: "Final Year MCA",
      phone: "8508730390",
      email: "mageshwaran.bmw.mmdu@gmail.com",
    },
    {
      id: "c-3",
      category: "Venue & Transport",
      role: "Faculty Coordinator",
      name: "Staff In-Charge (Venue & Lab)",
      designation: "PG Lab Administrator, ANJAC",
      phone: "7358810478",
      email: "anjacpglab@anjac.ac.in",
    },
    {
      id: "c-4",
      category: "Venue & Transport",
      role: "Student Coordinator",
      name: "Campus Guide & Logistics Lead",
      designation: "Department of Computer Application",
      phone: "7358810478",
    },
    {
      id: "c-5",
      category: "Event & Rounds",
      role: "Faculty Coordinator",
      name: "Convener — Codathon 2K26",
      designation: "Head of the Department",
      phone: "7358810478",
      email: "codathon2k26@anjac.ac.in",
    },
    {
      id: "c-6",
      category: "Event & Rounds",
      role: "Student Coordinator",
      name: "Technical Rounds Lead",
      designation: "Competitive Coding Committee",
      phone: "8508730390",
    },
  ],
  prizePool: {
    first: "₹40,000 + Grand Trophy & Certificate of Excellence",
    second: "₹25,000 + Silver Trophy & Certificate",
    third: "₹15,000 + Bronze Trophy & Certificate",
    special: "₹10,000 Best Team Spirit Award + Codathon Swag Packs"
  }
};

export const INITIAL_ROUNDS: RoundConfig[] = [
  {
    id: 1,
    title: "Round 1",
    magicalName: "The Golden Snitch Quiz",
    realName: "The Algorithm Sprint",
    tagline: "Individual Coding Round",
    description: "Each team member competes individually — solve algorithmic challenges faster than your rivals to prove your technical prowess. Code in C++ and Java.",
    rules: [
      "Individual Coding Round: Each team member competes individually.",
      "Languages permitted: C++ and Java.",
      "Tests data structures, syntax mastery, and problem-solving speed.",
      "Cumulative individual scores contribute to team standing."
    ],
    status: "active",
    startTime: "2026-01-10T10:00:00Z",
    endTime: "2026-01-10T11:30:00Z",
    venue: "PG Lab, Ayya Nadar Janaki Ammal College",
    durationMinutes: 90,
    submissionOpen: true,
    maxScore: 100
  },
  {
    id: 2,
    title: "Round 2",
    magicalName: "The Triwizard Relay Code",
    realName: "The Silent Relay",
    tagline: "Team Relay Coding Round",
    description: "Survive the silent relay! Team members take turns coding sequentially without verbal communication, passing the baton to conquer complex algorithms.",
    rules: [
      "Team Relay Coding Round: Strictly 3 members per team.",
      "Silent baton-style relay coding — no talking between handovers.",
      "Languages permitted: C++ and Java.",
      "Execution time and test-case precision strictly scored."
    ],
    status: "upcoming",
    startTime: "2026-01-10T12:00:00Z",
    endTime: "2026-01-10T13:30:00Z",
    venue: "PG Lab, Ayya Nadar Janaki Ammal College",
    durationMinutes: 90,
    submissionOpen: false,
    maxScore: 200
  },
  {
    id: 3,
    title: "Round 3",
    magicalName: "The Battle of Hogwarts",
    realName: "The Code Siege",
    tagline: "Team Collaboration Round",
    description: "Win together! Full team collaboration to build, optimize, and defend solutions against grand algorithmic challenges and live test trials.",
    rules: [
      "Team Collaboration Round: All 3 members collaborate together on a grand problem.",
      "Languages permitted: C++ and Java.",
      "Full team strategy, architecture, and live debugging under pressure.",
      "Top team wins the coveted Codathon 2K26 Code Cup."
    ],
    status: "upcoming",
    startTime: "2026-01-10T14:30:00Z",
    endTime: "2026-01-10T17:00:00Z",
    venue: "PG Lab, Ayya Nadar Janaki Ammal College",
    durationMinutes: 150,
    submissionOpen: false,
    maxScore: 300
  }
];

export const INITIAL_HOUSES: HouseScore[] = [
  {
    house: "Gryffindor",
    points: 0,
    color: "#740001",
    secondaryColor: "#eeba30",
    crest: "🦁",
    motto: "Where dwell the brave at heart, daring, nerve, and chivalry set Gryffindors apart."
  },
  {
    house: "Ravenclaw",
    points: 0,
    color: "#0e1a40",
    secondaryColor: "#946b2d",
    crest: "🦅",
    motto: "Wit beyond measure is man's greatest treasure; where those of ready mind will find their kind."
  },
  {
    house: "Slytherin",
    points: 0,
    color: "#1a472a",
    secondaryColor: "#aaaaaa",
    crest: "🐍",
    motto: "Cunning folks use any means to achieve their ends; greatness awaits those of ambition."
  },
  {
    house: "Hufflepuff",
    points: 0,
    color: "#ecb939",
    secondaryColor: "#372e29",
    crest: "🦡",
    motto: "Just and loyal, patient and true; unafraid of toil, where dedication shines through."
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [];

export const INITIAL_REGISTRATIONS: Registration[] = [];

export const INITIAL_SCHEDULE: import('../types').ScheduleItem[] = [
  {
    id: 's-1',
    time: '08:30 AM – 09:30 AM',
    title: 'Reporting & Desk Verification',
    desc: 'Registration desk verification, ID badges, and team confirmation.',
    stage: 'Registration & Welcome',
    badge: 'Arrival',
    icon: '⚡',
    image: '/hp-assets/sched-sorting.png',
  },
  {
    id: 's-2',
    time: '09:30 AM – 10:00 AM',
    title: 'Inaugural Function & Keynote',
    desc: 'Inauguration by dignitaries, Dept. of Computer Application, rules and trial briefing.',
    stage: 'Inauguration',
    badge: 'Ceremony',
    icon: '📜',
    image: '/hp-assets/sched-inaugural.png',
  },
  {
    id: 's-3',
    time: '10:00 AM – 11:30 AM',
    title: 'Round 1: The Algorithm Sprint',
    desc: 'Individual Coding Round in C++ and Java. Timed algorithmic challenge testing speed, logic, and precision.',
    stage: 'Trial I',
    badge: '90 Minutes',
    icon: '✨',
    image: '/hp-assets/sched-snitch.png',
    link: '/rounds',
  },
  {
    id: 's-4',
    time: '11:30 AM – 12:00 PM',
    title: 'Tea & Refreshment Break',
    desc: 'Tea & refreshments served at the foyer.',
    stage: 'Break',
    badge: 'Refreshment',
    icon: '☕',
    image: '/hp-assets/sched-tea.png',
  },
  {
    id: 's-5',
    time: '12:00 PM – 01:30 PM',
    title: 'Round 2: The Silent Relay',
    desc: 'Team Relay Coding Round. 3 members per team, silent handover, passing the baton.',
    stage: 'Trial II',
    badge: '90 Minutes',
    icon: '🏆',
    image: '/hp-assets/sched-relay.png',
    link: '/rounds',
  },
  {
    id: 's-6',
    time: '01:30 PM – 02:30 PM',
    title: 'Grand Banquet (Lunch Break)',
    desc: 'Lunch break and preliminary score evaluation.',
    stage: 'Lunch',
    badge: 'Banquet',
    icon: '🍽️',
    image: '/hp-assets/sched-banquet.png',
  },
  {
    id: 's-7',
    time: '02:30 PM – 05:00 PM',
    title: 'Round 3: The Code Siege',
    desc: 'Team Collaboration Round. Grand finale coding trials, live test evaluation, and defense.',
    stage: 'Trial III',
    badge: '150 Minutes',
    icon: '🏰',
    image: '/hp-assets/sched-battle.png',
    link: '/rounds',
  },
  {
    id: 's-8',
    time: '05:00 PM – 05:45 PM',
    title: 'Valedictory & Grand Award Ceremony',
    desc: 'Announcement of winners, trophy distribution, cash prizes, and closing remarks.',
    stage: 'Awards',
    badge: 'Grand Finale',
    icon: '🥇',
    image: '/hp-assets/sched-valedictory.png',
    link: '/prizes',
  },
];

export const INITIAL_PRIZES: import('../types').PrizePosition[] = [
  {
    id: 'prize-1',
    rank: 1,
    position: 'First Prize — Grand Champion',
    title: 'The Coveted Codathon Code Cup',
    prizeAmount: '₹25,000',
    crest: '/hp-assets/prize-first.png',
    icon: '🏆',
    perks: [
      'Codathon 2K26 Grand Trophy & Gold Medals',
      'Certificate of Excellence (UG & PG Department of Computer Application, ANJAC)',
      'Exclusive Champion Goodies & Swag Kit'
    ],
  },
  {
    id: 'prize-2',
    rank: 2,
    position: 'Second Prize — Runner Up',
    title: 'Silver Runner-Up Chalice',
    prizeAmount: '₹15,000',
    crest: '/hp-assets/prize-second.png',
    icon: '🥈',
    perks: [
      'Silver Runner-Up Trophy & Medals',
      'Certificate of Merit',
      'Swag Kit'
    ],
  },
  {
    id: 'prize-3',
    rank: 3,
    position: 'Third Prize — Second Runner Up',
    title: 'Bronze Achiever Medallion',
    prizeAmount: '₹10,000',
    crest: '/hp-assets/prize-third.png',
    icon: '🥉',
    perks: [
      'Bronze Trophy & Medals',
      'Certificate of Merit',
      'Swag Kit'
    ],
  },
  {
    id: 'prize-4',
    rank: 4,
    position: 'Special Award — Best Algorithmic Speed',
    title: 'Best Algorithmic Speed Award',
    prizeAmount: '₹5,000',
    crest: '/hp-assets/round1-golden-snitch.png',
    icon: '⚡',
    perks: [
      'Fastest Testcase Solver Plaque',
      'Special Certificate of Distinction',
      'Speed Excellence Honors'
    ],
  },
];

export const INITIAL_HOUSE_CUP_QUESTIONS: import('../types').HouseCupDailyQuestion[] = [];

export const INITIAL_HOUSE_CUP_CONFIG: import('../types').HouseCupConfig = {
  startDate: '2026-01-02T00:00:00Z',
  endDate: '2026-01-09T23:59:59Z',
  isActive: false,
  announcement: ''
};

export const DEFAULT_ADVANTAGES: import('../types').RoundAdvantage[] = [];

