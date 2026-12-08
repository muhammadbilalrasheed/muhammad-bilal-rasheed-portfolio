import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { AppUser } from '../types';

interface AdminAuthContextType {
  user: User | null;
  appUser: AppUser | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  signIn: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signOutUser: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; message: string }>;
  clearError: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

// Primary designated admin email
const PRIMARY_ADMIN_EMAIL = 'micleofficials@gmail.com';

function mapFirebaseAuthError(err: unknown): string {
  const firebaseError = err as { code?: string; message?: string };
  const code = firebaseError?.code || '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please verify your credentials.';
    case 'auth/too-many-requests':
      return 'Too many failed login attempts. Please wait a few minutes before trying again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Firebase Authentication. Please check your connection.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase Authentication.';
    default:
      return firebaseError?.message
        ? `${code ? `(${code}) ` : ''}${firebaseError.message}`
        : 'Sign-in failed. Please try again.';
  }
}

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const checkAdminAuthorization = async (firebaseUser: User): Promise<boolean> => {
    const userEmail = (firebaseUser.email || '').toLowerCase().trim();
    if (userEmail === PRIMARY_ADMIN_EMAIL) {
      return true;
    }

    try {
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userSnapshot = await getDoc(userDocRef);
      if (userSnapshot.exists()) {
        const userData = userSnapshot.data() as Partial<AppUser>;
        if (userData.role === 'admin') {
          return true;
        }
      }
    } catch (err) {
      console.warn('[AdminAuth] Could not verify user role from Firestore:', err);
    }

    return false;
  };

  const resolveAppUser = async (firebaseUser: User): Promise<AppUser> => {
    try {
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userSnapshot = await getDoc(userDocRef);
      if (userSnapshot.exists()) {
        return { uid: firebaseUser.uid, ...(userSnapshot.data() as Omit<AppUser, 'uid'>) };
      }
    } catch {
      // Fallback to basic profile if Firestore users doc does not exist
    }
    return {
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || 'Micke',
      email: firebaseUser.email || PRIMARY_ADMIN_EMAIL,
      role: 'admin',
    };
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const authorized = await checkAdminAuthorization(currentUser);
        if (authorized) {
          const resolved = await resolveAppUser(currentUser);
          setUser(currentUser);
          setAppUser(resolved);
          setIsAdmin(true);
          setAuthError(null);
        } else {
          // Non-admin signed in -> reject and force logout
          const errMessage = 'Access denied: You are not authorized as an administrator.';
          console.warn('[AdminAuth] Unauthorized user attempted admin access:', currentUser.email);
          await firebaseSignOut(auth);
          setUser(null);
          setAppUser(null);
          setIsAdmin(false);
          setAuthError(errMessage);
        }
      } else {
        setUser(null);
        setAppUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    setAuthError(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !pass) {
      const errMessage = 'Please enter both your email address and password.';
      setAuthError(errMessage);
      return { success: false, error: errMessage };
    }

    try {
      const credential = await signInWithEmailAndPassword(auth, trimmedEmail, pass);
      const authorized = await checkAdminAuthorization(credential.user);

      if (!authorized) {
        const errMessage = 'Access denied: You are not authorized as an administrator.';
        console.warn('[AdminAuth] Unauthorized user attempted admin sign-in:', credential.user.email);
        await firebaseSignOut(auth);
        setUser(null);
        setAppUser(null);
        setIsAdmin(false);
        setAuthError(errMessage);
        return { success: false, error: errMessage };
      }

      const resolved = await resolveAppUser(credential.user);
      setUser(credential.user);
      setAppUser(resolved);
      setIsAdmin(true);
      setAuthError(null);
      return { success: true };
    } catch (err: unknown) {
      console.error('[AdminAuth] Sign-in error:', err);
      const errorMsg = mapFirebaseAuthError(err);
      setAuthError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const signOutUser = async (): Promise<void> => {
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      console.error('[AdminAuth] Error signing out:', err);
    } finally {
      setUser(null);
      setAppUser(null);
      setIsAdmin(false);
      setAuthError(null);
    }
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; message: string }> => {
    if (!email.trim()) {
      return { success: false, message: 'Please enter your email address.' };
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { success: true, message: 'Password reset link sent to your email.' };
    } catch (err: unknown) {
      console.error('[AdminAuth] Password reset error:', err);
      const firebaseError = err as { message?: string };
      return {
        success: false,
        message: firebaseError.message || 'Failed to send password reset email. Please try again.',
      };
    }
  };

  const clearError = () => setAuthError(null);

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        appUser,
        isAdmin,
        loading,
        authError,
        signIn,
        signOutUser,
        resetPassword,
        clearError,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
