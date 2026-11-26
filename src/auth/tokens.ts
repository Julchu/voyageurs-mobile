import * as SecureStore from "expo-secure-store";

/** The backend's session tokens, kept in the Keychain. */
export type Tokens = { accessToken: string; refreshToken: string };

const KEY = "voyageurs-tokens";

export const loadTokens = async () => {
  const saved = await SecureStore.getItemAsync(KEY);
  return saved ? (JSON.parse(saved) as Tokens) : null;
};
export const saveTokens = (tokens: Tokens) => SecureStore.setItemAsync(KEY, JSON.stringify(tokens));
export const clearTokens = () => SecureStore.deleteItemAsync(KEY);
