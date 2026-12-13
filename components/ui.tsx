"use client";

import { useEffect, type ReactNode } from "react";
import Icon, { type IconName } from "./Icons";

export function Sheet({
  open,
  title,
  onClose,
  children,
  className = "",
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="backdrop" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className={`sheet ${className}`} onClick={(e) => e.stopPropagation()}>
        <div className="sheethandle" />
        <div className="sheethead">
          <div className="ti">{title}</div>
          <button className="x" onClick={onClose} aria-label="close">
            <Icon name="close" size={15} />
          </button>
        </div>
        <div className="sheetbody">{children}</div>
      </div>
    </div>
  );
}

export function Ring({ done, total, size = 44 }: { done: number; total: number; size?: number }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  const r = (size - 5) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="prep-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#e4ecfa" strokeWidth={4} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#1468EE"
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * pct) / 100}
        />
      </svg>
      <div className="pct">{pct}%</div>
    </div>
  );
}

export function SectionHead({
  title,
  action,
  icon,
  onAction,
  plain = false,
}: {
  title: ReactNode;
  action?: ReactNode;
  icon?: IconName;
  onAction?: () => void;
  plain?: boolean;
}) {
  return (
    <div className="section-head">
      <div className="t">
        {icon ? <Icon name={icon} size={13} /> : null}
        {title}
      </div>
      {action && plain ? (
        <span className="more">{action}</span>
      ) : action ? (
        <button className="more" onClick={onAction} type="button">
          {action}
          <Icon name="chev" size={9} />
        </button>
      ) : null}
    </div>
  );
}

export function CheckRow({
  on,
  name,
  why,
  onToggle,
}: {
  on: boolean;
  name: string;
  why: string;
  onToggle: () => void;
}) {
  return (
    <button className={`checkrow ${on ? "on" : ""}`} onClick={onToggle} aria-pressed={on}>
      <span className="checkbox">
        <Icon name="check" size={13} />
      </span>
      <span className="checkbody">
        <span className="checkname">{name}</span>
        <span className="checkwhy">{why}</span>
      </span>
    </button>
  );
}

export function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="deststat">
      <div className="k">{k}</div>
      <div className="v num">{v}</div>
    </div>
  );
}

const LOCAL_FLAGS = new Set([
  "kr", "jp", "us", "fr", "gb", "th", "vn", "au", "ae", "eg", "br", "id",
  "ca", "it", "es", "ar", "pe", "nz", "za", "tw", "sg", "cn",
]);

export function Flag({ code, className = "flagimg" }: { code: string; className?: string }) {
  /* 로컬에 없는 나라 국기는 flagcdn에서 바로 불러온다 */
  const src = LOCAL_FLAGS.has(code) ? `/flags/${code}.png` : `https://flagcdn.com/w40/${code}.png`;
  return (
    <img
      src={src}
      alt=""
      className={className}
      width={17}
      height={12}
      loading="eager"
      onError={(e) => {
        const img = e.currentTarget;
        if (img.dataset.fb) return;
        img.dataset.fb = "1";
        img.src = `https://flagcdn.com/w40/${code}.png`;
      }}
    />
  );
}
