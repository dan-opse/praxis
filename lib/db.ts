import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { AppState, RuleSet, Session } from "./types";

const DB_NAME = "praxis";
const DB_VERSION = 1;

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
}

let dbPromise: Promise<IDBPDatabase<PraxisDB>> | null = null;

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

export async function getRuleSet(id: string): Promise<RuleSet | undefined> {
  const db = await getDB();
  return db.get("ruleSets", id);
}

export async function putRuleSet(ruleSet: RuleSet): Promise<void> {
  const db = await getDB();
  await db.put("ruleSets", ruleSet);
}

export async function deleteRuleSet(id: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(["ruleSets", "sessions"], "readwrite");
  await tx.objectStore("ruleSets").delete(id);
  const sessionsStore = tx.objectStore("sessions");
  const index = sessionsStore.index("by-ruleSetId");
  let cursor = await index.openCursor(IDBKeyRange.only(id));
  while (cursor) {
    await cursor.delete();
    cursor = await cursor.continue();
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

export async function getSessionForRuleSetAndDate(
  ruleSetId: string,
  date: string
): Promise<Session | undefined> {
  const db = await getDB();
  return db.getFromIndex("sessions", "by-ruleSetId-date", [ruleSetId, date]);
}

export async function putSession(session: Session): Promise<void> {
  const db = await getDB();
  await db.put("sessions", session);
}

export async function deleteSession(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("sessions", id);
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
