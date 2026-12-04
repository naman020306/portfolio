"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { findCommand, COMMANDS } from "@/lib/terminal/registry";
import { getTabCompletion, type TabResult } from "@/lib/terminal/tab-completion";
import { BootSequence } from "./BootSequence";
import { MatrixRain } from "@/components/effects/MatrixRain";
import { ProjectsGrid } from "./ProjectsGrid";
import { TerminalProvider, type TerminalApi } from "./TerminalContext";
import { DisintegrationOverlay, type ClearPhase } from "./DisintegrationOverlay";
import styles from "./TerminalComp.module.css";
import disStyles from "./Disintegration.module.css";

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

// True only on mouse/desktop devices. On touch phones (hover: none / pointer:
// coarse) we skip programmatic focus so tapping a nav button or the body never
// pops the on-screen keyboard — the user can still tap the prompt line to type.
function canAutoFocus(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(hover: hover) and (pointer: fine)").matches)
  );
}

interface TerminalLine {
  id: number;
  type: "input" | "output";
  text: string;
  stderr?: boolean;
  node?: ReactNode;
  enterDelay?: number; // ms — staggers a command's own output lines one-by-one
}

let idCounter = 0;
const nextId = () => idCounter++;

const WELCOME = "Type 'help' to see available commands.";
const USER = "guest";
const HOST = "naman";
const DIR = "~";

const NAV_COMMANDS = ["help", "about", "skills", "projects", "stats", "contact", "resume", "clear"];

function Prompt() {
  return (
    <>
      <span className={styles.promptUser}>{USER}</span>
      <span className={styles.promptSeparator}>@{HOST}</span>
      <span className={styles.promptSymbol}>:</span>
      <span className={styles.promptDirectory}>{DIR}</span>
      <span className={styles.promptSymbol}>$&nbsp;</span>
    </>
  );
}

interface TerminalProps {
  onFirstCommand?: () => void;
  onClose?: () => void;
}

