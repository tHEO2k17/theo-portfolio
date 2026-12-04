"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type ListenState = "idle" | "playing" | "paused";

const PAUSE_BETWEEN_SECTIONS_MS = 350;

function splitForSpeech(text: string) {
  return text
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);
}

function subscribeNoop() {
  return () => {};
}

function isSpeechSupported() {
  return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

/**
 * Reads the article aloud with the browser's speech synthesis.
 * Each play starts a new session; callbacks from a stopped session are ignored,
 * so stopping can never restart speech (Safari and Firefox fire `onend` on cancel).
 */
export function ArticleListen({ plainText }: { plainText: string }) {
  const supported = useSyncExternalStore(
    subscribeNoop,
    isSpeechSupported,
    () => false,
  );
  const [state, setState] = useState<ListenState>("idle");
  const sessionRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const listenRef = useRef<HTMLButtonElement>(null);
  const pauseRef = useRef<HTMLButtonElement>(null);
  // Where focus goes after the next render swaps the buttons.
  const focusNextRef = useRef<"listen" | "pause" | null>(null);

  useEffect(() => {
    const target = focusNextRef.current;
    if (!target) return;
    focusNextRef.current = null;
    (target === "listen" ? listenRef : pauseRef).current?.focus();
  }, [state]);

  function clearTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function stop() {
    sessionRef.current += 1;
    clearTimer();
    window.speechSynthesis.cancel();
    setState("idle");
  }

  function play() {
    stop();
    const session = sessionRef.current;
    const chunks = splitForSpeech(plainText);

    const speak = (index: number) => {
      if (session !== sessionRef.current) return;
      const text = chunks[index];
      if (!text) {
        setState("idle");
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-GB";
      utterance.onend = () => {
        if (session !== sessionRef.current) return;
        timerRef.current = window.setTimeout(
          () => speak(index + 1),
          PAUSE_BETWEEN_SECTIONS_MS,
        );
      };
      utterance.onerror = () => {
        if (session === sessionRef.current) setState("idle");
      };
      window.speechSynthesis.speak(utterance);
    };

    setState("playing");
    speak(0);
  }

  function togglePause() {
    if (state === "playing") {
      window.speechSynthesis.pause();
      setState("paused");
    } else if (state === "paused") {
      window.speechSynthesis.resume();
      setState("playing");
    }
  }

  // Stop speaking when the reader leaves the page.
  useEffect(() => {
    const session = sessionRef;
    return () => {
      session.current += 1;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!supported) return null;

  return (
    <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Listen to this article">
      {state === "idle" ? (
        <button
          ref={listenRef}
          type="button"
          onClick={() => {
            focusNextRef.current = "pause";
            play();
          }}
          className="btn btn-secondary min-h-11 px-4 py-2 text-[0.9375rem]">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M2 1l11 6-11 6z" fill="currentColor" />
          </svg>
          Listen
        </button>
      ) : (
        <>
          <button
            ref={pauseRef}
            type="button"
            onClick={togglePause}
            className="btn btn-primary min-h-11 px-4 py-2 text-[0.9375rem]"
          >
            {state === "playing" ? "Pause" : "Resume"}
          </button>
          <button
            type="button"
            onClick={() => {
              focusNextRef.current = "listen";
              stop();
            }}
            className="btn btn-secondary min-h-11 px-4 py-2 text-[0.9375rem]">
            Stop
          </button>
        </>
      )}
      <span className="sr-only" aria-live="polite">
        {state === "playing" ? "Reading aloud" : state === "paused" ? "Paused" : ""}
      </span>
    </div>
  );
}
