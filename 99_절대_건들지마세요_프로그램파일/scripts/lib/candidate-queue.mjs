import {randomInt} from "node:crypto";

function entryKey(entry) {
  return String(entry?.title || "")
    .trim()
    .replace(/\s+/g, " ")
    .normalize("NFC")
    .toLowerCase();
}

// 한 Worker는 원고 하나만 검증·수정·저장한다. 실패한 제목은 다음 호출에서 제외한다.
export function selectWorkerCandidates(entries, usedTitleKeys, requestedCount, randomIndex = randomInt) {
  const seen = new Set(usedTitleKeys);
  const available = [];
  for (const entry of entries) {
    const key = entryKey(entry);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    available.push(entry);
  }
  const availableCount = available.length;
  if (!(requestedCount > 0) || availableCount === 0) return {entries: [], availableCount};
  const j = randomIndex(availableCount);
  return {entries: [available[j]], availableCount};
}

// 새 제목을 먼저 처리하고, 새 제목이 실제 중복으로 모두 건너뛰어진 경우에도
// 재시도 보관 제목까지 같은 실행에서 이어 갈 수 있게 합친다.
export function appendRetryEntries(freshEntries = [], retryEntries = []) {
  const seen = new Set();
  return [...freshEntries, ...retryEntries].filter((entry) => {
    const key = entryKey(entry);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
