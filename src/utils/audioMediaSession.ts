let releaseActiveSession: (() => void) | undefined;

export function connectAudioMediaSession(
  audio: HTMLAudioElement,
  metadata: MediaMetadataInit,
  { stop, seekable = true }: { stop?: () => void; seekable?: boolean } = {}
) {
  const session = navigator.mediaSession;
  // Audio Session is available on some browsers but is not in lib.dom yet.
  const audioSession = (
    navigator as Navigator & { audioSession?: { type: string } }
  ).audioSession;
  let previousAudioType: string | undefined;

  const play = () => {
    void audio.play().catch(() => {
      // Playback failures leave the controls in the state reported by the audio.
    });
  };
  const seek = (time: number) => {
    if (Number.isFinite(time) && Number.isFinite(audio.duration)) {
      audio.currentTime = Math.max(0, Math.min(time, audio.duration));
    }
  };
  const actions: [MediaSessionAction, MediaSessionActionHandler][] = [
    ["play", play],
    ["pause", () => audio.pause()],
    [
      "stop",
      () => {
        audio.pause();
        release();
        if (stop) stop();
        else seek(0);
      },
    ],
  ];
  if (seekable)
    actions.push(
      [
        "seekbackward",
        ({ seekOffset = 10 }) => seek(audio.currentTime - seekOffset),
      ],
      [
        "seekforward",
        ({ seekOffset = 10 }) => seek(audio.currentTime + seekOffset),
      ],
      [
        "seekto",
        ({ seekTime }) => {
          if (seekTime !== undefined) seek(seekTime);
        },
      ]
    );
  const registeredActions = new Set<MediaSessionAction>();

  function updatePosition() {
    if (
      !seekable ||
      releaseActiveSession !== release ||
      !session?.setPositionState
    )
      return;

    const { duration, currentTime, playbackRate } = audio;
    if (
      !Number.isFinite(duration) ||
      duration <= 0 ||
      !Number.isFinite(currentTime)
    ) {
      session.setPositionState();
      return;
    }
    session.setPositionState({
      duration,
      position: Math.min(currentTime, duration),
      playbackRate,
    });
  }

  function restoreAudioType() {
    if (audioSession && previousAudioType !== undefined) {
      audioSession.type = previousAudioType;
      previousAudioType = undefined;
    }
  }

  function release() {
    if (releaseActiveSession !== release) return;

    releaseActiveSession = undefined;
    restoreAudioType();
    if (session) {
      for (const action of registeredActions)
        session.setActionHandler(action, null);
      registeredActions.clear();
      session.metadata = null;
      session.playbackState = "none";
      session.setPositionState?.();
    }
  }

  function activate() {
    if (audio.paused) return;

    if (releaseActiveSession !== release) {
      releaseActiveSession?.();
      releaseActiveSession = release;
      if (session) {
        if (typeof MediaMetadata !== "undefined") {
          session.metadata = new MediaMetadata(metadata);
        }
        for (const [action, handler] of actions) {
          try {
            session.setActionHandler(action, handler);
            registeredActions.add(action);
          } catch {
            // Native controls support different actions on different platforms.
          }
        }
      }
    }

    if (audioSession && previousAudioType === undefined) {
      previousAudioType = audioSession.type;
      audioSession.type = "playback";
    }
    for (const media of audio.ownerDocument.querySelectorAll<HTMLMediaElement>(
      "audio, video"
    )) {
      if (media !== audio && !media.paused) media.pause();
    }
    if (session) session.playbackState = "playing";
    updatePosition();
  }

  function pause() {
    if (releaseActiveSession !== release || !audio.paused) return;
    restoreAudioType();
    if (session) session.playbackState = "paused";
    updatePosition();
  }

  const listeners = {
    play: activate,
    pause,
    ended: release,
    error: release,
    emptied: release,
    durationchange: updatePosition,
    ratechange: updatePosition,
    seeked: updatePosition,
  };

  for (const [event, handler] of Object.entries(listeners)) {
    audio.addEventListener(event, handler);
  }

  return {
    play,
    disconnect() {
      for (const [event, handler] of Object.entries(listeners)) {
        audio.removeEventListener(event, handler);
      }
      audio.pause();
      release();
    },
  };
}
