import { useEffect } from "react";
import {
  useFullscreen,
  useNotification,
  useSharedTimer,
  type MeshConfig,
  type YRoom,
} from "@baditaflorin/mesh-common";
type Props = { room: YRoom | null; config: MeshConfig };
const format = (ms: number | null) =>
  `${Math.floor((ms ?? 0) / 60_000)
    .toString()
    .padStart(2, "0")}:${Math.floor(((ms ?? 0) % 60_000) / 1_000)
    .toString()
    .padStart(2, "0")}`;
/** How many are here, in words. */
const here = (room: YRoom | null) =>
  !room
    ? "Connecting…"
    : room.peerCount
      ? `${room.peerCount + 1} people here`
      : "Only you are here";

const STATE = {
  idle: "Ready. One tap starts it for everyone here.",
  running: "Running for everyone here.",
  paused: "Paused for everyone here.",
  finished: "Done. Time for a break together.",
};
export function Feature({ room }: Props) {
  const timer = useSharedTimer(room, "focus-sprint", { durationMs: 25 * 60_000 });
  const fullscreen = useFullscreen();
  const notification = useNotification();
  useEffect(() => {
    if (timer.state === "finished")
      notification.notify("Focus sprint complete", { body: "Time for a shared break." });
  }, [notification, timer.state]);
  const waiting = timer.state === "idle" || timer.state === "finished";
  return (
    <main className="sheet">
      <header>
        <h1>Focus sprint</h1>
        <p>Twenty-five minutes, the same clock on every phone in the room.</p>
        <p className="note">{here(room)}</p>
      </header>
      <section>
        <output className="clock" aria-live="off">
          {format(timer.remainingMs)}
        </output>
        <p aria-live="polite">{STATE[timer.state]}</p>
        <div className="row">
          {waiting && (
            <button className="main" onClick={() => timer.start()} disabled={!room}>
              Start 25 minutes
            </button>
          )}
          {timer.state === "running" && (
            <button className="main" onClick={timer.pause}>
              Pause
            </button>
          )}
          {timer.state === "paused" && (
            <button className="main" onClick={timer.resume}>
              Resume
            </button>
          )}
          {timer.state !== "idle" && <button onClick={timer.reset}>Reset</button>}
        </div>
      </section>
      <section>
        <h2>On this phone only</h2>
        <div className="row">
          <button onClick={() => void fullscreen.toggle()}>
            {fullscreen.active ? "Leave full screen" : "Full screen"}
          </button>
          {notification.permission === "default" && (
            <button onClick={() => void notification.request()}>Tell me when it ends</button>
          )}
        </div>
      </section>
    </main>
  );
}
