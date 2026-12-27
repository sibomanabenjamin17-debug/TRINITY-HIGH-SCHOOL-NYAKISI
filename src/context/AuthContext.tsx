import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';

export type UserRole = 'admin' | 'editor' | 'viewer' | null;

const BOOTSTRAP_ADMIN_EMAIL = 'alltousefree@gmail.com';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  role: UserRole;
  isAdmin: boolean;
  isEditor: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [role, setRole] = useState<UserRole>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser || !currentUser.emailVerified) {
        setRole(null);
        setAuthReady(true);
        return;
      }

      if (currentUser.email === BOOTSTRAP_ADMIN_EMAIL) {
        setRole('admin');
        setAuthReady(true);
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'staff_roles', currentUser.uid));
        if (snap.exists()) {
          const docRole = snap.data().role;
          if (docRole === 'admin' || docRole === 'editor' || docRole === 'viewer') {
            setRole(docRole);
            setAuthReady(true);
            return;
          }
        }

        const emailLower = (currentUser.email || '').trim().toLowerCase();
        if (emailLower) {
          const inviteSnap = await getDoc(doc(db, 'staff_role_invites', emailLower));
          if (inviteSnap.exists()) {
            const invRole = inviteSnap.data().role;
            if (invRole === 'admin' || invRole === 'editor' || invRole === 'viewer') {
              setRole(invRole);
              setAuthReady(true);
              return;
            }
          }
        }
        setRole(null);
      } catch {
        setRole(null);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authReady,
      role,
      isAdmin: role === 'admin',
      isEditor: role === 'admin' || role === 'editor',
      signInWithGoogle: async () => {
        await signInWithPopup(auth, googleProvider);
      },
      signOut: async () => {
        await fbSignOut(auth);
      },
    }),
    [user, authReady, role]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
