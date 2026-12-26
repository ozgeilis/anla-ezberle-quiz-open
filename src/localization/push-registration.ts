import {
  isLanguage,
  pushLanguage,
  type Language,
  type PushLanguage,
} from "./language";

/** Serialize native registrations; a late token lookup reads the latest preference. */
export function createPushRegistrationQueue(initial: {
  language: Language;
  active: boolean;
}) {
  let current = { ...initial };
  let pending: Promise<unknown> = Promise.resolve();
  function register<T>(send: (language: PushLanguage) => Promise<T>) {
    const task = pending
      .catch(() => undefined)
      .then(() => {
        const value = current;
        if (!value.active || !isLanguage(value.language))
          throw Error("Push registration is no longer active");
        return send(pushLanguage(value.language));
      });
    pending = task.then(
      () => undefined,
      () => undefined,
    );
    return task;
  }
  return {
    register,
    update: (value: typeof initial) => {
      current = { ...value };
    },
    deactivate: () => {
      current = { ...current, active: false };
    },
  };
}

/**
 * A server that does not know Azerbaijani yet refuses the whole registration
 * (P0001); Turkish keeps notifications working there.
 */
export async function registerWithFallback<T>(
  language: PushLanguage,
  send: (language: PushLanguage) => Promise<T>,
) {
  try {
    return await send(language);
  } catch (e) {
    const refused = e instanceof Error && "code" in e && e.code === "P0001";
    if (language !== "az" || !refused) throw e;
    return send("tr");
  }
}