export function Terminal({ onFirstCommand, onClose }: TerminalProps) {
  const [booted, setBooted] = useState(false);
  const [lines, setLines] = useState<TerminalLine[]>(() => [
    { id: nextId(), type: "output", text: WELCOME },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [tabState, setTabState] = useState<TabResult>({ type: "none" });
  const [clearing, setClearing] = useState(false);
  const [clearPhase, setClearPhase] = useState<ClearPhase>("idle");
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const firedFirstCommandRef = useRef(false);
  // Id of the command-echo line to pin to the top of the view after output
  // renders, so results read downward from where the command was typed.
  const anchorIdRef = useRef<number | null>(null);

  // Focus the input only on pointer devices — never force it on touch (opens
  // the mobile keyboard). Stable identity so it's safe in effects/callbacks.
  const focusInput = useCallback(() => {
    if (canAutoFocus()) inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (booted) {
      focusInput();
    }
  }, [booted, focusInput]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (clearing) return; // don't move the view mid-disintegration
    const anchorId = anchorIdRef.current;
    anchorIdRef.current = null;
    if (anchorId !== null) {
      // Pin the command line near the top; its output flows down from there.
      const target = el.querySelector<HTMLElement>(`[data-line-id="${anchorId}"]`);
      if (target) {
        el.scrollTop = Math.max(0, target.offsetTop - 8);
        return;
      }
    }
    // Boot / clear-reset (welcome only): keep the view at the top.
    el.scrollTop = 0;
  }, [lines, booted, clearing]);

  function runCommand(raw: string) {
    if (clearing) return; // input frozen during the disintegration
    const trimmed = raw.trim();
    if (!trimmed) return;

    if (!firedFirstCommandRef.current) {
      firedFirstCommandRef.current = true;
      onFirstCommand?.();
    }

    const [name, ...args] = trimmed.split(/\s+/);
    const command = findCommand(name);

    if (!command) {
      const echoId = nextId();
      anchorIdRef.current = echoId;
      setLines((prev) => [
        ...prev,
        { id: echoId, type: "input", text: raw },
        {
          id: nextId(),
          type: "output",
          text: `command not found: ${name} — type 'help' for a list of commands`,
          stderr: true,
        },
      ]);
      setHistory((prev) => [...prev, raw]);
      setHistoryIndex(null);
      return;
    }

    const result = command.run(args);
    if (result.kind === "clear") {
      if (prefersReducedMotion()) {
        // No cinematic — reset straight to a fresh session.
        setLines([{ id: nextId(), type: "output", text: WELCOME }]);
      } else {
        // Echo the command so it's part of the frozen frame, then disintegrate.
        setLines((prev) => [...prev, { id: nextId(), type: "input", text: raw }]);
        setClearing(true);
      }
    } else if (result.kind === "component") {
      const echoId = nextId();
      anchorIdRef.current = echoId;
      setLines((prev) => [
        ...prev,
        { id: echoId, type: "input", text: raw },
        { id: nextId(), type: "output", text: "", node: result.node },
      ]);
    } else {
      if (result.kind === "open") {
        window.open(result.url, "_blank", "noopener,noreferrer");
      }
      const stderr = result.kind === "print" && result.stderr;
      const echoId = nextId();
      anchorIdRef.current = echoId;
      setLines((prev) => [
        ...prev,
        { id: echoId, type: "input", text: raw },
        // Cap the per-line stagger so long outputs (help) don't crawl in.
        ...result.lines.map((text, i) => ({
          id: nextId(),
          type: "output" as const,
          text,
          stderr,
          enterDelay: Math.min(i, 14) * 45,
        })),
      ]);
    }

    setHistory((prev) => [...prev, raw]);
    setHistoryIndex(null);
  }

  function handleNavClick(cmd: string) {
    if (clearing) return;
    runCommand(cmd);
    focusInput();
  }

  // Restore a clean, fresh session once the disintegration finishes.
  const handleClearComplete = useCallback(() => {
    setLines([{ id: nextId(), type: "output", text: WELCOME }]);
    setClearPhase("idle");
    setClearing(false);
    requestAnimationFrame(() => focusInput());
  }, [focusInput]);

  // Called from inside rendered output (e.g. a skill pill) to open a filtered
  // projects view. Echoes a pseudo-command line, then the grid — same rendering
  // path as any `component` command result.
  const showProjects: TerminalApi["showProjects"] = ({ echo, title, projects }) => {
    if (!firedFirstCommandRef.current) {
      firedFirstCommandRef.current = true;
      onFirstCommand?.();
    }
    const echoId = nextId();
    anchorIdRef.current = echoId;
    setLines((prev) => [
      ...prev,
      { id: echoId, type: "input", text: echo },
      { id: nextId(), type: "output", text: "", node: <ProjectsGrid projects={projects} title={title} /> },
    ]);
    focusInput();
  };

  const terminalApi: TerminalApi = { runCommand, showProjects };

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (clearing) {
      e.preventDefault();
      return;
    }

    if (e.ctrlKey && e.key === "l") {
      e.preventDefault();
      setLines([]);
      return;
    }

    if (e.ctrlKey && e.key === "c") {
      e.preventDefault();
      if (input) {
        setLines((prev) => [...prev, { id: nextId(), type: "input", text: `${input}^C` }]);
      }
      setInput("");
      setHistoryIndex(null);
      setTabState({ type: "none" });
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const result = getTabCompletion(input, COMMANDS.map((c) => c.name));
      if (result.type === "single" && result.value !== undefined) {
        setInput(result.value);
        setTabState({ type: "none" });
      } else if (result.type === "multiple") {
        setTabState(result);
      }
      return;
    }

    if (e.key === "Enter") {
      runCommand(input);
      setInput("");
      setTabState({ type: "none" });
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const next = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setInput(history[next]);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === null) return;
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(null);
        setInput("");
      } else {
        setHistoryIndex(next);
        setInput(history[next]);
      }
      return;
    }
  }

  const contentClassName = [
    styles.clearContent,
    clearPhase === "energize" ? `${disStyles.energize} ${disStyles.shake}` : "",
    clearPhase === "dissolve" ? disStyles.dissolve : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.terminalContainer}>
      <div ref={contentRef} className={contentClassName}>
        <div className={styles.terminalHeader}>
          <div className={styles.windowDots}>
            <span className={styles.closeWrap}>
              <button
                type="button"
                className={`${styles.dot} ${styles.dotRed}`}
                onClick={onClose}
                aria-label="Close terminal"
                aria-describedby="close-hint"
              />
              <span id="close-hint" role="tooltip" className={styles.closeHint}>
                Close the terminal to see my portfolio page
              </span>
            </span>
            <span className={`${styles.dot} ${styles.dotYellow}`} aria-hidden="true" />
            <span className={`${styles.dot} ${styles.dotGreen}`} aria-hidden="true" />
          </div>
          <nav className={styles.terminalNav} aria-label="Terminal navigation">
            {NAV_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                className={styles.navButton}
                onClick={() => handleNavClick(cmd)}
                aria-label={`Run ${cmd}`}
              >
                {cmd}
              </button>
            ))}
          </nav>
        </div>
        <div
          ref={scrollRef}
          onClick={focusInput}
          className={styles.terminalBody}
          style={clearing ? { overflow: "hidden" } : undefined}
        >
          <MatrixRain />
        {!booted ? (
          <BootSequence onComplete={() => setBooted(true)} />
        ) : (
          <TerminalProvider value={terminalApi}>
            {lines.map((line) => (
              <div
                key={line.id}
                data-line-id={line.id}
                className={styles.historyLine}
                style={line.enterDelay ? { animationDelay: `${line.enterDelay}ms` } : undefined}
              >
                {line.type === "input" ? (
                  <div>
                    <Prompt />
                    <span className={styles.commandText}>{line.text}</span>
                  </div>
                ) : line.node ? (
                  <div>{line.node}</div>
                ) : (
                  <div className={line.stderr ? styles.terminalStderr : styles.outputLine}>
                    {line.text}
                  </div>
                )}
              </div>
            ))}
            <div className={styles.inputRow}>
              <Prompt />
              <div className={styles.inputWrapper}>
                <span className={styles.inputValue}>{input}</span>
                <span
                  className={`${styles.cursorBlock} ${clearing ? styles.cursorFrozen : ""}`}
                />
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => {
                    if (clearing) return;
                    setInput(e.target.value);
                    setTabState({ type: "none" });
                  }}
                  onKeyDown={handleKeyDown}
                  readOnly={clearing}
                  className={styles.realInput}
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="off"
                  aria-label="terminal input"
                />
              </div>
            </div>
            {tabState.type === "multiple" && tabState.candidates && (
              <div className={styles.tabSuggestions}>{tabState.candidates.join("  ")}</div>
            )}
          </TerminalProvider>
        )}
        </div>
      </div>
      {clearing && (
        <DisintegrationOverlay
          targetRef={contentRef}
          onPhase={setClearPhase}
          onComplete={handleClearComplete}
        />
      )}
    </div>
  );
}
