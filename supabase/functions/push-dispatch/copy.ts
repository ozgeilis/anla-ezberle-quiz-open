const copy = {
  tr: {
    friend_request: [
      "Yeni arkadaşlık isteğin var!",
      "Gelen isteği incele ve yanıtla.",
    ],
    friend_accepted: [
      "Arkadaşlık isteğin kabul edildi!",
      "Arkadaşınla oyunları keşfet.",
    ],
    challenge_received: [
      "Bir arkadaşın seni yarışmaya davet etti!",
      "Davetin ayrıntılarını gör.",
    ],
    challenge_accepted: [
      "Oyun davetin kabul edildi!",
      "Yarışmanın durumunu gör.",
    ],
    match_completed: [
      "Yarışmanız tamamlandı. Sonucu gör!",
      "Maç sonucunu uygulamada incele.",
    ],
    turn_ready: ["Yarışmada sıra sende!", "Maçının güncel durumunu gör."],
    room_started: [
      "Katıldığın odada oyun başladı!",
      "Odanı aç ve yarışmaya katıl.",
    ],
  },
  en: {
    friend_request: [
      "You have a new friend request!",
      "Review and respond to the request.",
    ],
    friend_accepted: [
      "Your friend request was accepted!",
      "Explore games with your friend.",
    ],
    challenge_received: [
      "A friend invited you to a quiz!",
      "View the invitation details.",
    ],
    challenge_accepted: [
      "Your game invitation was accepted!",
      "View the quiz status.",
    ],
    match_completed: [
      "Your quiz is complete. View the result!",
      "Review the match result in the app.",
    ],
    turn_ready: [
      "It is your turn in the quiz!",
      "View your match's current status.",
    ],
    room_started: [
      "The game in your room has started!",
      "Open your room and join the quiz.",
    ],
  },
  az: {
    friend_request: [
      "Yeni dostluq istəyin var!",
      "Gələn istəyə bax və cavab ver.",
    ],
    friend_accepted: [
      "Dostluq istəyin qəbul edildi!",
      "Dostunla oyunları kəşf et.",
    ],
    challenge_received: [
      "Bir dostun səni yarışa dəvət etdi!",
      "Dəvətin təfərrüatlarına bax.",
    ],
    challenge_accepted: [
      "Oyun dəvətin qəbul edildi!",
      "Yarışın vəziyyətinə bax.",
    ],
    match_completed: [
      "Yarışınız başa çatdı. Nəticəyə bax!",
      "Yarışın nəticəsinə tətbiqdə bax.",
    ],
    turn_ready: ["Yarışda növbə səndədir!", "Yarışın son vəziyyətinə bax."],
    room_started: [
      "Qoşulduğun otaqda oyun başladı!",
      "Otağını aç və yarışa qoşul.",
    ],
  },
} as const;

/** Only server event kinds; legacy jobs omit language and retain their Turkish copy. */
export function pushCopy(kind: string, language: unknown) {
  const locale = language === undefined ? "tr" : language;
  if (locale !== "tr" && locale !== "en" && locale !== "az") return undefined;
  return Object.hasOwn(copy[locale], kind)
    ? copy[locale][kind as keyof typeof copy.tr]
    : undefined;
}
