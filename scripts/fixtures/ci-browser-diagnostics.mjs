// Isolated CI UI fixtures only. Report the actual failure without changing exit
// status; public check annotations remain readable when full log access expires.
if (process.env.GITHUB_ACTIONS === "true") {
  process.on("uncaughtExceptionMonitor", (error) => {
    const message = String(error.stack ?? error)
      .slice(0, 3500)
      .replaceAll("%", "%25")
      .replaceAll("\r", "%0D")
      .replaceAll("\n", "%0A");
    console.error(`::error title=Isolated browser acceptance::${message}`);
  });
}
