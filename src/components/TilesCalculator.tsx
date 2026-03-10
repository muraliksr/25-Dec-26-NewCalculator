import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Calculator, MessageCircle, Mail, MapPin, Ruler, Grid3X3 } from "lucide-react";

type Mode = "ratio" | "fit";
type Unit = "inches" | "feet";
type TileUnit = "inches" | "feet";
type RateType = "perPiece" | "perSqFt";

const TilesCalculator = () => {
  const [mode, setMode] = useState<Mode>("fit");
  const [unit, setUnit] = useState<Unit>("inches");
  const [tileUnit, setTileUnit] = useState<TileUnit>("inches");
  const [fitRateType, setFitRateType] = useState<RateType>("perPiece");

  // Room
  const [roomHeight, setRoomHeight] = useState("");
  const [roomWidth, setRoomWidth] = useState("");

  // Tiles (only for fit mode)
  const [tileLength, setTileLength] = useState("");
  const [tileWidth, setTileWidth] = useState("");

  // Rate
  const [ratePerFeet, setRatePerFeet] = useState("");
  const [ratePerPiece, setRatePerPiece] = useState("");
  const [piecesPerBox, setPiecesPerBox] = useState("");
  const [totalFeetDirect, setTotalFeetDirect] = useState("");

  // Result
  const [result, setResult] = useState<Record<string, string> | null>(null);
  const [error, setError] = useState<string>("");

  const toFeet = (val: number, u: Unit | TileUnit) => (u === "inches" ? val / 12 : val);

  const handleCalculate = () => {
    setError("");
    setResult(null);
    if (mode === "ratio") {
      const directFeet = parseFloat(totalFeetDirect);
      const rH = parseFloat(roomHeight);
      const rW = parseFloat(roomWidth);
      const rate = parseFloat(ratePerFeet) || 0;
      if (!rate) {
        setError("Please enter rate per sq.ft.");
        return;
      }
      if (directFeet) {
        const totalCost = directFeet * rate;
        setResult({
          "Total Feet": `${directFeet} ft`,
          "Rate / sq.ft": `₹${rate.toFixed(2)}`,
          "Total Cost": `₹${totalCost.toFixed(2)}`,
        });
      } else if (rH && rW) {
        const roomHFt = toFeet(rH, unit);
        const roomWFt = toFeet(rW, unit);
        const areaSqFt = roomHFt * roomWFt;
        const totalCost = areaSqFt * rate;
        setResult({
          "Room Length": `${rH} ${unit} (${roomHFt.toFixed(2)} ft)`,
          "Room Width": `${rW} ${unit} (${roomWFt.toFixed(2)} ft)`,
          "Room Area": `${areaSqFt.toFixed(2)} sq.ft`,
          "Rate / sq.ft": `₹${rate.toFixed(2)}`,
          "Total Cost": `₹${totalCost.toFixed(2)}`,
        });
      } else {
        setError("Please enter room Length and width or direct feet.");
      }
    } else {
      const rH = parseFloat(roomHeight);
      const rW = parseFloat(roomWidth);
      const tL = parseFloat(tileLength);
      const tW = parseFloat(tileWidth);
      const ppb = parseInt(piecesPerBox) || 1;

      if (!rH || !rW) {
        setError("Please enter room Length and width.");
        return;
      }
      if (!tL || !tW) {
        setError("Please enter tile length and width.");
        return;
      }

      const roomHFt = toFeet(rH, unit);
      const roomWFt = toFeet(rW, unit);
      const areaSqFt = roomHFt * roomWFt;
      const tileLFt = toFeet(tL, tileUnit);
      const tileWFt = toFeet(tW, tileUnit);
      const tileArea = tileLFt * tileWFt;

      if (!tileArea) {
        setError("Tile area cannot be zero.");
        return;
      }

      const tilesNeeded = Math.ceil(areaSqFt / tileArea);
      const boxesNeeded = Math.ceil(tilesNeeded / ppb);

      if (fitRateType === "perPiece") {
        const rate = parseFloat(ratePerPiece) || 0;
        if (!rate) {
          setError("Please enter rate per piece.");
          return;
        }
        const totalCost = tilesNeeded * rate;
        setResult({
          "Room Area": `${areaSqFt.toFixed(2)} sq.ft`,
          "Tile Size": `${tL} × ${tW} ${tileUnit}`,
          "Tiles Needed": `${tilesNeeded} pieces`,
          "Boxes Needed": `${boxesNeeded} boxes (${ppb} pcs/box)`,
          "Rate / piece": `₹${rate.toFixed(2)}`,
          "Total Cost": `₹${totalCost.toFixed(2)}`,
        });
      } else {
        const rate = parseFloat(ratePerFeet) || 0;
        if (!rate) {
          setError("Please enter rate per sq.ft.");
          return;
        }
        const totalCost = areaSqFt * rate;
        setResult({
          "Room Area": `${areaSqFt.toFixed(2)} sq.ft`,
          "Tile Size": `${tL} × ${tW} ${tileUnit}`,
          "Tiles Needed": `${tilesNeeded} pieces`,
          "Boxes Needed": `${boxesNeeded} boxes (${ppb} pcs/box)`,
          "Rate / sq.ft": `₹${rate.toFixed(2)}`,
          "Total Cost": `₹${totalCost.toFixed(2)}`,
        });
      }
    }
  };

  const handleReset = () => {
    setRoomHeight("");
    setRoomWidth("");
    setTileLength("");
    setTileWidth("");
    setRatePerFeet("");
    setRatePerPiece("");
    setPiecesPerBox("");
    setTotalFeetDirect("");
    setResult(null);
    setError("");
    setTileUnit("inches");
    setFitRateType("perPiece");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground pt-[30px] pb-[10px] px-4 text-center shadow-lg">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Grid3X3 size={28} />
          <h1 className="text-2xl font-bold tracking-tight">Tiles Calculator</h1>
        </div>
        {/* <p className="text-sm opacity-90">Calculate symbol tiles & measurements</p> */}
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-5">
        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-2 bg-card rounded-xl p-1.5 shadow-sm border border-border">
          <button
            onClick={() => { setMode("fit"); setResult(null); }}
            className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
              mode === "fit"
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Grid3X3 size={16} className="inline mr-1.5 -mt-0.5" />
             Building Measure
          </button>
          <button
            onClick={() => { setMode("ratio"); setResult(null); }}
            className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
              mode === "ratio"
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Ruler size={16} className="inline mr-1.5 -mt-0.5" />
            Fitter Measure
          </button>
        </div>

        {/* Unit Toggle */}
        <div className="flex gap-2 justify-center">
          {(["inches", "feet"] as Unit[]).map((u) => (
            <button
              key={u}
              onClick={() => setUnit(u)}
              className={`px-5 py-2 rounded-lg text-sm font-medium border transition-all ${
                unit === u
                  ? "bg-accent text-accent-foreground border-accent shadow"
                  : "bg-card text-muted-foreground border-border hover:border-foreground/20"
              }`}
            >
              {u.charAt(0).toUpperCase() + u.slice(1)}
            </button>
          ))}
        </div>

        {/* Room Size */}
        <section className="bg-card rounded-xl p-4 shadow-sm border border-border space-y-3">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">Room Size</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Length ({unit})</label>
              <input
                type="number"
                value={roomHeight}
                onChange={(e) => setRoomHeight(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Width ({unit})</label>
              <input
                type="number"
                value={roomWidth}
                onChange={(e) => setRoomWidth(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
        </section>

        {/* Tile Size (fit mode only) */}
        <AnimatePresence>
          {mode === "fit" && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-card rounded-xl p-4 shadow-sm border border-border space-y-3 overflow-hidden"
            >
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">Tile Size</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Tile Length</label>
                  <input
                    type="number"
                    value={tileLength}
                    onChange={(e) => setTileLength(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Tile Width</label>
                  <input
                    type="number"
                    value={tileWidth}
                    onChange={(e) => setTileWidth(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                {["inches", "feet"].map((u) => (
                  <button
                    key={u}
                    onClick={() => setTileUnit(u as TileUnit)}
                    className={`px-5 py-2 rounded-lg text-sm font-medium border transition-all ${
                      tileUnit === u
                        ? "bg-accent text-accent-foreground border-accent shadow"
                        : "bg-card text-muted-foreground border-border hover:border-foreground/20"
                    }`}
                  >
                    {u.charAt(0).toUpperCase() + u.slice(1)}
                  </button>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Rate */}
        <section className="bg-card rounded-xl p-4 shadow-sm border border-border space-y-3">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">Rate</h2>
          {mode === "ratio" ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Total Feet (direct)</label>
                <input
                  type="number"
                  value={totalFeetDirect}
                  onChange={(e) => setTotalFeetDirect(e.target.value)}
                  placeholder="e.g. 200"
                  className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Rate per sq.ft (₹)</label>
                <input
                  type="number"
                  value={ratePerFeet}
                  onChange={(e) => setRatePerFeet(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex gap-2">
                {(["perPiece", "perSqFt"] as RateType[]).map((rateType) => (
                  <button
                    key={rateType}
                    onClick={() => setFitRateType(rateType)}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                      fitRateType === rateType
                        ? "bg-accent text-accent-foreground border-accent shadow"
                        : "bg-card text-muted-foreground border-border hover:border-foreground/20"
                    }`}
                  >
                    {rateType === "perPiece" ? "Rate per Piece" : "Rate per Sq.ft"}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    {fitRateType === "perPiece" ? "Rate per piece (₹)" : "Rate per sq.ft (₹)"}
                  </label>
                  <input
                    type="number"
                    value={fitRateType === "perPiece" ? ratePerPiece : ratePerFeet}
                    onChange={(e) => {
                      if (fitRateType === "perPiece") {
                        setRatePerPiece(e.target.value);
                      } else {
                        setRatePerFeet(e.target.value);
                      }
                    }}
                    placeholder="0"
                    className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Pieces per box</label>
                  <input
                    type="number"
                    value={piecesPerBox}
                    onChange={(e) => setPiecesPerBox(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleReset}
            className="flex items-center justify-center gap-2 py-3 rounded-xl border border-border bg-card text-foreground font-semibold text-sm hover:bg-secondary transition-colors"
          >
            <RotateCcw size={16} /> Reset
          </button>
          <button
            onClick={handleCalculate}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity shadow-md"
          >
            <Calculator size={16} /> Calculate
          </button>
        </div>
        {error && (
          <div className="mt-3 text-center text-sm text-red-600 font-semibold">{error}</div>
        )}

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-card rounded-xl p-4 shadow-md border-2 border-primary/30 space-y-2"
            >
              <h2 className="text-sm font-bold text-primary uppercase tracking-wide mb-3">Result</h2>
              {Object.entries(result).map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm py-1.5 border-b border-border last:border-0">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="font-semibold text-foreground">{v}</span>
                </div>
              ))}
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* About / Footer */}
     <footer className="bg-foreground text-background m-0 py-8 px-4 ">
        <div className="max-w-md mx-auto space-y-4">
          <h2 className="text-[15px] font-bold">Created By </h2>
          <p className="text-[20px] text-white m-0 p-0 hover:text-green-500">
  Murali Krishnappan
</p>
          <div className="space-y-3 text-sm">
            <a
              href="https://wa.me/8248504272"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 opacity-80 hover:opacity-100 transition-opacity"
            >
              <MessageCircle size={18} /> 8248504272
            </a>
            <a
              href="mailto:murali@123.com"
              className="flex items-center gap-3 opacity-80 hover:opacity-100 transition-opacity"
            >
              <Mail size={18} />muralimuralivip57597@gmail.com
            </a>
            <div className="flex items-center gap-3 opacity-80">
              <MapPin size={18} /> Kalliyur, Tamil Nadu, India.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default TilesCalculator;
