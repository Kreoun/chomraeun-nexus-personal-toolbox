import { signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import {
  Book,
  Habit,
  Note,
  ResourceBookmark,
  ScheduleEvent,
  Transaction,
  UserProfile,
} from '../types';
import { BrandingConfig } from './theme';

const SAFE_ID_RE = /^[a-zA-Z0-9_-]+$/;

function sanitizeDocId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  if (cleaned && SAFE_ID_RE.test(cleaned)) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(raw: string | undefined | null, max: number): string {
  return String(raw ?? '').slice(0, max);
}

function clampNum(raw: unknown, min: number, max: number, fallback = 0): number {
  const n = typeof raw === 'number' && Number.isFinite(raw) ? raw : Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function clampInt(raw: unknown, min: number, max: number, fallback = 0): number {
  return Math.round(clampNum(raw, min, max, fallback));
}

function sanitizeTags(tags: string[] | undefined): string[] {
  if (!Array.isArray(tags)) return [];
  return tags
    .map((t) => clampStr(t.trim(), 40))
    .filter(Boolean)
    .slice(0, 12);
}

function sanitizeDates(dates: string[] | undefined): string[] {
  if (!Array.isArray(dates)) return [];
  return Array.from(
    new Set(dates.map((d) => clampStr(String(d).trim(), 20)).filter(Boolean))
  ).slice(0, 365);
}

const VALID_CATEGORIES = new Set([
  'tools', 'articles', 'design', 'dev', 'reading', 'ai', 'agents', 'vibecoding', 'science', 'cs',
]);
const VALID_STATUS = new Set(['saved', 'testing', 'daily', 'dropped', 'archived']);
const VALID_PRICING = new Set(['free', 'freemium', 'paid', 'opensource']);
const VALID_EVENT_CAT = new Set(['work', 'personal', 'learning', 'health', 'meeting']);
const VALID_EVENT_PRIO = new Set(['low', 'medium', 'high']);
const VALID_EVENT_STATUS = new Set(['todo', 'in_progress', 'done']);
const VALID_HABIT_CAT = new Set(['health', 'mind', 'code', 'finance', 'lifestyle']);
const VALID_HABIT_FREQ = new Set(['daily', 'weekdays', 'weekends']);
const VALID_TX_TYPE = new Set(['income', 'expense']);
const VALID_BOOK_STATUS = new Set(['want-to-read', 'reading', 'completed', 'on-hold']);
const VALID_ASSET_STATUS = new Set(['active', 'maintenance', 'disposed']);

export interface SyncFixedAsset {
  id: string;
  code: string;
  name: string;
  category: 'Machinery' | 'IT Hardware' | 'QC Lab' | 'Facility' | 'Vehicle' | 'Tooling';
  location: string;
  purchaseDate: string;
  cost: number;
  salvageValue: number;
  usefulLifeYears: number;
  status: 'active' | 'maintenance' | 'disposed';
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

export interface SyncPushInput {
  resources: ResourceBookmark[];
  notes: Note[];
  events: ScheduleEvent[];
  habits: Habit[];
  transactions: Transaction[];
  books: Book[];
  assets: SyncFixedAsset[];
  branding: BrandingConfig;
  profile: UserProfile;
}

export interface SyncPushCounts {
  pushedBookmarks: number;
  pushedNotes: number;
  pushedEvents: number;
  pushedHabits: number;
  pushedTransactions: number;
  pushedBooks: number;
  pushedAssets: number;
}

export interface SyncPullResult {
  resources: ResourceBookmark[];
  notes: Note[];
  events: ScheduleEvent[];
  habits: Habit[];
  transactions: Transaction[];
  books: Book[];
  assets: SyncFixedAsset[];
  brandingPatch: Partial<BrandingConfig> | null;
  profilePatch: Partial<UserProfile> | null;
}

export async function pushCloudVault(userId: string, payload: SyncPushInput): Promise<SyncPushCounts> {
  if (!auth.currentUser || auth.currentUser.uid !== userId) {
    throw new Error('Please sign in with Google before syncing.');
  }

  // 1. Lightweight Theme & Branding Preferences (no base64 images)
  const brandingPath = `users/${userId}/preferences/branding`;
  try {
    const ref = doc(db, 'users', userId, 'preferences', 'branding');
    const existingSnap = await getDoc(ref);
    const themeId = SAFE_ID_RE.test(payload.branding.themeId) ? payload.branding.themeId.slice(0, 64) : 'aurora-cyber';
    const fields = {
      themeId,
      siteName: clampStr(payload.branding.siteName, 80),
      siteTagline: clampStr(payload.branding.siteTagline, 120),
      animationMode: payload.branding.animationMode,
      customAccent: clampStr(payload.branding.customAccent || '', 24),
      fontScale: payload.branding.fontScale,
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, {
        ownerId: userId,
        ...fields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, brandingPath);
  }

  // 2. Private Profile PII
  const profilePath = `users/${userId}/private/profile`;
  try {
    const ref = doc(db, 'users', userId, 'private', 'profile');
    const existingSnap = await getDoc(ref);
    const fields = {
      name: clampStr(payload.profile.name || 'Owner', 120) || 'Owner',
      title: clampStr(payload.profile.title, 160),
      location: clampStr(payload.profile.location, 160),
      phone: clampStr(payload.profile.phone, 60),
      email: clampStr(payload.profile.email, 160),
      summary: clampStr(payload.profile.summary, 1200),
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, {
        ownerId: userId,
        ...fields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }

  // 3. Bookmarks (bounded to first 100 valid http/https links per manual sync)
  let pushedBookmarks = 0;
  for (const r of payload.resources.slice(0, 100)) {
    if (!/^https?:\/\//i.test(r.url)) continue;
    const docId = sanitizeDocId(r.id, 'bm');
    const path = `users/${userId}/bookmarks/${docId}`;
    try {
      const ref = doc(db, 'users', userId, 'bookmarks', docId);
      const existingSnap = await getDoc(ref);
      const fields = {
        title: clampStr(r.title || r.url, 200) || 'Untitled Link',
        url: clampStr(r.url, 1000),
        category: VALID_CATEGORIES.has(r.category) ? r.category : 'tools',
        folder: clampStr(r.folder || 'General', 80),
        status: r.status && VALID_STATUS.has(r.status) ? r.status : 'saved',
        pricing: r.pricing && VALID_PRICING.has(r.pricing) ? r.pricing : 'free',
        rating: clampInt(r.rating, 0, 5, 0),
        lastTested: clampStr(r.lastTested || '', 20),
        pros: clampStr(r.pros || '', 400),
        cons: clampStr(r.cons || '', 400),
        tags: sanitizeTags(r.tags),
        notes: clampStr(r.notes || '', 2000),
        isFavorite: !!r.isFavorite,
        addedAt: clampStr(r.addedAt || '', 20),
        updatedAt: serverTimestamp(),
      };
      if (existingSnap.exists()) {
        await updateDoc(ref, fields);
      } else {
        await setDoc(ref, {
          ownerId: userId,
          ...fields,
          createdAt: serverTimestamp(),
        });
      }
      pushedBookmarks++;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  // 4. Knowledge Wiki Notes (bounded to first 50 per manual sync)
  let pushedNotes = 0;
  for (const n of payload.notes.slice(0, 50)) {
    const docId = sanitizeDocId(n.id, 'note');
    const path = `users/${userId}/notes/${docId}`;
    try {
      const ref = doc(db, 'users', userId, 'notes', docId);
      const existingSnap = await getDoc(ref);
      const fields = {
        title: clampStr(n.title || 'Untitled Note', 200) || 'Untitled Note',
        content: clampStr(n.content || '', 20000),
        category: clampStr(n.category || 'General', 80),
        folder: clampStr(n.folder || 'Inbox', 80),
        tags: sanitizeTags(n.tags),
        pinned: !!n.pinned,
        updatedAt: serverTimestamp(),
      };
      if (existingSnap.exists()) {
        await updateDoc(ref, fields);
      } else {
        await setDoc(ref, {
          ownerId: userId,
          ...fields,
          createdAt: serverTimestamp(),
        });
      }
      pushedNotes++;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  // 5. Schedule Events & Kanban Tasks (cap 100)
  let pushedEvents = 0;
  for (const ev of payload.events.slice(0, 100)) {
    const docId = sanitizeDocId(ev.id, 'evt');
    const path = `users/${userId}/events/${docId}`;
    try {
      const ref = doc(db, 'users', userId, 'events', docId);
      const existingSnap = await getDoc(ref);
      const fields = {
        title: clampStr(ev.title || 'Untitled Task', 200) || 'Untitled Task',
        description: clampStr(ev.description || '', 1000),
        date: clampStr(ev.date || '', 20),
        startTime: clampStr(ev.startTime || '09:00', 12),
        endTime: clampStr(ev.endTime || '10:00', 12),
        category: VALID_EVENT_CAT.has(ev.category) ? ev.category : 'work',
        priority: VALID_EVENT_PRIO.has(ev.priority) ? ev.priority : 'medium',
        isCompleted: !!ev.isCompleted,
        status: ev.status && VALID_EVENT_STATUS.has(ev.status) ? ev.status : (ev.isCompleted ? 'done' : 'todo'),
        updatedAt: serverTimestamp(),
      };
      if (existingSnap.exists()) {
        await updateDoc(ref, fields);
      } else {
        await setDoc(ref, {
          ownerId: userId,
          ...fields,
          createdAt: serverTimestamp(),
        });
      }
      pushedEvents++;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  // 6. Habits (cap 50)
  let pushedHabits = 0;
  for (const h of payload.habits.slice(0, 50)) {
    const docId = sanitizeDocId(h.id, 'hab');
    const path = `users/${userId}/habits/${docId}`;
    try {
      const ref = doc(db, 'users', userId, 'habits', docId);
      const existingSnap = await getDoc(ref);
      const fields = {
        name: clampStr(h.name || 'Habit', 140) || 'Habit',
        category: VALID_HABIT_CAT.has(h.category) ? h.category : 'lifestyle',
        frequency: VALID_HABIT_FREQ.has(h.frequency) ? h.frequency : 'daily',
        targetDaysPerWeek: clampInt(h.targetDaysPerWeek, 1, 7, 7),
        completedDates: sanitizeDates(h.completedDates),
        currentStreak: clampInt(h.currentStreak, 0, 10000, 0),
        bestStreak: clampInt(h.bestStreak, 0, 10000, 0),
        updatedAt: serverTimestamp(),
      };
      if (existingSnap.exists()) {
        await updateDoc(ref, fields);
      } else {
        await setDoc(ref, {
          ownerId: userId,
          ...fields,
          createdAt: serverTimestamp(),
        });
      }
      pushedHabits++;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  // 7. Finance Transactions (cap 150)
  let pushedTransactions = 0;
  for (const tx of payload.transactions.slice(0, 150)) {
    const docId = sanitizeDocId(tx.id, 'tx');
    const path = `users/${userId}/transactions/${docId}`;
    try {
      const ref = doc(db, 'users', userId, 'transactions', docId);
      const existingSnap = await getDoc(ref);
      const fields = {
        type: VALID_TX_TYPE.has(tx.type) ? tx.type : 'expense',
        category: clampStr(tx.category || 'General', 80) || 'General',
        amount: clampNum(tx.amount, 0, 1_000_000_000, 0),
        currency: clampStr(tx.currency || 'USD', 10) || 'USD',
        date: clampStr(tx.date || '', 20),
        description: clampStr(tx.description || '', 400),
        account: clampStr(tx.account || '', 80),
        updatedAt: serverTimestamp(),
      };
      if (existingSnap.exists()) {
        await updateDoc(ref, fields);
      } else {
        await setDoc(ref, {
          ownerId: userId,
          ...fields,
          createdAt: serverTimestamp(),
        });
      }
      pushedTransactions++;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  // 8. Books Library (cap 100)
  let pushedBooks = 0;
  for (const b of payload.books.slice(0, 100)) {
    const docId = sanitizeDocId(b.id, 'bk');
    const path = `users/${userId}/books/${docId}`;
    try {
      const ref = doc(db, 'users', userId, 'books', docId);
      const existingSnap = await getDoc(ref);
      const fields = {
        title: clampStr(b.title || 'Untitled Book', 200) || 'Untitled Book',
        author: clampStr(b.author || '', 160),
        status: VALID_BOOK_STATUS.has(b.status) ? b.status : 'want-to-read',
        rating: clampInt(b.rating, 0, 5, 0),
        currentPage: clampInt(b.currentPage, 0, 20000, 0),
        totalPages: clampInt(b.totalPages, 0, 20000, 0),
        genre: clampStr(b.genre || '', 80),
        updatedAt: serverTimestamp(),
      };
      if (existingSnap.exists()) {
        await updateDoc(ref, fields);
      } else {
        await setDoc(ref, {
          ownerId: userId,
          ...fields,
          createdAt: serverTimestamp(),
        });
      }
      pushedBooks++;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  // 9. Fixed Assets Register (cap 100)
  let pushedAssets = 0;
  for (const a of payload.assets.slice(0, 100)) {
    const docId = sanitizeDocId(a.id || a.code, 'fa');
    const path = `users/${userId}/assets/${docId}`;
    try {
      const ref = doc(db, 'users', userId, 'assets', docId);
      const existingSnap = await getDoc(ref);
      const fields = {
        code: clampStr(a.code || docId, 64) || docId,
        name: clampStr(a.name || 'Unnamed Asset', 200) || 'Unnamed Asset',
        category: clampStr(a.category || 'Machinery', 60),
        location: clampStr(a.location || '', 160),
        purchaseDate: clampStr(a.purchaseDate || '', 20),
        cost: clampNum(a.cost, 0, 1_000_000_000, 0),
        salvageValue: clampNum(a.salvageValue, 0, 1_000_000_000, 0),
        usefulLifeYears: clampNum(a.usefulLifeYears, 0, 100, 5),
        status: VALID_ASSET_STATUS.has(a.status) ? a.status : 'active',
        updatedAt: serverTimestamp(),
      };
      if (existingSnap.exists()) {
        await updateDoc(ref, fields);
      } else {
        await setDoc(ref, {
          ownerId: userId,
          ...fields,
          createdAt: serverTimestamp(),
        });
      }
      pushedAssets++;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  return {
    pushedBookmarks,
    pushedNotes,
    pushedEvents,
    pushedHabits,
    pushedTransactions,
    pushedBooks,
    pushedAssets,
  };
}

export async function pullCloudVault(userId: string): Promise<SyncPullResult> {
  const resources: ResourceBookmark[] = [];
  const notes: Note[] = [];
  const events: ScheduleEvent[] = [];
  const habits: Habit[] = [];
  const transactions: Transaction[] = [];
  const books: Book[] = [];
  const assets: SyncFixedAsset[] = [];
  let brandingPatch: Partial<BrandingConfig> | null = null;
  let profilePatch: Partial<UserProfile> | null = null;
  const today = new Date().toISOString().split('T')[0];

  // Bookmarks
  const bmPath = `users/${userId}/bookmarks`;
  try {
    const q = query(collection(db, bmPath), where('ownerId', '==', userId), limit(200));
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const data = d.data();
      resources.push({
        id: d.id,
        title: String(data.title || 'Untitled'),
        url: String(data.url || ''),
        category: (data.category || 'tools') as ResourceBookmark['category'],
        folder: data.folder || 'General',
        status: (data.status || 'saved') as ResourceBookmark['status'],
        pricing: (data.pricing || 'free') as ResourceBookmark['pricing'],
        rating: typeof data.rating === 'number' ? data.rating : 0,
        lastTested: data.lastTested || undefined,
        pros: data.pros || undefined,
        cons: data.cons || undefined,
        tags: Array.isArray(data.tags) ? data.tags : [],
        notes: data.notes || '',
        isFavorite: !!data.isFavorite,
        addedAt: data.addedAt || today,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, bmPath);
  }

  // Notes
  const notePath = `users/${userId}/notes`;
  try {
    const q = query(collection(db, notePath), where('ownerId', '==', userId), limit(100));
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const data = d.data();
      notes.push({
        id: d.id,
        title: String(data.title || 'Untitled Note'),
        content: String(data.content || ''),
        category: String(data.category || 'General'),
        folder: String(data.folder || 'Inbox'),
        tags: Array.isArray(data.tags) ? data.tags : [],
        pinned: !!data.pinned,
        createdAt: today,
        updatedAt: today,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, notePath);
  }

  // Schedule Events
  const eventsPath = `users/${userId}/events`;
  try {
    const q = query(collection(db, eventsPath), where('ownerId', '==', userId), limit(200));
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const data = d.data();
      events.push({
        id: d.id,
        title: String(data.title || 'Untitled Task'),
        description: data.description ? String(data.description) : undefined,
        date: String(data.date || today),
        startTime: String(data.startTime || '09:00'),
        endTime: String(data.endTime || '10:00'),
        category: (data.category || 'work') as ScheduleEvent['category'],
        priority: (data.priority || 'medium') as ScheduleEvent['priority'],
        isCompleted: !!data.isCompleted,
        status: (data.status || (data.isCompleted ? 'done' : 'todo')) as ScheduleEvent['status'],
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, eventsPath);
  }

  // Habits
  const habitsPath = `users/${userId}/habits`;
  try {
    const q = query(collection(db, habitsPath), where('ownerId', '==', userId), limit(100));
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const data = d.data();
      habits.push({
        id: d.id,
        name: String(data.name || 'Habit'),
        category: (data.category || 'lifestyle') as Habit['category'],
        frequency: (data.frequency || 'daily') as Habit['frequency'],
        targetDaysPerWeek: typeof data.targetDaysPerWeek === 'number' ? data.targetDaysPerWeek : 7,
        completedDates: Array.isArray(data.completedDates) ? data.completedDates : [],
        currentStreak: typeof data.currentStreak === 'number' ? data.currentStreak : 0,
        bestStreak: typeof data.bestStreak === 'number' ? data.bestStreak : 0,
        createdAt: today,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, habitsPath);
  }

  // Transactions
  const txPath = `users/${userId}/transactions`;
  try {
    const q = query(collection(db, txPath), where('ownerId', '==', userId), limit(250));
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const data = d.data();
      transactions.push({
        id: d.id,
        type: (data.type || 'expense') as Transaction['type'],
        category: String(data.category || 'General'),
        amount: typeof data.amount === 'number' ? data.amount : 0,
        currency: String(data.currency || 'USD'),
        date: String(data.date || today),
        description: String(data.description || ''),
        account: data.account ? String(data.account) : undefined,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, txPath);
  }

  // Books
  const booksPath = `users/${userId}/books`;
  try {
    const q = query(collection(db, booksPath), where('ownerId', '==', userId), limit(150));
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const data = d.data();
      books.push({
        id: d.id,
        title: String(data.title || 'Untitled Book'),
        author: String(data.author || ''),
        status: (data.status || 'want-to-read') as Book['status'],
        rating: typeof data.rating === 'number' ? data.rating : 0,
        currentPage: typeof data.currentPage === 'number' ? data.currentPage : 0,
        totalPages: typeof data.totalPages === 'number' ? data.totalPages : 0,
        genre: String(data.genre || ''),
        keyTakeaways: [],
        quotes: [],
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, booksPath);
  }

  // Fixed Assets
  const assetsPath = `users/${userId}/assets`;
  try {
    const q = query(collection(db, assetsPath), where('ownerId', '==', userId), limit(150));
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const data = d.data();
      assets.push({
        id: d.id,
        code: String(data.code || d.id),
        name: String(data.name || 'Unnamed Asset'),
        category: (data.category || 'Machinery') as SyncFixedAsset['category'],
        location: String(data.location || ''),
        purchaseDate: String(data.purchaseDate || today),
        cost: typeof data.cost === 'number' ? data.cost : 0,
        salvageValue: typeof data.salvageValue === 'number' ? data.salvageValue : 0,
        usefulLifeYears: typeof data.usefulLifeYears === 'number' ? data.usefulLifeYears : 5,
        status: (data.status || 'active') as SyncFixedAsset['status'],
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, assetsPath);
  }

  // Branding Preferences
  const brandingPath = `users/${userId}/preferences/branding`;
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'preferences', 'branding'));
    if (snap.exists()) {
      const d = snap.data();
      brandingPatch = {
        themeId: d.themeId,
        siteName: d.siteName || undefined,
        siteTagline: d.siteTagline || undefined,
        animationMode: d.animationMode,
        customAccent: d.customAccent ? String(d.customAccent) : null,
        fontScale: d.fontScale,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, brandingPath);
  }

  // Private Profile
  const profilePath = `users/${userId}/private/profile`;
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'private', 'profile'));
    if (snap.exists()) {
      const d = snap.data();
      profilePatch = {
        name: d.name,
        title: d.title,
        location: d.location,
        phone: d.phone,
        email: d.email,
        summary: d.summary,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  return {
    resources,
    notes,
    events,
    habits,
    transactions,
    books,
    assets,
    brandingPatch,
    profilePatch,
  };
}
