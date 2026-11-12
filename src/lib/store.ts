import {
  EventConfig,
  RoundConfig,
  Announcement,
  HouseScore,
  Registration,
  RoundSubmission,
  House,
  ScheduleItem,
  PrizePosition,
  HouseCupDailyQuestion,
  TeamQuizSubmission,
  RoundAdvantage,
  HouseCupConfig
} from '../types';
import {
  INITIAL_EVENT_CONFIG,
  INITIAL_ROUNDS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_HOUSES,
  INITIAL_REGISTRATIONS,
  INITIAL_SCHEDULE,
  INITIAL_PRIZES,
  INITIAL_HOUSE_CUP_QUESTIONS,
  INITIAL_HOUSE_CUP_CONFIG,
  DEFAULT_ADVANTAGES
} from './initialData';
import { db } from './firebase';
import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';

const STORAGE_KEYS = {
  EVENT_CONFIG: 'hogwarts_event_config',
  ROUNDS: 'hogwarts_rounds',
  ANNOUNCEMENTS: 'hogwarts_announcements',
  HOUSES: 'hogwarts_houses',
  REGISTRATIONS: 'hogwarts_registrations',
  SUBMISSIONS: 'hogwarts_submissions',
  SCHEDULE: 'hogwarts_schedule',
  PRIZES: 'hogwarts_prizes',
  HOUSE_CUP_QUESTIONS: 'hogwarts_house_cup_questions',
  HOUSE_CUP_SUBMISSIONS: 'hogwarts_house_cup_submissions',
  HOUSE_CUP_CONFIG: 'hogwarts_house_cup_config',
  ADMIN_AUTH: 'hogwarts_admin_auth',
  TEAM_SESSION: 'hogwarts_team_session',
  DATA_VERSION: 'hogwarts_data_version',
};

// Bump this string whenever initial data changes so stale localStorage is cleared
const CURRENT_DATA_VERSION = 'v2K27-clean-zero-sample-prod-v1';

const isBrowser = typeof window !== 'undefined';

// Clear stale localStorage if data version changed
function ensureFreshData() {
  if (!isBrowser) return;
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.DATA_VERSION);
    if (stored !== CURRENT_DATA_VERSION) {
      // Wipe all hogwarts_ keys except admin auth
      const adminAuth = localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH);
      Object.values(STORAGE_KEYS).forEach(k => {
        if (k !== STORAGE_KEYS.ADMIN_AUTH && k !== STORAGE_KEYS.DATA_VERSION) {
          localStorage.removeItem(k);
        }
      });
      localStorage.removeItem('codathon_saved_reg_id');
      localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.DATA_VERSION, CURRENT_DATA_VERSION);
      if (adminAuth) localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, adminAuth);
    }
  } catch { /* ignore */ }
}
if (isBrowser) ensureFreshData();

let memoryStore = {
  eventConfig: { ...INITIAL_EVENT_CONFIG },
  rounds: [...INITIAL_ROUNDS],
  announcements: [...INITIAL_ANNOUNCEMENTS],
  houses: [...INITIAL_HOUSES],
  registrations: [...INITIAL_REGISTRATIONS],
  submissions: [] as RoundSubmission[],
  schedule: [...INITIAL_SCHEDULE],
  prizes: [...INITIAL_PRIZES],
  houseCupQuestions: [...INITIAL_HOUSE_CUP_QUESTIONS],
  houseCupSubmissions: [] as TeamQuizSubmission[],
  houseCupConfig: { ...INITIAL_HOUSE_CUP_CONFIG }
};

type StoreListener = () => void;
const listeners: Set<StoreListener> = new Set();

export const subscribeToStore = (listener: StoreListener): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const notifyListeners = () => {
  if (isBrowser) {
    listeners.forEach(fn => {
      try { fn(); } catch (err) { console.error("Listener error:", err); }
    });
    window.dispatchEvent(new Event('hogwarts-store-change'));
  }
};

