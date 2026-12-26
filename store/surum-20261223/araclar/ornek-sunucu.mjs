// Local stand-in for the online service, for screenshots only: fictional
// players, no network, no real account. Listens on 127.0.0.1:55431.
import { Buffer } from "node:buffer";
import { createServer } from "node:http";
const self = "11111111-1111-4111-8111-111111111111";
const people = [
  ["Yusuf Kaya", "yusuf_kaya", 1, 4820, 61],
  ["Zeynep", "zeynep_okur", 4, 4390, 55],
  ["Hasan Emre", "hasanemre", 2, 3960, 48],
  ["Elif", "elif_yolda", 6, 3540, 44],
  ["Meryem", "meryem34", 7, 3110, 39],
  ["Ömer Faruk", "omer_f", 0, 2870, 37],
  ["Ayşe Nur", "aysenur", 9, 2450, 30],
  ["Bilal", "bilal_07", 3, 2080, 27],
  ["Hatice", "hatice_h", 5, 1760, 22],
  ["Kerem", "kerem_quiz", 10, 1430, 19],
];
const entries = people.map(([name, username, avatar, xp, games], i) => ({
  rank: i + 1,
  games,
  xp,
  player: {
    id:
      i === 3
        ? self
        : `33333333-3333-4333-8333-${String(i + 1).padStart(12, "0")}`,
    name,
    username,
    avatar,
    xp,
    level: 1,
    achievementsShared: true,
    badgeIds: ["friend_first", "duel_first", "duel_win"].slice(0, 3 - (i % 3)),
    showcase: [],
  },
}));
const own = entries[3];
const encode = (value) =>
  Buffer.from(JSON.stringify(value)).toString("base64url");
const user = {
  id: self,
  aud: "authenticated",
  role: "authenticated",
  email: "ornek@example.invalid",
  email_confirmed_at: "2026-10-22T10:00:00Z",
  created_at: "2026-10-22T10:00:00Z",
  app_metadata: { provider: "email" },
  user_metadata: {},
  is_anonymous: false,
};
const operations = {
  account_bootstrap: () => ({ ready: true }),
  inbox: () => ({ notifications: [], challenges: [], unreadCount: 0 }),
  social_self: () => ({
    profile: {
      name: own.player.name,
      username: own.player.username,
      avatar: own.player.avatar,
      discoverable: true,
    },
    player: own.player,
  }),
  friends: () => ({ friendships: [] }),
  player_search: () => ({ players: [] }),
  username_check: () => ({ available: true }),
  self: () => ({ profile: { name: own.player.name }, matches: [] }),
  achievement_self: () => ({
    earned: ["friend_first", "duel_first"],
    metrics: { friends: 1, opponents: 1, wins: 0, perfect: 0 },
    shared: true,
    showcase: [],
  }),
  solo_sync: () => ({ synced: true, xp: own.player.xp }),
  leaderboard: (body) => ({
    entries: body.scope === "friends" ? [] : entries,
    nextCursor: null,
    scope: body.scope,
    period: body.period,
    weekEndsAt: new Date(Date.now() + 3 * 86_400_000).toISOString(),
    asOf: new Date().toISOString(),
    self: {
      optIn: true,
      discoverable: true,
      username: own.player.username,
      xp: own.player.xp,
      games: own.games,
      entry: body.scope === "friends" ? null : own,
    },
  }),
};
createServer(async (request, response) => {
  const reply = (body, status = 200) => {
    response.writeHead(status, {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "*",
      "access-control-allow-methods": "*",
    });
    response.end(JSON.stringify(body));
  };
  if (request.method === "OPTIONS") return reply({});
  let text = "";
  for await (const chunk of request) text += chunk;
  const path = new URL(request.url, "http://localhost").pathname;
  if (path === "/auth/v1/token") {
    const now = Math.floor(Date.now() / 1000);
    return reply({
      access_token: `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: self, exp: now + 36_000, role: "authenticated" })}.local`,
      refresh_token: "local",
      token_type: "bearer",
      expires_in: 36_000,
      expires_at: now + 36_000,
      user,
    });
  }
  if (path === "/auth/v1/user") return reply(user);
  if (path === "/auth/v1/logout") return reply({});
  if (path.includes("online_service_capabilities"))
    return reply({ registrationEnabled: false });
  if (path === "/functions/v1/online-duel") {
    const { operation, body } = JSON.parse(text);
    if (operations[operation]) return reply(operations[operation](body ?? {}));
  }
  return reply({ error: "NOT_IN_SCREENSHOT_SERVER" }, 404);
}).listen(55431, "127.0.0.1", () =>
  console.log("Screenshot server: http://127.0.0.1:55431"),
);
