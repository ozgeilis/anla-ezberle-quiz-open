import React from "react";
import { View } from "react-native";
import { Icon, Tap, Txt } from "../../components/ui";
import { meclisTeams } from "../../theme/meclis";
export function TeamPicker({
  names,
  team,
  onPick,
}: {
  names: string[];
  team: number | null;
  onPick: (team: number) => void;
}) {
  return (
    <View
      accessibilityRole="radiogroup"
      style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}
    >
      {names.map((name, i) => {
        const tone = meclisTeams[i]!,
          on = team === i;
        return (
          <View key={i} style={{ flexGrow: 1, flexBasis: "45%" }}>
            <Tap
              role="radio"
              label={name}
              selected={on}
              onPress={() => onPick(i)}
              style={{
                minHeight: 54,
                borderRadius: 18,
                paddingHorizontal: 12,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 8,
                backgroundColor: tone.fill,
                borderWidth: on ? 4 : 0,
                borderColor: on ? "#FFFFFF" : tone.edge,
                borderBottomWidth: on ? 4 : 5,
              }}
            >
              {on && <Icon name="check" size={20} color={tone.ink} />}
              <Txt size={17} weight="heavy" color={tone.ink} numberOfLines={1}>
                {name}
              </Txt>
            </Tap>
          </View>
        );
      })}
    </View>
  );
}