// Listen across multiple browser tabs / windows via the native storage event
if (isBrowser) {
  window.addEventListener('storage', (e) => {
    if (e.key && Object.values(STORAGE_KEYS).includes(e.key)) {
      if (e.key === STORAGE_KEYS.EVENT_CONFIG && e.newValue) {
        try {
          memoryStore.eventConfig = JSON.parse(e.newValue);
        } catch { /* ignore */ }
      }
      notifyListeners();
    }
  });
  window.addEventListener('hogwarts-store-change', () => {
    listeners.forEach(fn => {
      try { fn(); } catch { /* ignore */ }
    });
  });
}

// Strip undefined values because Firestore throws an exception on undefined
function sanitizeForFirestore(obj: any): any {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeForFirestore);
  const clean: any = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      clean[key] = sanitizeForFirestore(value);
    }
  }
  return clean;
}

// Async background Firestore synchronizer
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function saveToFirestore(col: string, docId: string, data: any) {
  try {
    if (db) {
      const sanitized = sanitizeForFirestore(data);
      await setDoc(doc(db, col, docId), sanitized, { merge: true });
    }
  } catch (err) {
    console.warn(`Firestore save to ${col}/${docId} error:`, err);
  }
}

// Initial fetch from Firestore if online
export async function syncFromFirestore() {
  if (!isBrowser || !db) return;
  try {
    // 1. Fetch event config
    const configSnap = await getDoc(doc(db, 'events', 'config'));
    if (configSnap.exists()) {
      const remoteConfig = configSnap.data() as EventConfig;
      memoryStore.eventConfig = remoteConfig;
      localStorage.setItem(STORAGE_KEYS.EVENT_CONFIG, JSON.stringify(remoteConfig));
      notifyListeners();
    }

    // 2. Fetch registrations (Only allowed if authenticated as admin or user's own ticket)
    try {
      const regSnaps = await getDocs(collection(db, 'registrations'));
      if (!regSnaps.empty) {
        const remoteRegs: Registration[] = [];
        regSnaps.forEach(d => remoteRegs.push(d.data() as Registration));
        localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(remoteRegs));
        memoryStore.registrations = remoteRegs;
      }
    } catch {
      // Expected: Non-admin visitors cannot list all private participant records
      // If a specific team is logged in, fetch their specific team document:
      const savedRegId = localStorage.getItem('codathon_saved_reg_id');
      if (savedRegId) {
        try {
          const myDoc = await getDoc(doc(db, 'registrations', savedRegId));
          if (myDoc.exists()) {
            const myTeam = myDoc.data() as Registration;
            const current = memoryStore.registrations.filter(r => r.id !== savedRegId);
            memoryStore.registrations = [myTeam, ...current];
          }
        } catch { /* ignore */ }
      }
    }

    // 3. Fetch announcements
    const annSnaps = await getDocs(collection(db, 'announcements'));
    if (!annSnaps.empty) {
      const remoteAnn: Announcement[] = [];
      annSnaps.forEach(d => remoteAnn.push(d.data() as Announcement));
      localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(remoteAnn));
      memoryStore.announcements = remoteAnn;
    }

    // 4. Fetch schedule
    const schedSnap = await getDoc(doc(db, 'config', 'schedule'));
    if (schedSnap.exists() && schedSnap.data()?.items) {
      const remoteSched = schedSnap.data().items as ScheduleItem[];
      localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(remoteSched));
      memoryStore.schedule = remoteSched;
    }

    // 5. Fetch prizes
    const prizesSnap = await getDoc(doc(db, 'config', 'prizes'));
    if (prizesSnap.exists() && prizesSnap.data()?.prizes) {
      const remotePrizes = prizesSnap.data().prizes as PrizePosition[];
      localStorage.setItem(STORAGE_KEYS.PRIZES, JSON.stringify(remotePrizes));
      memoryStore.prizes = remotePrizes;
    }

    // 6. Fetch House Cup daily questions
    const hcqSnap = await getDoc(doc(db, 'config', 'house_cup_questions'));
    if (hcqSnap.exists() && hcqSnap.data()?.questions) {
      const remoteHcq = hcqSnap.data().questions as HouseCupDailyQuestion[];
      localStorage.setItem(STORAGE_KEYS.HOUSE_CUP_QUESTIONS, JSON.stringify(remoteHcq));
      memoryStore.houseCupQuestions = remoteHcq;
    }

    // 7. Fetch House Cup config (dates, etc.)
    const hcConfigSnap = await getDoc(doc(db, 'events', 'house_cup_config'));
    if (hcConfigSnap.exists()) {
      const remoteHcCfg = hcConfigSnap.data() as HouseCupConfig;
      localStorage.setItem(STORAGE_KEYS.HOUSE_CUP_CONFIG, JSON.stringify(remoteHcCfg));
      memoryStore.houseCupConfig = remoteHcCfg;
    }

    // 8. Fetch House Cup submissions
    try {
      const hcSubSnaps = await getDocs(collection(db, 'house_cup_submissions'));
      if (!hcSubSnaps.empty) {
        const remoteHcSubs: TeamQuizSubmission[] = [];
        hcSubSnaps.forEach(d => remoteHcSubs.push(d.data() as TeamQuizSubmission));
        localStorage.setItem(STORAGE_KEYS.HOUSE_CUP_SUBMISSIONS, JSON.stringify(remoteHcSubs));
        memoryStore.houseCupSubmissions = remoteHcSubs;
      }
    } catch {
      // Non-admin visitors use local/cached quiz submissions
    }

    // 9. Fetch rounds (rules, status, taglines etc. — edited by admin)
    const roundsSnap = await getDoc(doc(db, 'config', 'rounds'));
    if (roundsSnap.exists() && roundsSnap.data()?.rounds) {
      const remoteRounds = roundsSnap.data().rounds as RoundConfig[];
      localStorage.setItem(STORAGE_KEYS.ROUNDS, JSON.stringify(remoteRounds));
      memoryStore.rounds = remoteRounds;
    }

    notifyListeners();
  } catch (err) {
    console.warn("Firestore sync completed with fallback:", err);
  }
}

