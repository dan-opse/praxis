import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { AppState, RuleSet, Session, Violation } from "./types";

const DB_NAME = "praxis";
const DB_VERSION = 2;

interface PraxisDB extends DBSchema {
  ruleSets: {
    key: string;
    value: RuleSet;
  };
  sessions: {
    key: string;
    value: Session;
    indexes: {
      "by-ruleSetId": string;
      "by-ruleSetId-date": [string, string];
    };
  };
  appState: {
    key: string;
    value: AppState;
  };
  violations: {
    key: string;
    value: Violation;
    indexes: {
      "by-ruleSetId": string;
      "by-ruleId-date": [string, string];
    };
  };
}

let dbPromise: Promise<IDBPDatabase<PraxisDB>> | null = null;

/** RFC4122 v4 id with a safe fallback for non-secure contexts. */
export function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getDB() {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB is only available in the browser");
  }
  if (!dbPromise) {
    dbPromise = openDB<PraxisDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("ruleSets")) {
          db.createObjectStore("ruleSets", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("sessions")) {
          const store = db.createObjectStore("sessions", { keyPath: "id" });
          store.createIndex("by-ruleSetId", "ruleSetId");
          store.createIndex("by-ruleSetId-date", ["ruleSetId", "date"]);
        }
        if (!db.objectStoreNames.contains("appState")) {
          db.createObjectStore("appState", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("violations")) {
          const store = db.createObjectStore("violations", { keyPath: "id" });
          store.createIndex("by-ruleSetId", "ruleSetId");
          store.createIndex("by-ruleId-date", ["ruleId", "date"]);
        }
      },
    });
  }
  return dbPromise;
}

export async function listRuleSets(): Promise<RuleSet[]> {
  const db = await getDB();
  const all = await db.getAll("ruleSets");
  return all.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function putRuleSet(ruleSet: RuleSet): Promise<void> {
  const db = await getDB();
  await db.put("ruleSets", ruleSet);
}

export async function deleteRuleSet(id: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(["ruleSets", "sessions", "violations"], "readwrite");
  await tx.objectStore("ruleSets").delete(id);

  for (const storeName of ["sessions", "violations"] as const) {
    const store = tx.objectStore(storeName);
    const index = store.index("by-ruleSetId");
    let cursor = await index.openCursor(IDBKeyRange.only(id));
    while (cursor) {
      await cursor.delete();
      cursor = await cursor.continue();
    }
  }

  await tx.done;
}

export async function listSessions(): Promise<Session[]> {
  const db = await getDB();
  const all = await db.getAll("sessions");
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function listSessionsForRuleSet(
  ruleSetId: string
): Promise<Session[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex(
    "sessions",
    "by-ruleSetId",
    ruleSetId
  );
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function putSession(session: Session): Promise<void> {
  const db = await getDB();
  await db.put("sessions", session);
}

export async function listViolations(): Promise<Violation[]> {
  const db = await getDB();
  const all = await db.getAll("violations");
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function listViolationsForRuleSet(
  ruleSetId: string
): Promise<Violation[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex(
    "violations",
    "by-ruleSetId",
    ruleSetId
  );
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

/** Looks up an existing violation for a specific rule on a specific day. */
export async function getViolationForRuleDate(
  ruleId: string,
  date: string
): Promise<Violation | undefined> {
  const db = await getDB();
  return db.getFromIndex("violations", "by-ruleId-date", [ruleId, date]);
}

export async function putViolation(violation: Violation): Promise<void> {
  const db = await getDB();
  await db.put("violations", violation);
}

export async function deleteViolation(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("violations", id);
}

const APP_STATE_ID = "singleton" as const;

export async function getAppState(): Promise<AppState> {
  const db = await getDB();
  const state = await db.get("appState", APP_STATE_ID);
  return state ?? { id: APP_STATE_ID, activeRuleSetId: null };
}

export async function setActiveRuleSetId(
  activeRuleSetId: string | null
): Promise<void> {
  const db = await getDB();
  await db.put("appState", { id: APP_STATE_ID, activeRuleSetId });
}
