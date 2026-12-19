'use client';

import { createInitialDemoState, DemoState, SCRIPTED_NUDGE_REPLIES, SCRIPTED_SPARK_REPLIES } from './demo-data';
import type { TrailEntry, SparkPrompt, SomedayCapsule, PickCard, PickSwipe, NudgeRecord } from './db';
import { Haptics } from './haptics';

const STORAGE_KEY = 'u_demo_state_v1';

let memoryState: DemoState | null = null;
const pendingTimers = new Set<ReturnType<typeof setTimeout>>();

function schedule(fn: () => void, ms: number) {
  const timer = setTimeout(() => {
    pendingTimers.delete(timer);
    fn();
  }, ms);
  pendingTimers.add(timer);
}

export function clearDemoTimers() {
  pendingTimers.forEach((t) => clearTimeout(t));
  pendingTimers.clear();
}

export function loadDemoState(): DemoState {
  if (typeof window === 'undefined') {
    return createInitialDemoState();
  }
  if (memoryState) return memoryState;

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed && Array.isArray(parsed.trailEntries)) {
        memoryState = parsed;
        return parsed;
      }
    }
  } catch {
    // sessionStorage unavailable or malformed — fall back to fresh seed
  }

  const initial = createInitialDemoState();
  memoryState = initial;
  saveDemoState(initial);
  return initial;
}

function saveDemoState(state: DemoState) {
  memoryState = state;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in sandboxed iframes/browsers
  }
}

export function clearDemoState() {
  clearDemoTimers();
  memoryState = null;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

function emit(eventName: string, detail: unknown) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(eventName, { detail }));
}

// ── Trail ───────────────────────────────────────────────────────────────────

export function addDemoTrailEntry(entry: TrailEntry): TrailEntry[] {
  const state = loadDemoState();
  const next = [entry, ...state.trailEntries.filter((e) => e.id !== entry.id)];
  saveDemoState({ ...state, trailEntries: next });
  emit('u-demo-trail', next);
  return next;
}

export function toggleDemoTrailLike(id: string): TrailEntry[] {
  const state = loadDemoState();
  const next = state.trailEntries.map((item) => {
    if (item.id !== id) return item;
    const isLiked = !item.likedByMe;
    return {
      ...item,
      likedByMe: isLiked,
      likesCount: isLiked ? item.likesCount + 1 : Math.max(0, item.likesCount - 1),
    };
  });
  saveDemoState({ ...state, trailEntries: next });
  emit('u-demo-trail', next);
  return next;
}

// ── Spark (with scripted realtime blind-reveal reply) ───────────────────────

export function submitDemoSparkAnswer(promptId: string, answerText: string): SparkPrompt[] {
  const state = loadDemoState();
  const target = state.sparkPrompts.find((p) => p.id === promptId);
  const nowIso = new Date().toISOString();

  const updatedPrompt: SparkPrompt = target
    ? { ...target, userAnswer: answerText, revealed: Boolean(target.partnerAnswer), answeredAt: nowIso }
    : {
        id: promptId,
        date: new Date().toISOString().split('T')[0],
        question: 'What is one tiny habit of mine from this week that quietly made you smile?',
        category: 'Daily Check-in',
        userAnswer: answerText,
        revealed: false,
        answeredAt: nowIso,
      };

  const nextPrompts = target
    ? state.sparkPrompts.map((p) => (p.id === promptId ? updatedPrompt : p))
    : [updatedPrompt, ...state.sparkPrompts];

  saveDemoState({ ...state, sparkPrompts: nextPrompts });
  emit('u-demo-spark', nextPrompts);

  // If Rohan hasn't answered yet, deliver a scripted realtime reply so the visitor sees the reveal!
  if (!updatedPrompt.partnerAnswer) {
    const reply =
      SCRIPTED_SPARK_REPLIES[Math.floor(Math.random() * SCRIPTED_SPARK_REPLIES.length)];

    schedule(() => {
      const latest = loadDemoState();
      const exists = latest.sparkPrompts.find((p) => p.id === promptId);
      if (!exists || exists.revealed) return;

      const revealedPrompt: SparkPrompt = {
        ...exists,
        partnerAnswer: reply,
        revealed: true,
        answeredAt: new Date().toISOString(),
      };

      const updatedList = latest.sparkPrompts.map((p) =>
        p.id === promptId ? revealedPrompt : p
      );
      saveDemoState({ ...latest, sparkPrompts: updatedList });
      Haptics.sparkReveal();
      emit('u-demo-spark', updatedList);
    }, 2800);
  }

  return nextPrompts;
}

export function replaceDemoTodaySpark(question: string, category: string): SparkPrompt[] {
  const state = loadDemoState();
  const todayStr = new Date().toISOString().split('T')[0];
  const newPrompt: SparkPrompt = {
    id: `demo-s-${todayStr}-${Date.now().toString(36)}`,
    date: todayStr,
    question,
    category,
    revealed: false,
  };

  const others = state.sparkPrompts.filter((p) => p.date !== todayStr);
  const next = [newPrompt, ...others];
  saveDemoState({ ...state, sparkPrompts: next });
  emit('u-demo-spark', next);
  return next;
}

