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
/** Normalize katakana (including half-width kana via NFKC) into hiragana. */
export declare function toHiragana(text: string): string;
/** Detect whether the input contains CJK kanji characters (which cannot be romanized without readings). */
export declare const hasKanji: (text: string) => boolean;
/**
 * Convert kana text to romaji, preserving whitespace/newlines and turning middle dots (・) into spaces.
 */
export declare function toRomaji(text: string, style?: Style, c?: Case, long?: Long): string;
/** Convenience wrapper for Ministry of Foreign Affairs passport Hepburn romanization. */
export declare function toHepburn(text: string, options?: HepburnOptions): string;
/** Convenience wrapper for Kunrei-shiki romanization. */
export declare function toKunrei(text: string, letterCase?: Case): string;
/**
 * Convert single- or multi-line name lists into TSV (`<original>\t<romaji>`) ready to paste into Excel/Sheets.
 * Preserves existing tab-separated columns (e.g. `やまだ\tたろう` -> `やまだ\tたろう\tYAMADA TARO`).
 * Empty/whitespace-only lines are skipped.
 */
export declare function toRomajiTsv(text: string, style?: Style, c?: Case, long?: Long): string;
