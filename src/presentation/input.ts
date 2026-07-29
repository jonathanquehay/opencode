import type { Interface } from 'node:readline/promises';

export function question(rl: Interface, prompt: string): Promise<string> {
  return rl.question(prompt);
}
