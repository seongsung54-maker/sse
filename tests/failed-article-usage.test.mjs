import assert from "node:assert/strict";
import test from "node:test";
import {mkdtempSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {원장기록, 실패시도기록, 원장읽기, 예산상태} from "../99_절대_건들지마세요_프로그램파일/scripts/lib/usage.mjs";

test("failed validation cost reduces balance without increasing completed article count", () => {
  const dir = mkdtempSync(join(tmpdir(), "approval-usage-"));
  const file = join(dir, "usage.json");
  try {
    원장기록({site: 6, title: "성공 글", total_tokens: 100, usd: 0.01, krw: 15}, file);
    실패시도기록({site: 6, title: "보관 글", total_tokens: 200, usd: 0.02, krw: 30, reason: "validation-held"}, file);
    const ledger = 원장읽기(file);
    assert.equal(ledger.글.length, 1);
    assert.equal(ledger.시도.length, 1);
    assert.equal(ledger.합계.글수, 1);
    assert.equal(ledger.합계.total_tokens, 300);
    const budget = 예산상태({env: {OPENAI_BUDGET_USD: "1"}, 원장: ledger, usdKrw: 1500});
    assert.equal(budget.쓴글수, 1);
    assert.equal(budget.쓴usd, 0.03);
  } finally {
    rmSync(dir, {recursive: true, force: true});
  }
});
