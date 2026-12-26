import { useEffect } from "react";
import { FeedbackDialog } from "../../components/ui/FeedbackDialog";
import { rewardSummary } from "../../domain/scoring/rewards";
import { useLanguage } from "../../localization/LanguageProvider";
import { useGame } from "../../storage/GameProvider";
import { useOnlineAuth } from "./OnlineProvider";
/** Each account opens its own solo progress; signing out changes nothing. */
export function ProgressOwner() {
  const { t } = useLanguage();
  const { openOwner, ownerQuestion } = useGame(),
    actor = useOnlineAuth().session?.user.id;
  useEffect(() => {
    if (actor) void openOwner(actor);
  }, [actor, openOwner]);
  const question = ownerQuestion?.ask === actor ? ownerQuestion : null;
  return (
    <FeedbackDialog
      feedback={
        question
          ? {
              tone: "information",
              title: t("progress.owner.title"),
              message: t("progress.owner.message", {
                games: question.games.length,
                xp: rewardSummary(question.games),
              }),
              actionLabel: t("progress.owner.yes"),
              closeLabel: t("progress.owner.no"),
            }
          : null
      }
      onAction={() => void openOwner(actor!, true)}
      onClose={() => void openOwner(actor!, false)}
      onBack={() => undefined}
    />
  );
}
