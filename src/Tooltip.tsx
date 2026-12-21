import { type ReactNode, useState } from "react";
import { createPortal } from "react-dom";

/** Shows `content` next to the cursor right away while hovering `children`, unlike the delayed `title`. Shows nothing if `content` is empty. Doesn't affect layout. */
export const Tooltip = ({ content, children }: { content: ReactNode; children: ReactNode }) => {
  const [position, setPosition] = useState<{ x: number; y: number }>();

  return (
    <span
      className="contents"
      onMouseMove={(event) => setPosition({ x: event.clientX, y: event.clientY })}
      onMouseLeave={() => setPosition(undefined)}
    >
      {children}
      {position &&
        content &&
        createPortal(
          <div
            className="pointer-events-none fixed z-50 rounded border border-(--border) bg-(--bg) px-2 py-1 text-sm whitespace-pre-line"
            style={{ left: position.x + 12, top: position.y + 12 }}
          >
            {content}
          </div>,
          document.body,
        )}
    </span>
  );
};
