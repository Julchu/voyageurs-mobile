import { GoogleSignin, isSuccessResponse } from "@react-native-google-signin/google-signin";
import { create } from "zustand";
import { apiJson, backendJson } from "@/api/client";
import { listSearches } from "@/api/searches";
import { listTrips } from "@/api/trips";
import type { PlaceSearch } from "@/types/place";
import type { TripDto } from "@/types/trip-api";
import type { UserInfo } from "@/types/user";
import { clearTokens, loadTokens, saveTokens, type Tokens } from "./tokens";

/** The signed-in user's data, loaded once like the web's server render. The stores start from it. */
type Session = {
  status: "loading" | "ready";
  user: UserInfo | null;
  trips: TripDto[];
  searches: PlaceSearch[];
};

type SessionActions = {
  load: () => Promise<void>;
  signIn: () => Promise<void>;
  /** Call after the web's useLogout has cleared the stores. */
  forget: () => Promise<void>;
};

const SIGNED_OUT: Session = { status: "ready", user: null, trips: [], searches: [] };

/** Off until the iOS client ID is set (see app.config.ts). */
export const signInAvailable = !!process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

// The web client is the server client, so Google's ID token is addressed to it and the backend accepts it.
// configure() throws without an iOS client ID, so sign-in stays off until one is set.
if (signInAvailable)
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  });

export const useSession = create<Session & SessionActions>()((set, get) => ({
  status: "loading",
  user: null,
  trips: [],
  searches: [],

  load: async () => {
    if (!(await loadTokens())) return set(SIGNED_OUT);
    try {
      const [user, trips, searches] = await Promise.all([apiJson<UserInfo>("/api/user"), listTrips(), listSearches()]);
      set({ status: "ready", user, trips, searches });
    } catch (error) {
      // TODO: tell the user when their saved session couldn't load.
      console.error("Unable to load the session", error);
      set(SIGNED_OUT);
    }
  },

  signIn: async () => {
    try {
      const response = await GoogleSignin.signIn();
      if (!isSuccessResponse(response) || !response.data.idToken) return;
      const tokens = await backendJson<Tokens>("user/login/google", {
        method: "POST",
        body: JSON.stringify({ idToken: response.data.idToken }),
      });
      await saveTokens(tokens);
      await get().load();
    } catch (error) {
      // TODO: tell the user when sign-in fails.
      console.error("Unable to sign in", error);
    }
  },

  forget: async () => {
    await Promise.all([clearTokens(), GoogleSignin.signOut().catch(() => undefined)]);
    set(SIGNED_OUT);
  },
}));
