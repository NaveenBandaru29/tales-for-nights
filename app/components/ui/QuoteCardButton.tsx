"use client";

import { useEffect, useState } from "react";
import Button from "./Button";
import IconButton from "./IconButton";
import CustomTooltip from "./CustomTooltip";
import { DownloadIcon } from "./MotionIcons";
import { downloadQuoteCard, stripHtml } from "@/app/utils/quoteCard";

/** How long the tick stays. */
const DONE_MS = 1800;

interface QuoteCardButtonProps {
  /** Plain text, or HTML if `html` is set. */
  content: string;
  /** Show the content as HTML and convert it to text before drawing. */
  html?: boolean;
  /** Optional heading shown above the text. */
  title?: string;
  /** Author shown at the bottom. Without one, the card has no author line. */
  author?: string | null;
  /** Base name for the downloaded file. */
  fileName?: string;
  /** Icon button (default) or a labelled button. */
  variant?: "icon" | "button";
  className?: string;
}

export default function QuoteCardButton({
  content,
  html = false,
  title,
  author,
  fileName,
  variant = "icon",
  className,
}: QuoteCardButtonProps) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const busy = state === "busy";

  useEffect(() => {
    if (state !== "done") return;
    const timer = window.setTimeout(() => setState("idle"), DONE_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  const handleDownload = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;

    setState("busy");
    try {
      await downloadQuoteCard({
        text: html ? stripHtml(content) : content,
        title,
        author,
        fileName,
      });
      setState("done");
    } catch (error) {
      console.error("Failed to create the quote card:", error);
      setState("idle");
    }
  };

  if (variant === "button") {
    return (
      <Button
        type="button"
        variant="secondary"
        onClick={handleDownload}
        disabled={busy}
        className={className}
      >
        <DownloadIcon state={state} />
        {busy ? "Preparing…" : "Download quote card"}
      </Button>
    );
  }

  return (
    <CustomTooltip title="Download quote card" placement="top" arrow>
      <IconButton
        type="button"
        aria-label="Download quote card"
        onClick={handleDownload}
        disabled={busy}
        size="sm"
        variant="outline"
        className={className}
      >
        <DownloadIcon size={16} state={state} />
      </IconButton>
    </CustomTooltip>
  );
}
