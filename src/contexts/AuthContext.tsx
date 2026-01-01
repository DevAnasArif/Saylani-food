import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  User as FirebaseUser
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { User } from '@/types';
import { getUserProfile, createUserProfile, setUserRole } from '@/lib/firebaseService';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    console.log('[AuthProvider] mounted');
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      
      if (fbUser) {
        // Fetch user profile from Firestore
        const profile = await getUserProfile(fbUser.uid);
        setUser(profile);
      } else {
        setUser(null);
      }
      
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Try to get existing profile, create one if it doesn't exist
      let profile = await getUserProfile(userCredential.user.uid);
      
      if (!profile) {
        // Auto-create profile for authenticated users without one
        try {
          await createUserProfile(
            userCredential.user.uid, 
            userCredential.user.email || email,
            userCredential.user.displayName || email.split('@')[0]
          );
          
          // Determine role based on email
          const isAdmin = email.toLowerCase() === 'admin@saylani.org';
          const role = isAdmin ? 'admin' : 'staff';
          
          await setUserRole(userCredential.user.uid, role);
          profile = await getUserProfile(userCredential.user.uid);
        } catch (createError) {
          console.warn('Could not create profile, using basic user data:', createError);
          // Fallback to basic user data from Firebase Auth
          const isAdmin = email.toLowerCase() === 'admin@saylani.org';
          profile = {
            id: userCredential.user.uid,
            email: userCredential.user.email || email,
            name: userCredential.user.displayName || email.split('@')[0],
            role: isAdmin ? 'admin' : 'staff',
          };
        }
      } else {
        // Profile exists - check if admin email but role is wrong, fix it
        const isAdmin = email.toLowerCase() === 'admin@saylani.org';
        if (isAdmin && profile.role !== 'admin') {
          try {
            await setUserRole(userCredential.user.uid, 'admin');
            profile = { ...profile, role: 'admin' };
          } catch (roleError) {
            console.warn('Could not update admin role:', roleError);
            // Still set admin role locally
            profile = { ...profile, role: 'admin' };
          }
        }
      }
      
      setUser(profile);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const signup = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Create user profile in Firestore
      await createUserProfile(userCredential.user.uid, email, name);
      
      // Set default role as 'staff'
      await setUserRole(userCredential.user.uid, 'staff');
      
      const profile = await getUserProfile(userCredential.user.uid);
      setUser(profile);
      
      return true;
    } catch (error) {
      console.error('Signup error:', error);
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await signOut(auth);
      setUser(null);
      setFirebaseUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, firebaseUser, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[useAuth] No AuthProvider found above this component in the React tree.');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
