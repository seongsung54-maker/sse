function normalize(value) {
  return String(value || "").replace(/\s+/gu, " ").trim();
}

function comparable(value) {
  return normalize(value).normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}

function sentences(value) {
  return (normalize(value).match(/[^.!?]+[.!?]?/gu) || []).map((part) => part.trim()).filter(Boolean);
}

function lastSentence(value) {
  return sentences(value).at(-1) || "";
}

export function prepareSummary(value) {
  // 길이를 맞추려고 제목과 무관한 문장을 자동으로 덧붙이지 않는다.
  return normalize(value);
}

export function recentSummaryEndings(recentSummaries = []) {
  return [...new Set(recentSummaries.slice(-20).map(lastSentence).filter((part) => comparable(part).length >= 12))]
    .slice(-12).join(" | ");
}

export function validateSummaryDistinctness(summary, recentSummaries = []) {
  const parts = sentences(summary);
  const signatures = parts.map(comparable);
  for (let index = 1; index < signatures.length; index += 1) {
    const current = signatures[index];
    const previous = signatures[index - 1];
    if (current.length >= 12 && previous.length >= 12 &&
        (current === previous || (current.length >= 12 && previous.length >= 12 && current.slice(-8) === previous.slice(-8)))) {
      throw new Error("요약글 안에 비슷한 끝맺음이 이어짐");
    }
  }

  const ending = comparable(lastSentence(summary));
  const tail = comparable(summary).slice(-14);
  for (const previous of recentSummaries.slice(-30)) {
    const previousEnding = comparable(lastSentence(previous));
    const previousTail = comparable(previous).slice(-14);
    if ((ending.length >= 12 && ending === previousEnding) ||
        (tail.length === 14 && tail === previousTail)) {
      throw new Error("요약글의 끝맺음이 최근 글과 반복됨");
    }
  }
}

const formalSite = new Set([3]);
const casualSites = new Set([1, 2, 6, 7, 8]);
const casualEnding = /(?:해요|봐요|볼게요|이에요|예요|지요|죠|세요|네요|어요|아요|겨요|줘요|돼요|나요|까요|거든요|더라고요)$/u;
const formalEnding = /(?:습니다|ㅂ니다|입니다|합니다|하십시오|됩니다)$/u;

function mismatchedVoiceCount(value, site) {
  const number = Number(site);
  if (!formalSite.has(number) && !casualSites.has(number)) return 0;
  return sentences(value).filter((sentence) => {
    const ending = sentence.replace(/[.!?]+$/u, "").trim();
    return formalSite.has(number) ? casualEnding.test(ending) : formalEnding.test(ending);
  }).length;
}

export function validateSiteVoice(text, site, label = "문장") {
  if (mismatchedVoiceCount(text, site) > 0) throw new Error(`${label} 말투가 사이트별 화자와 다름`);
}

export function validateArticleVoice(text, site) {
  // 본문 속 인용·예시 한 문장은 허용하되, 반복적인 말투 혼용은 막는다.
  if (mismatchedVoiceCount(text, site) >= 2) throw new Error("본문 말투가 사이트별 화자와 반복적으로 다름");
}