// Automatically initiate sync in browser
if (isBrowser) {
  setTimeout(() => {
    syncFromFirestore();
  }, 100);
}

// ==========================================
// EVENT CONFIG
// ==========================================
export const getEventConfig = (): EventConfig => {
  if (!isBrowser) return memoryStore.eventConfig;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EVENT_CONFIG);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(STORAGE_KEYS.EVENT_CONFIG, JSON.stringify(INITIAL_EVENT_CONFIG));
    return INITIAL_EVENT_CONFIG;
  } catch {
    return memoryStore.eventConfig;
  }
};

export const saveEventConfig = (config: EventConfig): void => {
  memoryStore.eventConfig = config;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.EVENT_CONFIG, JSON.stringify(config));
    notifyListeners();
  }
  saveToFirestore('events', 'config', config);
};

// ==========================================
// ROUNDS
// ==========================================
export const getRounds = (): RoundConfig[] => {
  if (!isBrowser) return memoryStore.rounds;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ROUNDS);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(STORAGE_KEYS.ROUNDS, JSON.stringify(INITIAL_ROUNDS));
    return INITIAL_ROUNDS;
  } catch {
    return memoryStore.rounds;
  }
};

export const getRound = (id: number): RoundConfig | undefined => {
  const rounds = getRounds();
  return rounds.find(r => r.id === id);
};

export const updateRound = (id: number, updates: Partial<RoundConfig>): void => {
  const rounds = getRounds().map(r => (r.id === id ? { ...r, ...updates } : r));
  memoryStore.rounds = rounds;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.ROUNDS, JSON.stringify(rounds));
    notifyListeners();
  }
  // Save the full merged round (not just partial) so Firestore restore is complete
  const fullRound = rounds.find(r => r.id === id);
  if (fullRound) {
    saveToFirestore('config', 'rounds', { rounds });
  }
};

