import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import {
  useGameHistory
} from "./GameState/GameHistory";
import { gameHistory } from "./GameState/store";
import { RESTART_GAME } from "./GameState/GameHistory";

function GameMenu({ onClose }) {
  const dispatch = useDispatch();
  const history = useGameHistory(gameHistory);
  const [showHistory, setShowHistory] = useState(false);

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
              Choose what you would like to do.
            </p>
            <nav className="game-menu-options" aria-label="Game menu">
              <button type="button" autoFocus onClick={onClose}>
                Resume
              </button>
              <button type="button" onClick={() => setShowHistory(true)}>
                History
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
          </>
        )}
      </section>
    </div>
  );
}

export default GameMenu;
