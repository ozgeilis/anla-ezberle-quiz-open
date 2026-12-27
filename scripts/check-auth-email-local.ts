// Isolated Auth + captured SMTP only. Never reads a hosted key or sends real email.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { AuthClient } from "@supabase/supabase-js";
import { authEmailLanguageUrl } from "../src/localization/auth-email-language";
import { verifyEmailLink } from "../src/features/online/verifyLink";
import { buildAuthEmailTemplates } from "./auth-email-templates";

async function main() {
  const output = resolve(process.argv[2] ?? "");
  if (
    !isAbsolute(process.argv[2] ?? "") ||
    !relative(process.cwd(), output).startsWith(".." + sep)
  )
    throw Error("Private output outside repository required");
  const projectId = readFileSync("supabase/config.toml", "utf8").match(
    /^project_id\s*=\s*"([a-zA-Z0-9_-]+)"/m,
  )?.[1];
  const databaseContainer =
    process.env.SAFETY_LOCAL_CONTAINER ?? `supabase_db_${projectId}`;
  if (!/^supabase_db_[a-zA-Z0-9_-]+$/.test(databaseContainer))
    throw Error("Local database required");
  const suffix = randomBytes(6).toString("hex");
  const database = `anla_email_${suffix}`;
  const authName = `anla-email-auth-${suffix}`;
  const smtpName = `anla-email-smtp-${suffix}`;
  const password = randomBytes(32).toString("base64url");
  const jwtSecret = randomBytes(48).toString("base64url");
  let stage = "setup";
  const docker = (args: string[], input?: string) => {
    const p = spawnSync("docker", args, {
      input,
      encoding: "utf8",
      timeout: 30000,
      maxBuffer: 2 * 1024 * 1024,
    });
    // Never emit Docker env, SMTP content, generated passwords, JWTs or action URLs.
    if (p.error || p.status !== 0) {
      // This stage has no credentials or message content. Report the otherwise
      // hidden registry/port failure without ever dumping Auth container env.
      if (stage === "captured SMTP startup")
        console.error(
          JSON.stringify({
            stage,
            exitCode: p.status,
            errorCode: (p.error as NodeJS.ErrnoException | undefined)?.code,
            dockerError: (p.stderr ?? "")
              .replace(/https?:\/\/[^\s"']+/g, "[registry URL]")
              .slice(-1500),
          }),
        );
      throw Error(`Isolated email check failed at ${stage}`);
    }
    return p.stdout.trim();
  };
  const sql = (input: string, target = "postgres") =>
    docker(
      [
        "exec",
        "-i",
        databaseContainer,
        "psql",
        "-U",
        "supabase_admin",
        "-d",
        target,
        "-v",
        "ON_ERROR_STOP=1",
        "-At",
      ],
      input,
    );
  const reservePort = async () => {
    const server = createServer();
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    const port = (server.address() as { port: number }).port;
    await new Promise<void>((r) => server.close(() => r()));
    return port;
  };
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const authPort = await reservePort();
  const smtpPort = await reservePort();
  const authOrigin = `http://127.0.0.1:${authPort}`;
  const mailOrigin = `http://127.0.0.1:${smtpPort}`;
  const bases = [
    "anla-ezberle-quiz://online/auth",
    "http://127.0.0.1:8121/online/auth",
  ];
  const templates = buildAuthEmailTemplates(bases);
  const allowedRedirects = bases.flatMap((base) => {
    const recovery = new URL(base);
    recovery.searchParams.set("purpose", "recovery");
    return [
      base,
      recovery.toString(),
      ...(["tr", "en", "az", "ar"] as const).flatMap((language) => [
        authEmailLanguageUrl(base, language),
        authEmailLanguageUrl(recovery.toString(), language),
      ]),
    ];
  });
  const templateServer = createServer((req, res) => {
    const kind =
      req.url === "/confirmation"
        ? "confirmation"
        : req.url === "/recovery"
          ? "recovery"
          : null;
    res.writeHead(kind ? 200 : 404, {
      "Content-Type": "text/html; charset=utf-8",
    });
    res.end(kind ? templates[kind].html : "");
  });
  await new Promise<void>((r) => templateServer.listen(0, "0.0.0.0", r));
  const templatePort = (templateServer.address() as { port: number }).port;
  const waitHealthy = async (url: string) => {
    for (let i = 0; i < 80; i++) {
      try {
        if ((await fetch(url, { signal: AbortSignal.timeout(1000) })).ok)
          return;
      } catch {
        /* Startup only. */
      }
      await pause(250);
    }
    throw Error(`Isolated email check failed at ${stage}`);
  };
  type CapturedEmail = { Subject: string; HTML: string };
  async function readEmail() {
    for (let i = 0; i < 60; i++) {
      const page = await (await fetch(`${mailOrigin}/api/v1/messages`)).json();
      if (page.messages?.length) {
        const mail = await (
          await fetch(`${mailOrigin}/api/v1/message/${page.messages[0].ID}`)
        ).json();
        await fetch(`${mailOrigin}/api/v1/messages`, { method: "DELETE" });
        return mail as CapturedEmail;
      }
      await pause(150);
    }
    throw Error(`Isolated email check failed at ${stage}`);
  }
  const client = () => {
    const values = new Map<string, string>();
    return new AuthClient({
      url: authOrigin,
      flowType: "pkce",
      persistSession: true,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storage: {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => {
          values.set(key, value);
        },
        removeItem: (key) => {
          values.delete(key);
        },
      },
    });
  };
  const outcomes: {
    language: string;
    route: string;
    confirmation: boolean;
    recovery: boolean;
    realPasswordLogin: boolean;
  }[] = [];
  let created = false;
  try {
    stage = "local database ownership";
    const networks = JSON.parse(docker(["inspect", databaseContainer]))[0]
      .NetworkSettings.Networks;
    const network = Object.keys(networks).find((name) =>
      name.startsWith("supabase_network_"),
    );
    assert(network);
    sql(`CREATE ROLE ${database} LOGIN PASSWORD '${password}';`);
    created = true;
    sql(`CREATE DATABASE ${database} OWNER ${database};`);
    sql(`CREATE SCHEMA auth AUTHORIZATION ${database};`, database);
    sql(
      `ALTER ROLE ${database} IN DATABASE ${database} SET search_path=auth,public;`,
    );
    stage = "captured SMTP startup";
    docker([
      "run",
      "-d",
      "--name",
      smtpName,
      "--network",
      network,
      "-p",
      `127.0.0.1:${smtpPort}:8025`,
      "public.ecr.aws/supabase/mailpit:v1.31.3",
    ]);
    stage = "isolated Auth startup";
    const config: Record<string, string> = {
      GOTRUE_API_HOST: "0.0.0.0",
      GOTRUE_API_PORT: "9999",
      API_EXTERNAL_URL: authOrigin,
      GOTRUE_SITE_URL: bases[1]!,
      GOTRUE_URI_ALLOW_LIST: allowedRedirects.join(","),
      GOTRUE_DB_DRIVER: "postgres",
      GOTRUE_DB_DATABASE_URL: `postgres://${database}:${password}@${databaseContainer}:5432/${database}?sslmode=disable`,
      GOTRUE_JWT_SECRET: jwtSecret,
      GOTRUE_JWT_EXP: "3600",
      GOTRUE_DISABLE_SIGNUP: "false",
      GOTRUE_EXTERNAL_EMAIL_ENABLED: "true",
      GOTRUE_MAILER_AUTOCONFIRM: "false",
      GOTRUE_MAILER_OTP_EXP: "5",
      GOTRUE_SMTP_HOST: smtpName,
      GOTRUE_SMTP_PORT: "1025",
      GOTRUE_SMTP_ADMIN_EMAIL: "no-reply@example.invalid",
      GOTRUE_SMTP_SENDER_NAME: "Isolated Islamic Quiz",
      GOTRUE_SMTP_MAX_FREQUENCY: "1s",
      GOTRUE_RATE_LIMIT_EMAIL_SENT: "1000",
      GOTRUE_LOG_LEVEL: "error",
      GOTRUE_MAILER_SUBJECTS_CONFIRMATION: templates.confirmation.subject,
      GOTRUE_MAILER_SUBJECTS_RECOVERY: templates.recovery.subject,
      GOTRUE_MAILER_TEMPLATES_CONFIRMATION: `http://host.docker.internal:${templatePort}/confirmation`,
      GOTRUE_MAILER_TEMPLATES_RECOVERY: `http://host.docker.internal:${templatePort}/recovery`,
    };
    docker([
      "run",
      "-d",
      "--name",
      authName,
      "--network",
      network,
      ...(process.platform === "linux"
        ? ["--add-host", "host.docker.internal:host-gateway"]
        : []),
      "-p",
      `127.0.0.1:${authPort}:9999`,
      ...Object.entries(config).flatMap(([key, value]) => [
        "-e",
        `${key}=${value}`,
      ]),
      "public.ecr.aws/supabase/gotrue:v2.197.0",
    ]);
    await waitHealthy(`${authOrigin}/health`);
    await waitHealthy(`${mailOrigin}/api/v1/messages`);
    for (const [index, item] of [
      { language: "en", base: bases[0]!, legacy: false },
      { language: "tr", base: bases[0]!, legacy: false },
      { language: "en", base: bases[1]!, legacy: false },
      { language: "tr", base: bases[1]!, legacy: false },
      { language: "az", base: bases[0]!, legacy: false },
      { language: "az", base: bases[1]!, legacy: false },
      { language: "ar", base: bases[0]!, legacy: false },
      { language: "ar", base: bases[1]!, legacy: false },
      { language: "tr", base: bases[0]!, legacy: true },
    ].entries()) {
      const language = item.language as "tr" | "en" | "az" | "ar";
      const auth = client();
      const email = `email-${suffix}-${index}@example.invalid`;
      const signupPassword = randomBytes(24).toString("base64url");
      const redirect = item.legacy
        ? item.base
        : authEmailLanguageUrl(item.base, language);
      stage = `${language} ${item.legacy ? "legacy" : new URL(item.base).protocol} confirmation`;
      const signup = await auth.signUp({
        email,
        password: signupPassword,
        options: { emailRedirectTo: redirect },
      });
      if (signup.error)
        console.error(
          JSON.stringify({
            operation: "isolated-signup",
            code: signup.error.code,
            status: signup.error.status,
          }),
        );
      assert(!signup.error && !signup.data.session);
      stage = `${language} captured confirmation template`;
      let mail = await readEmail();
      if (index === 0) {
        stage = "English resend";
        await pause(1200);
        const resend = await auth.resend({
          type: "signup",
          email,
          options: { emailRedirectTo: redirect },
        });
        if (resend.error)
          console.error(
            JSON.stringify({
              operation: "isolated-resend",
              code: resend.error.code,
              status: resend.error.status,
            }),
          );
        assert(!resend.error);
        mail = await readEmail();
      }
      const inspectMail = (
        message: CapturedEmail,
        kind: "confirmation" | "recovery",
      ) => {
        stage = `${language} ${kind} HTML language`;
        assert(message.HTML.includes(`<html lang="${language}" dir=`));
        const expected = {
          en: ["Verify my email address", "Reset my password"],
          tr: ["E-posta adresimi doğrula", "Şifremi yenile"],
          az: ["E-poçt ünvanımı təsdiqlə", "Şifrəmi yenilə"],
          ar: ["تأكيد بريدي الإلكتروني", "تغيير كلمة المرور"],
        }[language][kind === "confirmation" ? 0 : 1]!;
        assert(message.HTML.includes(expected));
        stage = `${language} ${kind} subject rendering`;
        assert(
          !message.Subject.includes("{{") &&
            message.Subject ===
              `İslami Quiz — ${
                {
                  en: ["Verify your email", "Reset your password"],
                  tr: ["E-postanı doğrula", "Şifreni yenile"],
                  az: ["E-poçtunu təsdiqlə", "Şifrəni yenilə"],
                  ar: ["أكّد بريدك", "كلمة مرور جديدة"],
                }[language][kind === "confirmation" ? 0 : 1]
              }`,
        );
        const link = message.HTML.match(/href="([^"]+)"/)?.[1]?.replaceAll(
          "&amp;",
          "&",
        );
        assert(
          link &&
            new URL(link).origin === authOrigin &&
            new URL(link).pathname === "/verify",
        );
        return link;
      };
      const confirmationLink = inspectMail(mail, "confirmation");
      stage = `${language} confirmation redirect`;
      const confirmation = await fetch(confirmationLink, {
        redirect: "manual",
      });
      const callback = confirmation.headers.get("location");
      assert(callback && new URL(callback).searchParams.has("code"));
      assert.equal(
        new URL(callback).searchParams.get("email_language"),
        item.legacy ? null : language,
      );
      if (index === 0) {
        stage = "foreign PKCE verifier rejection";
        const foreign = client();
        assert(
          (
            await foreign.exchangeCodeForSession(
              new URL(callback).searchParams.get("code")!,
            )
          ).error,
        );
        assert.equal((await foreign.getSession()).data.session, null);
      }
      const verified = await verifyEmailLink(callback, auth);
      assert(!verified.recovery);
      const replay = await fetch(confirmationLink, { redirect: "manual" });
      assert(
        new URL(replay.headers.get("location")!).searchParams.has("error"),
      );
      stage = `${language} password recovery`;
      await pause(1200);
      const recoveryBase = new URL(item.base);
      recoveryBase.searchParams.set("purpose", "recovery");
      const recoveryRedirect = item.legacy
        ? recoveryBase.toString()
        : authEmailLanguageUrl(recoveryBase.toString(), language);
      assert(
        !(
          await auth.resetPasswordForEmail(email, {
            redirectTo: recoveryRedirect,
          })
        ).error,
      );
      const recoveryMail = await readEmail();
      const recovery = await fetch(inspectMail(recoveryMail, "recovery"), {
        redirect: "manual",
      });
      const recoveryCallback = recovery.headers.get("location");
      assert(
        recoveryCallback &&
          new URL(recoveryCallback).searchParams.get("purpose") === "recovery",
      );
      assert((await verifyEmailLink(recoveryCallback, auth)).recovery);
      const nextPassword = randomBytes(24).toString("base64url");
      assert(!(await auth.updateUser({ password: nextPassword })).error);
      await auth.signOut();
      assert(
        !(await auth.signInWithPassword({ email, password: nextPassword }))
          .error,
      );
      assert((await auth.getUser()).data.user?.email_confirmed_at);
      await auth.signOut();
      outcomes.push({
        language,
        route: item.legacy ? "legacy-native" : new URL(item.base).protocol,
        confirmation: true,
        recovery: true,
        realPasswordLogin: true,
      });
    }
    stage = "expired confirmation rejection";
    const expiredClient = client();
    assert(
      !(
        await expiredClient.signUp({
          email: `expired-${suffix}@example.invalid`,
          password: randomBytes(24).toString("base64url"),
          options: { emailRedirectTo: authEmailLanguageUrl(bases[0]!, "en") },
        })
      ).error,
    );
    const expiredMail = await readEmail();
    const expiredLink = expiredMail.HTML.match(
      /href="([^"]+)"/,
    )?.[1]?.replaceAll("&amp;", "&");
    assert(
      expiredLink &&
        new URL(expiredLink).origin === authOrigin &&
        new URL(expiredLink).pathname === "/verify",
    );
    await pause(6200);
    const expired = await fetch(expiredLink, { redirect: "manual" });
    assert(new URL(expired.headers.get("location")!).searchParams.has("error"));
    assert.equal((await expiredClient.getSession()).data.session, null);
    mkdirSync(output, { recursive: true, mode: 0o700 });
    writeFileSync(
      resolve(output, "auth-email-local.json"),
      JSON.stringify(
        {
          engine: "supabase/gotrue:v2.197.0",
          hostedMutation: false,
          realEmailSent: false,
          outcomes,
          resend: true,
          consumedLinkRejected: true,
          expiredLinkRejected: true,
          foreignPkceVerifierRejected: true,
          metadataWrittenForLanguage: false,
        },
        null,
        2,
      ) + "\n",
      { mode: 0o600 },
    );
    console.log(
      `Isolated Auth email acceptance passed: ${outcomes.length} TR/EN/AZ/legacy cases; PKCE confirmation, recovery and password login. No hosted mutation.`,
    );
  } catch {
    if (stage === "isolated Auth startup" || stage.includes("confirmation")) {
      const logs = spawnSync("docker", ["logs", authName], {
        encoding: "utf8",
        timeout: 5000,
      });
      const raw = (logs.stderr ?? "") + (logs.stdout ?? "");
      const sanitized = raw
        .replaceAll(password, "[redacted]")
        .replaceAll(jwtSecret, "[redacted]")
        .replace(/(?:postgres(?:ql)?|https?):\/\/[^\s"']+/g, "[URL]")
        .replace(/[a-zA-Z0-9.+_-]+@[a-zA-Z0-9._-]+/g, "[synthetic email]");
      for (const line of sanitized.split("\n")) {
        try {
          const record = JSON.parse(line);
          if (record.level === "fatal" || record.level === "error")
            console.error(
              JSON.stringify({
                stage,
                error: String(record.error ?? record.msg).slice(-500),
              }),
            );
        } catch {
          /* Never dump unstructured logs or environment variables. */
        }
      }
    }
    console.error(
      `Isolated Auth email acceptance FAILED at ${stage}. No credentials or action URLs logged.`,
    );
    process.exitCode = 1;
  } finally {
    for (const name of [authName, smtpName])
      spawnSync("docker", ["rm", "-f", name], {
        stdio: "ignore",
        timeout: 10000,
      });
    if (created) {
      try {
        sql(
          `DROP DATABASE IF EXISTS ${database} WITH (FORCE); DROP ROLE IF EXISTS ${database};`,
        );
      } catch {
        console.error(
          "Isolated email database cleanup needs inspection; no other database touched.",
        );
      }
    }
    await new Promise<void>((r) => templateServer.close(() => r()));
  }
}
void main().catch(() => {
  console.error("Isolated email setup failed; no hosted or credential output.");
  process.exitCode = 1;
});
