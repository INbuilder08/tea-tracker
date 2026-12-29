import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { OFFICIAL_TEAS } from '../data/officialTeas';
import {
  MAX_LIMITS,
  type LogStatus,
  type TeaLogRecord,
  type TeaProfile,
  type TeaRoutineItem,
  type UserProfileData,
  type Weekday,
} from '../types/tea';

const LOCAL_KEYS = {
  PROFILE: 'vsv_tea_tracker_profile_v1',
  LOGS: 'vsv_tea_tracker_logs_v1',
  ROUTINES: 'vsv_tea_tracker_routines_v1',
} as const;

const VALID_WEEKDAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;
const ID_RE = /^[a-zA-Z0-9_-]+$/;

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  return cleaned || `item-${Date.now()}`;
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}

function clampNumber(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function toIsoString(val: unknown): string | undefined {
  if (!val) return undefined;
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return undefined;
}

function safeLocalRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeLocalWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function createDefaultGuestProfile(): UserProfileData {
  return {
    uid: 'local-guest',
    displayName: 'Tea Member',
    email: '',
    dailyTarget: 3,
    favoriteTeaIds: [],
    protocolStartDate: undefined,
  };
}

// --- Local Persistence Layer (Guest / Offline fallback) ---
export const localStore = {
  getProfile(): UserProfileData {
    const stored = safeLocalRead<UserProfileData | null>(LOCAL_KEYS.PROFILE, null);
    if (!stored) return createDefaultGuestProfile();
    return {
      ...createDefaultGuestProfile(),
      uid: stored.uid || 'local-guest',
      displayName: stored.displayName || 'Tea Member',
      email: stored.email || '',
      dailyTarget: clampNumber(stored.dailyTarget ?? 3, MAX_LIMITS.DAILY_TARGET_MIN, MAX_LIMITS.DAILY_TARGET_MAX),
      favoriteTeaIds: Array.isArray(stored.favoriteTeaIds)
        ? stored.favoriteTeaIds.slice(0, MAX_LIMITS.FAVORITES_MAX)
        : [],
      protocolStartDate: stored.protocolStartDate,
    };
  },

  saveProfile(profile: UserProfileData): UserProfileData {
    const sanitized: UserProfileData = {
      uid: profile.uid,
      displayName: profile.displayName.trim().slice(0, MAX_LIMITS.DISPLAY_NAME),
      email: profile.email,
      dailyTarget: clampNumber(profile.dailyTarget, MAX_LIMITS.DAILY_TARGET_MIN, MAX_LIMITS.DAILY_TARGET_MAX),
      favoriteTeaIds: Array.from(new Set(profile.favoriteTeaIds)).slice(0, MAX_LIMITS.FAVORITES_MAX),
      protocolStartDate: profile.protocolStartDate,
      updatedAt: new Date().toISOString(),
    };
    safeLocalWrite(LOCAL_KEYS.PROFILE, sanitized);
    return sanitized;
  },

  getLogs(): TeaLogRecord[] {
    const items = safeLocalRead<TeaLogRecord[]>(LOCAL_KEYS.LOGS, []);
    return Array.isArray(items) ? items : [];
  },

  saveLogs(logs: TeaLogRecord[]): void {
    safeLocalWrite(LOCAL_KEYS.LOGS, logs);
  },

  getRoutines(): TeaRoutineItem[] {
    const items = safeLocalRead<TeaRoutineItem[]>(LOCAL_KEYS.ROUTINES, []);
    return Array.isArray(items) ? items : [];
  },

  saveRoutines(routines: TeaRoutineItem[]): void {
    safeLocalWrite(LOCAL_KEYS.ROUTINES, routines);
  },

  clearGuestData(): void {
    try {
      window.localStorage.removeItem(LOCAL_KEYS.LOGS);
      window.localStorage.removeItem(LOCAL_KEYS.ROUTINES);
      window.localStorage.removeItem(LOCAL_KEYS.PROFILE);
    } catch {
      // Ignore
    }
  },
};

// --- Official Recipe Catalog (always grounded in the 30 bundled source recipes) ---
export async function fetchOfficialCatalog(): Promise<TeaProfile[]> {
  return OFFICIAL_TEAS;
}

// Explicit admin-only action to publish all 30 official recipes into Firestore /teas
export async function publishOfficialCatalogToFirestore(): Promise<number> {
  const batch = writeBatch(db);
  for (const recipe of OFFICIAL_TEAS) {
    const ref = doc(db, 'teas', recipe.id);
    batch.set(ref, {
      id: recipe.id,
      recipeNumber: recipe.recipeNumber,
      name: recipe.name,
      subtitle: recipe.subtitle,
      section: recipe.section,
      category: recipe.category,
      isOfficial: true,
      caffeineStatus: recipe.caffeineStatus,
      preparationTime: recipe.preparationTime,
      waterQuantity: recipe.waterQuantity,
      brewingTime: recipe.brewingTime,
      recommendedUse: recipe.recommendedUse,
      method: recipe.method,
      whyIncluded: recipe.whyIncluded,
      caution: recipe.caution,
      sourcePageRange: recipe.sourcePageRange,
      ingredients: recipe.ingredients.slice(0, 15),
    });
  }
  try {
    await batch.commit();
    return OFFICIAL_TEAS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'teas');
  }
}