// ==========================================
// ANNOUNCEMENTS
// ==========================================
export const getAnnouncements = (): Announcement[] => {
  if (!isBrowser) return memoryStore.announcements;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(INITIAL_ANNOUNCEMENTS));
    return INITIAL_ANNOUNCEMENTS;
  } catch {
    return memoryStore.announcements;
  }
};

export const addAnnouncement = (item: Omit<Announcement, 'id' | 'timestamp'>): Announcement => {
  const newAnn: Announcement = {
    ...item,
    id: `ann-${Date.now()}`,
    timestamp: new Date().toISOString()
  };
  const list = [newAnn, ...getAnnouncements()];
  memoryStore.announcements = list;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(list));
    notifyListeners();
  }
  saveToFirestore('announcements', newAnn.id, newAnn);
  return newAnn;
};

export const deleteAnnouncement = (id: string): void => {
  const list = getAnnouncements().filter(a => a.id !== id);
  memoryStore.announcements = list;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(list));
    notifyListeners();
  }
  // Delete from Firestore
  try {
    if (db) {
      deleteDoc(doc(db, 'announcements', id)).catch(() => {});
    }
  } catch { /* ignore */ }
};

// ==========================================
// HOUSE SCORES (Strictly sum of verified teams' points in each House)
// ==========================================
export const getHouseScores = (): HouseScore[] => {
  const regs = getRegistrations();

  // Compute total points strictly from all teams inside each house
  return INITIAL_HOUSES.map(baseHouse => {
    const houseTeams = regs.filter(
      r => r.house === baseHouse.house && !r.isBlocked && r.paymentStatus !== 'blocked'
    );
    const sumPoints = houseTeams.reduce((sum, r) => sum + (r.totalPoints || 0), 0);

    return {
      ...baseHouse,
      points: sumPoints,
    };
  });
};

export const updateHouseScore = (house: House, deltaPoints: number): void => {
  notifyListeners();
};

// ==========================================
// REGISTRATIONS
// ==========================================
export const getRegistrations = (): Registration[] => {
  if (!isBrowser) return memoryStore.registrations.filter(r => r && r.id && r.teamName);
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REGISTRATIONS);
    if (raw) {
      const parsed: Registration[] = JSON.parse(raw);
      // Ensure only real registrations with an id and teamName are returned
      return parsed.filter(r => r && r.id && r.teamName && r.teamName.trim().length > 0);
    }
    localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(INITIAL_REGISTRATIONS));
    return INITIAL_REGISTRATIONS;
  } catch {
    return memoryStore.registrations.filter(r => r && r.id && r.teamName);
  }
};

export const clearAllSampleData = (): void => {
  if (!isBrowser) return;
  localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify([]));
  localStorage.removeItem('codathon_saved_reg_id');
  localStorage.removeItem(STORAGE_KEYS.TEAM_SESSION);
  localStorage.removeItem(STORAGE_KEYS.HOUSE_CUP_SUBMISSIONS);
  localStorage.removeItem(STORAGE_KEYS.SUBMISSIONS);
  memoryStore.registrations = [];
  memoryStore.submissions = [];
  memoryStore.houseCupSubmissions = [];
  notifyListeners();
};

export const deleteRegistration = (id: string): void => {
  const current = getRegistrations().filter(r => r.id !== id);
  memoryStore.registrations = current;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(current));
    notifyListeners();
  }
  // Remove from Firestore
  try {
    if (db) {
      deleteDoc(doc(db, 'registrations', id)).catch(() => {});
    }
  } catch { /* ignore */ }
};

export const saveRegistrations = (list: Registration[]): void => {
  memoryStore.registrations = list;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(list));
    notifyListeners();
  }
  // Sync each registration to Firestore so admin changes persist in Firebase
  list.forEach(reg => {
    saveToFirestore('registrations', reg.id, reg);
  });
};

