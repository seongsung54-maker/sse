import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {validateArticleVoice} from "../99_절대_건들지마세요_프로그램파일/scripts/lib/summary-quality.mjs";

test("site 6 formal body must be repaired using its own voice guide", () => {
  assert.throws(() => validateArticleVoice("기차역을 살펴봅니다. 이동 경로를 확인합니다.", 6));
  const source = readFileSync(new URL("../99_절대_건들지마세요_프로그램파일/scripts/adsense-create-drafts.mjs", import.meta.url), "utf8");
  assert.match(source, /async function reviseSameDraft\(\{[^}]*site[^}]*\}\)/);
  assert.match(source, /async function extendArticle\(\{[^}]*site[^}]*\}\)/);
});
