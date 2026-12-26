import React from "react";
import { JourneyScreen } from "../../features/journey/JourneyScreen";
import { TabScreen } from "../../components/ui/TabScreen";
export default function Screen() {
  return (
    <TabScreen>
      <JourneyScreen />
    </TabScreen>
  );
}
