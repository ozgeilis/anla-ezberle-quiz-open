import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
const KEY = "islami-quiz:children-mode:v1";
interface Safety {
  ready: boolean;
  active: boolean;
  error: boolean;
  enter(): Promise<void>;
  leave(): Promise<boolean>;
}
const Context = createContext<Safety | null>(null);
/** A section lock, NOT a declaration of age or parental consent. Fail closed on storage errors. */
export function ChildSafetyProvider({ children }: React.PropsWithChildren) {
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const pending = useRef(false);
  useEffect(() => {
    let alive = true;
    void AsyncStorage.getItem(KEY)
      .then((value) => {
        if (alive) setActive(value !== null && value !== "off");
      })
      .catch(() => {
        if (alive) setError(true);
      })
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);
  const enter = async () => {
    setActive(true); // Unmount all ad/account/social providers before any await.
    try {
      await AsyncStorage.setItem(KEY, "on");
      setError(false);
    } catch {
      setError(true);
    }
  };
  const leave = async () => {
    if (pending.current) return false;
    pending.current = true;
    try {
      await AsyncStorage.setItem(KEY, "off");
      setError(false);
      setActive(false);
      return true;
    } catch {
      setError(true);
      return false;
    } finally {
      pending.current = false;
    }
  };
  return (
    <Context.Provider value={{ ready, active, error, enter, leave }}>
      {children}
    </Context.Provider>
  );
}
export function useChildSafety() {
  const value = useContext(Context);
  if (!value) throw Error("ChildSafetyProvider is required");
  return value;
}
