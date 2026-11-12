import { EventConfig, RoundConfig, Announcement, HouseScore, Registration, QuizQuestion } from '../types';

export const INITIAL_EVENT_CONFIG: EventConfig = {
  title: "Codathon 2K27",
  subtitle: "Make a Record Or Break a Record",
  edition: "Department of Computer Application (UG & PG) • AYYA NADAR JANAKI AMMAL COLLEGE",
  dates: "January 10, 2027",
  venue: "PG Lab, Ayya Nadar Janaki Ammal College",
  mode: "Offline",
  registrationOpen: true,
  registrationDeadline: "2027-01-08T23:59:59Z",
  eventStartDate: "2027-01-10T09:00:00Z",
  eventEndDate: "2027-01-10T18:00:00Z",
  entryFee: 600,
  upiId: "8508730390-1@nyes",
  upiPayeeName: "MAGESHWARAN B",
  qrCodeUrl: "/hp-assets/navi-upi-qr.jpg",
  contactEmail: "codathon2k27@anjac.ac.in",
  contactPhone: "+91 94420 00000",
  whatsappGroupUrl: "https://chat.whatsapp.com/anjac-codathon-2k27",
  discordUrl: "https://discord.gg/anjac-codathon",
  mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3936.565158671846!2d77.77884247576595!3d9.459957382103444!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b06cf1ff8f24b07%3A0xcda6b73a5a4c5ce7!2sAyya%20Nadar%20Janaki%20Ammal%20College!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
  faqs: [
    {
      id: "faq-1",
      question: "Who is eligible to participate?",
      answer: "B.Sc (CS/IT/BCA), B.Tech, BE, MCA, and M.Sc students from recognized colleges and universities across the nation are eligible. Valid college ID card is mandatory on the event day.",
    },
    {
      id: "faq-2",
      question: "What is the team size requirement?",
      answer: "Teams must consist of STRICTLY 3 members. Individual registrations or teams with 2 or 4 members are not permitted under the Tournament Code of Conduct.",
    },
    {
      id: "faq-3",
      question: "Which programming languages are permitted?",
      answer: "Only C++ and Java are permitted across all three rounds. Python, JavaScript, and other languages are strictly barred by the Grand Adjudicators.",
    },
    {
      id: "faq-4",
      question: "What are the 3 rounds?",
      answer: "Round 1 is 'The Golden Snitch Chase' (individual problem solving). Round 2 is 'The Triwizard Relay' (silent sequential relay coding without verbal handover). Round 3 is 'The Battle of Hogwarts' (3-member full collaborative problem solving).",
    },
    {
      id: "faq-5",
      question: "What is the team registration capacity?",
      answer: "Registration is strictly capped at 200 teams (600 participants total). Once 200 approved teams are registered, registrations will automatically lock.",
    },
    {
      id: "faq-6",
      question: "What should participants bring on event day?",
      answer: "Your college ID card, your downloaded Hogwarts Express Pass, and your registration reference. Systems will be provided at the PG Lab. Laptops are not required.",
    },
  ],
  prizePool: {
    first: "₹40,000 + Elder Wand Trophy & Certificate of Archmage",
    second: "₹25,000 + Silver Cauldron Trophy & Certificate",
    third: "₹15,000 + Golden Snitch Trophy & Certificate",
    special: "₹10,000 Best House Spirit + Hogwarts Swag Packs"
  }
};

