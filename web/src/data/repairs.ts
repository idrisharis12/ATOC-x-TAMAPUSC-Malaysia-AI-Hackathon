import manifest from "../../public/cache/repairs/manifest.json";
import type { RepairSession } from "../types/repair";

export const SEEDED_REPAIRS: RepairSession[] = manifest.sessions as RepairSession[];

export function matchRepairOffline(query: string, errorCode = ""): RepairSession {
  const haystack = `${query} ${errorCode}`.toLowerCase().trim();
  if (!haystack) {
    return SEEDED_REPAIRS[0];
  }

  let best = SEEDED_REPAIRS[0];
  let bestScore = -1;

  for (const session of SEEDED_REPAIRS) {
    let score = 0;
    if (session.errorCode && haystack.includes(session.errorCode.toLowerCase())) {
      score += 10;
    }
    if (haystack.includes(session.id.toLowerCase())) {
      score += 8;
    }
    for (const kw of session.keywords ?? []) {
      if (haystack.includes(kw.toLowerCase())) {
        score += 3;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = session;
    }
  }

  return best;
}
