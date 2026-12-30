import assert from "node:assert/strict";
import test from "node:test";
import {mkdtempSync, mkdirSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {제목상태} from "../앱/승인글.mjs";

test("held titles remain unposted but do not count as fresh continuation candidates", async () => {
  const root = mkdtempSync(join(tmpdir(), "approval-titles-"));
  try {
    const base = join(root, "애드센스 승인글");
    const input = join(base, "01_제목넣는곳");
    const result = join(base, "02_생성결과_확인용", "site-06");
    mkdirSync(input, {recursive: true});
    mkdirSync(result, {recursive: true});
    writeFileSync(join(input, "사이트6제목.txt"), "1. 첫 제목\n2. 둘째 제목\n3. 셋째 제목\n", "utf8");
    writeFileSync(join(result, "draft-history.json"), JSON.stringify([{title: "첫 제목"}]), "utf8");
    writeFileSync(join(result, "validation-retry-queue.json"), JSON.stringify([{title: "둘째 제목", status: "held"}]), "utf8");
    const status = await 제목상태({작업폴더: root, 사이트: 6});
    assert.equal(status.남은수, 2);
    assert.equal(status.새제목수, 1);
  } finally {
    rmSync(root, {recursive: true, force: true});
  }
});
