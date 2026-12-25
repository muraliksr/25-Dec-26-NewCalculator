import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  Calculator,
  Check,
  Clipboard,
  Grid2X2,
  Menu,
  Ruler,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";
import {
  calculateArea,
  calculateTileEstimate,
  formatArea,
  toFeet,
} from "@/lib/calculations";

type Operator = "+" | "-" | "×" | "÷";
type TilePreset = "2x2" | "2x4" | "2x5" | "custom";
type TileUnit = "ft" | "mm";
type SectionId = "calculator" | "notepad" | "building" | "tiles";

const TILE_PRESETS: Record<
  TileUnit,
  Record<Exclude<TilePreset, "custom">, [number, number]>
> = {
  ft: {
    "2x2": [2, 2],
    "2x4": [2, 4],
    "2x5": [2, 5],
  },
  mm: {
    "2x2": [600, 600],
    "2x4": [600, 1200],
    "2x5": [600, 1500],
  },
};

const NAV_ITEMS: { id: SectionId; label: string; icon: React.ReactNode }[] = [
  { id: "calculator", label: "Basic Calculator", icon: <Calculator size={19} /> },
  { id: "notepad", label: "Notepad", icon: <StickyNote size={19} /> },
  { id: "building", label: "Rooms Measurement", icon: <Ruler size={19} /> },
  { id: "tiles", label: "Tile Fitter Calculator", icon: <Grid2X2 size={19} /> },
];

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "Error";
  return Number(value.toPrecision(10)).toString();
}

function applyOperator(left: number, right: number, operator: Operator): number {
  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "×":
      return left * right;
    case "÷":
      if (right === 0) throw new Error("Cannot divide by zero");
      return left / right;
  }
}

function NumberField({
  id,
  label,
  value,
  onChange,
  unit,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit?: string;
}) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <span className="field-control">
        <input
          id={id}
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          placeholder="0"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {unit && <span className="field-unit">{unit}</span>}
      </span>
    </label>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  icon,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div className="section-icon">{icon}</div>
      <div className="section-title-group">
        {/* <div className="section-eyebrow">{eyebrow}</div> */}
        <h2 id={id}>{title}</h2>
        {/* <p>{description}</p> */}
      </div>
    </div>
  );
}

