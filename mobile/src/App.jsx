import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import Game from "../../web/src/Game/Game";
import GameMenu from "../../web/src/Game/GameMenu";
import GamePlay from "../../web/src/Game/GamePlay";
import GameSetup from "../../web/src/Game/GameSetup";
import { FINISH_MODEL_MOVE } from "../../web/src/Game/GameState/GameHistory";

function App() {
  const dispatch = useDispatch();
  const [activePanel, setActivePanel] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [is3D, setIs3D] = useState(false);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key !== "Escape") return;
      if (menuOpen) {
        setMenuOpen(false);
      } else if (activePanel) {
        setActivePanel(null);
      } else {
        dispatch({ type: FINISH_MODEL_MOVE });
        setMenuOpen(true);
      }
    };

    window.addEventListener("keydown", handleEscape, true);
    return () => window.removeEventListener("keydown", handleEscape, true);
  }, [activePanel, dispatch, menuOpen]);

  const togglePanel = (panel) => {
    setActivePanel((currentPanel) =>
      currentPanel === panel ? null : panel
    );
  };

  return (
    <div className="mobile-app">
      <header className="mobile-header">
        <div>
          <p className="mobile-eyebrow">Warhammer Simulator</p>
          <h1>Battlefield</h1>
        </div>
        <p className="mobile-hint">Drag to move · Pinch or use + / − to zoom</p>
      </header>

      <main className="mobile-board">
        <Game is3D={is3D} />
        {activePanel && (
          <section
            className="mobile-sheet"
            aria-label={`${activePanel === "setup" ? "Setup" : "Play"} controls`}
          >
            <div className="mobile-sheet-heading">
              <div>
                <p className="mobile-eyebrow">Battle controls</p>
                <h2>{activePanel === "setup" ? "Setup" : "Play"}</h2>
              </div>
              <button
                className="mobile-sheet-close"
                type="button"
                aria-label="Close controls"
                onClick={() => setActivePanel(null)}
              >
                ×
              </button>
            </div>
            <div className="mobile-sheet-content">
              {activePanel === "setup" ? (
                <GameSetup />
              ) : (
                <GamePlay is3D={is3D} onIs3DChange={setIs3D} />
              )}
            </div>
          </section>
        )}
      </main>

      <nav className="mobile-navigation" aria-label="Main navigation">
        <button
          type="button"
          aria-pressed={activePanel === "setup"}
          onClick={() => togglePanel("setup")}
        >
          <span aria-hidden="true">⚙</span>
          Setup
        </button>
        <button
          type="button"
          aria-pressed={activePanel === "play"}
          onClick={() => togglePanel("play")}
        >
          <span aria-hidden="true">⚔</span>
          Play
        </button>
        <button
          type="button"
          aria-pressed={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <span aria-hidden="true">☰</span>
          Menu
        </button>
      </nav>

      {menuOpen && <GameMenu onClose={() => setMenuOpen(false)} />}
    </div>
  );
}

export default App;
