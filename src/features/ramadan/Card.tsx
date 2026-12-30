import React, { useEffect, useState } from "react";
import { AppState, View } from "react-native";
import Storage from "@react-native-async-storage/async-storage";
import { Button, Dialog, Txt } from "../../components/ui";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGame } from "../../storage/GameProvider";
import { HomeTile } from "../home/HomeTile";
import type { HomeSize } from "../home/size";
import {
  eventIndex,
  localeIndex,
  questions,
  title,
} from "../../domain/ramadan/event";
/** The day of the thirty, or -1 outside of them. */
export function useRamadanDay() {
  const [day, setDay] = useState(() => eventIndex(new Date()));
  useEffect(() => {
    const update = () => setDay(eventIndex(new Date()));
    const sub = AppState.addEventListener("change", update);
    const timer = setInterval(update, 30000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);
  return day;
}
/** A tile on Home for the thirty days, with one question a day. */
export function RamadanCard({ room, day }: { room: HomeSize; day: number }) {
  const [visible, show] = useState(false);
  const { language } = useLanguage();
  const { owner, ready } = useGame();
  if (!ready || day < 0) return null;
  const id = "ramadan27:" + JSON.stringify(owner);
  const label = title[localeIndex[language]]!;
  return (
    <>
      <HomeTile
        testID="home-card-ramadan"
        room={room}
        crowded
        tone="teal"
        icon="moon"
        color="#103E42"
        title={label}
        label={`${label}: ${day + 1} / 30`}
        onPress={() => show(true)}
      />
      <Dialog title={label} visible={visible} onClose={() => show(false)}>
        <Daily key={id + ":" + day} day={day} id={id} />
      </Dialog>
    </>
  );
}
function Daily({ day, id }: { day: number; id: string }) {
  const { language } = useLanguage(),
    l = localeIndex[language];
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [state, set] = useState("loading");
  useEffect(() => {
    let active = true;
    Storage.getItem(id)
      .then((raw) => {
        if (active) {
          setAnswers(JSON.parse(raw ?? "{}") ?? {});
          set("ready");
        }
      })
      .catch(() => {
        if (active) set("error");
      });
    return () => {
      active = false;
    };
  }, [id]);
  const [ref, prompt, right, wrong] = questions[day]!;
  const result = answers[day];
  async function answer(correct: boolean) {
    if (
      state !== "ready" ||
      result !== undefined ||
      eventIndex(new Date()) !== day
    )
      return;
    set("saving");
    const next = { ...answers, [day]: correct };
    try {
      await Storage.setItem(id, JSON.stringify(next));
      setAnswers(next);
      set("ready");
    } catch {
      set("error");
    }
  }
  const options = [true, false];
  if ("101100101001110010110001011010"[day] === "1") options.reverse();
  const count = Object.keys(answers).length;
  return (
    <View
      style={{
        gap: 12,
        padding: 18,
        borderRadius: 22,
        backgroundColor: "#103e42",
      }}
    >
      <Txt color="#ffdf91" weight="semibold" size={19}>
        ☾ {title[l]} · {day + 1}/30
      </Txt>
      {day === 29 && (
        <Txt color="white">
          {["Bayram finali", "Eid finale", "Bayram finalı", "ختام العيد"][l]}
        </Txt>
      )}
      <Txt color="#BFE3DF" size={14} weight="semibold">
        {["Kur’an", "Quran", "Quran", "القرآن"][l]} {ref}
      </Txt>
      <Txt color="white" size={17}>
        {prompt[l]}
      </Txt>
      {state === "error" ? (
        <Txt color="white">
          {
            ["Kayıt hatası", "Storage error", "Yaddaş xətası", "خطأ في الحفظ"][
              l
            ]
          }
        </Txt>
      ) : result === undefined ? (
        options.map((correct) => (
          <Button
            key={String(correct)}
            disabled={state !== "ready"}
            title={(correct ? right : wrong)[l]}
            onPress={() => void answer(correct)}
          />
        ))
      ) : (
        <>
          <Txt color="#ffdf91">
            {result ? "✓" : "✗"}{" "}
            {
              [
                "Doğru cevap",
                "Correct answer",
                "Düzgün cavab",
                "الإجابة الصحيحة",
              ][l]
            }{" "}
            · {right[l]}
          </Txt>
        </>
      )}
      <Txt color="white">
        {["Tamamlanan", "Completed", "Tamamlandı", "المكتمل"][l]} {count}/30{" "}
        {count === 30 ? "🏅" : ""}
      </Txt>
    </View>
  );
}
