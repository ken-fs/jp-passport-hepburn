/**
 * Zero-dependency Japanese Passport Hepburn (外務省ヘボン式) & Kunrei-shiki romaji converter.
 *
 * Converts hiragana and katakana (full-width or half-width) to romaji following
 * the Ministry of Foreign Affairs of Japan (外務省) passport romanization rules.
 * Kanji is intentionally left untouched because kanji readings are ambiguous without a dictionary.
 */

export type Style = "passport" | "kunrei";
export type Case = "upper" | "capital" | "lower";
/**
 * Passport long-vowel handling for O-row sounds (おう / おお):
 * - `"none"`: standard passport Hepburn — drop long vowel (さとう -> SATO, おおの -> ONO)
 * - `"oh"`: non-Hepburn OH spelling (さとう -> SATOH, おおの -> OHNO); うう stays U (ゆうこ -> YUKO)
 * Ignored in `"kunrei"` style.
 */
export type Long = "none" | "oh";

export interface HepburnOptions {
  letterCase?: Case;
  long?: Long;
}

// 2-character kana combinations (yoon & common loanword sounds): [Hepburn, Kunrei]
const DIGRAPHS: Record<string, [string, string]> = {
  きゃ: ["kya", "kya"], きゅ: ["kyu", "kyu"], きょ: ["kyo", "kyo"],
  ぎゃ: ["gya", "gya"], ぎゅ: ["gyu", "gyu"], ぎょ: ["gyo", "gyo"],
  しゃ: ["sha", "sya"], しゅ: ["shu", "syu"], しょ: ["sho", "syo"], しぇ: ["she", "sye"],
  じゃ: ["ja", "zya"], じゅ: ["ju", "zyu"], じょ: ["jo", "zyo"], じぇ: ["je", "zye"],
  ちゃ: ["cha", "tya"], ちゅ: ["chu", "tyu"], ちょ: ["cho", "tyo"], ちぇ: ["che", "tye"],
  ぢゃ: ["ja", "zya"], ぢゅ: ["ju", "zyu"], ぢょ: ["jo", "zyo"],
  にゃ: ["nya", "nya"], にゅ: ["nyu", "nyu"], にょ: ["nyo", "nyo"],
  ひゃ: ["hya", "hya"], ひゅ: ["hyu", "hyu"], ひょ: ["hyo", "hyo"],
  びゃ: ["bya", "bya"], びゅ: ["byu", "byu"], びょ: ["byo", "byo"],
  ぴゃ: ["pya", "pya"], ぴゅ: ["pyu", "pyu"], ぴょ: ["pyo", "pyo"],
  みゃ: ["mya", "mya"], みゅ: ["myu", "myu"], みょ: ["myo", "myo"],
  りゃ: ["rya", "rya"], りゅ: ["ryu", "ryu"], りょ: ["ryo", "ryo"],
  // Common loanword sounds outside the standard passport table
  ふぁ: ["fa", "fa"], ふぃ: ["fi", "fi"], ふぇ: ["fe", "fe"], ふぉ: ["fo", "fo"],
  てぃ: ["ti", "ti"], でぃ: ["di", "di"], とぅ: ["tu", "tu"], どぅ: ["du", "du"],
  うぃ: ["wi", "wi"], うぇ: ["we", "we"], うぉ: ["wo", "wo"], いぇ: ["ye", "ye"],
  つぁ: ["tsa", "tsa"], つぃ: ["tsi", "tsi"], つぇ: ["tse", "tse"], つぉ: ["tso", "tso"],
  ゔぁ: ["va", "va"], ゔぃ: ["vi", "vi"], ゔぇ: ["ve", "ve"], ゔぉ: ["vo", "vo"],
};

const MONO: Record<string, [string, string]> = {
  あ: ["a", "a"], い: ["i", "i"], う: ["u", "u"], え: ["e", "e"], お: ["o", "o"],
  か: ["ka", "ka"], き: ["ki", "ki"], く: ["ku", "ku"], け: ["ke", "ke"], こ: ["ko", "ko"],
  が: ["ga", "ga"], ぎ: ["gi", "gi"], ぐ: ["gu", "gu"], げ: ["ge", "ge"], ご: ["go", "go"],
  さ: ["sa", "sa"], し: ["shi", "si"], す: ["su", "su"], せ: ["se", "se"], そ: ["so", "so"],
  ざ: ["za", "za"], じ: ["ji", "zi"], ず: ["zu", "zu"], ぜ: ["ze", "ze"], ぞ: ["zo", "zo"],
  た: ["ta", "ta"], ち: ["chi", "ti"], つ: ["tsu", "tu"], て: ["te", "te"], と: ["to", "to"],
  だ: ["da", "da"], ぢ: ["ji", "zi"], づ: ["zu", "zu"], で: ["de", "de"], ど: ["do", "do"],
  な: ["na", "na"], に: ["ni", "ni"], ぬ: ["nu", "nu"], ね: ["ne", "ne"], の: ["no", "no"],
  は: ["ha", "ha"], ひ: ["hi", "hi"], ふ: ["fu", "hu"], へ: ["he", "he"], ほ: ["ho", "ho"],
  ば: ["ba", "ba"], び: ["bi", "bi"], ぶ: ["bu", "bu"], べ: ["be", "be"], ぼ: ["bo", "bo"],
  ぱ: ["pa", "pa"], ぴ: ["pi", "pi"], ぷ: ["pu", "pu"], ぺ: ["pe", "pe"], ぽ: ["po", "po"],
  ま: ["ma", "ma"], み: ["mi", "mi"], む: ["mu", "mu"], め: ["me", "me"], も: ["mo", "mo"],
  や: ["ya", "ya"], ゆ: ["yu", "yu"], よ: ["yo", "yo"],
  ら: ["ra", "ra"], り: ["ri", "ri"], る: ["ru", "ru"], れ: ["re", "re"], ろ: ["ro", "ro"],
  わ: ["wa", "wa"], ゐ: ["i", "i"], ゑ: ["e", "e"], を: ["o", "o"], ゔ: ["vu", "vu"],
  ぁ: ["a", "a"], ぃ: ["i", "i"], ぅ: ["u", "u"], ぇ: ["e", "e"], ぉ: ["o", "o"],
  ゃ: ["ya", "ya"], ゅ: ["yu", "yu"], ょ: ["yo", "yo"], ゎ: ["wa", "wa"], ゕ: ["ka", "ka"], ゖ: ["ke", "ke"],
};