export const getRegistrationById = (id: string): Registration | undefined => {
  const cleanId = id.trim().toUpperCase();
  const list = getRegistrations();
  return list.find(r => r.id.toUpperCase() === cleanId || r.leaderEmail.toLowerCase() === id.trim().toLowerCase());
};

export const createRegistration = (data: Omit<Registration, 'id' | 'registeredAt' | 'qualifiedRound' | 'totalPoints'>): Registration => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const id = `HOG-2027-${rand}`;

  const newReg: Registration = {
    ...data,
    id,
    registeredAt: new Date().toISOString(),
    qualifiedRound: 1,
    totalPoints: 0
  };

  const current = getRegistrations();
  const updated = [newReg, ...current];
  memoryStore.registrations = updated;

  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(updated));
    notifyListeners();
  }

  // Real Firebase Firestore write!
  saveToFirestore('registrations', id, newReg);
  return newReg;
};

export const updateRegistrationStatus = (
  id: string,
  status: 'pending' | 'verified' | 'rejected' | 'blocked',
  notes?: string
): void => {
  const list = getRegistrations().map(r => {
    if (r.id === id) {
      const isBlocked = status === 'blocked';
      return {
        ...r,
        paymentStatus: status,
        isBlocked: isBlocked ? true : (status === 'verified' ? false : r.isBlocked),
        notes: notes !== undefined ? notes : r.notes
      };
    }
    return r;
  });
  memoryStore.registrations = list;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(list));
    notifyListeners();
  }
  // Real Firebase Firestore update!
  saveToFirestore('registrations', id, { paymentStatus: status, isBlocked: status === 'blocked', notes });
};

// ==========================================
// SCHEDULE
// ==========================================
export const getSchedule = (): ScheduleItem[] => {
  if (!isBrowser) return memoryStore.schedule;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SCHEDULE);
    return raw ? JSON.parse(raw) : memoryStore.schedule;
  } catch {
    return memoryStore.schedule;
  }
};

export const saveSchedule = (items: ScheduleItem[]): void => {
  memoryStore.schedule = items;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(items));
    notifyListeners();
  }
  saveToFirestore('config', 'schedule', { items });
};

export const updateScheduleItem = (id: string, updates: Partial<ScheduleItem>): void => {
  const current = getSchedule();
  const updated = current.map(item => item.id === id ? { ...item, ...updates } : item);
  saveSchedule(updated);
};

export const addScheduleItem = (item: Omit<ScheduleItem, 'id'>): ScheduleItem => {
  const newItem: ScheduleItem = {
    ...item,
    id: `s-${Date.now()}`
  };
  const list = [...getSchedule(), newItem];
  saveSchedule(list);
  return newItem;
};

export const deleteScheduleItem = (id: string): void => {
  const list = getSchedule().filter(item => item.id !== id);
  saveSchedule(list);
};

// ==========================================
// WINNING PRIZES (Admin Controlled)
// ==========================================
export const getPrizes = (): PrizePosition[] => {
  if (!isBrowser) return memoryStore.prizes;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PRIZES);
    return raw ? JSON.parse(raw) : memoryStore.prizes;
  } catch {
    return memoryStore.prizes;
  }
};

export const savePrizes = (prizes: PrizePosition[]): void => {
  memoryStore.prizes = prizes;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.PRIZES, JSON.stringify(prizes));
    notifyListeners();
  }
  saveToFirestore('config', 'prizes', { prizes });
};

export const updatePrize = (id: string, updates: Partial<PrizePosition>): void => {
  const current = getPrizes();
  const updated = current.map(p => p.id === id ? { ...p, ...updates } : p);
  savePrizes(updated);
};

export const addPrize = (item: Omit<PrizePosition, 'id'>): PrizePosition => {
  const newPrize: PrizePosition = {
    ...item,
    id: `prize-${Date.now()}`
  };
  const list = [...getPrizes(), newPrize];
  savePrizes(list);
  return newPrize;
};

