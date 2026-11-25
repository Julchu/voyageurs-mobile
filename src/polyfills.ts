import "expo-sqlite/localStorage/install";
import { randomUUID } from "expo-crypto";

declare global {
  interface Crypto {
    // Matches the web build's typing, so shared code can pass a UUID where a plain string is stored.
    randomUUID(): string;
  }
}

// The shared web stores use localStorage and crypto.randomUUID, which Hermes lacks.
globalThis.crypto ??= { randomUUID } as unknown as Crypto;
