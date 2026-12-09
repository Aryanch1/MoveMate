import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { fetchPlan } from './ai';
import { firebaseConfigured } from './config';
import { seedBoxes, seedMove, seedTasks } from './data';
import { buildDemoPlan } from './demoPlan';
import {
  auth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from './firebase';
import { signInWithGoogle } from './google';
import { isoIn, type BoxItem, type HistoryEntry, type MoveInput, type PlanResult, type TaskItem } from './types';

/**
 * MoveMate app store: session (Welcome gate), the current move, its
 * plan, the room by room box inventory, the task timeline and history.
 *
 * Accounts follow the house pattern: when a Firebase project is wired
 * (firebaseConfigured in lib/config.ts) real Firebase Auth is used and
 * signed in users stay signed in. Until then a LOCAL profile stands in
 * (name + email on this device only) so the gate, profile editor and
 * sign out all work, and Settings says plainly that accounts are not
 * set up yet. Guest mode is per visit only: it is never persisted, so
 * the Welcome gate returns on the next open, while the move data stays
 * saved on the device.
 */

export interface Session {
  mode: 'guest' | 'user';
  name: string;
  email: string;
  photo: string | null;
}

const K = {
  session: 'movemate.session',
  account: 'movemate.account',
  move: 'movemate.move',
  plan: 'movemate.plan',
  boxes: 'movemate.boxes',
  tasks: 'movemate.tasks',
  history: 'movemate.history',
  seeded: 'movemate.seeded',
  demo: 'movemate.demoActive',
} as const;

let counter = 0;
export function newId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is best effort; the in-memory state is the source of truth.
  }
}

export interface AppState {
  ready: boolean;
  session: Session | null;
  move: MoveInput | null;
  plan: PlanResult | null;
  boxes: BoxItem[];
  tasks: TaskItem[];
  history: HistoryEntry[];
  demoActive: boolean;
  enterGuest: () => void;
  signUp: (name: string, email: string, password: string) => Promise<string | null>;
  logIn: (email: string, password: string) => Promise<string | null>;
  logInGoogle: () => Promise<string | null>;
  logOut: () => Promise<void>;
  updateName: (name: string) => Promise<void>;
  updatePhoto: (photo: string | null) => Promise<void>;
  resetPassword: (email: string) => Promise<string | null>;
  setMoveOnly: (move: MoveInput) => void;
  generatePlan: (input: MoveInput) => Promise<PlanResult>;
  applyPlan: (input: MoveInput, result: PlanResult) => void;
  refreshPlan: () => Promise<void>;
  addBox: (room: string, contents: string, fragile: boolean) => BoxItem;
  updateBox: (id: string, patch: Partial<BoxItem>) => void;
  removeBox: (id: string) => void;
  toggleTask: (id: string) => void;
  addTask: (phase: string, when: string, title: string, detail: string) => void;
  clearDemo: () => void;
  clearHistory: () => void;
  resetAll: () => Promise<void>;
}

const Ctx = createContext<AppState | null>(null);

const ROOM_PREFIX: Record<string, string> = {
  Kitchen: 'KITCHEN', 'Living Room': 'LIVING', Bedroom: 'BEDROOM', Bathroom: 'BATH',
  Office: 'OFFICE', 'Kids Room': 'KIDS', Garage: 'GARAGE', Hallway: 'HALLWAY',
};

function planToTasks(result: PlanResult): TaskItem[] {
  const out: TaskItem[] = [];
  result.phases.forEach((phase) => {
    phase.tasks.forEach((t) => {
      out.push({ id: newId('t'), phase: phase.title, when: phase.when, title: t.title, detail: t.detail, done: false, isDemo: false });
    });
  });
  return out;
}

