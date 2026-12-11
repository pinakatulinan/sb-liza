/**
 * Ready-made narration in /public/voice, named <slug>-<script hash>.mp3.
 * Maps each product to the hash of the script that was recorded, so a script
 * edited later never plays an outdated recording.
 */
export const VOICE_RECORDINGS: Record<string, string> = {
  "sante-barley-canister-stevia": "1f5714a7bd39",
  "sante-barley-sachets-stevia": "0c279f8edb49",
  "sante-barley-canister-pure": "021cca8e5d4b",
  "sante-barley-sachets-10": "8bf1f22292ef",
  "fusion-coffee": "1fc60e92634e",
  "boost-coffee": "c259274c79f4",
  "choco-barley": "f0736415b2f1",
  "fit-n-trim": "41cc35cd203d",
  "daily-c-plus": "6d39495e92f8",
  "natureal-toothpaste": "eb188264465c",
};
