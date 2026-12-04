/** Short, original quotes for the `fortune` easter egg — not lifted from anywhere. */
export const FORTUNE_QUOTES: string[] = [
  "The best exploit is the one nobody has to explain in the report.",
  "Every system is secure until someone reads the changelog.",
  "ls -la reveals more about a person than their resume does.",
  "Root access is a privilege, not a personality.",
  "The bug was never in the code. It was in the assumption.",
  "A clean git log is a love letter to your future self.",
  "Automate the boring parts so the interesting bugs have room to breathe.",
  "The best defense is understanding how you'd attack it yourself.",
];

export function randomFortune(): string {
  return FORTUNE_QUOTES[Math.floor(Math.random() * FORTUNE_QUOTES.length)];
}
