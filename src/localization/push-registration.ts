import { isLanguage, serverLanguage, type Language } from "./language";

/** Serialize native registrations; a late token lookup reads the latest preference. */
export function createPushRegistrationQueue(initial: {
  language: Language;
  active: boolean;
}) {
  let current = { ...initial };
  let pending: Promise<unknown> = Promise.resolve();
  function register<T>(send: (language: Language) => Promise<T>) {
    const task = pending
      .catch(() => undefined)
      .then(() => {
        const value = current;
        if (!value.active || !isLanguage(value.language))
          throw Error("Push registration is no longer active");
        return send(serverLanguage(value.language));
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
