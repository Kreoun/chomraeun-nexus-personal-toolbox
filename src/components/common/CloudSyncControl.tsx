import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { Cloud, CloudDownload, CloudUpload, LogOut, Loader2, Check, AlertCircle } from 'lucide-react';
import { auth } from '../../services/firebase';
import {
  pullCloudVault,
  pushCloudVault,
  signInWithGoogle,
  signOutUser,
  SyncFixedAsset,
  SyncPullResult,
} from '../../services/cloudSync';
import {
  Book,
  Habit,
  Note,
  ResourceBookmark,
  ScheduleEvent,
  Transaction,
  UserProfile,
} from '../../types';
import { BrandingConfig } from '../../services/theme';

const PROCUREMENT_STORAGE_KEY = 'cs_vault_procurement_v1';

function readLocalAssets(): SyncFixedAsset[] {
  try {
    const raw = localStorage.getItem(PROCUREMENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.assets) ? parsed.assets : [];
  } catch {
    return [];
  }
}

function mergePulledAssets(pulled: SyncFixedAsset[]): number {
  if (pulled.length === 0) return 0;
  try {
    const raw = localStorage.getItem(PROCUREMENT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : { assets: [], vendors: [] };
    const existingAssets: SyncFixedAsset[] = Array.isArray(parsed?.assets) ? parsed.assets : [];
    const map = new Map<string, SyncFixedAsset>();
    existingAssets.forEach((a) => map.set((a.code || a.id).toLowerCase(), a));
    pulled.forEach((a) => map.set((a.code || a.id).toLowerCase(), a));
    const next = {
      assets: Array.from(map.values()),
      vendors: Array.isArray(parsed?.vendors) ? parsed.vendors : [],
    };
    localStorage.setItem(PROCUREMENT_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('cs-vault-procurement-updated'));
    return pulled.length;
  } catch {
    return 0;
  }
}

interface CloudSyncControlProps {
  resources: ResourceBookmark[];
  notes: Note[];
  events: ScheduleEvent[];
  habits: Habit[];
  transactions: Transaction[];
  books: Book[];
  branding: BrandingConfig;
  profile: UserProfile;
  onApplyCloudPull: (data: SyncPullResult) => void;
}

export const CloudSyncControl: React.FC<CloudSyncControlProps> = ({
  resources,
  notes,
  events,
  habits,
  transactions,
  books,
  branding,
  profile,
  onApplyCloudPull,
}) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<'signin' | 'push' | 'pull' | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [lastSynced, setLastSynced] = useState<string | null>(() => {
    try {
      return localStorage.getItem('cs_vault_last_synced_v1');
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const handleSignIn = async () => {
    setBusy('signin');
    setStatusMsg(null);
    try {
      await signInWithGoogle();
      setStatusMsg({ kind: 'ok', text: 'Signed in with Google.' });
    } catch (err: any) {
      setStatusMsg({ kind: 'err', text: err?.message || 'Sign-in cancelled or failed.' });
    } finally {
      setBusy(null);
    }
  };

  const handlePush = async () => {
    if (!user) return;
    setBusy('push');
    setStatusMsg(null);
    try {
      const assets = readLocalAssets();
      const res = await pushCloudVault(user.uid, {
        resources,
        notes,
        events,
        habits,
        transactions,
        books,
        assets,
        branding,
        profile,
      });
      const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastSynced(ts);
      localStorage.setItem('cs_vault_last_synced_v1', ts);
      const total =
        res.pushedBookmarks +
        res.pushedNotes +
        res.pushedEvents +
        res.pushedHabits +
        res.pushedTransactions +
        res.pushedBooks +
        res.pushedAssets;
      setStatusMsg({
        kind: 'ok',
        text: `Synced ${total} items (${res.pushedBookmarks} links, ${res.pushedNotes} notes, ${res.pushedEvents} tasks, ${res.pushedHabits} habits, ${res.pushedTransactions} tx, ${res.pushedBooks} books, ${res.pushedAssets} assets), theme & profile.`,
      });
    } catch {
      setStatusMsg({ kind: 'err', text: 'Could not push to cloud. Verify your email is verified and try again.' });
    } finally {
      setBusy(null);
    }
  };

  const handlePull = async () => {
    if (!user) return;
    setBusy('pull');
    setStatusMsg(null);
    try {
      const pulled = await pullCloudVault(user.uid);
      onApplyCloudPull(pulled);
      const mergedAssets = mergePulledAssets(pulled.assets);
      const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastSynced(ts);
      localStorage.setItem('cs_vault_last_synced_v1', ts);
      const total =
        pulled.resources.length +
        pulled.notes.length +
        pulled.events.length +
        pulled.habits.length +
        pulled.transactions.length +
        pulled.books.length +
        mergedAssets;
      setStatusMsg({
        kind: 'ok',
        text: `Pulled ${total} items (${pulled.resources.length} links, ${pulled.notes.length} notes, ${pulled.events.length} tasks, ${pulled.habits.length} habits, ${pulled.transactions.length} tx, ${pulled.books.length} books, ${mergedAssets} assets).`,
      });
    } catch {
      setStatusMsg({ kind: 'err', text: 'Could not pull from cloud right now.' });
    } finally {
      setBusy(null);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setStatusMsg(null);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
        title="Cloud Sync & Cross-Device Backup"
      >
        <Cloud className={`w-3.5 h-3.5 ${user ? 'text-emerald-400' : 'text-zinc-400'}`} />
        <span className="hidden xl:inline">{user ? 'Synced' : 'Cloud'}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl p-4 z-50 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-zinc-100">Cloud Sync</span>
              {lastSynced && <span className="text-[10px] font-mono text-zinc-500">Last {lastSynced}</span>}
            </div>

            {!authReady ? (
              <div className="py-4 text-center text-zinc-400">Checking account…</div>
            ) : !user ? (
              <div className="space-y-3">
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Sign in with Google to sync your links, notes, schedule, habits, finance, books, assets, theme preferences, and profile across devices.
                </p>
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={busy === 'signin'}
                  className="w-full py-2 rounded-lg btn-accent font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {busy === 'signin' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Cloud className="w-3.5 h-3.5" />}
                  Sign in with Google
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-zinc-100 truncate">{user.displayName || 'Account'}</div>
                    <div className="text-[10px] text-zinc-400 truncate">{user.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="p-1.5 text-zinc-400 hover:text-rose-400 cursor-pointer shrink-0"
                    title="Sign out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handlePush}
                    disabled={!!busy}
                    className="py-2 rounded-lg btn-accent font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {busy === 'push' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CloudUpload className="w-3.5 h-3.5" />}
                    Push
                  </button>
                  <button
                    type="button"
                    onClick={handlePull}
                    disabled={!!busy}
                    className="py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {busy === 'pull' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CloudDownload className="w-3.5 h-3.5" />}
                    Pull
                  </button>
                </div>

                <div className="text-[10px] text-zinc-500 leading-relaxed">
                  Uploaded logo, background, and foreground images remain stored locally in this browser to stay fast and within cloud limits.
                </div>
              </div>
            )}

            {statusMsg && (
              <div
                className={`p-2 rounded-lg border text-[11px] flex items-start gap-1.5 ${
                  statusMsg.kind === 'ok'
                    ? 'border-emerald-500/40 bg-zinc-950 text-emerald-400'
                    : 'border-rose-500/40 bg-zinc-950 text-rose-400'
                }`}
              >
                {statusMsg.kind === 'ok' ? (
                  <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <span>{statusMsg.text}</span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