// ── Someday Capsules ────────────────────────────────────────────────────────

export function addDemoCapsule(capsule: SomedayCapsule): SomedayCapsule[] {
  const state = loadDemoState();
  const next = [...state.somedayCapsules, capsule].sort(
    (a, b) => new Date(a.unlockDate).getTime() - new Date(b.unlockDate).getTime()
  );
  saveDemoState({ ...state, somedayCapsules: next });
  emit('u-demo-someday', next);
  return next;
}

export function unlockDemoCapsule(id: string): SomedayCapsule[] {
  const state = loadDemoState();
  const next = state.somedayCapsules.map((c) =>
    c.id === id ? { ...c, isUnlocked: true } : c
  );
  saveDemoState({ ...state, somedayCapsules: next });
  emit('u-demo-someday', next);
  return next;
}

// ── Pick Cards & Swipes (with scripted delayed match) ───────────────────────

export function addDemoPickCards(cards: PickCard[]): PickCard[] {
  const state = loadDemoState();
  const existingIds = new Set(state.pickCards.map((c) => c.id));
  const fresh = cards.filter((c) => !existingIds.has(c.id));
  const nextCards = [...fresh, ...state.pickCards];

  // Mark the first fresh card as already liked by Rohan for quick delight
  const nextSwipes = { ...state.pickSwipes };
  if (fresh[0]) {
    nextSwipes[fresh[0].id] = {
      cardId: fresh[0].id,
      partnerSwipe: 'right',
      matched: false,
      timestamp: new Date().toISOString(),
    };
  }

  saveDemoState({ ...state, pickCards: nextCards, pickSwipes: nextSwipes });
  emit('u-demo-pick-cards', nextCards);
  emit('u-demo-pick-swipes', nextSwipes);
  return nextCards;
}

export function recordDemoSwipe(
  cardId: string,
  direction: 'left' | 'right'
): { swipes: Record<string, PickSwipe>; matched: boolean } {
  const state = loadDemoState();
  const existing = state.pickSwipes[cardId] || {
    cardId,
    matched: false,
    timestamp: new Date().toISOString(),
  };

  const isMatch = direction === 'right' && existing.partnerSwipe === 'right';
  const nextSwipe: PickSwipe = {
    ...existing,
    userSwipe: direction,
    matched: isMatch,
    timestamp: new Date().toISOString(),
  };

  const nextSwipes = { ...state.pickSwipes, [cardId]: nextSwipe };
  saveDemoState({ ...state, pickSwipes: nextSwipes });
  emit('u-demo-pick-swipes', nextSwipes);

  // If user swiped right on a card Rohan hasn't voted on yet, occasionally have him match shortly after
  if (direction === 'right' && !existing.partnerSwipe) {
    schedule(() => {
      const latest = loadDemoState();
      const current = latest.pickSwipes[cardId];
      if (!current || current.userSwipe !== 'right' || current.matched) return;

      const matchedSwipe: PickSwipe = {
        ...current,
        partnerSwipe: 'right',
        matched: true,
        timestamp: new Date().toISOString(),
      };
      const updatedSwipes = { ...latest.pickSwipes, [cardId]: matchedSwipe };
      saveDemoState({ ...latest, pickSwipes: updatedSwipes });
      emit('u-demo-pick-swipes', updatedSwipes);
      emit('u-demo-pick-match', cardId);
    }, 2600);
  }

  return { swipes: nextSwipes, matched: isMatch };
}

// ── Nudges (with scripted realtime reply toast) ─────────────────────────────

export function sendDemoNudge(emoji: string, label: string): NudgeRecord[] {
  const state = loadDemoState();
  const newNudge: NudgeRecord = {
    id: `demo-n-${Date.now()}`,
    sender: 'You',
    emoji,
    label,
    timestamp: new Date().toISOString(),
    viewed: true,
  };

  const next = [newNudge, ...state.nudges];
  saveDemoState({ ...state, nudges: next });
  emit('u-demo-nudges', next);

  // Scripted realtime reply from Rohan arrives ~2.8s later
  const replyPreset =
    SCRIPTED_NUDGE_REPLIES[Math.floor(Math.random() * SCRIPTED_NUDGE_REPLIES.length)];

  schedule(() => {
    const latest = loadDemoState();
    const reply: NudgeRecord = {
      id: `demo-n-reply-${Date.now()}`,
      sender: 'Rohan',
      emoji: replyPreset.emoji,
      label: replyPreset.label,
      timestamp: new Date().toISOString(),
      viewed: false,
    };
    const updatedList = [reply, ...latest.nudges];
    saveDemoState({ ...latest, nudges: updatedList });
    Haptics.softTap();
    emit('u-demo-nudges', updatedList);
    emit('u-demo-new-nudge', reply);
  }, 2800);

  return next;
}