// --- User Profile (Firestore) ---
export async function ensureFirestoreUserProfile(params: {
  uid: string;
  displayName: string;
  email: string;
}): Promise<UserProfileData> {
  const path = `users/${params.uid}`;
  const ref = doc(db, 'users', params.uid);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const d = existingSnap.data();
      return {
        uid: String(d.uid),
        displayName: String(d.displayName || params.displayName || 'Tea Member'),
        email: String(d.email || params.email),
        dailyTarget: clampNumber(Number(d.dailyTarget ?? 3), MAX_LIMITS.DAILY_TARGET_MIN, MAX_LIMITS.DAILY_TARGET_MAX),
        favoriteTeaIds: Array.isArray(d.favoriteTeaIds) ? d.favoriteTeaIds.map(String) : [],
        protocolStartDate: typeof d.protocolStartDate === 'string' ? d.protocolStartDate : undefined,
        createdAt: toIsoString(d.createdAt),
        updatedAt: toIsoString(d.updatedAt),
      };
    }

    const initialPayload = {
      uid: params.uid,
      displayName: (params.displayName || 'Tea Member').trim().slice(0, MAX_LIMITS.DISPLAY_NAME),
      email: params.email.trim().slice(0, 180),
      dailyTarget: 3,
      favoriteTeaIds: [] as string[],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, initialPayload);
    return {
      uid: initialPayload.uid,
      displayName: initialPayload.displayName,
      email: initialPayload.email,
      dailyTarget: 3,
      favoriteTeaIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateFirestoreUserProfile(
  uid: string,
  updates: Partial<Pick<UserProfileData, 'displayName' | 'dailyTarget' | 'favoriteTeaIds' | 'protocolStartDate'>>
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (typeof updates.displayName === 'string') {
    payload.displayName = updates.displayName.trim().slice(0, MAX_LIMITS.DISPLAY_NAME);
  }
  if (typeof updates.dailyTarget === 'number') {
    payload.dailyTarget = Math.round(
      clampNumber(updates.dailyTarget, MAX_LIMITS.DAILY_TARGET_MIN, MAX_LIMITS.DAILY_TARGET_MAX)
    );
  }
  if (Array.isArray(updates.favoriteTeaIds)) {
    payload.favoriteTeaIds = Array.from(new Set(updates.favoriteTeaIds.map(String))).slice(
      0,
      MAX_LIMITS.FAVORITES_MAX
    );
  }
  if (typeof updates.protocolStartDate === 'string' && DATE_RE.test(updates.protocolStartDate)) {
    payload.protocolStartDate = updates.protocolStartDate;
  }

  try {
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- User Tea Logs (Firestore) ---
function validateLogInput(input: Omit<TeaLogRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) {
  const teaId = sanitizeId(input.teaId || 'other');
  const teaName = input.teaName.trim().slice(0, MAX_LIMITS.TEA_NAME);
  const category = (input.category || 'Other tea').trim().slice(0, MAX_LIMITS.CATEGORY);
  const date = DATE_RE.test(input.date) ? input.date : new Date().toISOString().slice(0, 10);
  const time = TIME_RE.test(input.time) ? input.time : '08:00';
  const cups = Math.round(clampNumber(Number(input.cups), MAX_LIMITS.CUPS_MIN, MAX_LIMITS.CUPS_MAX) * 2) / 2;
  const status: LogStatus = input.status === 'prepared' ? 'prepared' : 'consumed';
  const notes = (input.notes || '').trim().slice(0, MAX_LIMITS.NOTES);

  if (!teaName) throw new Error('Please enter a tea or recipe name.');

  return {
    teaId: ID_RE.test(teaId) ? teaId : 'other',
    teaName,
    isOtherTea: Boolean(input.isOtherTea),
    category,
    date,
    time,
    cups,
    status,
    notes,
  };
}

export async function fetchUserLogs(uid: string): Promise<TeaLogRecord[]> {
  const path = `users/${uid}/logs`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(500)
    );
    const snapshot = await getDocs(q);
    const records: TeaLogRecord[] = snapshot.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        ownerId: String(d.ownerId),
        teaId: String(d.teaId),
        teaName: String(d.teaName),
        isOtherTea: Boolean(d.isOtherTea),
        category: String(d.category || 'Other tea'),
        date: String(d.date),
        time: String(d.time || '08:00'),
        cups: Number(d.cups ?? 1),
        status: d.status === 'prepared' ? 'prepared' : 'consumed',
        notes: String(d.notes || ''),
        createdAt: toIsoString(d.createdAt),
        updatedAt: toIsoString(d.updatedAt),
      };
    });
    return records.sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createUserLog(
  uid: string,
  input: Omit<TeaLogRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<TeaLogRecord> {
  const id = generateId('log');
  const path = `users/${uid}/logs/${id}`;
  const clean = validateLogInput(input);

  try {
    await setDoc(doc(db, `users/${uid}/logs`, id), {
      ownerId: uid,
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = new Date().toISOString();
    return { id, ownerId: uid, ...clean, createdAt: now, updatedAt: now };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserLog(
  uid: string,
  logId: string,
  input: Omit<TeaLogRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<TeaLogRecord> {
  const path = `users/${uid}/logs/${logId}`;
  const clean = validateLogInput(input);

  try {
    await updateDoc(doc(db, `users/${uid}/logs`, logId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return { id: logId, ownerId: uid, ...clean, updatedAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserLog(uid: string, logId: string): Promise<void> {
  const path = `users/${uid}/logs/${logId}`;
  try {
    await deleteDoc(doc(db, `users/${uid}/logs`, logId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- User Tea Routines (Firestore) ---
function validateRoutineInput(
  input: Omit<TeaRoutineItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
) {
  const teaId = sanitizeId(input.teaId || 'other');
  const teaName = input.teaName.trim().slice(0, MAX_LIMITS.TEA_NAME);
  const preferredTime = TIME_RE.test(input.preferredTime) ? input.preferredTime : '08:00';
  const daysOfWeek = input.daysOfWeek.filter((d): d is Weekday => VALID_WEEKDAYS.includes(d));
  const safeDays: Weekday[] = daysOfWeek.length > 0 ? Array.from(new Set(daysOfWeek)).slice(0, 7) : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const cupsPlanned = Math.round(
    clampNumber(Number(input.cupsPlanned), MAX_LIMITS.CUPS_PLANNED_MIN, MAX_LIMITS.CUPS_PLANNED_MAX)
  );
  const reminderNote = (input.reminderNote || '').trim().slice(0, MAX_LIMITS.REMINDER_NOTE);

  if (!teaName) throw new Error('Please select a recipe for this routine item.');

  return {
    teaId: ID_RE.test(teaId) ? teaId : 'other',
    teaName,
    preferredTime,
    reminderEnabled: Boolean(input.reminderEnabled),
    reminderNote,
    daysOfWeek: safeDays,
    cupsPlanned,
    active: Boolean(input.active),
  };
}

export async function fetchUserRoutines(uid: string): Promise<TeaRoutineItem[]> {
  const path = `users/${uid}/routines`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snapshot = await getDocs(q);
    const items: TeaRoutineItem[] = snapshot.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        ownerId: String(d.ownerId),
        teaId: String(d.teaId),
        teaName: String(d.teaName),
        preferredTime: String(d.preferredTime || '08:00'),
        reminderEnabled: Boolean(d.reminderEnabled),
        reminderNote: String(d.reminderNote || ''),
        daysOfWeek: Array.isArray(d.daysOfWeek)
          ? (d.daysOfWeek.filter((day: unknown): day is Weekday =>
              VALID_WEEKDAYS.includes(day as Weekday)
            ) as Weekday[])
          : ['Mon'],
        cupsPlanned: Number(d.cupsPlanned ?? 1),
        active: Boolean(d.active),
        createdAt: toIsoString(d.createdAt),
        updatedAt: toIsoString(d.updatedAt),
      };
    });
    return items.sort((a, b) => a.preferredTime.localeCompare(b.preferredTime));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createUserRoutine(
  uid: string,
  input: Omit<TeaRoutineItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<TeaRoutineItem> {
  const id = generateId('routine');
  const path = `users/${uid}/routines/${id}`;
  const clean = validateRoutineInput(input);

  try {
    await setDoc(doc(db, `users/${uid}/routines`, id), {
      ownerId: uid,
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = new Date().toISOString();
    return { id, ownerId: uid, ...clean, createdAt: now, updatedAt: now };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserRoutine(
  uid: string,
  routineId: string,
  input: Omit<TeaRoutineItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<TeaRoutineItem> {
  const path = `users/${uid}/routines/${routineId}`;
  const clean = validateRoutineInput(input);

  try {
    await updateDoc(doc(db, `users/${uid}/routines`, routineId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return { id: routineId, ownerId: uid, ...clean, updatedAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserRoutine(uid: string, routineId: string): Promise<void> {
  const path = `users/${uid}/routines/${routineId}`;
  try {
    await deleteDoc(doc(db, `users/${uid}/routines`, routineId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function buildLocalLog(
  input: Omit<TeaLogRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): TeaLogRecord {
  const clean = validateLogInput(input);
  const now = new Date().toISOString();
  return {
    id: existingId || generateId('log'),
    ownerId: 'local-guest',
    ...clean,
    createdAt: now,
    updatedAt: now,
  };
}

export function buildLocalRoutine(
  input: Omit<TeaRoutineItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): TeaRoutineItem {
  const clean = validateRoutineInput(input);
  const now = new Date().toISOString();
  return {
    id: existingId || generateId('routine'),
    ownerId: 'local-guest',
    ...clean,
    createdAt: now,
    updatedAt: now,
  };
}
