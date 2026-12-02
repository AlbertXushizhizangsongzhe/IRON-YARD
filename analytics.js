(() => {
  if (location.origin !== "https://albertxushizhizangsongzhe.github.io" ||
      !location.pathname.startsWith("/IRON-YARD/")) return;

  const measurementId = "G-5PENJ5ZQ32";
  window.dataLayer = window.dataLayer || [];
  function tag() { window.dataLayer.push(arguments); }
  tag("js", new Date());
  tag("config", measurementId, {allow_google_signals: false});
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
  document.head.appendChild(script);

  let previousPhase = "idle", started = false, completed = false;
  window.yardAnalytics = {
    room(event, stage) { tag("event", event, {join_stage: stage}); },
    phase(current, settings) {
      if (previousPhase === current) return;
      previousPhase = current;
      const details = {
        game_mode: ["duel", "free_for_all", "teams"][settings.mode],
        play_mode: settings.online ? "online" : "solo"
      };
      if (current === "idle") started = false;
      if (current === "fight" && !started) {
        started = true;
        tag("event", "match_start", details);
        if (completed) tag("event", "match_replay", details);
        completed = false;
      }
      if (current === "done" && started) {
        tag("event", "match_complete", details);
        completed = true;
        started = false;
      }
    }
  };
})();
