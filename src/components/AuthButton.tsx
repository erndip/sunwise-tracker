import React, { useEffect, useRef, useState } from 'react';
import { LogIn, LogOut, Loader2, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

// Errors that just mean the user dismissed the popup — not worth logging.
const BENIGN_SIGN_IN_ERRORS = new Set([
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/user-cancelled',
]);

export const AuthButton: React.FC = () => {
  const { user, loading, isConfigured, signIn, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the profile menu on outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  if (!isConfigured) return null;
  if (loading) return <Loader2 className="w-4 h-4 animate-spin text-slate-400" />;

  const handleSignIn = async () => {
    setBusy(true);
    try {
      await signIn();
    } catch (err: any) {
      if (!BENIGN_SIGN_IN_ERRORS.has(err?.code)) {
        console.error('Sign-in failed', err);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOut();
    } catch (err) {
      console.error('Sign-out failed', err);
    } finally {
      setBusy(false);
    }
  };

  if (user) {
    return (
      <div ref={menuRef} className="relative shrink-0">
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label="Account menu"
          title={user.email ? `Signed in as ${user.email}` : 'Account'}
          className="flex items-center justify-center w-8 h-8 rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 hover:ring-2 hover:ring-slate-200 dark:hover:ring-slate-700 transition-shadow"
        >
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <span className="flex items-center justify-center w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              <User className="w-4 h-4" />
            </span>
          )}
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-56 z-50 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg overflow-hidden"
          >
            {(user.displayName || user.email) && (
              <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800">
                {user.displayName && (
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{user.displayName}</p>
                )}
                {user.email && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                )}
              </div>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={async () => {
                await handleSignOut();
                setMenuOpen(false);
              }}
              disabled={busy}
              className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />}
              <span>Sign out</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={busy}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-amber-600 text-white hover:bg-slate-800 dark:hover:bg-amber-600 disabled:opacity-50 transition-colors cursor-pointer shadow-sm shrink-0"
    >
      {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogIn className="w-3.5 h-3.5" />}
      <span>Sign in</span>
    </button>
  );
};
