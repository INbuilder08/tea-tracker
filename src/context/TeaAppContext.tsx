import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider, isQuotaError, testConnection } from '../services/firebase';
import {
  buildLocalLog,
  buildLocalRoutine,
  createDefaultGuestProfile,
  createUserLog,
  createUserRoutine,
  deleteUserLog,
  deleteUserRoutine,
  ensureFirestoreUserProfile,
  fetchUserLogs,
  fetchUserRoutines,
  localStore,
  publishOfficialCatalogToFirestore,
  updateFirestoreUserProfile,
  updateUserLog,
  updateUserRoutine,
} from '../services/teaDataService';
import { OFFICIAL_TEAS } from '../data/officialTeas';
import {
  MAX_LIMITS,
  type TeaLogRecord,
  type TeaProfile,
  type TeaRoutineItem,
  type UserProfileData,
} from '../types/tea';

interface NoticeState {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface TeaAppContextValue {
  authReady: boolean;
  user: User | null;
  isGuest: boolean;
  isAdmin: boolean;
  dataLoading: boolean;
  syncError: string | null;
  notice: NoticeState | null;
  dismissNotice: () => void;
  showNotice: (message: string, tone?: 'success' | 'info' | 'error') => void;

  teas: TeaProfile[];
  profile: UserProfileData;
  logs: TeaLogRecord[];
  routines: TeaRoutineItem[];

  guestLogsPendingImport: number;
  importGuestLogsToAccount: () => Promise<void>;

  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;

  toggleFavorite: (teaId: string) => Promise<void>;
  updateDailyTarget: (target: number) => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  updateProtocolStartDate: (date: string) => Promise<void>;

