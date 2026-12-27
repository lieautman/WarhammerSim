import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {
  IMPORT_GAME_SESSION,
  RESTART_GAME,
  useGameHistory
} from "./GameState/GameHistory";
import { gameHistory, store } from "./GameState/store";
import {
  createGameSession,
  validateGameSession
} from "./GameState/GameSession";

function GameMenu({ onClose }) {
  const dispatch = useDispatch();
  const history = useGameHistory(gameHistory);
  const [showHistory, setShowHistory] = useState(false);
  const [sessionMessage, setSessionMessage] = useState("");
  const importInput = useRef(null);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      if (showHistory) setShowHistory(false);
      else onClose();
    };

    window.addEventListener("keydown", handleEscape, true);
    return () => window.removeEventListener("keydown", handleEscape, true);
  }, [onClose, showHistory]);

  const nodesById = new Map(history.nodes.map((node) => [node.id, node]));
  const depthOf = (node) => {
    let depth = 0;
    let parent = nodesById.get(node.parentId);
    while (parent) {
      depth += 1;
      parent = nodesById.get(parent.parentId);
    }
    return depth;
  };

  const exportSession = () => {
    try {
      const session = createGameSession(
        store.getState(),
        gameHistory.getSnapshot()
      );
      const blob = new Blob([JSON.stringify(session, null, 2)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `warhammer-sim-session-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSessionMessage("Session exported.");
    } catch (error) {
      console.error("Could not export the game session.", error);
      setSessionMessage("Could not export the session.");
    }
  };

  const importSession = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const session = validateGameSession(JSON.parse(await file.text()));
      dispatch({ type: IMPORT_GAME_SESSION, payload: session });
      setSessionMessage(`Imported ${file.name}.`);
    } catch (error) {
      console.error("Could not import the game session.", error);
      setSessionMessage(
        error instanceof Error ? error.message : "Could not import the session."
      );
    }
  };

  return (
    <div className="game-menu-backdrop">
      <section
        className="game-menu"
        role="dialog"
        aria-modal="true"
        aria-labelledby="game-menu-title"
      >
        {showHistory ? (
          <>
            <button
              className="game-menu-back"
              type="button"
              onClick={() => setShowHistory(false)}
            >
              &larr; Back to menu
            </button>
            <h1 id="game-menu-title">Game history</h1>
            <p className="game-menu-description">
              Select an action to restore that game state. New actions from an
              earlier state create a separate branch.
            </p>
            <div className="game-history-list">
              {history.nodes.map((node) => {
                const isCurrent = node.id === history.currentId;
                const canDelete = gameHistory.canDeleteBranch(node.id);
                return (
                  <div
                    className={`game-history-entry${isCurrent ? " current" : ""}`}
                    key={node.id}
                    style={{ marginLeft: `${Math.min(depthOf(node), 8) * 16}px` }}
                  >
                    <button
                      className="game-history-restore"
                      type="button"
                      aria-current={isCurrent ? "step" : undefined}
                      onClick={() => gameHistory.restore(node.id, dispatch)}
                    >
                      <span className="game-history-label">{node.label}</span>
                      <time dateTime={new Date(node.timestamp).toISOString()}>
                        {new Date(node.timestamp).toLocaleString()}
                      </time>
                    </button>
                    {isCurrent && <span className="game-history-current">Current</span>}
                    {canDelete && (
                      <button
                        className="game-history-delete"
                        type="button"
                        aria-label={`Delete branch starting at ${node.label}`}
                        onClick={() => gameHistory.deleteBranch(node.id)}
                      >
                        Delete branch
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <p className="game-menu-eyebrow">Warhammer Simulator</p>
            <h1 id="game-menu-title">Game paused</h1>
            <p className="game-menu-description">
              Choose what you would like to do. Sessions autosave in this
              browser.
            </p>
            <input
              ref={importInput}
              className="game-session-file"
              type="file"
              accept=".json,application/json"
              aria-label="Choose a session file to import"
              onChange={importSession}
            />
            <nav className="game-menu-options" aria-label="Game menu">
              <button type="button" autoFocus onClick={onClose}>
                Resume
              </button>
              <button type="button" onClick={() => setShowHistory(true)}>
                History
              </button>
              <button type="button" onClick={exportSession}>
                Export session
              </button>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Importing a session will replace the current game. Continue?"
                    )
                  ) {
                    importInput.current?.click();
                  }
                }}
              >
                Import session
              </button>
              <button
                type="button"
                className="restart"
                onClick={() => {
                  dispatch({ type: RESTART_GAME });
                  onClose();
                }}
              >
                Restart
              </button>
            </nav>
            {sessionMessage && (
              <p className="game-session-message" role="status">
                {sessionMessage}
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default GameMenu;
