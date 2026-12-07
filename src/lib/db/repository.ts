import { getSql } from "@/lib/db/neon";
import { getServerAuthContext } from "@/lib/auth/session";
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_EVENTS,
  INITIAL_LOBBIES,
  INITIAL_MADING,
  INITIAL_POLLS,
  INITIAL_SPOTS,
  JAJAN_STALLS,
} from "@/data/villageData";
import {
  AnnouncementItem,
  BootstrapPayload,
  HangoutSpot,
  JajanStall,
  MadingNote,
  MemberRecord,
  YouthEvent,
  YouthLobby,
  YouthPoll,
} from "@/types/tongkrongan";

function formatRelativeTime(isoDate: string | Date): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins} mnt lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}

export async function loadBootstrapPayload(): Promise<BootstrapPayload> {
  const authCtx = await getServerAuthContext();
  if (!authCtx.configured) {
    return {
      backendMode: "demo",
      profile: null,
      announcements: INITIAL_ANNOUNCEMENTS,
      spots: INITIAL_SPOTS,
      lobbies: INITIAL_LOBBIES,
      events: INITIAL_EVENTS,
      polls: INITIAL_POLLS,
      madingNotes: INITIAL_MADING,
      stalls: JAJAN_STALLS,
    };
  }

  const sql = getSql();
  const isAdmin = authCtx.profile?.role === "admin";
  const currentUserId = authCtx.userId;

  const [
    spotRows,
    checkinRows,
    reviewRows,
    lobbyRows,
    lobbyMemberRows,
    eventRows,
    rsvpRows,
    pollRows,
    pollOptionRows,
    pollVoteRows,
    madingRows,
    madingLikeRows,
    stallRows,
    announcementRows,
  ] = await Promise.all([
    sql`
      select *
      from public.hangout_spots
      where is_verified = true
         or (${currentUserId}::uuid is not null and created_by = ${currentUserId}::uuid)
         or ${isAdmin} = true
      order by created_at desc
    `,
    sql`
      select sc.spot_id, u.display_name
      from public.spot_checkins sc
      join public.users u on u.id = sc.user_id
      order by sc.created_at desc
    `,
    sql`
      select sr.id, sr.spot_id, sr.comment, sr.vibe_note, sr.created_at, u.display_name, u.dusun
      from public.spot_reviews sr
      join public.users u on u.id = sr.user_id
      order by sr.created_at desc
    `,
    sql`
      select yl.*, u.display_name as host_name
      from public.youth_lobbies yl
      join public.users u on u.id = yl.host_id
      order by yl.created_at desc
    `,
    sql`
      select lm.lobby_id, u.display_name
      from public.lobby_members lm
      join public.users u on u.id = lm.user_id
      order by lm.joined_at asc
    `,
    sql`
      select *
      from public.youth_events
      where status = 'approved'
         or (${currentUserId}::uuid is not null and created_by = ${currentUserId}::uuid)
         or ${isAdmin} = true
      order by created_at desc
    `,
    sql`select event_id, user_id from public.event_rsvps`,
    sql`select * from public.youth_polls order by created_at desc`,
    sql`select * from public.poll_options order by sort_order asc`,
    sql`select poll_id, option_id, user_id from public.poll_votes`,
    sql`
      select mn.*, u.display_name, u.dusun
      from public.mading_notes mn
      join public.users u on u.id = mn.user_id
      order by mn.is_pinned desc, mn.created_at desc
    `,
    sql`select note_id, user_id from public.mading_likes`,
    sql`
      select *
      from public.jajan_stalls
      where is_active = true or ${isAdmin} = true
      order by created_at desc
    `,
    sql`
      select *
      from public.village_announcements
      where is_active = true or ${isAdmin} = true
      order by created_at desc
    `,
  ]);

  const checkinsBySpot = new Map<string, string[]>();
  for (const row of checkinRows) {
    const spotId = String(row.spot_id);
    const list = checkinsBySpot.get(spotId) ?? [];
    list.push(String(row.display_name));
    checkinsBySpot.set(spotId, list);
  }

  const reviewsBySpot = new Map<string, HangoutSpot["reviews"]>();
  for (const row of reviewRows) {
    const spotId = String(row.spot_id);
    const list = reviewsBySpot.get(spotId) ?? [];
    list.push({
      id: String(row.id),
      author: String(row.display_name ?? "Pemuda"),
      dusun: String(row.dusun ?? "Desa").replace("Dusun ", ""),
      comment: String(row.comment),
      vibeNote: String(row.vibe_note),
      timestamp: formatRelativeTime(row.created_at as string | Date),
    });
    reviewsBySpot.set(spotId, list);
  }

  const spots: HangoutSpot[] = spotRows.map((row) => {
    const id = String(row.id);
    const checkedUsers = checkinsBySpot.get(id) ?? [];
    return {
      id,
      name: String(row.name),
      category: row.category as HangoutSpot["category"],
      dusun: String(row.dusun),
      addressHint: String(row.address_hint),
      openHours: String(row.open_hours),
      isOpenNow: Boolean(row.is_open_now),
      priceRange: String(row.price_range),
      budgetTier: row.budget_tier as HangoutSpot["budgetTier"],
      wifiMbps: row.wifi_mbps !== null ? Number(row.wifi_mbps) : null,
      plugCount: row.plug_count as HangoutSpot["plugCount"],
      crowd: row.crowd as HangoutSpot["crowd"],
      checkedInCount: checkedUsers.length,
      checkedInUsers: checkedUsers,
      vibes: (row.vibes as HangoutSpot["vibes"]) ?? [],
      signatureItems: (row.signature_items as string[]) ?? [],
      description: String(row.description),
      mapPos: { x: Number(row.map_x), y: Number(row.map_y) },
      accentTone: row.accent_tone as HangoutSpot["accentTone"],
      isVerified: Boolean(row.is_verified),
      reviews: reviewsBySpot.get(id) ?? [],
    };
  });

  const membersByLobby = new Map<string, string[]>();
  for (const row of lobbyMemberRows) {
    const lobbyId = String(row.lobby_id);
    const list = membersByLobby.get(lobbyId) ?? [];
    list.push(String(row.display_name));
    membersByLobby.set(lobbyId, list);
  }

  const lobbies: YouthLobby[] = lobbyRows.map((row) => ({
    id: String(row.id),
    title: String(row.title),
    category: row.category as YouthLobby["category"],
    spotId: row.spot_id ? String(row.spot_id) : null,
    spotName: String(row.spot_name),
    hostId: String(row.host_id),
    host: String(row.host_name ?? "Pemuda"),
    timeLabel: String(row.time_label),
    note: String(row.note),
    currentMembers: membersByLobby.get(String(row.id)) ?? [],
    maxMembers: Number(row.max_members),
    tags: (row.tags as string[]) ?? [],
  }));

  const rsvpCountByEvent = new Map<string, number>();
  const joinedEvents = new Set<string>();
  for (const row of rsvpRows) {
    const evtId = String(row.event_id);
    rsvpCountByEvent.set(evtId, (rsvpCountByEvent.get(evtId) ?? 0) + 1);
    if (currentUserId && String(row.user_id) === currentUserId) {
      joinedEvents.add(evtId);
    }
  }

  const events: YouthEvent[] = eventRows.map((row) => ({
    id: String(row.id),
    title: String(row.title),
    category: row.category as YouthEvent["category"],
    dateLabel: String(row.date_label),
    timeLabel: String(row.time_label),
    location: String(row.location),
    organizer: String(row.organizer),
    description: String(row.description),
    highlightBadge: row.highlight_badge ? String(row.highlight_badge) : undefined,
    status: row.status as YouthEvent["status"],
    rsvpCount: rsvpCountByEvent.get(String(row.id)) ?? 0,
    isJoined: joinedEvents.has(String(row.id)),
  }));

  const votesByOption = new Map<string, number>();
  const userVoteByPoll = new Map<string, string>();
  for (const row of pollVoteRows) {
    const optId = String(row.option_id);
    const pollId = String(row.poll_id);
    votesByOption.set(optId, (votesByOption.get(optId) ?? 0) + 1);
    if (currentUserId && String(row.user_id) === currentUserId) {
      userVoteByPoll.set(pollId, optId);
    }
  }

  const optionsByPoll = new Map<string, YouthPoll["options"]>();
  for (const opt of pollOptionRows) {
    const pollId = String(opt.poll_id);
    const optId = String(opt.id);
    const list = optionsByPoll.get(pollId) ?? [];
    list.push({
      id: optId,
      label: String(opt.label),
      votes: votesByOption.get(optId) ?? 0,
    });
    optionsByPoll.set(pollId, list);
  }

  const polls: YouthPoll[] = pollRows.map((row) => {
    const id = String(row.id);
    return {
      id,
      question: String(row.question),
      context: String(row.context),
      closesIn: String(row.closes_in),
      isActive: Boolean(row.is_active),
      options: optionsByPoll.get(id) ?? [],
      votedOptionId: userVoteByPoll.get(id) ?? null,
    };
  });

  const likesCountByNote = new Map<string, number>();
  const likedNotesByMe = new Set<string>();
  for (const row of madingLikeRows) {
    const noteId = String(row.note_id);
    likesCountByNote.set(noteId, (likesCountByNote.get(noteId) ?? 0) + 1);
    if (currentUserId && String(row.user_id) === currentUserId) {
      likedNotesByMe.add(noteId);
    }
  }

  const madingNotes: MadingNote[] = madingRows.map((row) => ({
    id: String(row.id),
    userId: String(row.user_id),
    author: row.is_anonymous
      ? "Anonim Pemuda"
      : String(row.display_name ?? "Pemuda Desa"),
    dusun: String(row.dusun ?? "Desa").replace("Dusun ", ""),
    tag: row.tag as MadingNote["tag"],
    message: String(row.message),
    timeAgo: formatRelativeTime(row.created_at as string | Date),
    color: row.color as MadingNote["color"],
    isPinned: Boolean(row.is_pinned),
    likes: likesCountByNote.get(String(row.id)) ?? 0,
    likedByMe: likedNotesByMe.has(String(row.id)),
  }));

  const stalls: JajanStall[] = stallRows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    owner: String(row.owner_name),
    nearSpot: String(row.near_spot),
    priceStart: String(row.price_start),
    openTime: String(row.open_time),
    bestSeller: String(row.best_seller),
    promoNote: String(row.promo_note),
    category: row.category as JajanStall["category"],
  }));

  const announcements: AnnouncementItem[] = announcementRows.map((row) => ({
    id: String(row.id),
    message: String(row.message),
    isActive: Boolean(row.is_active),
    createdAt: formatRelativeTime(row.created_at as string | Date),
  }));

  let members: MemberRecord[] = [];
  if (isAdmin) {
    const memberRows = await sql`
      select id, display_name, dusun, role, avatar_url, created_at
      from public.users
      order by created_at desc
    `;
    members = memberRows.map((row) => ({
      id: String(row.id),
      displayName: String(row.display_name),
      dusun: String(row.dusun),
      role: row.role === "admin" ? "admin" : "anggota",
      avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
      createdAt: String(row.created_at),
    }));
  }

  return {
    backendMode: "neon",
    profile: authCtx.profile,
    announcements,
    spots,
    lobbies,
    events,
    polls,
    madingNotes,
    stalls,
    members,
  };
}
