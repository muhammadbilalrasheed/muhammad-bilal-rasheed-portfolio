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
      console.warn('Could not verify user role from Firestore:', err);
    }

    return false;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const authorized = await checkAdminAuthorization(currentUser);
        if (authorized) {
          setUser(currentUser);
          setIsAdmin(true);
          setAuthError(null);
          // Fetch or prepare appUser info
          try {
            const userDocRef = doc(db, 'users', currentUser.uid);
            const userSnapshot = await getDoc(userDocRef);
            if (userSnapshot.exists()) {
              setAppUser({ uid: currentUser.uid, ...(userSnapshot.data() as Omit<AppUser, 'uid'>) });
            } else {
              setAppUser({
                uid: currentUser.uid,
                name: currentUser.displayName || 'Micke',
                email: currentUser.email || PRIMARY_ADMIN_EMAIL,
                role: 'admin',
              });
            }
          } catch {
            setAppUser({
              uid: currentUser.uid,
              name: currentUser.displayName || 'Micke',
              email: currentUser.email || PRIMARY_ADMIN_EMAIL,
              role: 'admin',
            });
          }
        } else {
          // Non-admin signed in -> reject and force logout
          console.warn('Unauthorized user attempted admin access:', currentUser.email);
          await firebaseSignOut(auth);
          setUser(null);
          setAppUser(null);
          setIsAdmin(false);
          setAuthError('Access denied: You are not authorized as an administrator.');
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
    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), pass);
      const authorized = await checkAdminAuthorization(credential.user);

      if (!authorized) {
        await firebaseSignOut(auth);
        setUser(null);
        setAppUser(null);
        setIsAdmin(false);
        const errMessage = 'Access denied: You are not authorized as an administrator.';
        setAuthError(errMessage);
        setLoading(false);
        return { success: false, error: errMessage };
      }

      setUser(credential.user);
      setIsAdmin(true);
      setLoading(false);
      return { success: true };
    } catch (err: unknown) {
      setLoading(false);
      let errorMsg = 'Invalid email or password. Please try again.';
      const firebaseError = err as { code?: string; message?: string };
      if (firebaseError.code === 'auth/invalid-credential' || firebaseError.code === 'auth/wrong-password' || firebaseError.code === 'auth/user-not-found') {
        errorMsg = 'Invalid email or password. Please verify your credentials.';
      } else if (firebaseError.code === 'auth/too-many-requests') {
        errorMsg = 'Too many failed login attempts. Please wait a few minutes before trying again.';
      } else if (firebaseError.code === 'auth/invalid-email') {
        errorMsg = 'Please enter a valid email address.';
      } else if (firebaseError.message) {
        errorMsg = firebaseError.message;
      }
      setAuthError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const signOutUser = async (): Promise<void> => {
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      console.error('Error signing out:', err);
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