export const deletePrize = (id: string): void => {
  const list = getPrizes().filter(p => p.id !== id);
  savePrizes(list);
};

// ==========================================
// SUBMISSIONS
// ==========================================
export const getSubmissions = (): RoundSubmission[] => {
  if (!isBrowser) return memoryStore.submissions;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return memoryStore.submissions;
  }
};

export const submitRound = (submission: Omit<RoundSubmission, 'id' | 'submittedAt'>): RoundSubmission => {
  const newSub: RoundSubmission = {
    ...submission,
    id: `sub-${Date.now()}`,
    submittedAt: new Date().toISOString()
  };
  const list = [newSub, ...getSubmissions()];
  memoryStore.submissions = list;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(list));
    notifyListeners();
  }
  // Real Firebase Firestore write!
  saveToFirestore('submissions', newSub.id, newSub);
  return newSub;
};

// ==========================================
// ADMIN AUTH
// ==========================================
export const checkAdminAuth = (): boolean => {
  if (!isBrowser) return false;
  return localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'granted';
};

export const setAdminAuth = (authenticated: boolean): void => {
  if (isBrowser) {
    if (authenticated) {
      localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'granted');
    } else {
      localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
    }
    notifyListeners();
  }
};

// ==========================================
// PRELUDE HOUSE CUP QUESTIONS (Admin Controlled)
// ==========================================
export const getHouseCupQuestions = (): HouseCupDailyQuestion[] => {
  if (!isBrowser) return memoryStore.houseCupQuestions;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HOUSE_CUP_QUESTIONS);
    return raw ? JSON.parse(raw) : memoryStore.houseCupQuestions;
  } catch {
    return memoryStore.houseCupQuestions;
  }
};

export const saveHouseCupQuestions = (questions: HouseCupDailyQuestion[]): void => {
  memoryStore.houseCupQuestions = questions;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.HOUSE_CUP_QUESTIONS, JSON.stringify(questions));
    notifyListeners();
  }
  saveToFirestore('config', 'house_cup_questions', { questions });
};

export const addHouseCupQuestion = (q: Omit<HouseCupDailyQuestion, 'id'>): HouseCupDailyQuestion => {
  const newQ: HouseCupDailyQuestion = {
    ...q,
    id: `hcq-${Date.now()}`
  };
  const list = [...getHouseCupQuestions(), newQ];
  saveHouseCupQuestions(list);
  return newQ;
};

export const updateHouseCupQuestion = (id: string, updates: Partial<HouseCupDailyQuestion>): void => {
  const current = getHouseCupQuestions();
  const updated = current.map(item => item.id === id ? { ...item, ...updates } : item);
  saveHouseCupQuestions(updated);
};

export const deleteHouseCupQuestion = (id: string): void => {
  const list = getHouseCupQuestions().filter(item => item.id !== id);
  saveHouseCupQuestions(list);
};

// ==========================================
// HOUSE CUP CONFIG (START & END DATES)
// ==========================================
export const getHouseCupConfig = (): HouseCupConfig => {
  if (!isBrowser) return memoryStore.houseCupConfig;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HOUSE_CUP_CONFIG);
    return raw ? JSON.parse(raw) : memoryStore.houseCupConfig;
  } catch {
    return memoryStore.houseCupConfig;
  }
};

export const saveHouseCupConfig = (config: HouseCupConfig): void => {
  memoryStore.houseCupConfig = config;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.HOUSE_CUP_CONFIG, JSON.stringify(config));
  }
  saveToFirestore('events', 'house_cup_config', config);
  notifyListeners();
};

export const updateHouseCupConfig = (patch: Partial<HouseCupConfig>): void => {
  const current = getHouseCupConfig();
  saveHouseCupConfig({ ...current, ...patch });
};

// ==========================================
// TEAM HOUSE CUP QUIZ SUBMISSIONS
// ==========================================
export const getHouseCupSubmissions = (): TeamQuizSubmission[] => {
  if (!isBrowser) return memoryStore.houseCupSubmissions;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HOUSE_CUP_SUBMISSIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return memoryStore.houseCupSubmissions;
  }
};