  saveLog: (
    input: Omit<TeaLogRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<TeaLogRecord | null>;
  removeLog: (logId: string) => Promise<void>;

  saveRoutine: (
    input: Omit<TeaRoutineItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<TeaRoutineItem | null>;
  removeRoutine: (routineId: string) => Promise<void>;

  publishCatalog: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const TeaAppContext = createContext<TeaAppContextValue | null>(null);

const ADMIN_EMAIL = 'insolutionontime@gmail.com';

export function TeaAppProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const [teas] = useState<TeaProfile[]>(OFFICIAL_TEAS);
  const [profile, setProfile] = useState<UserProfileData>(() => createDefaultGuestProfile());
  const [logs, setLogs] = useState<TeaLogRecord[]>([]);
  const [routines, setRoutines] = useState<TeaRoutineItem[]>([]);
  const [guestLogsPendingImport, setGuestLogsPendingImport] = useState(0);

  const showNotice = useCallback((message: string, tone: 'success' | 'info' | 'error' = 'success') => {
    setNotice({ id: Date.now(), message, tone });
  }, []);

  const dismissNotice = useCallback(() => setNotice(null), []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => {
      setNotice((prev) => (prev?.id === notice.id ? null : prev));
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    void testConnection();
  }, []);

  const loadGuestState = useCallback(() => {
    const guestProfile = localStore.getProfile();
    const guestLogs = localStore.getLogs().sort((a, b) =>
      `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)
    );
    const guestRoutines = localStore.getRoutines().sort((a, b) =>
      a.preferredTime.localeCompare(b.preferredTime)
    );
    setProfile(guestProfile);
    setLogs(guestLogs);
    setRoutines(guestRoutines);
    setGuestLogsPendingImport(0);
    setSyncError(null);
  }, []);

  const loadAccountState = useCallback(async (firebaseUser: User) => {
    setDataLoading(true);
    setSyncError(null);
    try {
      const accountProfile = await ensureFirestoreUserProfile({
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName || 'Tea Member',
        email: firebaseUser.email || '',
      });
      const [accountLogs, accountRoutines] = await Promise.all([
        fetchUserLogs(firebaseUser.uid),
        fetchUserRoutines(firebaseUser.uid),
      ]);
      setProfile(accountProfile);
      setLogs(accountLogs);
      setRoutines(accountRoutines);

      const localGuestLogs = localStore.getLogs();
      setGuestLogsPendingImport(localGuestLogs.length);
    } catch (error) {
      if (isQuotaError(error)) {
        setSyncError('Daily database quota reached. Changes will resume after midnight Pacific time.');
      } else {
        setSyncError('Could not load your synced account records right now. Please try again.');
      }
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void loadAccountState(firebaseUser);
      } else {
        loadGuestState();
      }
    });
    return unsubscribe;
  }, [loadAccountState, loadGuestState]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showNotice('Signed in and connected to your personal tracker.');
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') return;
      showNotice('Could not complete Google sign-in. Please try again.', 'error');
    }
  }, [showNotice]);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      showNotice('Signed out. Viewing local browser storage.', 'info');
    } catch {
      showNotice('Could not sign out right now.', 'error');
    }
  }, [showNotice]);

  const importGuestLogsToAccount = useCallback(async () => {
    if (!user) return;
    const guestLogs = localStore.getLogs();
    const guestRoutines = localStore.getRoutines();
    const guestProfile = localStore.getProfile();
    if (guestLogs.length === 0 && guestRoutines.length === 0) {
      setGuestLogsPendingImport(0);
      return;
    }

    setDataLoading(true);
    try {
      for (const log of guestLogs.slice(0, 50)) {
        await createUserLog(user.uid, {
          teaId: log.teaId,
          teaName: log.teaName,
          isOtherTea: log.isOtherTea,
          category: log.category,
          date: log.date,
          time: log.time,
          cups: log.cups,
          status: log.status,
          notes: log.notes,
        });
      }
      for (const routine of guestRoutines.slice(0, 20)) {
        await createUserRoutine(user.uid, {
          teaId: routine.teaId,
          teaName: routine.teaName,
          preferredTime: routine.preferredTime,
          reminderEnabled: routine.reminderEnabled,
          reminderNote: routine.reminderNote,
          daysOfWeek: routine.daysOfWeek,
          cupsPlanned: routine.cupsPlanned,
          active: routine.active,
        });
      }
      if (guestProfile.favoriteTeaIds.length > 0) {
        const mergedFavs = Array.from(
          new Set([...profile.favoriteTeaIds, ...guestProfile.favoriteTeaIds])
        ).slice(0, MAX_LIMITS.FAVORITES_MAX);
        await updateFirestoreUserProfile(user.uid, { favoriteTeaIds: mergedFavs });
      }
      localStore.clearGuestData();
      setGuestLogsPendingImport(0);
      await loadAccountState(user);
      showNotice('Local entries have been synced to your account.');
    } catch {
      showNotice('Could not finish syncing local entries.', 'error');
    } finally {
      setDataLoading(false);
    }
  }, [loadAccountState, profile.favoriteTeaIds, showNotice, user]);

  const toggleFavorite = useCallback(
    async (teaId: string) => {
      const exists = profile.favoriteTeaIds.includes(teaId);
      const nextFavs = exists
        ? profile.favoriteTeaIds.filter((id) => id !== teaId)
        : [...profile.favoriteTeaIds, teaId].slice(0, MAX_LIMITS.FAVORITES_MAX);

      const previous = profile;
      const updated = { ...profile, favoriteTeaIds: nextFavs };
      setProfile(updated);

      if (user) {
        try {
          await updateFirestoreUserProfile(user.uid, { favoriteTeaIds: nextFavs });
        } catch {
          setProfile(previous);
          showNotice('Could not update favourites right now.', 'error');
          return;
        }
      } else {
        localStore.saveProfile(updated);
      }
      showNotice(exists ? 'Removed from favourites.' : 'Saved to favourites.', 'info');
    },
    [profile, showNotice, user]
  );

  const updateDailyTarget = useCallback(
    async (target: number) => {
      const safeTarget = Math.min(20, Math.max(1, Math.round(target)));
      const previous = profile;
      const updated = { ...profile, dailyTarget: safeTarget };
      setProfile(updated);

      if (user) {
        try {
          await updateFirestoreUserProfile(user.uid, { dailyTarget: safeTarget });
        } catch {
          setProfile(previous);
          showNotice('Could not update your daily target.', 'error');
          return;
        }
      } else {
        localStore.saveProfile(updated);
      }
      showNotice(`Daily target updated to ${safeTarget} ${safeTarget === 1 ? 'cup' : 'cups'}.`);
    },
    [profile, showNotice, user]
  );

  const updateDisplayName = useCallback(
    async (name: string) => {
      const trimmed = name.trim().slice(0, MAX_LIMITS.DISPLAY_NAME) || 'Tea Member';
      const previous = profile;
      const updated = { ...profile, displayName: trimmed };
      setProfile(updated);

      if (user) {
        try {
          await updateFirestoreUserProfile(user.uid, { displayName: trimmed });
        } catch {
          setProfile(previous);
          showNotice('Could not save your name.', 'error');
          return;
        }
      } else {
        localStore.saveProfile(updated);
      }
      showNotice('Profile name updated.');
    },
    [profile, showNotice, user]
  );

  const updateProtocolStartDate = useCallback(
    async (date: string) => {
      const previous = profile;
      const updated = { ...profile, protocolStartDate: date };
      setProfile(updated);

      if (user) {
        try {
          await updateFirestoreUserProfile(user.uid, { protocolStartDate: date });
        } catch {
          setProfile(previous);
          showNotice('Could not save start date.', 'error');
          return;
        }
      } else {
        localStore.saveProfile(updated);
      }
      showNotice('Protocol start date saved.');
    },
    [profile, showNotice, user]
  );

  const saveLog = useCallback(
    async (
      input: Omit<TeaLogRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ): Promise<TeaLogRecord | null> => {
      try {
        let saved: TeaLogRecord;
        if (user) {
          saved = existingId
            ? await updateUserLog(user.uid, existingId, input)
            : await createUserLog(user.uid, input);
        } else {
          saved = buildLocalLog(input, existingId);
        }

        setLogs((prev) => {
          const next = existingId
            ? prev.map((item) => (item.id === existingId ? saved : item))
            : [saved, ...prev];
          const sorted = next.sort((a, b) =>
            `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)
          );
          if (!user) {
            localStore.saveLogs(sorted);
          }
          return sorted;
        });

        showNotice(
          existingId
            ? 'Record updated.'
            : saved.status === 'consumed'
              ? `Recorded ${saved.cups} ${saved.cups === 1 ? 'cup' : 'cups'} of ${saved.teaName}.`
              : `Logged ${saved.teaName} as prepared.`
        );
        return saved;
      } catch (error) {
        showNotice(
          isQuotaError(error)
            ? 'Daily database quota reached. Please try again after midnight Pacific time.'
            : 'Could not save this record. Please check your entries.',
          'error'
        );
        return null;
      }
    },
    [showNotice, user]
  );

  const removeLog = useCallback(
    async (logId: string) => {
      const previous = logs;
      const next = logs.filter((item) => item.id !== logId);
      setLogs(next);

      if (user) {
        try {
          await deleteUserLog(user.uid, logId);
        } catch {
          setLogs(previous);
          showNotice('Could not delete record.', 'error');
          return;
        }
      } else {
        localStore.saveLogs(next);
      }
      showNotice('Record deleted.', 'info');
    },
    [logs, showNotice, user]
  );

  const saveRoutine = useCallback(
    async (
      input: Omit<TeaRoutineItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ): Promise<TeaRoutineItem | null> => {
      try {
        let saved: TeaRoutineItem;
        if (user) {
          saved = existingId
            ? await updateUserRoutine(user.uid, existingId, input)
            : await createUserRoutine(user.uid, input);
        } else {
          saved = buildLocalRoutine(input, existingId);
        }

        setRoutines((prev) => {
          const next = existingId
            ? prev.map((item) => (item.id === existingId ? saved : item))
            : [...prev, saved];
          const sorted = next.sort((a, b) => a.preferredTime.localeCompare(b.preferredTime));
          if (!user) {
            localStore.saveRoutines(sorted);
          }
          return sorted;
        });

        showNotice(existingId ? 'Routine updated.' : 'Added to your personal routine.');
        return saved;
      } catch {
        showNotice('Could not save this routine item.', 'error');
        return null;
      }
    },
    [showNotice, user]
  );

  const removeRoutine = useCallback(
    async (routineId: string) => {
      const previous = routines;
      const next = routines.filter((item) => item.id !== routineId);
      setRoutines(next);

      if (user) {
        try {
          await deleteUserRoutine(user.uid, routineId);
        } catch {
          setRoutines(previous);
          showNotice('Could not remove routine item.', 'error');
          return;
        }
      } else {
        localStore.saveRoutines(next);
      }
      showNotice('Routine item removed.', 'info');
    },
    [routines, showNotice, user]
  );

  const publishCatalog = useCallback(async () => {
    try {
      const count = await publishOfficialCatalogToFirestore();
      showNotice(`Published all ${count} official protocol recipes to Firestore.`);
    } catch {
      showNotice('Only verified administrators can publish the official catalog.', 'error');
    }
  }, [showNotice]);

  const refreshData = useCallback(async () => {
    if (user) {
      await loadAccountState(user);
    } else {
      loadGuestState();
    }
  }, [loadAccountState, loadGuestState, user]);

  const isAdmin = Boolean(user?.emailVerified && user?.email === ADMIN_EMAIL);

  const value = useMemo<TeaAppContextValue>(
    () => ({
      authReady,
      user,
      isGuest: !user,
      isAdmin,
      dataLoading,
      syncError,
      notice,
      dismissNotice,
      showNotice,
      teas,
      profile,
      logs,
      routines,
      guestLogsPendingImport,
      importGuestLogsToAccount,
      signInWithGoogle,
      signOutUser,
      toggleFavorite,
      updateDailyTarget,
      updateDisplayName,
      updateProtocolStartDate,
      saveLog,
      removeLog,
      saveRoutine,
      removeRoutine,
      publishCatalog,
      refreshData,
    }),
    [
      authReady,
      dataLoading,
      dismissNotice,
      guestLogsPendingImport,
      importGuestLogsToAccount,
      isAdmin,
      logs,
      notice,
      profile,
      publishCatalog,
      refreshData,
      removeLog,
      removeRoutine,
      routines,
      saveLog,
      saveRoutine,
      showNotice,
      signInWithGoogle,
      signOutUser,
      syncError,
      teas,
      toggleFavorite,
      updateDailyTarget,
      updateDisplayName,
      updateProtocolStartDate,
      user,
    ]
  );

  return <TeaAppContext.Provider value={value}>{children}</TeaAppContext.Provider>;
}

export function useTeaApp(): TeaAppContextValue {
  const ctx = useContext(TeaAppContext);
  if (!ctx) throw new Error('useTeaApp must be used inside TeaAppProvider');
  return ctx;
}
