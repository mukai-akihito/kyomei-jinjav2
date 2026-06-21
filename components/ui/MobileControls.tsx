"use client";

const dispatchKey = (key: string, type: "keydown" | "keyup") => {
  window.dispatchEvent(new KeyboardEvent(type, { key }));
};

function ControlButton({
  label,
  keyName,
}: {
  label: string;
  keyName: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={() => dispatchKey(keyName, "keydown")}
      onPointerUp={() => dispatchKey(keyName, "keyup")}
      onPointerCancel={() => dispatchKey(keyName, "keyup")}
      className="grid h-10 w-10 select-none place-items-center rounded-full border border-white/15 bg-black/30 text-sm text-white/50 backdrop-blur-md"
    >
      {label}
    </button>
  );
}

export default function MobileControls() {
  return (
    <div className="absolute bottom-24 left-5 z-20 grid grid-cols-3 gap-1 md:hidden">
      <span />
      <ControlButton label="↑" keyName="ArrowUp" />
      <span />
      <ControlButton label="←" keyName="ArrowLeft" />
      <ControlButton label="↓" keyName="ArrowDown" />
      <ControlButton label="→" keyName="ArrowRight" />
    </div>
  );
}
