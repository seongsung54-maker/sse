import assert from "node:assert/strict";

const helperUrl = "https://raw.githubusercontent.com/seongsung54-maker/sse/main/99_%EC%A0%88%EB%8C%80_%EA%B1%B4%EB%93%A4%EC%A7%80%EB%A7%88%EC%84%B8%EC%9A%94_%ED%94%84%EB%A1%9C%EA%B7%B8%EB%9E%A8%ED%8C%8C%EC%9D%BC/scripts/lib/candidate-queue.mjs?t=" + Date.now();
const response = await fetch(helperUrl, {cache: "no-store"});
assert.equal(response.ok, true, "candidate queue helper must exist");
const source = await response.text();
const {appendRetryEntries} = await import("data:text/javascript," + encodeURIComponent(source));

const fresh = [{title: "새 제목"}, {title: "또 다른 제목"}];
const retry = [{title: "보관 제목"}, {title: "새 제목"}];
const combined = appendRetryEntries(fresh, retry);

assert.deepEqual(
  combined.map((entry) => entry.title),
  ["새 제목", "또 다른 제목", "보관 제목"],
  "fresh candidates must be tried first and held retries must follow without duplicate titles",
);
