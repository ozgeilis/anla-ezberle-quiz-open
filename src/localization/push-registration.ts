import {
  isLanguage,
  serverLanguage,
  type Language,
  type MessageLanguage,
} from "./language";

/** Serialize native registrations; a late token lookup reads the latest preference. */
export function createPushRegistrationQueue(initial: {
  language: Language;
  active: boolean;
}) {
  let current = { ...initial };
  let pending: Promise<unknown> = Promise.resolve();
  function register<T>(send: (language: MessageLanguage) => Promise<T>) {
    const task = pending
      .catch(() => undefined)
      .then(() => {
        const value = current;
        if (!value.active || !isLanguage(value.language))
          throw Error("Push registration is no longer active");
        return send(value.language);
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
 * A server that does not know Azerbaijani or Arabic yet refuses the whole
 * registration (P0001); Turkish or English keeps notifications working there.
 */
export async function registerWithFallback<T>(
  language: MessageLanguage,
  send: (language: MessageLanguage) => Promise<T>,
) {
  try {
    return await send(language);
  } catch (e) {
    const refused = e instanceof Error && "code" in e && e.code === "P0001";
    const known = serverLanguage(language);
    if (language === known || !refused) throw e;
    return send(known);
  }
}
