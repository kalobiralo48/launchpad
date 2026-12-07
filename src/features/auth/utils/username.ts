const ADJECTIVES = [
  "swift",
  "cosmic",
  "solar",
  "lunar",
  "stellar",
  "neon",
  "astral",
  "zenith",
  "vivid",
  "silent",
  "brave",
  "frost",
  "amber",
  "shadow",
  "calm",
  "wild",
  "hyper",
  "mystic",
  "radiant",
  "golden",
  "iron",
  "phantom",
  "crimson",
  "velvet",
  "turbo",
  "prime",
  "nova",
  "pulse",
  "cobalt",
  "breeze",
  "blaze",
  "silver",
  "dusk",
  "dawn",
  "crystal",
  "urban",
  "polar",
  "bold",
  "keen",
  "grand",
] as const;

const NOUNS = [
  "falcon",
  "lynx",
  "badger",
  "wolf",
  "otter",
  "tiger",
  "hawk",
  "panda",
  "fox",
  "sparrow",
  "phoenix",
  "rider",
  "voyager",
  "nomad",
  "pilot",
  "ranger",
  "comet",
  "orbit",
  "spark",
  "blade",
  "seeker",
  "runner",
  "wave",
  "harbor",
  "atlas",
  "beacon",
  "crest",
  "stride",
  "drift",
  "forge",
  "apex",
  "echo",
  "raven",
  "jaguar",
  "prowler",
  "scout",
  "sentinel",
  "weaver",
  "arrow",
  "cipher",
] as const;

function getRandomInt(min: number, max: number): number {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.getRandomValues === "function"
  ) {
    const range = max - min + 1;
    const array = new Uint32Array(1);
    globalThis.crypto.getRandomValues(array);
    return min + (array[0] % range);
  }
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateUsername(_email?: string, customSuffix?: string): string {
  const adj = ADJECTIVES[getRandomInt(0, ADJECTIVES.length - 1)] ?? "swift";
  const noun = NOUNS[getRandomInt(0, NOUNS.length - 1)] ?? "falcon";
  const num = customSuffix ?? String(getRandomInt(10, 99));

  return `${adj}_${noun}${num}`;
}