export const INITIAL_ROUNDS: RoundConfig[] = [
  {
    id: 1,
    title: "Round 1",
    magicalName: "The Golden Snitch Chase",
    tagline: "Individual Coding Round",
    description: "Individual wizards will race to catch the Golden Snitch — solve algorithmic challenges faster than your rivals to prove your technical prowess. Cast your spells in C++ and Java.",
    rules: [
      "Individual Coding Round: Each team member competes individually.",
      "Languages permitted: C++ and Java.",
      "Tests data structures, syntax mastery, and problem-solving speed.",
      "Cumulative individual scores contribute to team standing."
    ],
    status: "active",
    startTime: "2027-01-10T10:00:00Z",
    endTime: "2027-01-10T11:30:00Z",
    venue: "PG Lab, Ayya Nadar Janaki Ammal College",
    durationMinutes: 90,
    submissionOpen: true,
    maxScore: 100
  },
  {
    id: 2,
    title: "Round 2",
    magicalName: "The Triwizard Relay",
    tagline: "Team Relay Coding Round",
    description: "Survive the silent relay! Team members take turns coding sequentially without verbal communication, passing the wand to conquer complex algorithms.",
    rules: [
      "Team Relay Coding Round: Strictly 3 members per team.",
      "Silent baton-style relay coding — no talking between handovers.",
      "Languages permitted: C++ and Java.",
      "Execution time and test-case precision strictly scored."
    ],
    status: "upcoming",
    startTime: "2027-01-10T12:00:00Z",
    endTime: "2027-01-10T13:30:00Z",
    venue: "PG Lab, Ayya Nadar Janaki Ammal College",
    durationMinutes: 90,
    submissionOpen: false,
    maxScore: 200
  },
  {
    id: 3,
    title: "Round 3",
    magicalName: "The Battle of Hogwarts",
    tagline: "Team Collaboration Round",
    description: "Win together! Full team collaboration to build, optimize, and defend solutions against grand algorithmic challenges and live test trials.",
    rules: [
      "Team Collaboration Round: All 3 members collaborate together on a grand problem.",
      "Languages permitted: C++ and Java.",
      "Full team strategy, architecture, and live debugging under pressure.",
      "Top team wins the coveted Codathon 2K27 Code Cup."
    ],
    status: "upcoming",
    startTime: "2027-01-10T14:30:00Z",
    endTime: "2027-01-10T17:00:00Z",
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
    title: 'Reporting & Sorting Ceremony',
    desc: 'Registration desk verification, ID badges, team confirmation, and Sorting Hat welcome.',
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
    title: 'Round 1: The Golden Snitch Chase',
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
    desc: 'Butterbeer & wizard refreshments served at the foyer.',
    stage: 'Break',
    badge: 'Refreshment',
    icon: '☕',
    image: '/hp-assets/sched-tea.png',
  },
  {
    id: 's-5',
    time: '12:00 PM – 01:30 PM',
    title: 'Round 2: The Triwizard Relay',
    desc: 'Team Relay Coding Round. 3 members per team, silent handover, passing the wand.',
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
    title: 'Round 3: The Battle of Hogwarts',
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
    title: 'Valedictory & House Cup Award Ceremony',
    desc: 'Announcement of winners, trophy distribution, cash prizes, and closing remarks.',
    stage: 'Awards',
    badge: 'Grand Finale',
    icon: '🥇',
    image: '/hp-assets/sched-valedictory.png',
    link: '/leaderboard',
  },
];

export const INITIAL_PRIZES: import('../types').PrizePosition[] = [
  {
    id: 'prize-1',
    rank: 1,
    position: 'First Prize — Grand Champion',
    title: 'The Coveted Wizarding Code Cup',
    prizeAmount: '₹25,000',
    crest: '/hp-assets/prize-first.png',
    icon: '🏆',
    perks: [
      'Codathon 2K27 Grand Trophy & Gold Medals',
      'Certificate of Excellence (UG & PG Department of Computer Application, ANJAC)',
      '150 Galleons awarded to Winner\'s House',
      'Exclusive Wizard Champion Goodies & Swag Kit'
    ],
  },
  {
    id: 'prize-2',
    rank: 2,
    position: 'Second Prize — Runner Up',
    title: 'Silver Sorcerer Chalice',
    prizeAmount: '₹15,000',
    crest: '/hp-assets/prize-second.png',
    icon: '🥈',
    perks: [
      'Silver Runner-Up Trophy & Medals',
      'Certificate of Merit',
      '100 Galleons awarded to Runner-Up\'s House',
      'Wizard Swag Kit'
    ],
  },
  {
    id: 'prize-3',
    rank: 3,
    position: 'Third Prize — Second Runner Up',
    title: 'Bronze Alchemist Medallion',
    prizeAmount: '₹10,000',
    crest: '/hp-assets/prize-third.png',
    icon: '🥉',
    perks: [
      'Bronze Trophy & Medals',
      'Certificate of Merit',
      '50 Galleons awarded to House',
      'Wizard Swag Kit'
    ],
  },
  {
    id: 'prize-4',
    rank: 4,
    position: 'Special Award — Best Algorithmic Speed',
    title: 'The Golden Snitch Speed Award',
    prizeAmount: '₹5,000',
    crest: '/hp-assets/round1-golden-snitch.png',
    icon: '⚡',
    perks: [
      'Fastest Testcase Solver Plaque',
      'Special Certificate of Distinction',
      'Gryffindor & Ravenclaw Speed Honors'
    ],
  },
];

