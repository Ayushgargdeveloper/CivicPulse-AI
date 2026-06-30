import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { firebaseCollections } from "@/lib/firebase/collections";
import { getFirebaseDb } from "@/lib/firebase/client";

export interface UserProfile {
  displayName: string;
  phone: string;
  role: "Citizen" | "Authority Officer" | "Community Volunteer";
  ward: string;
  city: string;
  bio: string;
}

export const defaultUserProfile: UserProfile = {
  displayName: "",
  phone: "",
  role: "Citizen",
  ward: "",
  city: "",
  bio: ""
};

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const profileRef = doc(getFirebaseDb(), firebaseCollections.users, uid);
  const snapshot = await getDoc(profileRef);

  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data();

  return {
    displayName: String(data.displayName ?? ""),
    phone: String(data.phone ?? ""),
    role: (data.role ?? "Citizen") as UserProfile["role"],
    ward: String(data.ward ?? ""),
    city: String(data.city ?? ""),
    bio: String(data.bio ?? "")
  };
}

export async function saveUserProfile(uid: string, profile: UserProfile) {
  const profileRef = doc(getFirebaseDb(), firebaseCollections.users, uid);

  await setDoc(
    profileRef,
    {
      displayName: profile.displayName.trim(),
      phone: profile.phone.trim(),
      role: profile.role,
      ward: profile.ward.trim(),
      city: profile.city.trim(),
      bio: profile.bio.trim(),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}