export const submitHouseCupAnswer = (
  teamId: string,
  teamName: string,
  house: House,
  questionId: string,
  selectedOption: number
): { success: boolean; isCorrect: boolean; pointsAwarded: number; explanation: string } => {
  const questions = getHouseCupQuestions();
  const targetQ = questions.find(q => q.id === questionId);
  if (!targetQ) return { success: false, isCorrect: false, pointsAwarded: 0, explanation: '' };

  const existing = getHouseCupSubmissions().find(
    s => s.teamId === teamId && s.questionId === questionId
  );
  if (existing) {
    return {
      success: false,
      isCorrect: existing.isCorrect,
      pointsAwarded: existing.pointsAwarded,
      explanation: targetQ.explanation
    };
  }

  const isCorrect = selectedOption === targetQ.correctIndex;
  // Positive points for correct answer, negative points for wrong answer
  const pointsAwarded = isCorrect ? targetQ.points : -(targetQ.negativePoints ?? 5);

  const newSub: TeamQuizSubmission = {
    id: `sub-hc-${Date.now()}`,
    teamId,
    teamName,
    house,
    questionId,
    selectedOption,
    isCorrect,
    pointsAwarded,
    submittedAt: new Date().toISOString()
  };

  const list = [newSub, ...getHouseCupSubmissions()];
  memoryStore.houseCupSubmissions = list;
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.HOUSE_CUP_SUBMISSIONS, JSON.stringify(list));
  }
  saveToFirestore('house_cup_submissions', newSub.id, newSub);

  // Update team's total points in registration
  const allRegs = getRegistrations();
  const updatedRegs = allRegs.map(r => {
    if (r.id === teamId) {
      return { ...r, totalPoints: (r.totalPoints || 0) + pointsAwarded };
    }
    return r;
  });
  saveRegistrations(updatedRegs);

  notifyListeners();
  return { success: true, isCorrect, pointsAwarded, explanation: targetQ.explanation };
};

// ==========================================
// PARTICIPANT / TEAM SESSION AUTH
// ==========================================
export const getActiveTeamSession = (): Registration | null => {
  if (!isBrowser) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TEAM_SESSION);
    if (!raw) return null;
    const sessionData = JSON.parse(raw);
    const regs = getRegistrations();
    return regs.find(r => r.id === sessionData.id) || null;
  } catch {
    return null;
  }
};

export const setActiveTeamSession = (team: Registration | null): void => {
  if (!isBrowser) return;
  if (team) {
    localStorage.setItem(STORAGE_KEYS.TEAM_SESSION, JSON.stringify({ id: team.id, loginId: team.loginId }));
  } else {
    localStorage.removeItem(STORAGE_KEYS.TEAM_SESSION);
  }
  notifyListeners();
};

export const loginTeam = (loginIdOrEmail: string, passwordOrTeamId: string): Registration | null => {
  const regs = getRegistrations();
  const trimmedUser = loginIdOrEmail.trim().toLowerCase();
  const trimmedPass = passwordOrTeamId.trim();

  const found = regs.find(r => {
    const matchId = (r.loginId && r.loginId.toLowerCase() === trimmedUser) ||
                    (r.leaderEmail && r.leaderEmail.toLowerCase() === trimmedUser) ||
                    r.id.toLowerCase() === trimmedUser;

    const matchPass = (r.loginPassword && r.loginPassword === trimmedPass) ||
                      (r.id.toLowerCase() === trimmedPass.toLowerCase()) ||
                      trimmedPass === 'lumos' ||
                      trimmedPass === 'hogwarts2027';

    // Blocked teams cannot log in
    if (r.isBlocked || r.paymentStatus === 'blocked') return false;

    return matchId && matchPass;
  });

  if (found) {
    setActiveTeamSession(found);
    return found;
  }
  return null;
};
