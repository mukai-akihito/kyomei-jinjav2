"use client";

import { FormEvent, useState } from "react";

export default function PrayerForm({
  onSubmit,
}: {
  onSubmit: (text: string) => void;
}) {
  const [text, setText] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    onSubmit(value);
    setText("");
  };

  return (
    <form
      onSubmit={submit}
      className="glass absolute bottom-5 left-1/2 z-20 flex w-[calc(100%-2.5rem)] max-w-xl -translate-x-1/2 items-center gap-3 rounded-full p-1.5 pl-5 sm:bottom-7"
    >
      <span className="text-xs text-[#d8c37d]">✦</span>
      <input
        value={text}
        onChange={(event) => setText(event.target.value.slice(0, 80))}
        aria-label="願いを星にする"
        placeholder="願いを星にする"
        className="min-w-0 flex-1 bg-transparent py-2 text-sm tracking-[0.08em] text-white outline-none placeholder:text-white/35"
      />
      <button
        type="submit"
        disabled={!text.trim()}
        className="rounded-full border border-[#e2d098]/25 bg-[#dfc778]/10 px-5 py-2.5 text-[10px] tracking-[0.22em] text-[#f4e8bc] transition hover:bg-[#dfc778]/20 disabled:opacity-30"
      >
        奉納
      </button>
    </form>
  );
}
