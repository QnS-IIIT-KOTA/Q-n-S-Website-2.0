/**
 * Tiny loading registry feeding the 0–100 preloader (design-system.md §7).
 * Real work registers weighted tasks: fonts, GPU detection, scene chunks, first rendered frame.
 * `introDone` resolves when the preloader has lifted (or immediately when it is skipped),
 * so hero headline reveals can start in sync with the curtain.
 */
type Listener = (p: number) => void;

const tasks = new Map<string, { weight: number; done: boolean }>();
const listeners = new Set<Listener>();

export function progress() {
  let total = 0;
  let done = 0;
  tasks.forEach((t) => {
    total += t.weight;
    if (t.done) done += t.weight;
  });
  return total === 0 ? 1 : done / total;
}

const emit = () => listeners.forEach((l) => l(progress()));

export function track<T>(name: string, work: Promise<T>, weight = 1): Promise<T> {
  if (!tasks.has(name)) tasks.set(name, { weight, done: false });
  emit();
  const finish = () => {
    const t = tasks.get(name);
    if (t) t.done = true;
    emit();
  };
  work.then(finish, finish);
  return work;
}

/** Register a task now and complete it later. */
export function begin(name: string, weight = 1) {
  let resolve!: () => void;
  const p = new Promise<void>((r) => (resolve = r));
  track(name, p, weight);
  return resolve;
}

export function onProgress(l: Listener) {
  listeners.add(l);
  l(progress());
  return () => {
    listeners.delete(l);
  };
}

let markIntro!: () => void;
export const introDone = new Promise<void>((r) => (markIntro = r));
export const finishIntro = () => markIntro();

const pending = new Map<string, () => void>();
/** Declare a task by name that some component will `complete()` later. */
export function expect(name: string, weight = 1) {
  if (!pending.has(name)) pending.set(name, begin(name, weight));
}
export function complete(name: string) {
  pending.get(name)?.();
}
