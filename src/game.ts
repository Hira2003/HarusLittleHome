import { levels } from './levels.ts';

export const catalogue = [
  { id: 'table', name: 'Tea table', price: 25, note: 'Tea and fresh flowers for two.' },
  { id: 'teddy', name: 'Teddy bear', price: 20, note: 'An expert at keeping secrets.' },
  { id: 'plant', name: 'Monstera', price: 30, note: 'A little patch of green by the window.' },
  { id: 'clock', name: 'Kitty clock', price: 40, note: 'Always five minutes from a catnap.' },
  { id: 'basket', name: 'Yarn basket', price: 45, note: 'A new scarf in the making.' },
  { id: 'chair', name: 'Daisy chair', price: 65, note: 'Just the spot for a good book.' },
  { id: 'shelf', name: 'Bookshelf', price: 85, note: 'Room for every story and every notebook.' },
  { id: 'fridge', name: 'Mint fridge', price: 100, note: 'Cold lemonade after a long quiz.' },
  { id: 'bed', name: 'Starry bed', price: 135, note: 'Sweet dreams under a sky of stars.' },
] as const;

export type Item = typeof catalogue[number];
export type ItemId = Item['id'];
export type Save = { completed: number; owned: ItemId[]; hidden: ItemId[]; motion: boolean };
export type Action =
  | { type: 'finish'; level: number }
  | { type: 'buy' | 'place' | 'store'; id: ItemId }
  | { type: 'motion' | 'reset' };

export const saveKey = 'harus-little-home-v1';
export const fresh: Save = { completed: 0, owned: [], hidden: [], motion: true };

// The balance has one source of truth, even after a replay, a reload or a double tap.
export const coins = ({ completed, owned }: Save) =>
  levels.slice(0, completed).reduce((n, l) => n + l.reward, 0) -
  catalogue.reduce((n, item) => n + (owned.includes(item.id) ? item.price : 0), 0);

export function update(save: Save, action: Action): Save {
  switch (action.type) {
    case 'finish':
      if (action.level !== save.completed || !levels[action.level]) return save;
      return { ...save, completed: save.completed + 1 };
    case 'buy': {
      const item = catalogue.find(i => i.id === action.id);
      if (!item || save.owned.includes(item.id) || coins(save) < item.price) return save;
      return { ...save, owned: [...save.owned, item.id] };
    }
    case 'store':
      if (!save.owned.includes(action.id) || save.hidden.includes(action.id)) return save;
      return { ...save, hidden: [...save.hidden, action.id] };
    case 'place':
      return { ...save, hidden: save.hidden.filter(id => id !== action.id) };
    case 'motion':
      return { ...save, motion: !save.motion };
    case 'reset':
      return fresh;
  }
}

export function readSave(raw: string | null): Save {
  if (raw === null) return fresh;
  const data = JSON.parse(raw);
  if (!data || !Number.isInteger(data.completed) || data.completed < 0 ||
      data.completed > levels.length || !Array.isArray(data.owned) || !Array.isArray(data.hidden))
    throw new Error('Unreadable save');
  const owned = Array.from(new Set<ItemId>(data.owned)).filter(id => catalogue.some(i => i.id === id));
  const hidden = Array.from(new Set<ItemId>(data.hidden)).filter(id => owned.includes(id));
  const save = { completed: data.completed, owned, hidden, motion: data.motion !== false };
  if (coins(save) < 0) throw new Error('Invalid balance');
  return save;
}

export type Round = {
  level: number;
  step: number;
  practice: boolean;
  misses: number[];
  solved: boolean;
};

export function startRound(save: Save, level: number): Round | null {
  if (!levels[level] || level > save.completed) return null;
  return { level, step: 0, practice: level < save.completed, misses: [], solved: false };
}

export function answer(round: Round, choice: number): Round {
  const q = levels[round.level].questions[round.step];
  if (round.solved || round.misses.includes(choice) || !q.choices[choice]) return round;
  if (q.correct === choice) return { ...round, solved: true };
  return { ...round, misses: [...round.misses, choice] };
}

export const lastQuestion = (round: Round) =>
  round.step === levels[round.level].questions.length - 1;

export function advance(round: Round): Round {
  if (!round.solved || lastQuestion(round)) return round;
  return { ...round, step: round.step + 1, misses: [], solved: false };
}
