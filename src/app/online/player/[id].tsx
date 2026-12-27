import { useLocalSearchParams } from "expo-router";
import { PlayerProfileScreen } from "../../../features/online/PlayerProfileScreen";
export default function PlayerProfileRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const playerId = typeof id === "string" ? id : "";
  return <PlayerProfileScreen key={playerId} playerId={playerId} />;
}