export const ROUND_1_QUESTIONS: QuizQuestion[] = [
  {
    id: "q-1",
    question: "Which magical Data Structure resembles the Pensieve, where the last memory placed is the first to be extracted (LIFO)?",
    spellContext: "Pensieve Memory Retrieval Spell",
    options: ["Queue (Wingardium)", "Stack (Accio LIFO)", "Binary Search Tree", "Linked List"],
    correctIndex: 1,
    points: 4,
    explanation: "A Stack operates on Last-In, First-Out (LIFO), perfectly mirroring the Pensieve extraction charm!"
  },
  {
    id: "q-2",
    question: "What is the worst-case time complexity of the QuickSort spell when selecting an unlucky pivot against a Horntail dragon?",
    spellContext: "Triwizard Sorting Charm",
    options: ["O(N log N)", "O(N²)", "O(log N)", "O(N!)"],
    correctIndex: 1,
    points: 4,
    explanation: "In the worst case (already sorted with poorest pivot), QuickSort degrades to O(N²)."
  },
  {
    id: "q-3",
    question: "Which algorithm traversal should the Marauder's Map use to find the shortest corridor between the Gryffindor Tower and the Kitchens?",
    spellContext: "Marauder's Map Pathfinding",
    options: ["Depth First Search (DFS)", "Breadth First Search (BFS)", "Pre-order Traversal", "Bubble Sort"],
    correctIndex: 1,
    points: 4,
    explanation: "BFS explores unweighted graphs level by level, guaranteeing the shortest magical path!"
  },
  {
    id: "q-4",
    question: "What spell prevents circular memory leaks in JavaScript closures when dealing with the Room of Requirement?",
    spellContext: "Memory Exorcism Charm",
    options: ["Nullifying unused object references", "Infinite Recursion Loop", "Using var everywhere", "Bypassing the Garbage Collector"],
    correctIndex: 0,
    points: 4,
    explanation: "Removing references and clearing event listeners/timers allows the V8 garbage collector to free enchanted memory."
  },
  {
    id: "q-5",
    question: "In React sorcery, which hook is conjured to maintain mutable references across re-renders without triggering a re-render spell?",
    spellContext: "State Preservation Enchantment",
    options: ["useState()", "useEffect()", "useRef()", "useReducer()"],
    correctIndex: 2,
    points: 4,
    explanation: "useRef holds a mutable object whose .current property persists without invoking component re-renders."
  }
];

