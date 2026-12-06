import { childPalette } from "../../theme/palette";
import React, { useState } from "react";
import { TextInput } from "react-native";
import { Button, Dialog, Txt } from "../../components/ui";
import { fonts } from "../../theme/tokens";
import { useLanguage } from "../../localization/LanguageProvider";
import { childCopy } from "./copy";
const { ink, edge } = childPalette;
/** Local exit friction only; never evidence of age or regulatory parental consent. */
export function ChildReturnGate({
  blocked,
  onClose,
  onLeave,
}: {
  blocked: boolean;
  onClose: () => void;
  onLeave: () => Promise<boolean>;
}) {
  const { language } = useLanguage();
  const copy = childCopy[language];
  const [gateAnswer, setGateAnswer] = useState("");
  const [challenge] = useState(() => [
    13 + Math.floor(Math.random() * 17),
    12 + Math.floor(Math.random() * 18),
  ]);
  return (
    <Dialog visible title={copy.parent} onClose={onClose}>
      <Txt>{copy.gate}</Txt>
      <Txt size={24} weight="bold">
        {challenge[0]} + {challenge[1]} = ?
      </Txt>
      <TextInput
        accessibilityLabel={copy.parent}
        value={gateAnswer}
        onChangeText={setGateAnswer}
        keyboardType="number-pad"
        autoComplete="off"
        style={{
          padding: 16,
          fontFamily: fonts.regular,
          fontSize: 16,
          minHeight: 50,
          borderWidth: 1,
          borderColor: edge,
          borderRadius: 12,
          color: ink,
          backgroundColor: "#FFFFFF",
        }}
      />
      <Button
        title={copy.confirm}
        disabled={
          Number(gateAnswer) !== challenge[0]! + challenge[1]! || blocked
        }
        onPress={onLeave}
      />
      <Button title={copy.cancel} variant="outline" onPress={onClose} />
    </Dialog>
  );
}
