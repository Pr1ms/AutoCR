import { describe, expect, it } from "bun:test";
import { check_notes_refactor_strict_size } from "./code-notes";
import { CodeNote, CodeNoteSet } from "../achievements";

describe("[Refactor] Strict sizes enforcement", () => {
  it.each([
    // Edge-case: no size is not a wrong size per se and will be caught by the missing size check
    "This has no size",

    // Atomic types
    "[Lower4] Lives",
    "[Upper4] Continues",
    "[8-bit] Chests flags",
    "[16-bit] Level timer",
    "[24-bit] Character pointer",
    "[32-bit] Money",
    "[8-bit BCD] Lives",
    "[16-bit BCD] Ammo",
    "[24-bit BCD] Level score",
    "[32-bit BCD] Global score",
    "[16-bit BE] Level timer",
    "[24-bit BE] Character pointer",
    "[32-bit BE] Money",
    "[16-bit BE BCD] Ammo",
    "[24-bit BE BCD] Level Score",
    "[32-bit BE BCD] Global Score",
    "[Float] Height",
    "[Float BE] Height",
    "[Double32] X Coordinate",
    "[Double32 BE] X Coordinate",
    "[MBF32] Y Coordinate",
    "[MBF32 LE] Y Coordinate",

    // Dynamic sizes
    "[64 bytes] Track name (ASCII)",
    "[12x4 bytes] Inventory",
  ])("%s is a valid size", (note) => {
    const notes = new CodeNoteSet();
    notes.add(new CodeNote(0x1000, note));
    expect(Array.from(check_notes_refactor_strict_size(notes))).toBeEmpty();
  });

  // Not an exhaustive list for failing cases of course
  it.each([
    "[Gibberish] Current location",
    "[32-bits] Money",
    "[32-bit signed] Money",
    "[32-bit pointer] Character pointer",
    "[ 32-bit] Money",
    "[32-bit ] Money",
    "[32 bit] Money",
    "[64 byte] Track name (ASCII)",
    "[0 bytes] Something empty",
    "[12x4 byte] Inventory",
    "[0x40 bytes] Track name (ASCII)", // wrong array size, possibly an attempt to annotate a flat region of space with hex size
    "[40x0 bytes] A lot of nothing",
  ])("%s is not valid size", (note) => {
    const notes = new CodeNoteSet();
    notes.add(new CodeNote(0x1000, note));
    expect(Array.from(check_notes_refactor_strict_size(notes))).toHaveLength(1);
  });
});
