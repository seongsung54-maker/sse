#!/usr/bin/env node
import {wpFetch} from "./lib/wp.mjs";

function argValue(name, fallback = "") {
  const prefix = `--${name}=`;
  const hit = process.argv.find((arg) => arg.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
}
function sitePrefix(site) {
  return `ADSENSE_SITE_${String(site).padStart(2, "0")}`;
}
function kstDateText(time) {
  return new Date(time + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
function kstSlotTime(dateText, hour, minute) {
  const [year, month, day] = dateText.split("-").map(Number);
  return Date.UTC(year, month - 1, day, hour - 9, minute, 0, 0);
}
function siteRhythm(site) {
  return {
    1: {start: "08:00", gap: 240},
    2: {start: "09:00", gap: 480},
    3: {start: "10:00", gap: 480},
    4: {start: "11:00", gap: 480},
    5: {start: "12:00", gap: 480},
    6: {start: "13:00", gap: 480},
    7: {start: "14:00", gap: 480},
    8: {start: "15:00", gap: 480},
  }[site] || {start: "08:00", gap: 480};
}
function nextSequentialTimes({site, after, count}) {
  const rhythm = siteRhythm(site);
  const [hour, baseMinute] = rhythm.start.split(":").map(Number);
  const afterTime = new Date(after).getTime();
  if (!Number.isFinite(afterTime)) throw new Error("기준 날짜와 시간이 올바르지 않습니다.");
  const times = [];
  let day = new Date(afterTime + 9 * 60 * 60 * 1000);
  for (let tryDay = 0; tryDay < 400 && times.length < count; tryDay += 1) {
    const dateText = kstDateText(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()));
    const dayKey = Number(dateText.replace(/-/g, ""));
    const firstMinute = (baseMinute + (dayKey + site * 7) % 55) % 60;
    const secondMinute = Math.min(59, firstMinute + 5 + ((dayKey + site * 11) % Math.max(1, 55 - firstMinute)));
    for (let slot = 0; slot < 2 && times.length < count; slot += 1) {
      const totalMinutes = hour * 60 + (slot === 0 ? firstMinute : secondMinute) + slot * rhythm.gap;
      const slotHour = Math.floor(totalMinutes / 60) % 24;
      const slotDayOffset = Math.floor(totalMinutes / (24 * 60));
      const candidate = kstSlotTime(dateText, slotHour, slot === 0 ? firstMinute : secondMinute) + slotDayOffset * 86400000;
      if (candidate > afterTime) times.push(candidate);
    }
    day = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate() + 1));
  }
  if (times.length !== count) throw new Error("순차 발행 날짜를 모두 만들지 못했습니다.");
  return times;
}

const site = Math.max(1, Number(argValue("site", "1")) || 1);
const count = Math.max(1, Math.floor(Number(argValue("count", "0")) || 0));
const after = argValue("after", "");
const prefix = sitePrefix(site);
const siteUrl = String(process.env[`${prefix}_URL`] || "").replace(/\/+$/, "");
const username = String(process.env[`${prefix}_USER`] || "");
const appPassword = String(process.env[`${prefix}_APP_PASSWORD`] || "");
if (!siteUrl || !username || !appPassword) throw new Error("워드프레스 연결 정보가 부족합니다.");
const auth = Buffer.from(`${username}:${appPassword}`).toString("base64");
const headers = {Authorization: `Basic ${auth}`, Accept: "application/json"};
const drafts = [];
for (let page = 1; page <= 30; page += 1) {
  const response = await wpFetch(`${siteUrl}/wp-json/wp/v2/posts?context=edit&status=draft,pending,future&per_page=100&page=${page}&orderby=id&order=asc&_fields=id,title,status`, {headers});
  if (response.status === 400) break;
  if (!response.ok) throw new Error(`워드프레스 응답 ${response.status}`);
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length === 0) break;
  drafts.push(...rows);
  if (rows.length < 100) break;
}
const targets = drafts.slice(-count);
if (targets.length !== count) throw new Error("최근 임시글 수가 요청한 개수보다 적습니다.");
const times = nextSequentialTimes({site, after, count});
const changed = [];
for (let i = 0; i < targets.length; i += 1) {
  const iso = new Date(times[i]).toISOString().replace(/\.\d{3}Z$/, "");
  const response = await wpFetch(`${siteUrl}/wp-json/wp/v2/posts/${targets[i].id}`, {
    method: "POST",
    headers: {...headers, "Content-Type": "application/json"},
    body: JSON.stringify({date_gmt: iso, status: targets[i].status === "future" ? "future" : "draft"}),
  });
  if (!response.ok) throw new Error(`워드프레스 날짜 저장 응답 ${response.status}`);
  const title = String(targets[i].title?.raw || targets[i].title?.rendered || "").replace(/<[^>]+>/g, "");
  changed.push({제목: title, 발행날짜: new Date(times[i] + 9 * 60 * 60 * 1000).toISOString().replace("T", " ").slice(0, 16)});
}
console.log(JSON.stringify({결과: "됨", 글: changed}));