const TilesCalculator = () => {
  const [activeSection, setActiveSection] = useState<SectionId>("calculator");
  const [menuOpen, setMenuOpen] = useState(false);

  const [display, setDisplay] = useState("0");
  const [storedValue, setStoredValue] = useState<number | null>(null);
  const [pendingOperator, setPendingOperator] = useState<Operator | null>(null);
  const [replaceDisplay, setReplaceDisplay] = useState(false);
  const [expression, setExpression] = useState("");
  const [calculatorError, setCalculatorError] = useState("");

  const [notes, setNotes] = useState("");
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [noteStatus, setNoteStatus] = useState("");
  const [copied, setCopied] = useState(false);

  const buildingUnit = "ft";
  const [buildingLength, setBuildingLength] = useState("");
  const [buildingWidth, setBuildingWidth] = useState("");
  const [calculatedBuildingArea, setCalculatedBuildingArea] = useState<number | null>(null);
  const [buildingError, setBuildingError] = useState("");
  const [tilePreset, setTilePreset] = useState<TilePreset>("2x4");
  const [tileUnit, setTileUnit] = useState<TileUnit>("ft");
  const [customTileLength, setCustomTileLength] = useState("");
  const [customTileWidth, setCustomTileWidth] = useState("");

  const activeItem = NAV_ITEMS.find((item) => item.id === activeSection)!;

  useEffect(() => {
    try {
      setNotes(window.localStorage.getItem("grout-guru-notes") ?? "");
    } catch {
      setNoteStatus("Notes could not be loaded from this browser.");
    } finally {
      setNotesLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!notesLoaded) return;
    try {
      window.localStorage.setItem("grout-guru-notes", notes);
      setNoteStatus("");
    } catch {
      setNoteStatus("Unable to save notes in this browser.");
    }
  }, [notes, notesLoaded]);

  const inputDigit = (digit: string) => {
    setCalculatorError("");
    const normalizedDigit = digit === "," ? "." : digit;
    if (replaceDisplay) {
      setDisplay(normalizedDigit === "." ? "0." : normalizedDigit);
      setReplaceDisplay(false);
      return;
    }
    if (normalizedDigit === "." && display.includes(".")) return;
    if (display.length >= 16) return;
    setDisplay(
      display === "0" && normalizedDigit !== "."
        ? normalizedDigit
        : display + normalizedDigit,
    );
  };

  const chooseOperator = (operator: Operator) => {
    setCalculatorError("");
    const current = Number(display);
    if (!Number.isFinite(current)) return;
    if (pendingOperator && storedValue !== null && !replaceDisplay) {
      try {
        const result = applyOperator(storedValue, current, pendingOperator);
        const formatted = formatNumber(result);
        setDisplay(formatted);
        setStoredValue(result);
        setExpression(`${formatted} ${operator}`);
      } catch (error) {
        setCalculatorError(
          error instanceof Error ? error.message : "Calculation failed",
        );
        return;
      }
    } else {
      setStoredValue(current);
      setExpression(`${display} ${operator}`);
    }
    setPendingOperator(operator);
    setReplaceDisplay(true);
  };

  const calculateResult = () => {
    if (storedValue === null || pendingOperator === null) return;
    try {
      const right = Number(display);
      const result = applyOperator(storedValue, right, pendingOperator);
      setExpression(`${formatNumber(storedValue)} ${pendingOperator} ${display} =`);
      setDisplay(formatNumber(result));
      setStoredValue(null);
      setPendingOperator(null);
      setReplaceDisplay(true);
      setCalculatorError("");
    } catch (error) {
      setCalculatorError(
        error instanceof Error ? error.message : "Calculation failed",
      );
      setStoredValue(null);
      setPendingOperator(null);
    }
  };

  const clearCalculator = () => {
    setDisplay("0");
    setStoredValue(null);
    setPendingOperator(null);
    setReplaceDisplay(false);
    setExpression("");
    setCalculatorError("");
  };

  const deleteDigit = () => {
    setCalculatorError("");
    setReplaceDisplay(false);
    setDisplay((current) =>
      current.length <= 1 || (current.length === 2 && current.startsWith("-"))
        ? "0"
        : current.slice(0, -1),
    );
  };

  const applyPercentage = () => {
    const value = Number(display);
    if (Number.isFinite(value)) {
      setDisplay(formatNumber(value / 100));
      setReplaceDisplay(true);
      setCalculatorError("");
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (menuOpen) {
        if (event.key === "Escape") setMenuOpen(false);
        return;
      }
      if (activeSection !== "calculator") return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }
      if (/^[0-9.,]$/.test(event.key)) {
        event.preventDefault();
        inputDigit(event.key);
      } else if (["+", "-"].includes(event.key)) {
        event.preventDefault();
        chooseOperator(event.key as Operator);
      } else if (event.key === "*") {
        event.preventDefault();
        chooseOperator("×");
      } else if (event.key === "/") {
        event.preventDefault();
        chooseOperator("÷");
      } else if (event.key === "%") {
        event.preventDefault();
        applyPercentage();
      } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculateResult();
      } else if (event.key === "Backspace") {
        event.preventDefault();
        deleteDigit();
      } else if (event.key === "Escape") {
        event.preventDefault();
        clearCalculator();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const buildingArea = useMemo(() => {
    const length = Number(buildingLength);
    const width = Number(buildingWidth);
    if (
      !buildingLength ||
      !buildingWidth ||
      !Number.isFinite(length) ||
      !Number.isFinite(width) ||
      length <= 0 ||
      width <= 0
    ) {
      return null;
    }
    return calculateArea(
      toFeet(length, buildingUnit),
      toFeet(width, buildingUnit),
    );
  }, [buildingLength, buildingUnit, buildingWidth]);

  const calculateBuildingMeasurement = () => {
    if (buildingArea === null) {
      setCalculatedBuildingArea(null);
      setBuildingError("Enter positive length and width before calculating.");
      return;
    }
    setCalculatedBuildingArea(buildingArea);
    setBuildingError("");
  };

  const clearBuildingMeasurement = () => {
    setBuildingLength("");
    setBuildingWidth("");
    setCalculatedBuildingArea(null);
    setBuildingError("");
  };

  const tileEstimate = useMemo(() => {
    const roomLength = Number(buildingLength);
    const roomWidth = Number(buildingWidth);
    const [tileLength, tileWidth] =
      tilePreset === "custom"
        ? [Number(customTileLength), Number(customTileWidth)]
        : TILE_PRESETS[tileUnit][tilePreset];
    if (
      !buildingLength ||
      !buildingWidth ||
      !Number.isFinite(roomLength) ||
      !Number.isFinite(roomWidth) ||
      roomLength <= 0 ||
      roomWidth <= 0 ||
      !Number.isFinite(tileLength) ||
      !Number.isFinite(tileWidth) ||
      tileLength <= 0 ||
      tileWidth <= 0
    ) {
      return null;
    }
    return calculateTileEstimate(
      toFeet(roomLength, buildingUnit),
      toFeet(roomWidth, buildingUnit),
      toFeet(tileLength, tileUnit),
      toFeet(tileWidth, tileUnit),
    );
  }, [
    buildingLength,
    buildingWidth,
    buildingUnit,
    tilePreset,
    tileUnit,
    customTileLength,
    customTileWidth,
  ]);

  const selectSection = (section: SectionId) => {
    setActiveSection(section);
    setMenuOpen(false);
  };

  const handleCopyNotes = async () => {
    try {
      await navigator.clipboard.writeText(notes);
      setCopied(true);
      setNoteStatus("Copied to clipboard");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setNoteStatus("Clipboard access is unavailable in this browser.");
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="brand tilevora-brand" href="/" aria-label="Tilevora home">
          <span className="brand-mark tilevora-mark" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span className="tilevora-wordmark">Tilevora</span>
        </a>
        <span className="header-caption">CONSTRUCTION TOOLKIT</span>
        <button
          className={`menu-toggle ${menuOpen ? "is-open" : ""}`}
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="section-navigation"
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          <span className="menu-toggle-icon">
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </span>
          {/* <span>Menu</span> */}
        </button>
      </header>

      <button
        className={`menu-scrim ${menuOpen ? "is-visible" : ""}`}
        type="button"
        tabIndex={menuOpen ? 0 : -1}
        aria-label="Close navigation menu"
        onClick={() => setMenuOpen(false)}
      />
      <nav
        id="section-navigation"
        className={`section-menu ${menuOpen ? "is-open" : ""}`}
        aria-label="Calculator sections"
        aria-hidden={!menuOpen}
      >
        <div className="menu-heading">
          <div>
            {/* <span>WORKSPACE</span> */}
            {/* <strong>Choose a tool</strong> */}
          </div>
          <span className="menu-count">04</span>
        </div>
        <div className="menu-items">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`menu-item ${activeSection === item.id ? "is-active" : ""}`}
              type="button"
              aria-current={activeSection === item.id ? "page" : undefined}
              onClick={() => selectSection(item.id)}
            >
              <span className="menu-item-icon">{item.icon}</span>
              <span>{item.label}</span>
              {activeSection === item.id && <span className="menu-item-indicator" />}
            </button>
          ))}
        </div>
        {/* <div className="menu-footnote">
          <span className="status-dot" />
          Your tools, all in one place
        </div> */}
      </nav>

      <main className="section-main">
        {/* <div className="page-intro">
          <div className="intro-kicker">TILEVORA <span>/</span> YOUR TOOLKIT</div>
          <h1>{activeItem.label}</h1>
          <p>Practical tools for accurate measurements and better planning.</p>
        </div> */}

        <section
          id="basic-calculator"
          className="tool-view calculator-view"
          hidden={activeSection !== "calculator"}
          aria-labelledby="calculator-title"
        >
          <article className="panel calculator-panel">
            <SectionHeading
              id="calculator-title"
              eyebrow="QUICK MATH"
              title="Basic Calculator"
              description="Use the keypad or your keyboard for everyday calculations."
              icon={<Calculator size={19} />}
            />
            <div className="calculator-display" aria-live="polite">
              <span className="calculator-expression">{expression || " "}</span>
              <output aria-label="Calculator display">{display}</output>
              {calculatorError && <span className="calculator-error">{calculatorError}</span>}
            </div>
            <div className="keypad" aria-label="Basic calculator">
              <button className="key key-utility" onClick={clearCalculator}>AC</button>
              <button className="key key-utility" onClick={deleteDigit}>DEL</button>
              <button className="key key-utility" onClick={applyPercentage}>%</button>
              <button className="key key-operator" onClick={() => chooseOperator("÷")}>÷</button>
              {["7", "8", "9"].map((digit) => (
                <button className="key" key={digit} onClick={() => inputDigit(digit)}>{digit}</button>
              ))}
              <button className="key key-operator" onClick={() => chooseOperator("×")}>×</button>
              {["4", "5", "6"].map((digit) => (
                <button className="key" key={digit} onClick={() => inputDigit(digit)}>{digit}</button>
              ))}
              <button className="key key-operator" onClick={() => chooseOperator("-")}>−</button>
              {["1", "2", "3"].map((digit) => (
                <button className="key" key={digit} onClick={() => inputDigit(digit)}>{digit}</button>
              ))}
              <button className="key key-operator" onClick={() => chooseOperator("+")}>+</button>
              <button className="key" onClick={() => inputDigit("0")}>0</button>
              <button className="key" aria-label="Comma decimal separator" onClick={() => inputDigit(",")}>,</button>
              <button className="key" onClick={() => inputDigit(".")}>.</button>
              <button className="key key-equals" onClick={calculateResult}>=</button>
            </div>
            {/* <div className="keyboard-hint">
              <span>Keyboard supported</span>
              <kbd>Enter</kbd> result <span>·</span> <kbd>Esc</kbd> clear
            </div> */}
          </article>
        </section>

        <section
          id="notepad"
          className="tool-view"
          hidden={activeSection !== "notepad"}
          aria-labelledby="notepad-title"
        >
          <article className="panel notepad-panel">
            <div className="notepad-heading">
              <SectionHeading
                id="notepad-title"
                eyebrow="PROJECT NOTES"
                title="Notepad"
                description="Notes save automatically on this device."
                icon={<StickyNote size={19} />}
              />
              {/* <span className="saved-badge"><span /> LOCAL</span> */}
            </div>
            <label className="sr-only" htmlFor="project-notes">Project notes</label>
            <textarea
              id="project-notes"
              className="notes-area"
              // placeholder={"Add measurements, material lists."}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
            <div className="notes-footer">
              <span className="sr-only" aria-live="polite">{noteStatus}</span>
              <div className="note-actions">
                <button
                  className="button button-quiet"
                  type="button"
                  onClick={() => setNotes("")}
                >
                  <Trash2 size={15} /> Clear
                </button>
                <button className="button button-dark" type="button" onClick={handleCopyNotes}>
                  {copied ? <Check size={15} /> : <Clipboard size={15} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </article>
        </section>

        <section
          id="building-measurement"
          className="tool-view"
          hidden={activeSection !== "building"}
          aria-labelledby="building-title"
        >
          <article className="panel measure-panel">
            <SectionHeading
              id="building-title"
              eyebrow="ROOMS MEASUREMENT"
              title="Rooms Measurement"
              description="Enter both dimensions in feet, then calculate the area in square feet."
              icon={<Ruler size={19} />}
            />
            <div className="measure-form">
              <NumberField
                id="building-length"
                label="Length"
                value={buildingLength}
                onChange={(value) => {
                  setBuildingLength(value);
                  setCalculatedBuildingArea(null);
                  setBuildingError("");
                }}
                unit={buildingUnit}
              />
              <span className="dimension-times">×</span>
              <NumberField
                id="building-width"
                label="Width"
                value={buildingWidth}
                onChange={(value) => {
                  setBuildingWidth(value);
                  setCalculatedBuildingArea(null);
                  setBuildingError("");
                }}
                unit={buildingUnit}
              />
            </div>
            <div className="measure-actions">
              <button
                className="button button-quiet"
                type="button"
                onClick={clearBuildingMeasurement}
              >
                <Trash2 size={15} /> Clear
              </button>
              <button
                className="button button-dark"
                type="button"
                onClick={calculateBuildingMeasurement}
              >
                <Calculator size={15} /> Calculate Area
              </button>
            </div>
            {buildingError && <p className="building-error" role="alert">{buildingError}</p>}
            <button
              className={`area-result ${calculatedBuildingArea !== null ? "has-result" : ""}`}
              type="button"
              onClick={() => selectSection("tiles")}
              aria-label="Open Tile Fitter Calculator"
            >
              <div className="result-symbol"><Ruler size={20} /></div>
              <div className="area-result-copy">
                <span>CALCULATED FLOOR AREA</span>
                <strong>{calculatedBuildingArea !== null ? `${formatArea(calculatedBuildingArea)} sq.ft` : ""}</strong>
              </div>
              <div className="area-formula">LENGTH <ArrowDown size={13} /> AREA <ArrowDown size={13} /> SQ.FT</div>
            </button>
          </article>
        </section>

        <section
          id="tile-fitter"
          className="tool-view"
          hidden={activeSection !== "tiles"}
          aria-labelledby="tiles-title"
        >
          <article className="panel tile-panel">
            <SectionHeading
              id="tiles-title"
              eyebrow="TILE QUANTITY ESTIMATOR"
              title="Tile Fitter Calculator"
              description="Room dimensions are linked to your building measurement. Set a tile size for an instant estimate."
              icon={<Grid2X2 size={19} />}
            />

            <div className="linked-room">
              <div className="linked-room-copy">
                {/* <span>LINKED ROOM DIMENSIONS</span>
                <strong>
                  {buildingLength && buildingWidth
                    ? `${buildingLength} × ${buildingWidth} ${buildingUnit}`
                    : "Add room dimensions"}
                </strong>
                <small>
                  {buildingArea !== null
                    ? `${formatArea(buildingArea)} sq.ft`
                    : "Enter length and width in Rooms Measurement"}
                </small> */}
              </div>
              <button
                className="button button-quiet"
                type="button"
                onClick={() => selectSection("building")}
              >
                Edit Rooms
              </button>
            </div>

            <div className="tile-choice">
              <div className="subsection-title"><span className="step-number">01</span> Choose tile size</div>
              <div className="tile-choice-controls">
                <label className="field tile-size-select" htmlFor="tile-size">
                  <span className="field-label">Tile size</span>
                  <select
                    id="tile-size"
                    value={tilePreset}
                    onChange={(event) => {
                      const preset = event.target.value as TilePreset;
                      setTilePreset(preset);
                      if (preset === "custom") setTileUnit("ft");
                    }}
                  >
                    <option value="custom">Custom dimensions</option>
                    {tileUnit === "ft" ? (
                      <>
                        <option value="2x2">2 × 2 ft</option>
                        <option value="2x4">2 × 4 ft</option>
                        <option value="2x5">2 × 5 ft</option>
                      </>
                    ) : (
                      <>
                        <option value="2x2">600 × 600 mm</option>
                        <option value="2x4">600 × 1200 mm</option>
                        <option value="2x5">600 × 1500 mm</option>
                      </>
                    )}
                  </select>
                </label>
                <label className="field tile-unit-select" htmlFor="tile-unit">
                  <span className="field-label">Unit</span>
                  <select
                    id="tile-unit"
                    value={tileUnit}
                    onChange={(event) => {
                      setTileUnit(event.target.value as TileUnit);
                    }}
                  >
                    <option value="ft">Feet (ft)</option>
                    <option value="mm">Millimetres (mm)</option>
                  </select>
                </label>
              </div>
              {tilePreset === "custom" ? (
                <div className="custom-tile-inputs">
                  <NumberField id="custom-tile-length" label="Tile length" value={customTileLength} onChange={setCustomTileLength} unit={tileUnit} />
                  <NumberField id="custom-tile-width" label="Tile width" value={customTileWidth} onChange={setCustomTileWidth} unit={tileUnit} />
                </div>
              ) : (
                <div className="preset-summary">
                  <Grid2X2 size={15} /> Tile dimensions are in {tileUnit === "ft" ? "feet" : "millimetres"}
                </div>
              )}
            </div>

            <div className="tile-results">
              <div className="tile-results-heading">
                <div>
                  <span className="result-kicker">ESTIMATE SUMMARY</span>
                  <h3>{tileEstimate ? "Your material estimate" : "Waiting for room dimensions"}</h3>
                </div>
                <span className="estimate-tag"><span /> ESTIMATE</span>
              </div>
              <div className="estimate-cards">
                <div className="estimate-card estimate-card-primary">
                  <span>REQUIRED PIECES</span>
                  <strong>{tileEstimate ? <>{tileEstimate.requiredTiles} <small>tiles</small></> : "—"}</strong>
                  <em>Rounded up to whole tiles</em>
                </div>
                <div className="estimate-card">
                  <span>TOTAL ROOM AREA</span>
                  <strong>{tileEstimate ? <>{formatArea(tileEstimate.roomArea)} <small>sq.ft</small></> : "—"}</strong>
                </div>
                <div className="estimate-card">
                  <span>ONE TILE AREA</span>
                  <strong>{tileEstimate ? <>{formatArea(tileEstimate.tileArea)} <small>sq.ft</small></> : "—"}</strong>
                </div>
              </div>
              <p className="estimate-disclaimer">
                <span>i</span>
                Tile quantities are estimates. Actual site requirements may vary due to cutting, layout, and material wastage.
              </p>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
};

export default TilesCalculator;
