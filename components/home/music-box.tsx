"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const DEGREES_PER_WEEK = 18;
const SECONDS_PER_WEEK = 0.16;
const ROOT_HZ = 523.25;
const ROW_SEMITONES = [14, 12, 9, 7, 4, 2, 0];
const CHORDS = [0, -3, -7, -5];

export default function MusicBox({
  weeks,
  levelsOf,
  onWeek,
  className = "",
}: {
  weeks: number;
  levelsOf: (week: number) => number[];
  onWeek: (week: number | null) => void;
  className?: string;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wheelRef = useRef<SVGSVGElement>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const autoplayRef = useRef<gsap.core.Tween | null>(null);
  const turnRef = useRef({ angle: 0, week: -1 });
  const dragRef = useRef<{ pointer: number; moved: number } | null>(null);

  useEffect(
    () => () => {
      autoplayRef.current?.kill();
      void audioRef.current?.close();
    },
    [],
  );

  const wakeAudio = () => {
    audioRef.current ??= new AudioContext();
    void audioRef.current.resume();
  };

  const pluck = (frequency: number, volume: number, delay: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const start = audio.currentTime + delay;
    for (const [ratio, gain, length] of [
      [1, 1, 0.9],
      [4, 0.25, 0.18],
    ]) {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      oscillator.frequency.value = frequency * ratio;
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(volume * gain, start + 0.004);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
      oscillator.connect(envelope).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + length);
    }
  };

  const playWeek = (week: number) => {
    const chord = CHORDS[Math.floor(week / 2) % CHORDS.length];
    levelsOf(week).forEach((level, row) => {
      if (level === 0) return;
      const semitones = ROW_SEMITONES[row] + chord;
      pluck(ROOT_HZ * 2 ** (semitones / 12), 0.018 + level * 0.012, row * 0.018);
    });
    onWeek(week);
  };

  const turnTo = (angle: number) => {
    const turn = turnRef.current;
    turn.angle = angle;
    gsap.set(wheelRef.current, { rotation: angle });
    const step = Math.floor(angle / DEGREES_PER_WEEK);
    const week = ((step % weeks) + weeks) % weeks;
    if (week === turn.week) return;
    turn.week = week;
    playWeek(week);
  };

  const stop = () => {
    autoplayRef.current?.kill();
    autoplayRef.current = null;
  };

  const toggleAutoplay = () => {
    if (autoplayRef.current) {
      stop();
      onWeek(null);
      return;
    }
    const proxy = { angle: 0 };
    turnRef.current.week = -1;
    autoplayRef.current = gsap.to(proxy, {
      angle: weeks * DEGREES_PER_WEEK - 1,
      duration: weeks * SECONDS_PER_WEEK,
      ease: "none",
      onUpdate: () => turnTo(proxy.angle),
      onComplete: () => {
        autoplayRef.current = null;
        onWeek(null);
      },
    });
  };

  const pointerAngle = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    return (
      (Math.atan2(
        event.clientY - (box.top + box.height / 2),
        event.clientX - (box.left + box.width / 2),
      ) *
        180) /
      Math.PI
    );
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label="Play my contributions as music"
      title="Turn me"
      onPointerDown={(event) => {
        wakeAudio();
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { pointer: pointerAngle(event), moved: 0 };
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current;
        if (!drag) return;
        const pointer = pointerAngle(event);
        // shortest way round, so crossing 180 degrees doesn't jump
        const delta = ((pointer - drag.pointer + 540) % 360) - 180;
        drag.pointer = pointer;
        drag.moved += Math.abs(delta);
        if (drag.moved < 6) return;
        stop();
        turnTo(turnRef.current.angle + delta);
      }}
      onPointerUp={() => {
        if (dragRef.current && dragRef.current.moved >= 6) onWeek(null);
      }}
      onPointerCancel={() => {
        dragRef.current = null;
        onWeek(null);
      }}
      onClick={() => {
        // a drag also ends in a click; only a still press starts the tune
        const dragged = (dragRef.current?.moved ?? 0) >= 6;
        dragRef.current = null;
        if (dragged) return;
        wakeAudio();
        toggleAutoplay();
      }}
      className={`h-[68px] w-[68px] cursor-grab touch-none rounded-full text-gray-600 transition-[translate,color] duration-300 hover:text-black active:cursor-grabbing dark:text-gray-400 dark:hover:text-(--accent-brand) ${className}`}
    >
      <svg
        ref={wheelRef}
        viewBox="0 0 17 17"
        shapeRendering="crispEdges"
        fill="currentColor"
        className="h-full w-full"
        aria-hidden="true"
      >
        <path d="M6 1h5v1h2v1h1v1h1v2h1v5h-1v2h-1v1h-1v1h-2v1h-5v-1h-2v-1h-1v-1h-1v-2h-1v-5h1v-2h1v-1h1v-1h2zM6 3v1h-2v2h-1v5h1v2h2v1h5v-1h2v-2h1v-5h-1v-2h-2v-1z" fillRule="evenodd" />
        <path d="M8 3h1v11h-1zM3 8h11v1h-11zM7 7h3v3h-3z" />
        <path d="M8 0h1v1h-1zM8 16h1v1h-1zM0 8h1v1h-1zM16 8h1v1h-1zM2 2h1v1h-1zM14 2h1v1h-1zM2 14h1v1h-1zM14 14h1v1h-1z" />
      </svg>
    </button>
  );
}