function planToBoxes(result: PlanResult): BoxItem[] {
  const out: BoxItem[] = [];
  result.rooms.forEach((r) => {
    const prefix = ROOM_PREFIX[r.room] ?? r.room.toUpperCase();
    for (let i = 1; i <= r.boxes; i += 1) {
      out.push({ id: newId('b'), room: r.room, label: `${prefix} ${i} of ${r.boxes}`, contents: '', fragile: false, packed: false, isDemo: false });
    }
  });
  return out;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [move, setMove] = useState<MoveInput | null>(null);
  const [plan, setPlan] = useState<PlanResult | null>(null);
  const [boxes, setBoxes] = useState<BoxItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [demoActive, setDemoActive] = useState(false);
  const fbUser = useRef<User | null>(null);

  // ---- initial load -------------------------------------------------------
  useEffect(() => {
    let alive = true;
    (async () => {
      const [savedSession, savedMove, savedPlan, savedBoxes, savedTasks, savedHistory, seeded, savedDemo] =
        await Promise.all([
          readJson<Session>(K.session),
          readJson<MoveInput>(K.move),
          readJson<PlanResult>(K.plan),
          readJson<BoxItem[]>(K.boxes),
          readJson<TaskItem[]>(K.tasks),
          readJson<HistoryEntry[]>(K.history),
          AsyncStorage.getItem(K.seeded).catch(() => null),
          AsyncStorage.getItem(K.demo).catch(() => null),
        ]);
      if (!alive) return;
      if (savedSession && savedSession.mode === 'user') setSession(savedSession);
      if (seeded !== '1') {
        // First ever open: seed the labelled DEMO move so the app can be
        // explored end to end. It never comes back once cleared.
        const m = seedMove();
        setMove(m);
        setPlan(buildDemoPlan(m));
        setBoxes(seedBoxes());
        setTasks(seedTasks());
        setDemoActive(true);
        await writeJson(K.move, m);
        await writeJson(K.plan, buildDemoPlan(m));
        await writeJson(K.boxes, seedBoxes());
        await writeJson(K.tasks, seedTasks());
        await AsyncStorage.setItem(K.seeded, '1').catch(() => undefined);
        await AsyncStorage.setItem(K.demo, '1').catch(() => undefined);
      } else {
        if (savedMove) setMove(savedMove);
        if (savedPlan) setPlan(savedPlan);
        if (savedBoxes) setBoxes(savedBoxes);
        if (savedTasks) setTasks(savedTasks);
        setDemoActive(savedDemo === '1');
      }
      if (savedHistory) setHistory(savedHistory);
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // ---- firebase session mirror (only when a project is wired) ------------
  useEffect(() => {
    if (!firebaseConfigured) return undefined;
    const unsub = onAuthStateChanged(auth, (user) => {
      fbUser.current = user;
      if (user) {
        setSession({
          mode: 'user',
          name: user.displayName ?? 'Mover',
          email: user.email ?? '',
          photo: user.photoURL ?? null,
        });
      } else {
        setSession((prev) => (prev && prev.mode === 'user' ? null : prev));
      }
    });
    return unsub;
  }, []);

  const persistSession = useCallback((s: Session | null) => {
    setSession(s);
    if (s && s.mode === 'user') void writeJson(K.session, s);
    else void AsyncStorage.removeItem(K.session).catch(() => undefined);
  }, []);

  const pushHistory = useCallback((title: string, refId: string | null) => {
    setHistory((prev) => {
      const next = [{ id: newId('h'), at: Date.now(), title, refId }, ...prev].slice(0, 40);
      void writeJson(K.history, next);
      return next;
    });
  }, []);

  // ---- auth ---------------------------------------------------------------
  const enterGuest = useCallback(() => {
    // Per visit only: kept in memory, never written to storage.
    setSession({ mode: 'guest', name: 'Guest', email: '', photo: null });
  }, []);

  const signUp = useCallback(
    async (name: string, email: string, password: string): Promise<string | null> => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName) return 'Please enter your name.';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) return 'Please enter a valid email address.';
      if (password.length < 6) return 'Password needs at least 6 characters.';
      if (firebaseConfigured) {
        try {
          const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
          await updateProfile(cred.user, { displayName: cleanName });
          persistSession({ mode: 'user', name: cleanName, email: cleanEmail, photo: null });
          return null;
        } catch (e) {
          return e instanceof Error ? e.message : 'Could not create the account.';
        }
      }
      // Local profile stand-in until a Firebase project is wired.
      await writeJson(K.account, { name: cleanName, email: cleanEmail });
      persistSession({ mode: 'user', name: cleanName, email: cleanEmail, photo: null });
      return null;
    },
    [persistSession],
  );

  const logIn = useCallback(
    async (email: string, password: string): Promise<string | null> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) return 'Please enter a valid email address.';
      if (!password) return 'Please enter your password.';
      if (firebaseConfigured) {
        try {
          const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
          persistSession({
            mode: 'user',
            name: cred.user.displayName ?? 'Mover',
            email: cred.user.email ?? cleanEmail,
            photo: cred.user.photoURL ?? null,
          });
          return null;
        } catch (e) {
          return e instanceof Error ? e.message : 'Could not log in.';
        }
      }
      const account = await readJson<{ name: string; email: string }>(K.account);
      if (!account) return 'No account on this device yet. Create one first, or continue without an account.';
      if (account.email !== cleanEmail) return 'That email does not match the account on this device.';
      persistSession({ mode: 'user', name: account.name, email: account.email, photo: null });
      return null;
    },
    [persistSession],
  );

  const logInGoogle = useCallback(async (): Promise<string | null> => {
    if (!firebaseConfigured) {
      return 'Accounts are not set up for this app yet — guest mode works fully until then.';
    }
    try {
      await signInWithGoogle();
      return null; // onAuthStateChanged fills the session.
    } catch (e) {
      return e instanceof Error ? e.message : 'Google sign-in failed.';
    }
  }, []);

  const logOut = useCallback(async () => {
    if (firebaseConfigured) {
      try {
        await fbSignOut(auth);
      } catch {
        // Session is cleared locally regardless.
      }
    }
    persistSession(null);
  }, [persistSession]);

  const updateName = useCallback(
    async (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      setSession((prev) => {
        if (!prev) return prev;
        const next = { ...prev, name: clean };
        if (next.mode === 'user') void writeJson(K.session, next);
        return next;
      });
      if (firebaseConfigured && fbUser.current) {
        try {
          await updateProfile(fbUser.current, { displayName: clean });
        } catch {
          // Local name is already updated.
        }
      } else {
        const account = await readJson<{ name: string; email: string }>(K.account);
        if (account) await writeJson(K.account, { ...account, name: clean });
      }
    },
    [],
  );

  const updatePhoto = useCallback(async (photo: string | null) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next = { ...prev, photo };
      if (next.mode === 'user') void writeJson(K.session, next);
      return next;
    });
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<string | null> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) return 'Enter the account email first.';
    if (!firebaseConfigured) {
      return 'Accounts are not set up for this app yet, so no reset email can be sent. Guest mode works fully until then.';
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : 'Could not send the reset email.';
    }
  }, []);

  // ---- move / plan ----------------------------------------------------------
  const setMoveOnly = useCallback((m: MoveInput) => {
    setMove(m);
    void writeJson(K.move, m);
  }, []);

  const generatePlan = useCallback(async (input: MoveInput): Promise<PlanResult> => {
    const result = await fetchPlan(input);
    setPlan(result);
    void writeJson(K.plan, result);
    return result;
  }, []);

  const applyPlan = useCallback(
    (input: MoveInput, result: PlanResult) => {
      const newTasks = planToTasks(result);
      const newBoxes = planToBoxes(result);
      setMove(input);
      setPlan(result);
      setTasks(newTasks);
      setBoxes(newBoxes);
      setDemoActive(false);
      void AsyncStorage.setItem(K.demo, '0').catch(() => undefined);
      void writeJson(K.move, input);
      void writeJson(K.plan, result);
      void writeJson(K.tasks, newTasks);
      void writeJson(K.boxes, newBoxes);
      pushHistory(`Plan built: ${input.homeSize}, ${result.totalBoxes} boxes`, null);
    },
    [pushHistory],
  );

  const refreshPlan = useCallback(async () => {
    if (!move) return;
    const result = await fetchPlan(move);
    setPlan(result);
    void writeJson(K.plan, result);
  }, [move]);

  // ---- boxes / tasks ---------------------------------------------------------
  const addBox = useCallback(
    (room: string, contents: string, fragile: boolean): BoxItem => {
      const inRoom = boxes.filter((b) => b.room === room);
      const prefix = ROOM_PREFIX[room] ?? room.toUpperCase();
      const box: BoxItem = {
        id: newId('b'),
        room,
        label: `${prefix} ${inRoom.length + 1} of ${inRoom.length + 1}`,
        contents: contents.trim(),
        fragile,
        packed: false,
        isDemo: false,
      };
      // Renumber the room so labels always read "X i of n".
      const renumbered = [...boxes, box];
      const counts = new Map<string, number>();
      renumbered.forEach((b) => counts.set(b.room, (counts.get(b.room) ?? 0) + 1));
      const seen = new Map<string, number>();
      const final = renumbered.map((b) => {
        const n = (seen.get(b.room) ?? 0) + 1;
        seen.set(b.room, n);
        const p = ROOM_PREFIX[b.room] ?? b.room.toUpperCase();
        return { ...b, label: `${p} ${n} of ${counts.get(b.room)}` };
      });
      setBoxes(final);
      void writeJson(K.boxes, final);
      return box;
    },
    [boxes],
  );

  const updateBox = useCallback((id: string, patch: Partial<BoxItem>) => {
    setBoxes((prev) => {
      const next = prev.map((b) => (b.id === id ? { ...b, ...patch } : b));
      void writeJson(K.boxes, next);
      return next;
    });
  }, []);

  const removeBox = useCallback((id: string) => {
    setBoxes((prev) => {
      const next = prev.filter((b) => b.id !== id);
      void writeJson(K.boxes, next);
      return next;
    });
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      void writeJson(K.tasks, next);
      return next;
    });
  }, []);

  const addTask = useCallback((phase: string, when: string, title: string, detail: string) => {
    const task: TaskItem = { id: newId('t'), phase, when, title: title.trim(), detail: detail.trim(), done: false, isDemo: false };
    setTasks((prev) => {
      const next = [...prev, task];
      void writeJson(K.tasks, next);
      return next;
    });
  }, []);

  // ---- housekeeping -----------------------------------------------------------
  const clearDemo = useCallback(() => {
    setBoxes((prev) => {
      const next = prev.filter((b) => !b.isDemo);
      void writeJson(K.boxes, next);
      return next;
    });
    setTasks((prev) => {
      const next = prev.filter((t) => !t.isDemo);
      void writeJson(K.tasks, next);
      return next;
    });
    setDemoActive((was) => {
      if (was) {
        setMove(null);
        setPlan(null);
        void AsyncStorage.removeItem(K.move).catch(() => undefined);
        void AsyncStorage.removeItem(K.plan).catch(() => undefined);
        void AsyncStorage.setItem(K.demo, '0').catch(() => undefined);
      }
      return false;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    void AsyncStorage.removeItem(K.history).catch(() => undefined);
  }, []);

  const resetAll = useCallback(async () => {
    setMove(null);
    setPlan(null);
    setBoxes([]);
    setTasks([]);
    setHistory([]);
    setDemoActive(false);
    await Promise.all(
      [K.move, K.plan, K.boxes, K.tasks, K.history].map((k) => AsyncStorage.removeItem(k).catch(() => undefined)),
    );
    await AsyncStorage.setItem(K.demo, '0').catch(() => undefined);
  }, []);

  const value = useMemo<AppState>(
    () => ({
      ready, session, move, plan, boxes, tasks, history, demoActive,
      enterGuest, signUp, logIn, logInGoogle, logOut, updateName, updatePhoto, resetPassword,
      setMoveOnly, generatePlan, applyPlan, refreshPlan,
      addBox, updateBox, removeBox, toggleTask, addTask,
      clearDemo, clearHistory, resetAll,
    }),
    [ready, session, move, plan, boxes, tasks, history, demoActive, enterGuest, signUp, logIn, logInGoogle, logOut, updateName, updatePhoto, resetPassword, setMoveOnly, generatePlan, applyPlan, refreshPlan, addBox, updateBox, removeBox, toggleTask, addTask, clearDemo, clearHistory, resetAll],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function defaultMoveInput(): MoveInput {
  return { moveDate: isoIn(21), homeSize: '2 bed', distanceMiles: 25, people: 2, toggles: { fragile: false, heavy: false, pets: false, plants: false, vehicle: false } };
}
