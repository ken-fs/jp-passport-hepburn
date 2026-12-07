import test from "node:test";
import assert from "node:assert/strict";
import { hasKanji, toHepburn, toHiragana, toKunrei, toRomaji, toRomajiTsv } from "../dist/index.js";

test("passport Hepburn: long vowels (standard vs OH)", () => {
  assert.equal(toHepburn("さとう"), "SATO");
  assert.equal(toHepburn("おおの"), "ONO");
  assert.equal(toHepburn("かとう"), "KATO");
  assert.equal(toHepburn("とうきょう"), "TOKYO");
  assert.equal(toHepburn("ゆうこ"), "YUKO");
  assert.equal(toHepburn("けいこ"), "KEIKO");
  assert.equal(toHepburn("にいがた"), "NIIGATA");
  assert.equal(toHepburn("らーめん"), "RAMEN");

  // Non-Hepburn OH applies only to O-row (おう / おお)
  assert.equal(toHepburn("さとう", { long: "oh" }), "SATOH");
  assert.equal(toHepburn("おおの", { long: "oh" }), "OHNO");
  assert.equal(toHepburn("かとう", { long: "oh" }), "KATOH");
  assert.equal(toHepburn("こうの", { long: "oh" }), "KOHNO");
  assert.equal(toHepburn("とうきょう", { long: "oh" }), "TOHKYOH");
  assert.equal(toHepburn("しょうへい", { long: "oh" }), "SHOHHEI");
  assert.equal(toHepburn("りょうこ", { long: "oh" }), "RYOHKO");
  assert.equal(toHepburn("やまだ たろう", { long: "oh" }), "YAMADA TAROH");
  assert.equal(toHepburn("おの", { long: "oh" }), "ONO");
  assert.equal(toHepburn("ゆうこ", { long: "oh" }), "YUKO");
  assert.equal(toHepburn("けいこ", { long: "oh" }), "KEIKO");
  assert.equal(toHepburn("にいがた", { long: "oh" }), "NIIGATA");
  assert.equal(toHepburn("らーめん", { long: "oh" }), "RAMEN");
});

test("passport Hepburn: syllabic n (B/M/P -> M) and no apostrophe", () => {
  assert.equal(toHepburn("かんばやし"), "KAMBAYASHI");
  assert.equal(toHepburn("なんば"), "NAMBA");
  assert.equal(toHepburn("じんぼ"), "JIMBO");
  assert.equal(toHepburn("ほんま"), "HOMMA");
  assert.equal(toHepburn("しんぺい"), "SHIMPEI");
  assert.equal(toHepburn("かんの"), "KANNO");
  assert.equal(toHepburn("しんいち"), "SHINICHI");
});

test("passport Hepburn: sokuon (っ), づ/ぢ, yoon, and loanword kana", () => {
  assert.equal(toHepburn("はっちょう"), "HATCHO");
  assert.equal(toHepburn("べっぷ"), "BEPPU");
  assert.equal(toHepburn("いっしき"), "ISSHIKI");
  assert.equal(toHepburn("はっとり"), "HATTORI");
  assert.equal(toHepburn("ちづこ"), "CHIZUKO");
  assert.equal(toHepburn("ちぢわ"), "CHIJIWA");
  assert.equal(toHepburn("ふじ ちづる つよし"), "FUJI CHIZURU TSUYOSHI");
  assert.equal(toHepburn("きゃ しゃ じゃ ちゃ"), "KYA SHA JA CHA");
  assert.equal(toHepburn("ゔぁいおりん"), "VAIORIN");
  assert.equal(toHepburn("をの"), "ONO");
});

test("katakana, half-width kana, casing, and separators", () => {
  assert.equal(toHiragana("ヤマダ ｽｽﾞｷ"), "やまだ すずき");
  assert.equal(toHepburn("ヤマダ タロウ"), "YAMADA TARO");
  assert.equal(toHepburn("ｽｽﾞｷ"), "SUZUKI");
  assert.equal(toHepburn("カンバヤシ"), "KAMBAYASHI");
  assert.equal(toHepburn("チヅコ"), "CHIZUKO");
  assert.equal(toHepburn("やまだ たろう", { letterCase: "capital" }), "Yamada Taro");
  assert.equal(toHepburn("やまだ・たろう", { letterCase: "capital" }), "Yamada Taro");
  assert.equal(toHepburn("やまだ たろう", { letterCase: "lower" }), "yamada taro");
});

test("Kunrei-shiki rules and OH ignored", () => {
  assert.equal(toKunrei("しんいち"), "sin'iti");
  assert.equal(toKunrei("ちゃ"), "tya");
  assert.equal(toKunrei("ふじ"), "huzi");
  assert.equal(toKunrei("とうきょう"), "toukyou");
  assert.equal(toKunrei("らーめん"), "raamen");
  assert.equal(toKunrei("はっちょう"), "hattyou");
  assert.equal(toKunrei("じゃ"), "zya");
  assert.equal(toKunrei("つ"), "tu");
  assert.equal(toRomaji("さとう", "kunrei", "lower", "oh"), "satou");
});

test("multi-line and batch TSV conversion for Excel/Sheets", () => {
  assert.equal(
    toHepburn("やまだ たろう\nさとう はなこ\nかんばやし ちづこ"),
    "YAMADA TARO\nSATO HANAKO\nKAMBAYASHI CHIZUKO",
  );
  assert.equal(
    toRomajiTsv("やまだ たろう"),
    "やまだ たろう\tYAMADA TARO",
  );
  assert.equal(
    toRomajiTsv("やまだ\tたろう\nさとう\tはなこ"),
    "やまだ\tたろう\tYAMADA TARO\nさとう\tはなこ\tSATO HANAKO",
  );
  assert.equal(
    toRomajiTsv("さとう\tはなこ\r\n\r\nおおの\tゆうこ\r\n", "passport", "upper", "oh"),
    "さとう\tはなこ\tSATOH HANAKO\nおおの\tゆうこ\tOHNO YUKO",
  );
  assert.equal(
    toRomajiTsv("かんばやし ちづこ\n", "passport", "capital"),
    "かんばやし ちづこ\tKambayashi Chizuko",
  );
  assert.equal(toRomajiTsv("   \n\n"), "");
});

test("kanji detection", () => {
  assert.equal(hasKanji("山田 太郎"), true);
  assert.equal(hasKanji("佐々木"), true);
  assert.equal(hasKanji("やまだ たろう"), false);
  assert.equal(hasKanji("ヤマダ タロウ"), false);
});
