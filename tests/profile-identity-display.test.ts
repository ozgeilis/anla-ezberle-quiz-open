import assert from "node:assert/strict";
import test from "node:test";
import {
  visibleDisplayName,
  visibleHandle,
} from "../src/features/profile/identity-display";

test("profile name never shows emails, UUIDs or placeholder values", () => {
  for (const unsafe of [
    "ali@example.com",
    "  someone.name+tag@mail.co ",
    "3f2504e0-4f89-11d3-9a0c-0305e82c3301",
    "3F2504E04F8911D39A0C0305E82C3301",
    "undefined",
    "null",
    "autoOyuncu",
    "auto_oyuncu42",
    "",
    "   ",
    "Oyuncu",
  ])
    assert.equal(visibleDisplayName(unsafe, "Player"), "Player", unsafe);
  assert.equal(visibleDisplayName(undefined, "Oyuncu"), "Oyuncu");
  assert.equal(visibleDisplayName(null, "Oyuncu"), "Oyuncu");
});

test("profile name keeps real Turkish names unchanged", () => {
  for (const name of ["Özge", "İsmail Çağrı Şükrü", "Ayşe Nur Gündoğdu-Yılmaz"])
    assert.equal(visibleDisplayName(name, "Oyuncu"), name);
});

test("handle shows only a real user-chosen username with a single @", () => {
  assert.equal(visibleHandle("ozge_42"), "@ozge_42");
  for (const absent of [
    null,
    undefined,
    "",
    "@already",
    "user@example.com",
    "3f2504e0-4f89-11d3-9a0c-0305e82c3301",
    "undefined",
  ])
    assert.equal(visibleHandle(absent), null, String(absent));
});
