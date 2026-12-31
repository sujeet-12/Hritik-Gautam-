import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  ALLOWED_ARCADE_GAMES,
  ALLOWED_CONTACT_TOPICS,
  EMAIL_PATTERN,
  sanitizeArcadeScorePayload,
  sanitizeContactPayload,
  sanitizeGuestbookPayload,
  type ArcadeGameId,
  type ContactTopic,
  type GuestbookMood,
} from '../utils/officeLogic';
import {
  countActivePresence,
  sanitizePresencePayload,
} from '../utils/studioLogic';

export type ContactStatus = 'new' | 'read' | 'archived';

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
  status: ContactStatus;
  createdAtMs: number;
}

export interface GuestbookEntryRecord {
  id: string;
  authorUid: string;
  authorName: string;
  roleTag: string;
  message: string;
  mood: GuestbookMood;
  isPublic: boolean;
  createdAtMs: number;
  pinned?: boolean;
  adminReply?: string;
  adminRepliedAtMs?: number;
}

export type ReactionKind = 'like' | 'fire' | 'wow';
export type UserReaction = ReactionKind | 'none';

export interface ProjectReactionSummary {
  projectId: string;
  likeCount: number;
  fireCount: number;
  wowCount: number;
}

function toMillis(value: unknown): number {
  if (
    value &&
    typeof value === 'object' &&
    'toMillis' in value &&
    typeof (value as Timestamp).toMillis === 'function'
  ) {
    return (value as Timestamp).toMillis();
  }
  return Date.now();
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Promise<string> {
  const clean = sanitizeContactPayload(input);
  if (!clean.name) throw new Error('Please enter your name.');
  if (!EMAIL_PATTERN.test(clean.email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!ALLOWED_CONTACT_TOPICS.includes(clean.topic)) {
    throw new Error('Please pick a valid collaboration topic.');
  }
  if (!clean.message) throw new Error('Please write a short project message.');

  const path = 'contactMessages';
  try {
    const docRef = await addDoc(collection(db, path), {
      name: clean.name,
      email: clean.email,
      topic: clean.topic,
      message: clean.message,
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchContactMessages(): Promise<ContactMessageRecord[]> {
  const path = 'contactMessages';
  try {
    const q = query(
      collection(db, path),
      where('status', 'in', ['new', 'read', 'archived']),
      orderBy('createdAt', 'desc'),
      orderBy(documentId(), 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
        topic: (data.topic as ContactTopic) ?? 'UI/UX Design',
        message: String(data.message ?? ''),
        status: (data.status as ContactStatus) ?? 'new',
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatus(
  messageId: string,
  status: ContactStatus,
): Promise<void> {
  const path = `contactMessages/${messageId}`;
  try {
    await updateDoc(doc(db, 'contactMessages', messageId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessage(messageId: string): Promise<void> {
  const path = `contactMessages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'contactMessages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUnreadContactCount(
  onUpdate: (count: number) => void,
): () => void {
  const q = query(
    collection(db, 'contactMessages'),
    where('status', '==', 'new'),
    limit(50),
  );
  return onSnapshot(
    q,
    (snap) => onUpdate(snap.size),
    () => onUpdate(0),
  );
}

export function subscribeGuestbookEntries(
  onUpdate: (entries: GuestbookEntryRecord[]) => void,
  onError?: (err: unknown) => void,
): () => void {
  const path = 'guestbookEntries';
  const q = query(
    collection(db, path),
    where('isPublic', '==', true),
    orderBy('createdAt', 'desc'),
    orderBy(documentId(), 'desc'),
    limit(30),
  );
  return onSnapshot(
    q,
    (snap) => {
      const entries = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          authorUid: String(data.authorUid ?? ''),
          authorName: String(data.authorName ?? 'Visitor'),
          roleTag: String(data.roleTag ?? ''),
          message: String(data.message ?? ''),
          mood: (data.mood as GuestbookMood) ?? 'spark',
          isPublic: Boolean(data.isPublic),
          createdAtMs: toMillis(data.createdAt),
          pinned: Boolean(data.pinned),
          adminReply:
            typeof data.adminReply === 'string' && data.adminReply.trim()
              ? data.adminReply.trim()
              : undefined,
          adminRepliedAtMs: data.adminRepliedAt
            ? toMillis(data.adminRepliedAt)
            : undefined,
        };
      });
      entries.sort((a, b) => {
        const pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
        if (pinDiff !== 0) return pinDiff;
        return b.createdAtMs - a.createdAtMs;
      });
      onUpdate(entries);
    },
    (error) => {
      if (onError) onError(error);
      else console.error('Guestbook listener error:', error);
    },
  );
}

export async function updateGuestbookPin(
  entryId: string,
  pinned: boolean,
): Promise<void> {
  const path = `guestbookEntries/${entryId}`;
  try {
    await updateDoc(doc(db, 'guestbookEntries', entryId), { pinned });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function replyToGuestbookEntry(
  entryId: string,
  replyText: string,
): Promise<void> {
  const clean = replyText.trim().slice(0, 400);
  const path = `guestbookEntries/${entryId}`;
  try {
    await updateDoc(doc(db, 'guestbookEntries', entryId), {
      adminReply: clean,
      adminRepliedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addGuestbookEntry(input: {
  authorUid: string;
  authorName: string;
  roleTag: string;
  message: string;
  mood: GuestbookMood;
}): Promise<string> {
  const clean = sanitizeGuestbookPayload(input);
  if (!clean.authorName) throw new Error('Please enter your display name.');
  if (!clean.message) throw new Error('Please write a short note.');

  const path = 'guestbookEntries';
  try {
    const ref = await addDoc(collection(db, path), {
      authorUid: input.authorUid,
      authorName: clean.authorName,
      roleTag: clean.roleTag,
      message: clean.message,
      mood: clean.mood,
      isPublic: true,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGuestbookEntry(entryId: string): Promise<void> {
  const path = `guestbookEntries/${entryId}`;
  try {
    await deleteDoc(doc(db, 'guestbookEntries', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllProjectReactions(): Promise<
  Record<string, ProjectReactionSummary>
> {
  const path = 'projectReactions';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    const map: Record<string, ProjectReactionSummary> = {};
    for (const d of snap.docs) {
      const data = d.data();
      const projectId = String(data.projectId ?? d.id);
      map[projectId] = {
        projectId,
        likeCount: Math.max(0, Number(data.likeCount ?? 0)),
        fireCount: Math.max(0, Number(data.fireCount ?? 0)),
        wowCount: Math.max(0, Number(data.wowCount ?? 0)),
      };
    }
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserProjectVote(
  projectId: string,
  uid: string,
): Promise<UserReaction> {
  const path = `projectReactions/${projectId}/votes/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'projectReactions', projectId, 'votes', uid));
    if (!snap.exists()) return 'none';
    const reaction = snap.data().reaction;
    if (reaction === 'like' || reaction === 'fire' || reaction === 'wow') {
      return reaction;
    }
    return 'none';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function deltaFor(
  kind: ReactionKind,
  prev: UserReaction,
  next: UserReaction,
): number {
  return (next === kind ? 1 : 0) - (prev === kind ? 1 : 0);
}

export async function toggleProjectReaction(
  projectId: string,
  uid: string,
  clickedReaction: ReactionKind,
): Promise<{ summary: ProjectReactionSummary; userReaction: UserReaction }> {
  const summaryRef = doc(db, 'projectReactions', projectId);
  const voteRef = doc(db, 'projectReactions', projectId, 'votes', uid);
  const path = `projectReactions/${projectId}`;
  try {
    return await runTransaction(db, async (tx) => {
      const [summarySnap, voteSnap] = await Promise.all([
        tx.get(summaryRef),
        tx.get(voteRef),
      ]);

      const prevReactionRaw = voteSnap.exists() ? voteSnap.data().reaction : 'none';
      const prevReaction: UserReaction =
        prevReactionRaw === 'like' ||
        prevReactionRaw === 'fire' ||
        prevReactionRaw === 'wow'
          ? prevReactionRaw
          : 'none';

      const nextReaction: UserReaction =
        prevReaction === clickedReaction ? 'none' : clickedReaction;

      const prevLike = summarySnap.exists()
        ? Math.max(0, Number(summarySnap.data().likeCount ?? 0))
        : 0;
      const prevFire = summarySnap.exists()
        ? Math.max(0, Number(summarySnap.data().fireCount ?? 0))
        : 0;
      const prevWow = summarySnap.exists()
        ? Math.max(0, Number(summarySnap.data().wowCount ?? 0))
        : 0;

      const nextSummary: ProjectReactionSummary = {
        projectId,
        likeCount: Math.max(0, prevLike + deltaFor('like', prevReaction, nextReaction)),
        fireCount: Math.max(0, prevFire + deltaFor('fire', prevReaction, nextReaction)),
        wowCount: Math.max(0, prevWow + deltaFor('wow', prevReaction, nextReaction)),
      };

      const now = serverTimestamp();

      tx.set(summaryRef, {
        projectId: nextSummary.projectId,
        likeCount: nextSummary.likeCount,
        fireCount: nextSummary.fireCount,
        wowCount: nextSummary.wowCount,
        updatedAt: now,
      });

      tx.set(voteRef, {
        uid,
        reaction: nextReaction,
        updatedAt: now,
      });

      return { summary: nextSummary, userReaction: nextReaction };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface ArcadeScoreRecord {
  id: string;
  uid: string;
  playerName: string;
  gameId: ArcadeGameId;
  score: number;
  createdAtMs: number;
}

export async function fetchArcadeLeaderboard(): Promise<ArcadeScoreRecord[]> {
  const path = 'arcadeScores';
  try {
    const q = query(collection(db, path), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const candidate = String(data.gameId ?? '');
        const rawGame: ArcadeGameId = (
          ALLOWED_ARCADE_GAMES as readonly string[]
        ).includes(candidate)
          ? (candidate as ArcadeGameId)
          : 'runner';
        return {
          id: d.id,
          uid: String(data.uid ?? ''),
          playerName: String(data.playerName ?? 'Player'),
          gameId: rawGame,
          score: Math.max(0, Math.floor(Number(data.score ?? 0))),
          createdAtMs: toMillis(data.createdAt),
        };
      })
      .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.createdAtMs - b.createdAtMs));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitArcadeScore(input: {
  uid: string;
  playerName: string;
  gameId: ArcadeGameId;
  score: number;
}): Promise<string> {
  const clean = sanitizeArcadeScorePayload(input);
  if (!clean.playerName) {
    throw new Error('Please enter a player name for the leaderboard.');
  }
  if (clean.score < 1) {
    throw new Error('Score must be at least 1 point to post.');
  }
  const path = 'arcadeScores';
  try {
    const ref = await addDoc(collection(db, path), {
      uid: input.uid,
      playerName: clean.playerName,
      gameId: clean.gameId,
      score: clean.score,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteArcadeScore(entryId: string): Promise<void> {
  const path = `arcadeScores/${entryId}`;
  try {
    await deleteDoc(doc(db, 'arcadeScores', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPublicGuestbookSnapshot(
  maxItems = 20,
): Promise<GuestbookEntryRecord[]> {
  const path = 'guestbookEntries';
  const safeLimit = Math.min(30, Math.max(1, Math.floor(maxItems)));
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc'),
      orderBy(documentId(), 'desc'),
      limit(safeLimit),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          authorUid: String(data.authorUid ?? ''),
          authorName: String(data.authorName ?? 'Visitor'),
          roleTag: String(data.roleTag ?? ''),
          message: String(data.message ?? ''),
          mood: (data.mood as GuestbookMood) ?? 'spark',
          isPublic: Boolean(data.isPublic),
          createdAtMs: toMillis(data.createdAt),
          pinned: Boolean(data.pinned),
          adminReply:
            typeof data.adminReply === 'string' && data.adminReply.trim()
              ? data.adminReply.trim()
              : undefined,
          adminRepliedAtMs: data.adminRepliedAt
            ? toMillis(data.adminRepliedAt)
            : undefined,
        };
      })
      .sort((a, b) => {
        const pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
        if (pinDiff !== 0) return pinDiff;
        return b.createdAtMs - a.createdAtMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function heartbeatPresence(
  sessionId: string,
  page: string,
): Promise<void> {
  const clean = sanitizePresencePayload({ sessionId, page });
  if (!clean) return;
  try {
    await setDoc(doc(db, 'visitorPresence', clean.sessionId), {
      sessionId: clean.sessionId,
      page: clean.page,
      lastSeen: serverTimestamp(),
    });
  } catch {
    // Non-critical telemetry heartbeat; fail silently when offline or restricted
  }
}

export async function fetchRecentPresenceCount(): Promise<number> {
  const path = 'visitorPresence';
  try {
    const q = query(
      collection(db, path),
      orderBy('lastSeen', 'desc'),
      limit(25),
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({
      lastSeenMs: toMillis(d.data().lastSeen),
    }));
    return countActivePresence(rows, Date.now());
  } catch {
    return 0;
  }
}

export async function fetchRecentActivityData(): Promise<{
  activeVisitors: number;
  guestbook: GuestbookEntryRecord[];
  scores: ArcadeScoreRecord[];
}> {
  const [presenceRes, guestbookRes, scoresRes] = await Promise.allSettled([
    fetchRecentPresenceCount(),
    fetchPublicGuestbookSnapshot(15),
    fetchArcadeLeaderboard(),
  ]);
  return {
    activeVisitors: presenceRes.status === 'fulfilled' ? presenceRes.value : 0,
    guestbook: guestbookRes.status === 'fulfilled' ? guestbookRes.value : [],
    scores: scoresRes.status === 'fulfilled' ? scoresRes.value : [],
  };
}

