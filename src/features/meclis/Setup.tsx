import React, { useState } from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Icon, Tap, Txt } from "../../components/ui";
import {
  drawMeclis,
  isMeclisTheme,
  meclisPool,
  meclisThemes,
  type MeclisTheme,
} from "../../content/meclis";
import {
  cleanName,
  MECLIS_COUNTS,
  MECLIS_SECONDS,
  validName,
  type MeclisSettings,
  type OwnQuiz,
} from "../../domain/meclis/model";
import { useLanguage } from "../../localization/LanguageProvider";
import { meclisTeams, meclisThemeLook } from "../../theme/meclis";
import { Heading, NameForm, OptionCard, Pills, Problem } from "./forms";
import { BigButton, Field, INK, Stage, TopBar } from "./parts";
import { loadRecent, saveRecent, type GuestName } from "./seat";
/** What the host picked; kept so the next game starts from the same choices. */
export interface SetupChoice {
  theme: MeclisTheme;
  count: number;
  seconds: number;
  sharedScreen: boolean;
  autoNext: boolean;
  teams: number;
  names: string[];
}
export const firstChoice: SetupChoice = {
  theme: "mixed",
  count: 10,
  seconds: 20,
  // A phone in the hand plays; only a large screen starts as the shared one.
  sharedScreen: false,
  autoNext: true,
  teams: 0,
  names: ["", "", "", ""],
};
export function Setup({
  choice,
  onChoice,
  quiz,
  who,
  onWho,
  again,
  playing,
  onBack,
  onOpen,
}: {
  choice: SetupChoice;
  onChoice: (choice: SetupChoice) => void;
  /** An own quiz replaces the topics and the question count. */
  quiz: OwnQuiz | null;
  who: GuestName;
  onWho: (who: GuestName) => void;
  /** The players are already in the room. */
  again: boolean;
  /** This device already has a player of its own. */
  playing: boolean;
  onBack: () => void;
  onOpen: (settings: MeclisSettings) => Promise<string | null>;
}) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false),
    [problem, setProblem] = useState("");
  const set = (patch: Partial<SetupChoice>) =>
    onChoice({ ...choice, ...patch });
  const teamName = (i: number) =>
    cleanName(choice.names[i] ?? "") ||
    t(`meclis.teams.default${(i + 1) as 1 | 2 | 3 | 4}`);
  const available = quiz
    ? quiz.questions.length
    : meclisPool(choice.theme).length;
  const counts = MECLIS_COUNTS.filter((n) => n <= available);
  const count = Math.min(choice.count, counts.at(-1) ?? available);
  const asksName = !choice.sharedScreen && !playing;
  const open = async () => {
    if (busy) return;
    if (asksName && !validName(who.name))
      return setProblem(t("meclis.error.NAME_REJECTED"));
    setBusy(true);
    setProblem("");
    const drawn = quiz
      ? { ids: [], questions: quiz.questions }
      : drawMeclis(choice.theme, count, await loadRecent());
    const failed = await onOpen({
      title: quiz ? quiz.title : t(`meclis.theme.${choice.theme}`),
      theme: quiz ? "own" : choice.theme,
      custom: !!quiz,
      seconds: choice.seconds,
      sharedScreen: choice.sharedScreen,
      autoNext: choice.autoNext,
      teams: Array.from({ length: choice.teams }, (_, i) => teamName(i)),
      questions: drawn.questions,
    });
    if (failed) {
      setProblem(failed);
      setBusy(false);
    } else if (drawn.ids.length) void saveRecent(drawn.ids);
  };
  return (
    <Stage
      tone="entry"
      header={
        <TopBar
          title={t("meclis.setup")}
          onBack={onBack}
          backLabel={t("dialog.back")}
        />
      }
      footer={
        <>
          <Problem text={problem} />
          <BigButton
            title={t(again ? "meclis.again" : "meclis.open")}
            icon="play"
            disabled={busy}
            onPress={() => void open()}
          />
        </>
      }
    >
      {quiz ? (
        <LinearGradient
          colors={["#C2570A", "#D6246E"]}
          style={{ borderRadius: 24, padding: 18, gap: 4 }}
        >
          <Txt size={21} face="display" weight="bold" color={INK}>
            {quiz.title}
          </Txt>
          <Txt size={15} weight="bold" color={INK}>
            {t("meclis.own.count", { count: quiz.questions.length })}
          </Txt>
        </LinearGradient>
      ) : (
        <View style={{ gap: 10 }}>
          <Heading>{t("meclis.theme")}</Heading>
          <View
            accessibilityRole="radiogroup"
            style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}
          >
            {meclisThemes.map((theme) => (
              <ThemeTile
                key={theme}
                theme={theme}
                selected={theme === choice.theme}
                onPress={() => set({ theme })}
              />
            ))}
          </View>
        </View>
      )}
      {!quiz && (
        <View style={{ gap: 10 }}>
          <Heading>{t("meclis.count")}</Heading>
          <Pills
            label={t("meclis.count")}
            options={counts.map((n) => ({ value: n, label: String(n) }))}
            value={count}
            onChange={(n) => set({ count: n })}
          />
        </View>
      )}
      <View style={{ gap: 10 }}>
        <Heading>{t("meclis.seconds")}</Heading>
        <Pills
          label={t("meclis.seconds")}
          options={MECLIS_SECONDS.map((n) => ({
            value: n,
            label: t("meclis.seconds.value", { seconds: n }),
          }))}
          value={choice.seconds}
          onChange={(seconds) => set({ seconds })}
        />
      </View>
      <View style={{ gap: 10 }}>
        <Heading>{t("meclis.view")}</Heading>
        <View
          accessibilityRole="radiogroup"
          style={{ flexDirection: "row", gap: 10 }}
        >
          <OptionCard
            icon="monitor"
            title={t("meclis.view.shared")}
            detail={t("meclis.view.shared.detail")}
            selected={choice.sharedScreen}
            onPress={() => set({ sharedScreen: true })}
          />
          <OptionCard
            icon="smartphone"
            title={t("meclis.view.each")}
            detail={t("meclis.view.each.detail")}
            selected={!choice.sharedScreen}
            onPress={() => set({ sharedScreen: false })}
          />
        </View>
      </View>
      {asksName && <NameForm value={who} onChange={onWho} />}
      <View style={{ gap: 10 }}>
        <Heading>{t("meclis.teams")}</Heading>
        <Pills
          label={t("meclis.teams")}
          options={[0, 2, 3, 4].map((n) => ({
            value: n,
            label: n ? String(n) : t("meclis.teams.none"),
          }))}
          value={choice.teams}
          onChange={(teams) => set({ teams })}
        />
        {Array.from({ length: choice.teams }, (_, i) => (
          <View
            key={i}
            style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
          >
            <View
              style={{
                width: 30,
                height: 54,
                borderRadius: 14,
                borderWidth: 2,
                borderColor: "#FFFFFF",
                backgroundColor: meclisTeams[i]!.fill,
              }}
            />
            <Field
              label={t("meclis.teams.name", { number: i + 1 })}
              placeholder={teamName(i)}
              value={choice.names[i] ?? ""}
              maxLength={20}
              onChangeText={(name) =>
                set({
                  names: choice.names.map((old, at) => (at === i ? name : old)),
                })
              }
              style={{ flex: 1 }}
            />
          </View>
        ))}
      </View>
      <View style={{ gap: 10 }}>
        <Heading>{t("meclis.pace")}</Heading>
        <Pills
          label={t("meclis.pace")}
          options={[
            { value: "auto", label: t("meclis.pace.auto") },
            { value: "host", label: t("meclis.pace.host") },
          ]}
          value={choice.autoNext ? "auto" : "host"}
          onChange={(pace) => set({ autoNext: pace === "auto" })}
        />
      </View>
    </Stage>
  );
}
function ThemeTile({
  theme,
  selected,
  onPress,
}: {
  theme: MeclisTheme;
  selected: boolean;
  onPress: () => void;
}) {
  const { t } = useLanguage();
  const look = meclisThemeLook[theme];
  return (
    <View style={{ flexGrow: 1, flexBasis: "45%" }}>
      <Tap
        role="radio"
        selected={selected}
        label={t(`meclis.theme.${theme}`)}
        onPress={onPress}
        style={{
          borderRadius: 22,
          overflow: "hidden",
          borderWidth: 4,
          borderColor: selected ? "#FFC928" : "transparent",
        }}
      >
        <LinearGradient
          colors={look.colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            minHeight: 84,
            paddingHorizontal: 14,
            paddingVertical: 12,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          }}
        >
          <Icon name={look.icon} size={28} color={INK} />
          <Txt size={16} weight="heavy" color={INK} style={{ flex: 1 }}>
            {t(`meclis.theme.${theme}`)}
          </Txt>
          {selected && <Icon name="check-circle" size={22} color="#FFC928" />}
        </LinearGradient>
      </Tap>
    </View>
  );
}
export const knownTheme = (theme: string): MeclisTheme =>
  isMeclisTheme(theme) ? theme : "mixed";