export const INITIAL_HOUSE_CUP_QUESTIONS: import('../types').HouseCupDailyQuestion[] = [
  {
    id: "hcq-1",
    dayNumber: 1,
    dateStr: "Day 1 - The Marauder's Map Algorithm",
    category: "Algorithm",
    question: "Which graph traversal algorithm guarantees the shortest path on an unweighted grid of Hogwarts secret passages?",
    options: [
      "Breadth First Search (BFS)",
      "Depth First Search (DFS)",
      "Bellman-Ford",
      "Kruskal's Minimum Spanning Tree"
    ],
    correctIndex: 0,
    points: 20,
    negativePoints: 5,
    explanation: "BFS explores level by level, ensuring the minimum steps on unweighted edges like Hogwarts corridors.",
    isActive: true,
  },
  {
    id: "hcq-2",
    dayNumber: 1,
    dateStr: "Day 1 - The Time-Turner Complexity",
    category: "Algorithm",
    question: "Hermione turns back time. What is the time complexity to find an element in a balanced Binary Search Tree with N nodes?",
    options: [
      "O(1)",
      "O(log N)",
      "O(N)",
      "O(N log N)"
    ],
    correctIndex: 1,
    points: 20,
    negativePoints: 5,
    explanation: "Each comparison cuts the search space in half in a balanced BST, yielding O(log N).",
    isActive: true,
  },
  {
    id: "hcq-3",
    dayNumber: 2,
    dateStr: "Day 2 - Room of Requirement Memory Management",
    category: "Debugging",
    question: "In C++ and Java, what happens when an enchanted object is allocated in heap memory and all references to it are severed without deallocation?",
    options: [
      "Memory Leak in C++, Garbage Collected in Java",
      "Segmentation fault in both languages",
      "Automatic compile-time warning",
      "Heap memory expands infinitely with zero cost"
    ],
    correctIndex: 0,
    points: 25,
    negativePoints: 5,
    explanation: "C++ requires manual memory destruction (or smart pointers), whereas Java's JVM garbage collector clears unreachable heap objects.",
    isActive: true,
  },
  {
    id: "hcq-4",
    dayNumber: 2,
    dateStr: "Day 2 - Triwizard Relay Concurrency",
    category: "Data Structures",
    question: "Three champions share one keyboard sequentially. Which synchronization primitive ensures only one thread accesses the critical resource at a time?",
    options: [
      "Mutex (Mutual Exclusion Lock)",
      "Cyclic Barrier with 0 threads",
      "Volatile register only",
      "Round-robin scheduler"
    ],
    correctIndex: 0,
    points: 25,
    negativePoints: 5,
    explanation: "A Mutex guarantees exclusive lock access, preventing race conditions among threads.",
    isActive: true,
  },
  {
    id: "hcq-5",
    dayNumber: 3,
    dateStr: "Day 3 - Pensieve LIFO Extraction",
    category: "Data Structures",
    question: "Albus Dumbledore extracts strands of memory and reviews the most recent memory first. Which abstract data type represents this?",
    options: [
      "Queue",
      "Stack (LIFO)",
      "Binary Heap",
      "Hash Map"
    ],
    correctIndex: 1,
    points: 30,
    negativePoints: 10,
    explanation: "Stack enforces Last-In, First-Out (LIFO), exactly like reviewing the latest memory thread first.",
    isActive: true,
  }
];

export const INITIAL_HOUSE_CUP_CONFIG: import('../types').HouseCupConfig = {
  startDate: '2027-01-02T00:00:00Z',
  endDate: '2027-01-09T23:59:59Z', // 1 day before Codathon (Jan 10, 2027)
  isActive: true,
  announcement: 'Prelude House Cup is LIVE! Solve daily puzzles as a House team to unlock crucial advantages in the Codathon rounds!'
};

export const DEFAULT_ADVANTAGES: import('../types').RoundAdvantage[] = [
  {
    house: 'Gryffindor',
    rank: 1,
    advantageTitle: 'Triwizard Grand Aegis (Advantage in ALL 3 Rounds)',
    eligibleRounds: [1, 2, 3],
    description: '1 Free Hint / 50-50 lifeline in Round 1, 10 minutes extra time OR 1 code test suite bypass in Round 2, and 1 bonus judge review retry in Round 3!'
  },
  {
    house: 'Ravenclaw',
    rank: 2,
    advantageTitle: 'Diadem of Wit (Advantage in FIRST 2 Rounds)',
    eligibleRounds: [1, 2],
    description: '1 Free Hint in Round 1 Golden Snitch Chase, and 5 minutes extra baton pass time in Round 2 Triwizard Relay!'
  },
  {
    house: 'Hufflepuff',
    rank: 3,
    advantageTitle: 'Cup of Loyalty (Advantage in ROUND 1)',
    eligibleRounds: [1],
    description: '1 Free Hint / skip penalty in Round 1 Golden Snitch Chase!'
  },
  {
    house: 'Slytherin',
    rank: 4,
    advantageTitle: 'Basilisk Tenacity',
    eligibleRounds: [],
    description: 'No round advantages unlocked, but full house honor and determination to conquer the trials!'
  }
];

