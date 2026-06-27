import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from "firebase/auth";
import { UserProfile } from "../types";
import { dbService } from "../lib/dbService";
import { auth } from "../lib/firebase";

interface AuthContextType {
  currentUser: UserProfile | null;
  loading: boolean;
  login: (email: string, roleOverride?: "Citizen" | "Admin" | "Worker") => Promise<UserProfile>;
  loginWithPassword: (email: string, password: string) => Promise<UserProfile>;
  register: (name: string, email: string, role: "Citizen" | "Admin" | "Worker") => Promise<UserProfile>;
  registerWithPassword: (name: string, email: string, password: string, role: "Citizen" | "Admin" | "Worker") => Promise<UserProfile>;
  logout: () => void;
  refreshUserProfile: () => Promise<void>;
  awardPoints: (amount: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check state of standard Firebase user
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await dbService.getUserProfile(firebaseUser.uid, firebaseUser.displayName || "", firebaseUser.email || "");
          setCurrentUser(profile);
          localStorage.setItem("community_hero_auth_uid", firebaseUser.uid);
        } catch (err) {
          console.warn("Failed to retrieve profile of signed-in Firebase user:", err);
        } finally {
          setLoading(false);
        }
      } else {
        // Fallback to local storage for persistent simulated user testing
        const storedUserId = localStorage.getItem("community_hero_auth_uid");
        if (storedUserId) {
          dbService.getUserProfile(storedUserId)
            .then((profile) => {
              setCurrentUser(profile);
            })
            .catch(err => {
              console.warn("Failed to load logged-in profile details:", err);
            })
            .finally(() => {
              setLoading(false);
            });
        } else {
          setLoading(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, roleOverride?: "Citizen" | "Admin" | "Worker") => {
    setLoading(true);
    try {
      // For standard non-override logins, ensure the user profile already exists
      if (!roleOverride) {
        const exists = await dbService.checkUserExists(email);
        if (!exists) {
          throw new Error("No user profile found matching this email. Please Register an account first.");
        }
      }

      let uid = "user-" + email.replace(/[^a-zA-Z0-9]/g, "").slice(0, 15);
      if (roleOverride === "Admin") {
        uid = "user-admin";
      } else if (roleOverride === "Worker") {
        uid = "user-worker";
      }

      const defaultName = roleOverride === "Admin" 
        ? "Municipal Admin Officer" 
        : roleOverride === "Worker" 
          ? "Dispatch Field Worker" 
          : email.split("@")[0].split(".")[0];
          
      const normalizedEmail = roleOverride === "Admin" 
        ? "admin@communityhero.gov" 
        : roleOverride === "Worker" 
          ? "worker@communityhero.gov" 
          : email;

      const profile = await dbService.getUserProfile(uid, defaultName, normalizedEmail);
      
      // Role overrides
      if (roleOverride && profile.role !== roleOverride) {
        profile.role = roleOverride;
        await dbService.updateUserPoints(uid, 0); // trigger save
      }

      localStorage.setItem("community_hero_auth_uid", profile.id);
      setCurrentUser(profile);
      return profile;
    } finally {
      setLoading(false);
    }
  };

  const loginWithPassword = async (email: string, password: string) => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const profile = await dbService.getUserProfile(user.uid, user.displayName || email.split("@")[0], email);
      
      localStorage.setItem("community_hero_auth_uid", user.uid);
      setCurrentUser(profile);
      return profile;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, role: "Citizen" | "Admin" | "Worker") => {
    setLoading(true);
    try {
      const uid = "user-" + email.replace(/[^a-zA-Z0-9]/g, "").slice(0, 15);
      const profile = await dbService.getUserProfile(uid, name, email);
      
      // Update role explicitly if different than default generated role
      profile.role = role;
      await dbService.updateUserPoints(uid, 0); // Saves updated properties
      
      localStorage.setItem("community_hero_auth_uid", profile.id);
      setCurrentUser(profile);
      return profile;
    } finally {
      setLoading(false);
    }
  };

  const registerWithPassword = async (name: string, email: string, password: string, role: "Citizen" | "Admin" | "Worker") => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      try {
        await updateProfile(user, { displayName: name });
      } catch (profileErr) {
        console.warn("Failed to update Firebase Auth user profile displayName:", profileErr);
      }
      
      const profile = await dbService.getUserProfile(user.uid, name, email);
      profile.role = role;
      await dbService.updateUserPoints(user.uid, 0); // triggers save
      
      localStorage.setItem("community_hero_auth_uid", user.uid);
      setCurrentUser(profile);
      return profile;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    localStorage.removeItem("community_hero_auth_uid");
    setCurrentUser(null);
    try {
      await signOut(auth);
    } catch (e) {
      console.warn("Could not sign out Firebase Auth user:", e);
    }
  };

  const refreshUserProfile = async () => {
    if (currentUser) {
      const profile = await dbService.getUserProfile(currentUser.id);
      setCurrentUser(profile);
    }
  };

  const awardPoints = async (amount: number) => {
    if (currentUser) {
      await dbService.updateUserPoints(currentUser.id, amount);
      const profile = await dbService.getUserProfile(currentUser.id);
      setCurrentUser(profile);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        login,
        loginWithPassword,
        register,
        registerWithPassword,
        logout,
        refreshUserProfile,
        awardPoints
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
