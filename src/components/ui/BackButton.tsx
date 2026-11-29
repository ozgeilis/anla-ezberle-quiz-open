import { useLanguage } from "../../localization/LanguageProvider";
import React from "react";
import { useRouter } from "expo-router";
import { IconButton } from "./Button";
export function BackButton({ onPress }: { onPress?: () => void }) {
  const { t } = useLanguage();
  const router = useRouter();
  const back = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };
  return (
    <IconButton
      name="chevron-left"
      label={t("dialog.back")}
      onPress={onPress ?? back}
    />
  );
}
