import React, { createContext, useContext, useEffect, useState } from "react";
import { type User } from "firebase/auth";
import {
  loginUser,
  signupUser,
  logoutUser,
  sendResetEmail,
  subscribeToAuthState,
} from "@/api/auth";
import { createUserProfile } from "@/api/users";

interface SignupData {
  email: string;
  password: string;
  nickName: string;
  age: number;
  gender: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return subscribeToAuthState((firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
  }, []);

  const login = async (email: string, password: string) => {
    await loginUser(email, password);
  };

  const signup = async (data: SignupData) => {
    const credential = await signupUser(data.email, data.password);
    await createUserProfile(credential.user.uid, {
      email: credential.user.email ?? data.email,
      nickName: data.nickName,
      age: Number(data.age),
      gender: data.gender,
      displayName: data.nickName,
    });
  };

  const logout = async () => {
    await logoutUser();
  };

  const resetPassword = async (email: string) => {
    await sendResetEmail(email);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, logout, resetPassword }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};