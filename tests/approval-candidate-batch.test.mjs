import assert from "node:assert/strict";
import test from "node:test";
import {selectWorkerCandidates} from "../99_절대_건들지마세요_프로그램파일/scripts/lib/candidate-queue.mjs";

test("one requested article tries only one fresh candidate per worker", () => {
  const titles = [{title: "첫 제목"}, {title: "둘째 제목"}, {title: "셋째 제목"}];
  const first = selectWorkerCandidates(titles, new Set(), 1, () => 0);
  assert.equal(first.availableCount, 3);
  assert.deepEqual(first.entries.map((entry) => entry.title), ["첫 제목"]);

  const second = selectWorkerCandidates(titles, new Set(["첫 제목"]), 1, () => 0);
  assert.deepEqual(second.entries.map((entry) => entry.title), ["둘째 제목"]);
});

test("worker selection stays capped when a larger batch is requested", () => {
  const titles = Array.from({length: 10}, (_, i) => ({title: `제목 ${i}`}));
  assert.equal(selectWorkerCandidates(titles, new Set(), 10, () => 0).entries.length, 1);
});
