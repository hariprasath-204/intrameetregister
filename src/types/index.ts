export type House = 'Gryffindor' | 'Ravenclaw' | 'Hufflepuff' | 'Slytherin';

export interface TeamMember {
  name: string;
  email: string;
  phone?: string;
  college: string;
  rollNo?: string;
  year?: string;
  github?: string;
}

export interface Registration {
  id: string; // e.g., HOGWARTS-2026-X7K9
  teamName: string;
  house?: string;
  leaderName: string;
  leaderEmail: string;
  leaderPhone: string;
  college: string;
  teamSize: number; // 1 to 4
  members: TeamMember[];
  paymentStatus: 'pending' | 'verified' | 'rejected' | 'blocked';
  isBlocked?: boolean;
  paymentAmount: number;
  transactionId: string; // UTR or transaction reference
  paymentProofUrl?: string; // Base64 or uploaded URL
  registeredAt: string;
  notes?: string;
  qualifiedRound: number; // 1, 2, or 3
  totalPoints: number;
  loginId?: string; // Assigned by Admin, e.g. "LEADER-101"
  loginPassword?: string; // Assigned by Admin, e.g. "magic2026"
  preferredPassword?: string; // Participant's secret passcode created during enrolment
  lotNumber?: string; // 3-digit Lot Number (e.g. "042" or "105") assigned on approval, used across all 3 rounds
  isCheckedIn?: boolean;
  arrivedAt?: string;
  arrivedByOfficerId?: string;
  arrivedByOfficerName?: string;
}

export interface DeskOfficer {
  id: string; // e.g., "DESK-01"
  name: string; // e.g., "Volunteer A"
  password: string;
  active: boolean;
  createdAt: string;
}

export interface DeskAuditLog {
  id: string;
  teamId: string;
  teamName: string;
  action: 'ARRIVED' | 'NOT_ARRIVED';
  officerId: string;
  officerName: string;
  timestamp: string;
  method: 'QR_SCAN' | 'EMAIL_LOOKUP' | 'ADMIN_OVERRIDE';
}

export interface RoundConfig {
  id: number; // 1, 2, 3
  title: string;
  magicalName: string; // e.g. Harry Potter theme name: "The Golden Snitch Quiz"
  realName?: string; // e.g. Technical/Real world name: "The Algorithm Sprint"
  tagline: string;
  description: string;
  rules: string[];
  status: 'upcoming' | 'active' | 'completed' | 'sealed';
  startTime: string; // ISO string
  endTime: string;
  venue: string;
  durationMinutes: number;
  platformUrl?: string;
  submissionOpen: boolean;
  maxScore: number;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface ContactPerson {
  id: string;
  category: 'Venue & Transport' | 'Event & Rounds' | 'Registration & Payment' | 'General Enquiry' | string;
  role: 'Faculty Coordinator' | 'Student Coordinator' | string;
  name: string;
  designation?: string;
  phone: string;
  email?: string;
}

export interface EventConfig {
  title: string;
  subtitle: string;
  edition: string;
  dates: string;
  venue: string;
  mode: 'Hybrid' | 'Offline' | 'Online';
  registrationOpen: boolean;
  registrationDeadline: string;
  eventStartDate: string;
  eventEndDate: string;
  entryFee: number; // In Rupees / Galleons
  upiId: string;
  upiPayeeName: string;
  qrCodeUrl: string;
  contactEmail: string;
  contactPhone: string;
  whatsappGroupUrl?: string;
  discordUrl?: string;
  mapEmbedUrl?: string;
  faqs?: FAQItem[];
  contacts?: ContactPerson[];
  prizePool: {
    first: string;
    second: string;
    third: string;
    special: string;
  };
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'urgent' | 'info' | 'scroll';
  sender: string; // e.g. "Headmaster Dumbledore", "Ministry of Magic"
  timestamp: string;
  active: boolean;
}

export interface HouseScore {
  house: House;
  points: number;
  color: string;
  secondaryColor: string;
  crest: string;
  motto: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  spellContext: string;
  options: string[];
  correctIndex: number;
  points: number;
  explanation: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  desc: string;
  stage: string;
  badge: string;
  icon: string;
  image?: string;
  link?: string;
}

export interface PrizePosition {
  id: string;
  position: string; // e.g. "1st Place (Grand Champion)", "2nd Place (Runner Up)", etc.
  rank: number;
  prizeAmount: string; // e.g. "₹25,000" or "25,000 Galleons"
  title: string;
  perks: string[];
  crest: string;
  icon: string;
}

export interface HouseCupDailyQuestion {
  id: string;
  dayNumber: number; // e.g. Day 1, Day 2, Day 3
  dateStr: string; // e.g. "2026-02-15"
  question: string;
  category: 'Algorithm' | 'Data Structures' | 'Debugging' | 'Logical Spell' | 'Tech Trivia';
  options: string[];
  correctIndex: number;
  points: number; // Positive points awarded per correct answer, e.g. 10 or 20
  negativePoints?: number; // Negative points deducted for wrong answer, e.g. 5
  explanation: string;
  isActive: boolean;
}

export interface HouseCupConfig {
  startDate: string; // ISO date string, e.g. "2026-01-02T00:00:00Z"
  endDate: string; // Ends 1 day before Codathon date, e.g. "2026-01-09T23:59:59Z"
  isActive: boolean;
  announcement?: string;
}

export interface TeamQuizSubmission {
  id: string;
  teamId: string;
  teamName: string;
  house: House;
  questionId: string;
  selectedOption: number;
  isCorrect: boolean;
  pointsAwarded: number;
  submittedAt: string;
}

export interface RoundAdvantage {
  house: House;
  rank: number; // 1, 2, 3, 4
  advantageTitle: string;
  eligibleRounds: number[]; // e.g. [1, 2, 3] for 1st place, [1, 2] for 2nd, [1] for 3rd
  description: string;
}

export interface RoundSubmission {
  id: string;
  teamId: string;
  teamName: string;
  roundNumber: number;
  submittedAt: string;
  score?: number;
  feedback?: string;
  data: {
    // Round 1 quiz score
    quizScore?: number;
    quizAnswers?: Record<string, number>;
    // Round 2 code solution
    codeLanguage?: string;
    codeSnippet?: string;
    repoUrl?: string;
    // Round 3 project submission
    projectTitle?: string;
    projectDescription?: string;
    githubUrl?: string;
    demoUrl?: string;
    videoUrl?: string;
  };
}

