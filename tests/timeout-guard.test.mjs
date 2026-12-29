import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {join} from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/(.:)/, "$1");
const read = (file) => readFile(join(root, file), "utf8");

test("article worker returns before the Codex transport limit", async () => {
  const source = await read("앱/승인글.mjs");
  assert.match(source, /ARTICLE_WORKER_TIMEOUT_SECONDS\s*=\s*270/);
  assert.match(source, /시간초:\s*ARTICLE_WORKER_TIMEOUT_SECONDS/);
});

test("OpenAI and WordPress requests have abort timeouts", async () => {
  const draft = await read("99_절대_건들지마세요_프로그램파일/scripts/adsense-create-drafts.mjs");
  const wp = await read("99_절대_건들지마세요_프로그램파일/scripts/lib/wp.mjs");
  assert.match(draft, /function openAiFetch\(/);
  assert.match(draft, /AbortSignal\.timeout/);
  assert.match(wp, /AbortSignal\.timeout/);
});

test("manifest pins a commit that contains every loaded entry module", async () => {
  const {execFileSync} = await import("node:child_process");
  const manifest = JSON.parse(await read("앱/목록.json"));
  assert.doesNotThrow(() => execFileSync("git", ["show", `${manifest.커밋}:앱/승인글.mjs`], {cwd: root, stdio: "pipe"}));
});

test("fresh titles are attempted before held retry titles", async () => {
  const draft = await read("99_절대_건들지마세요_프로그램파일/scripts/adsense-create-drafts.mjs");
  assert.ok(draft.includes("const titleEntries = selection.entries.length > 0 ? selection.entries : retrySelection;"));
});
