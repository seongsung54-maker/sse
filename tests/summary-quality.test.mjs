import test from "node:test";
import assert from "node:assert/strict";
import {prepareSummary, recentSummaryEndings, validateSummaryDistinctness, validateSiteVoice, validateArticleVoice} from "../99_절대_건들지마세요_프로그램파일/scripts/lib/summary-quality.mjs";

test("짧은 요약글에 공통 끝맺음을 덧붙이지 않는다", () => {
  assert.equal(prepareSummary("  농업용 센서의 기록을 확인합니다.  "), "농업용 센서의 기록을 확인합니다.");
});

test("최근 글과 동일한 마지막 문장은 저장 전에 잡는다", () => {
  const previous = "하우스에서 센서 값을 봅니다. 재배 환경도 함께 확인해 볼게요.";
  const current = "논의 관수량을 확인합니다. 재배 환경도 함께 확인해 볼게요.";
  assert.throws(() => validateSummaryDistinctness(current, [previous]), /끝맺음/);
});

test("한 요약글 안에서 비슷한 빈 끝맺음이 이어지면 잡는다", () => {
  const summary = "센서 값을 확인합니다. 왜 그런지 함께 확인해 볼게요. 재배 환경도 함께 확인해 볼게요.";
  assert.throws(() => validateSummaryDistinctness(summary, []), /끝맺음/);
});

test("주제에 맞는 문장이 한 번 쓰였다는 이유만으로 금지하지 않는다", () => {
  assert.doesNotThrow(() => validateSummaryDistinctness("센서의 설치 깊이를 확인합니다. 재배 환경도 함께 확인해 볼게요.", []));
});

test("이전 글의 끝 문장을 다음 생성 요청에 전달한다", () => {
  const hints = recentSummaryEndings(["첫 장면입니다. 재배 환경도 함께 확인해 볼게요."]);
  assert.match(hints, /재배 환경도 함께 확인해 볼게요/);
});

test("사이트 3 요약글과 발췌문에서 해요체 혼용을 잡는다", () => {
  assert.throws(() => validateSiteVoice("재배 환경도 함께 확인해 볼게요.", 3, "요약글"), /요약글 말투/);
  assert.doesNotThrow(() => validateSiteVoice("재배 환경과 센서 값을 함께 확인합니다.", 3, "요약글"));
});

test("사이트 2의 설명 문장에 합쇼체 혼용을 잡는다", () => {
  assert.throws(() => validateSiteVoice("밤하늘의 방향을 확인합니다.", 2, "발췌문"), /발췌문 말투/);
  assert.doesNotThrow(() => validateSiteVoice("밤하늘의 방향을 확인해요.", 2, "발췌문"));
});

test("본문에서 말투가 반복적으로 섞이면 저장 전에 잡는다", () => {
  const mixed = "센서 위치를 확인합니다. 배선을 점검합니다. 수치를 살펴봐요. 기록을 남겨요. 다음 날 다시 확인합니다.";
  assert.throws(() => validateArticleVoice(mixed, 3), /본문 말투/);
  assert.doesNotThrow(() => validateArticleVoice("센서 위치를 확인합니다. 배선을 점검합니다. 수치를 비교합니다.", 3));
});