/** Normalize katakana (including half-width kana via NFKC) into hiragana. */
export function toHiragana(text: string): string {
  return text.normalize("NFKC").replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/** Detect whether the input contains CJK kanji characters (which cannot be romanized without readings). */
export const hasKanji = (text: string): boolean => /[㐀-鿿豈-﫿々〆]/.test(text);

function convertWord(word: string, style: Style, long: Long = "none"): string {
  const k = style === "passport" ? 0 : 1;
  const s = toHiragana(word);
  const sylls: { kana: string; roma: string }[] = [];
  for (let i = 0; i < s.length; ) {
    const two = s.slice(i, i + 2);
    if (DIGRAPHS[two]) {
      sylls.push({ kana: two, roma: DIGRAPHS[two][k] });
      i += 2;
      continue;
    }
    const one = s[i];
    sylls.push({ kana: one, roma: MONO[one]?.[k] ?? one });
    i += 1;
  }
  let out = "";
  for (let i = 0; i < sylls.length; i++) {
    const { kana, roma } = sylls[i];
    const next = sylls[i + 1]?.roma ?? "";
    if (kana === "っ") {
      // Sokuon: double the next consonant; before `ch`, passport Hepburn uses `t` (っち -> tchi).
      if (/^[a-z]/.test(next) && !/^[aiueo]/.test(next)) out += style === "passport" && next.startsWith("ch") ? "t" : next[0];
      continue;
    }
    if (kana === "ん") {
      if (style === "passport") out += /^[bmp]/.test(next) ? "m" : "n";
      else out += /^[aiueoy]/.test(next) ? "n'" : "n";
      continue;
    }
    if (kana === "ー") {
      if (style === "kunrei") out += out.match(/[aiueo](?!.*[aiueo])/)?.[0] ?? "";
      continue;
    }
    // Passport long vowels: おう/おお -> o (or oh when long === "oh"), うう -> u.
    if (style === "passport" && ((kana === "う" && /[ou]$/.test(out)) || (kana === "お" && /o$/.test(out)))) {
      const prevRoma = sylls[i - 1]?.roma ?? "";
      if (kana === "う" ? /[ou]$/.test(prevRoma) : /o$/.test(prevRoma)) {
        if (long === "oh" && /o$/.test(prevRoma)) out += "h";
        continue;
      }
    }
    out += roma;
  }
  return out;
}

function applyCase(s: string, c: Case): string {
  if (c === "upper") return s.toUpperCase();
  if (c === "capital") return s.replace(/(^|[\s・\-])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
  return s;
}

/**
 * Convert kana text to romaji, preserving whitespace/newlines and turning middle dots (・) into spaces.
 */
export function toRomaji(text: string, style: Style = "passport", c: Case = "upper", long: Long = "none"): string {
  const converted = text.split(/([\s・]+)/).map((part) => (/^[\s・]+$/.test(part) || !part ? part.replace(/・/g, " ") : convertWord(part, style, long)));
  return applyCase(converted.join(""), c);
}

/** Convenience wrapper for Ministry of Foreign Affairs passport Hepburn romanization. */
export function toHepburn(text: string, options: HepburnOptions = {}): string {
  const { letterCase = "upper", long = "none" } = options;
  return toRomaji(text, "passport", letterCase, long);
}

/** Convenience wrapper for Kunrei-shiki romanization. */
export function toKunrei(text: string, letterCase: Case = "lower"): string {
  return toRomaji(text, "kunrei", letterCase, "none");
}

/**
 * Convert single- or multi-line name lists into TSV (`<original>\t<romaji>`) ready to paste into Excel/Sheets.
 * Preserves existing tab-separated columns (e.g. `やまだ\tたろう` -> `やまだ\tたろう\tYAMADA TARO`).
 * Empty/whitespace-only lines are skipped.
 */
export function toRomajiTsv(text: string, style: Style = "passport", c: Case = "upper", long: Long = "none"): string {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0)
    .map((line) => {
      const normalized = line.includes("\t") ? line.replace(/\t+/g, " ") : line;
      return `${line}\t${toRomaji(normalized, style, c, long)}`;
    })
    .join("\n");
}
