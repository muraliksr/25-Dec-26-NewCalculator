import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Calculator, MessageCircle, Mail, MapPin, Ruler, Grid3X3 } from "lucide-react";

type Mode = "ratio" | "fit";
type Unit = "feet";
type TileUnit = "feet";
type Language = "en" | "ta" | "kn" | "hi" | "ml";

const translations: Record<Language, Record<string, string>> = {
  en: {
    appTitle: "Tiles Calculator",
    buildingMeasure: "Building Measure",
    fitterMeasure: "Fitter Measure",
    feet: "Feet",
    roomNamePlaceholder: "e.g. Bedroom",
    roomSize: "Room Size",
    lengthFeet: "Length (feet)",
    widthFeet: "Width (feet)",
    tileSize: "Tile Size",
    tileLength: "Tile Length",
    tileWidth: "Tile Width",
    rate: "Rate",
    ratePerSqFt: "Price per sq.ft (₹)",
    fittingPerSqFt: "Fitting per sq.ft (₹)",
    resultPriceSqFt: "Price / sq.ft",
    resultFittingSqFt: "Fitting / sq.ft",
    piecesPerBox: "Pieces per box",
    reset: "Reset",
    calculate: "Calculate",
    result: "Result",
    history: "History",
    aboutUs: "About Us",
    deleteAll: "Delete All",
    delete: "Delete",
    emptyHistory: "Add a name (e.g., Bedroom) and calculate to save here.",
    aboutDescription:
      "This calculator helps you estimate tiles needed and total cost for rooms like bedrooms and bathrooms. Add a name, calculate, and your result will be saved below.",
    createdBy: "Created By",
    close: "Close",
    contactHint: "Contact details are available in About Us.",
    errorRate: "Please enter rate per sq.ft.",
    errorRoom: "Please enter room length and width.",
    errorTile: "Please enter tile length and width.",
    errorTileZero: "Tile area cannot be zero.",
    resultRoomArea: "Room Area",
    resultTileSize: "Tile Size",
    resultTilesNeeded: "Tiles Needed",
    resultBoxesNeeded: "Boxes Needed",
    resultRateSqFt: "Rate / sq.ft",
    resultTotalCost: "Total Cost",
  },
  ta: {
    appTitle: "டைல்ஸ் கணிப்பான்",
    buildingMeasure: "கட்டிடம் அளவீடு",
    fitterMeasure: "பிட்டர் அளவீடு",
    feet: "அடி",
    roomNamePlaceholder: "உதா: படுக்கையறை",
    roomSize: "அறை அளவு",
    lengthFeet: "நீளம் (அடி)",
    widthFeet: "அகலம் (அடி)",
    tileSize: "டைல் அளவு",
    tileLength: "டைல் நீளம்",
    tileWidth: "டைல் அகலம்",
    rate: "விகிதம்",
    ratePerSqFt: "டைல் விலை (சதுர அடி) (₹)",
    fittingPerSqFt: "பொருத்தும் கட்டணம் (சதுர அடி) (₹)",
    resultPriceSqFt: "டைல் விலை / சதுர அடி",
    resultFittingSqFt: "பொருத்தும் கட்டணம் / சதுர அடி",
    piecesPerBox: "பெட்டி ஒன்றுக்கு துண்டுகள்",
    reset: "மீட்டமை",
    calculate: "கணக்கிடு",
    result: "விளைவு",
    history: "வரலாறு",
    aboutUs: "எங்களைப் பற்றி",
    deleteAll: "அனைத்தையும் நீக்கு",
    delete: "நீக்கு",
    emptyHistory: "பெயர் சேர்த்து கணக்கிடுங்கள்; இங்கே சேமிக்கப்படும்.",
    aboutDescription:
      "இந்த கணிப்பான் படுக்கையறை, குளியலறை போன்ற அறைகளுக்கான டைல் தேவை மற்றும் செலவை கணக்கிட உதவுகிறது.",
    createdBy: "உருவாக்கியது",
    close: "மூடு",
    contactHint: "தொடர்பு விவரம் About Us இல் உள்ளது.",
    errorRate: "ஒரு சதுர அடி விகிதத்தை உள்ளிடவும்.",
    errorRoom: "அறை நீளம் மற்றும் அகலத்தை உள்ளிடவும்.",
    errorTile: "டைல் நீளம் மற்றும் அகலத்தை உள்ளிடவும்.",
    errorTileZero: "டைல் பகுதி பூஜ்யமாக இருக்க முடியாது.",
    resultRoomArea: "அறை பரப்பளவு",
    resultTileSize: "டைல் அளவு",
    resultTilesNeeded: "தேவைப்படும் டைல்கள்",
    resultBoxesNeeded: "தேவைப்படும் பெட்டிகள்",
    resultRateSqFt: "விகிதம் / சதுர அடி",
    resultTotalCost: "மொத்த செலவு",
  },
  kn: {
    appTitle: "ಟೈಲ್ಸ್ ಕ್ಯಾಲ್ಕುಲೇಟರ್",
    buildingMeasure: "ಬಿಲ್ಡಿಂಗ್ ಮೆಜರ್",
    fitterMeasure: "ಫಿಟ್ಟರ್ ಮೆಜರ್",
    feet: "ಅಡಿ",
    roomNamePlaceholder: "ಉದಾ: ಮಲಗುವ ಕೋಣೆ",
    roomSize: "ಕೋಣೆ ಗಾತ್ರ",
    lengthFeet: "ಉದ್ದ (ಅಡಿ)",
    widthFeet: "ಅಗಲ (ಅಡಿ)",
    tileSize: "ಟೈಲ್ ಗಾತ್ರ",
    tileLength: "ಟೈಲ್ ಉದ್ದ",
    tileWidth: "ಟೈಲ್ ಅಗಲ",
    rate: "ದರ",
    ratePerSqFt: "ಟೈಲ್ ದರ (ಚದರ ಅಡಿ) (₹)",
    fittingPerSqFt: "ಫಿಟಿಂಗ್ ದರ (ಚದರ ಅಡಿ) (₹)",
    resultPriceSqFt: "ಟೈಲ್ ದರ / ಚದರ ಅಡಿ",
    resultFittingSqFt: "ಫಿಟಿಂಗ್ ದರ / ಚದರ ಅಡಿ",
    piecesPerBox: "ಪ್ರತಿ ಬಾಕ್ಸ್‌ಗೆ ತುಂಡುಗಳು",
    reset: "ಮರುಹೊಂದಿಸಿ",
    calculate: "ಗಣನೆ",
    result: "ಫಲಿತಾಂಶ",
    history: "ಇತಿಹಾಸ",
    aboutUs: "ನಮ್ಮ ಬಗ್ಗೆ",
    deleteAll: "ಎಲ್ಲಾ ಅಳಿಸಿ",
    delete: "ಅಳಿಸಿ",
    emptyHistory: "ಹೆಸರು ಸೇರಿಸಿ ಗಣನೆ ಮಾಡಿ; ಇಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ.",
    aboutDescription:
      "ಈ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಬೆಡ್‌ರೂಮ್, ಬಾತ್‌ರೂಮ್ ಹೀಗೆ ಕೊಠಡಿಗಳಿಗೆ ಟೈಲ್ ಅವಶ್ಯಕತೆ ಮತ್ತು ವೆಚ್ಚವನ್ನು ಅಂದಾಜಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
    createdBy: "ರಚಿಸಿದವರು",
    close: "ಮುಚ್ಚಿ",
    contactHint: "ಸಂಪರ್ಕ ವಿವರಗಳು About Us ನಲ್ಲಿ ಇವೆ.",
    errorRate: "ಚದರ ಅಡಿಗೆ ದರವನ್ನು ನಮೂದಿಸಿ.",
    errorRoom: "ಕೊಠಡಿಯ ಉದ್ದ ಮತ್ತು ಅಗಲವನ್ನು ನಮೂದಿಸಿ.",
    errorTile: "ಟೈಲ್ ಉದ್ದ ಮತ್ತು ಅಗಲವನ್ನು ನಮೂದಿಸಿ.",
    errorTileZero: "ಟೈಲ್ ಪ್ರದೇಶ ಶೂನ್ಯವಾಗಿರಲು ಸಾಧ್ಯವಿಲ್ಲ.",
    resultRoomArea: "ಕೊಠಡಿ ಪ್ರದೇಶ",
    resultTileSize: "ಟೈಲ್ ಗಾತ್ರ",
    resultTilesNeeded: "ಅಗತ್ಯ ಟೈಲ್‌ಗಳು",
    resultBoxesNeeded: "ಅಗತ್ಯ ಬಾಕ್ಸ್‌ಗಳು",
    resultRateSqFt: "ದರ / ಚದರ ಅಡಿ",
    resultTotalCost: "ಒಟ್ಟು ವೆಚ್ಚ",
  },
  hi: {
    appTitle: "टाइल्स कैलकुलेटर",
    buildingMeasure: "बिल्डिंग मेज़र",
    fitterMeasure: "फिटर मेज़र",
    feet: "फ़ीट",
    roomNamePlaceholder: "उदा: बेडरूम",
    roomSize: "कमरे का आकार",
    lengthFeet: "लंबाई (फ़ीट)",
    widthFeet: "चौड़ाई (फ़ीट)",
    tileSize: "टाइल का आकार",
    tileLength: "टाइल लंबाई",
    tileWidth: "टाइल चौड़ाई",
    rate: "दर",
    ratePerSqFt: "टाइल दर (प्रति वर्ग फ़ीट) (₹)",
    fittingPerSqFt: "फिटिंग दर (प्रति वर्ग फ़ीट) (₹)",
    resultPriceSqFt: "टाइल दर / वर्ग फ़ीट",
    resultFittingSqFt: "फिटिंग दर / वर्ग फ़ीट",
    piecesPerBox: "प्रति बॉक्स टुकड़े",
    reset: "रीसेट",
    calculate: "गणना करें",
    result: "परिणाम",
    history: "इतिहास",
    aboutUs: "हमारे बारे में",
    deleteAll: "सब हटाएं",
    delete: "हटाएं",
    emptyHistory: "नाम जोड़ें और गणना करें; यह यहाँ सेव होगा।",
    aboutDescription:
      "यह कैलकुलेटर बेडरूम, बाथरूम जैसे कमरों के लिए टाइल की आवश्यकता और कुल लागत का अनुमान लगाता है।",
    createdBy: "निर्माता",
    close: "बंद करें",
    contactHint: "संपर्क विवरण About Us में उपलब्ध है।",
    errorRate: "प्रति वर्ग फ़ीट दर दर्ज करें।",
    errorRoom: "कमरे की लंबाई और चौड़ाई दर्ज करें।",
    errorTile: "टाइल की लंबाई और चौड़ाई दर्ज करें।",
    errorTileZero: "टाइल क्षेत्र शून्य नहीं हो सकता।",
    resultRoomArea: "कमरे का क्षेत्र",
    resultTileSize: "टाइल का आकार",
    resultTilesNeeded: "आवश्यक टाइलें",
    resultBoxesNeeded: "आवश्यक बॉक्स",
    resultRateSqFt: "दर / वर्ग फ़ीट",
    resultTotalCost: "कुल लागत",
  },
  ml: {
    appTitle: "ടൈൽ കാൽക്കുലേറ്റർ",
    buildingMeasure: "ബിൽഡിംഗ് മെഷർ",
    fitterMeasure: "ഫിറ്റർ മെഷർ",
    feet: "അടി",
    roomNamePlaceholder: "ഉദാ: ബെഡ്റൂം",
    roomSize: "മുറിയുടെ വലുപ്പം",
    lengthFeet: "നീളം (അടി)",
    widthFeet: "വീതി (അടി)",
    tileSize: "ടൈൽ വലുപ്പം",
    tileLength: "ടൈൽ നീളം",
    tileWidth: "ടൈൽ വീതി",
    rate: "റേറ്റ്",
    ratePerSqFt: "ടൈൽ റേറ്റ് (ചതുരടി) (₹)",
    fittingPerSqFt: "ഫിറ്റിംഗ് റേറ്റ് (ചതുരടി) (₹)",
    resultPriceSqFt: "ടൈൽ റേറ്റ് / ചതുരടി",
    resultFittingSqFt: "ഫിറ്റിംഗ് റേറ്റ് / ചതുരടി",
    piecesPerBox: "ബോക്സിന് ഓരോ കഷണങ്ങൾ",
    reset: "റീസെറ്റ്",
    calculate: "കണക്കാക്കുക",
    result: "ഫലം",
    history: "ചരിത്രം",
    aboutUs: "ഞങ്ങളേക്കുറിച്ച്",
    deleteAll: "എല്ലാം ഇല്ലാതാക്കുക",
    delete: "ഇല്ലാതാക്കുക",
    emptyHistory: "പേര് ചേർത്ത് കണക്കാക്കുക; ഇവിടെ സേവ് ചെയ്യും.",
    aboutDescription:
      "ബെഡ്റൂം, ബാത്ത്റൂം പോലുള്ള മുറികൾക്കായുള്ള ടൈൽ ആവശ്യംയും ചെലവും കണക്കാക്കാൻ ഇത് സഹായിക്കുന്നു.",
    createdBy: "സൃഷ്ടിച്ചത്",
    close: "അടയ്ക്കുക",
    contactHint: "ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ About Us-ൽ ലഭ്യമാണ്.",
    errorRate: "ചതുരടിയുടെ റേറ്റ് നൽകുക.",
    errorRoom: "മുറിയുടെ നീളവും വീതിയും നൽകുക.",
    errorTile: "ടൈൽ നീളവും വീതിയും നൽകുക.",
    errorTileZero: "ടൈൽ പ്രദേശം ശൂന്യമാകരുത്.",
    resultRoomArea: "മുറിയുടെ വിസ്തീർണം",
    resultTileSize: "ടൈൽ വലുപ്പം",
    resultTilesNeeded: "ആവശ്യമായ ടൈലുകൾ",
    resultBoxesNeeded: "ആവശ്യമായ ബോക്സുകൾ",
    resultRateSqFt: "റേറ്റ് / ചതുരടി",
    resultTotalCost: "മൊത്തം ചെലവ്",
  },
};

const TilesCalculator = () => {
  const [mode, setMode] = useState<Mode>("fit");
  const [unit] = useState<Unit>("feet");
  const [tileUnit] = useState<TileUnit>("feet");
  const [projectName, setProjectName] = useState("");
  const [savedCalculations, setSavedCalculations] = useState<
    { name: string; summary: string; details: Record<string, string> }[]
  >([]);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [language, setLanguage] = useState<Language>("en");

  // Room
  const [roomHeight, setRoomHeight] = useState("");
  const [roomWidth, setRoomWidth] = useState("");

  // Tiles (only for fit mode)
  const [tileLength, setTileLength] = useState("");
  const [tileWidth, setTileWidth] = useState("");

  // Rate
  const [ratePerFeet, setRatePerFeet] = useState("");
  const [piecesPerBox, setPiecesPerBox] = useState("");
  const [totalFeetDirect, setTotalFeetDirect] = useState("");

  // Result
  const [result, setResult] = useState<Record<string, string> | null>(null);
  const [error, setError] = useState<string>("");

  const toFeet = (val: number) => val;
  const t = translations[language];

  const handleCalculate = () => {
    setError("");
    setResult(null);
    if (mode === "ratio") {
      const directFeet = parseFloat(totalFeetDirect);
      const rH = parseFloat(roomHeight);
      const rW = parseFloat(roomWidth);
      const rate = parseFloat(ratePerFeet) || 0;
      if (!rate) {
        setError(t.errorRate);
        return;
      }
      if (directFeet) {
        const totalCost = directFeet * rate;
        const nextResult = {
          "Total Feet": `${directFeet} ft`,
          "Rate / sq.ft": `₹${rate.toFixed(2)}`,
          "Total Cost": `₹${totalCost.toFixed(2)}`,
        };
        setResult(nextResult);
        if (projectName.trim()) {
          setSavedCalculations((prev) => [
            {
              name: projectName.trim(),
              summary: `${directFeet} ft • ₹${totalCost.toFixed(2)}`,
              details: nextResult,
            },
            ...prev,
          ]);
        }
      } else if (rH && rW) {
        const roomHFt = toFeet(rH);
        const roomWFt = toFeet(rW);
        const areaSqFt = roomHFt * roomWFt;
        const totalCost = areaSqFt * rate;
        const nextResult = {
          "Room Length": `${rH} ${unit} (${roomHFt.toFixed(2)} ft)`,
          "Room Width": `${rW} ${unit} (${roomWFt.toFixed(2)} ft)`,
          "Room Area": `${areaSqFt.toFixed(2)} sq.ft`,
          "Rate / sq.ft": `₹${rate.toFixed(2)}`,
          "Total Cost": `₹${totalCost.toFixed(2)}`,
        };
        setResult(nextResult);
        if (projectName.trim()) {
          setSavedCalculations((prev) => [
            {
              name: projectName.trim(),
              summary: `${areaSqFt.toFixed(2)} sq.ft • ₹${totalCost.toFixed(2)}`,
              details: nextResult,
            },
            ...prev,
          ]);
        }
      } else {
        setError(t.errorRoom);
      }
    } else {
      const rH = parseFloat(roomHeight);
      const rW = parseFloat(roomWidth);
      const tL = parseFloat(tileLength);
      const tW = parseFloat(tileWidth);
      const ppb = parseInt(piecesPerBox) || 1;

      if (!rH || !rW) {
        setError(t.errorRoom);
        return;
      }
      if (!tL || !tW) {
        setError(t.errorTile);
        return;
      }

      const roomHFt = toFeet(rH);
      const roomWFt = toFeet(rW);
      const areaSqFt = roomHFt * roomWFt;
      const tileLFt = toFeet(tL);
      const tileWFt = toFeet(tW);
      const tileArea = tileLFt * tileWFt;

      if (!tileArea) {
        setError(t.errorTileZero);
        return;
      }

      const tilesNeeded = Math.ceil(areaSqFt / tileArea);
      const boxesNeeded = Math.ceil(tilesNeeded / ppb);

      const rate = parseFloat(ratePerFeet) || 0;
      if (!rate) {
        setError(t.errorRate);
        return;
      }
      const totalCost = areaSqFt * rate;
      const nextResult = {
        [t.resultRoomArea]: `${areaSqFt.toFixed(2)} sq.ft`,
        [t.resultTileSize]: `${tL} × ${tW} ${tileUnit}`,
        [t.resultTilesNeeded]: `${tilesNeeded} pieces`,
        [t.resultBoxesNeeded]: `${boxesNeeded} boxes (${ppb} pcs/box)`,
        [t.resultRateSqFt]: `₹${rate.toFixed(2)}`,
        [t.resultTotalCost]: `₹${totalCost.toFixed(2)}`,
      };
      setResult(nextResult);
      if (projectName.trim()) {
        setSavedCalculations((prev) => [
          {
            name: projectName.trim(),
              summary: `${areaSqFt.toFixed(2)} sq.ft • ₹${totalCost.toFixed(2)}`,
              details: nextResult,
            },
            ...prev,
        ]);
      }
    }
  };

  const handleReset = () => {
    setRoomHeight("");
    setRoomWidth("");
    setTileLength("");
    setTileWidth("");
    setRatePerFeet("");
    setPiecesPerBox("");
    setTotalFeetDirect("");
    setResult(null);
    setError("");
  };

  return (
    <div className="min-h-screen pb-12 bg-[radial-gradient(900px_circle_at_10%_0%,_hsl(160_84%_39%/0.16),_transparent_55%),radial-gradient(700px_circle_at_90%_10%,_hsl(200_90%_45%/0.12),_transparent_60%),linear-gradient(180deg,_hsl(210_20%_98%),_hsl(210_20%_94%))]">
      {/* Header */}
      <header className="bg-[linear-gradient(135deg,hsl(160_84%_39%),hsl(176_72%_36%))] text-white pt-7 pb-5 px-4 text-center shadow-[0_16px_40px_-24px_rgba(0,0,0,0.35)]">
        <div className="flex items-center justify-center gap-2.5 mb-1">
          <Grid3X3 size={30} />
          <h1 className="text-3xl font-bold tracking-tight">{t.appTitle}</h1>
        </div>
        {/* <p className="text-sm opacity-90">Calculate symbol tiles & measurements</p> */}
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-5">
        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-2 bg-white/75 backdrop-blur rounded-2xl p-1.5 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.35)] border border-white/70">
          <button
            onClick={() => { setMode("fit"); setResult(null); }}
            className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
              mode === "fit"
                ? "bg-foreground text-white shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Grid3X3 size={16} className="inline mr-1.5 -mt-0.5" />
             {t.buildingMeasure}
          </button>
          <button
            onClick={() => { setMode("ratio"); setResult(null); }}
            className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
              mode === "ratio"
                ? "bg-foreground text-white shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Ruler size={16} className="inline mr-1.5 -mt-0.5" />
            {t.fitterMeasure}
          </button>
        </div>

        {/* Unit + Project Name */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="px-4 py-2 rounded-xl text-sm font-semibold border bg-white/80 text-foreground border-white/70 shadow-sm">
            {t.feet}
          </span>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder={t.roomNamePlaceholder}
            autoComplete="off"
            className="min-w-[180px] px-3 py-2.5 rounded-xl border border-foreground/10 bg-white/80 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-foreground/40 shadow-sm"
          />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="px-3 py-2.5 rounded-xl border border-foreground/10 bg-[#d3d3ce29] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-foreground/40 shadow-sm sm:bg-white/80"
          >
            <option value="en">English</option>
            <option value="ta">தமிழ்</option>
            <option value="kn">ಕನ್ನಡ</option>
            <option value="hi">हिन्दी</option>
            <option value="ml">മലയാളം</option>
          </select>
        </div>

        {/* Room Size */}
        <section className="bg-white/85 backdrop-blur rounded-2xl p-4 shadow-[0_12px_30px_-20px_rgba(15,23,42,0.35)] border border-white/70 space-y-3">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">{t.roomSize}</h2>
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">{t.lengthFeet}</label>
              <input
                type="number"
                value={roomHeight}
                onChange={(e) => setRoomHeight(e.target.value)}
                placeholder="0"
                autoComplete="off"
                className="w-full px-3 py-2.5 rounded-xl border border-foreground/10 bg-white/80 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-foreground/40 shadow-sm"
              />
            </div>
            <div className="flex items-center justify-center pb-2">
              <span className="text-2xl font-bold text-foreground leading-none">
                ×
              </span>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">{t.widthFeet}</label>
              <input
                type="number"
                value={roomWidth}
                onChange={(e) => setRoomWidth(e.target.value)}
                placeholder="0"
                autoComplete="off"
                className="w-full px-3 py-2.5 rounded-xl border border-foreground/10 bg-white/80 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-foreground/40 shadow-sm"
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
              className="bg-white/85 backdrop-blur rounded-2xl p-4 shadow-[0_12px_30px_-20px_rgba(15,23,42,0.35)] border border-white/70 space-y-3 overflow-hidden"
            >
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">{t.tileSize}</h2>
              <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t.tileLength}</label>
                  <input
                    type="number"
                    value={tileLength}
                    onChange={(e) => setTileLength(e.target.value)}
                    placeholder="0"
                    autoComplete="off"
                    className="w-full px-3 py-2.5 rounded-xl border border-foreground/10 bg-white/80 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-foreground/40 shadow-sm"
                  />
                </div>
                <div className="flex items-center justify-center pb-2">
                  <span className="text-2xl font-bold text-foreground leading-none">
                    ×
                  </span>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t.tileWidth}</label>
                  <input
                    type="number"
                    value={tileWidth}
                    onChange={(e) => setTileWidth(e.target.value)}
                    placeholder="0"
                    autoComplete="off"
                    className="w-full px-3 py-2.5 rounded-xl border border-foreground/10 bg-white/80 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-foreground/40 shadow-sm"
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <span className="px-4 py-2 rounded-xl text-sm font-semibold border bg-white/80 text-foreground border-white/70 shadow-sm">
                  {t.feet}
                </span>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Rate */}
        <section className="bg-white/85 backdrop-blur rounded-2xl p-4 shadow-[0_12px_30px_-20px_rgba(15,23,42,0.35)] border border-white/70 space-y-3">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">
            {mode === "fit" ? t.ratePerSqFt : t.rate}
          </h2>
          {mode === "ratio" ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">{t.ratePerSqFt}</label>
                <input
                  type="number"
                  value={ratePerFeet}
                  onChange={(e) => setRatePerFeet(e.target.value)}
                  placeholder="0"
                  autoComplete="off"
                  className="w-full px-3 py-2.5 rounded-xl border border-foreground/10 bg-white/80 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-foreground/40 shadow-sm"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t.ratePerSqFt}</label>
                  <input
                    type="number"
                    value={ratePerFeet}
                    onChange={(e) => setRatePerFeet(e.target.value)}
                    placeholder="0"
                    autoComplete="off"
                    className="w-full px-3 py-2.5 rounded-xl border border-foreground/10 bg-white/80 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-foreground/40 shadow-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t.piecesPerBox}</label>
                  <input
                    type="number"
                    value={piecesPerBox}
                    onChange={(e) => setPiecesPerBox(e.target.value)}
                    placeholder="0"
                    autoComplete="off"
                    className="w-full px-3 py-2.5 rounded-xl border border-foreground/10 bg-white/80 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-foreground/40 shadow-sm"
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
            className="flex items-center justify-center gap-2 py-3 rounded-xl border border-white/70 bg-white/80 text-foreground font-semibold text-sm hover:bg-white transition-colors shadow-sm"
          >
            <RotateCcw size={16} /> {t.reset}
          </button>
          <button
            onClick={handleCalculate}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[linear-gradient(135deg,hsl(160_84%_39%),hsl(176_72%_36%))] text-white font-semibold text-sm hover:opacity-90 transition-opacity shadow-[0_12px_25px_-18px_rgba(0,0,0,0.4)]"
          >
            <Calculator size={16} /> {t.calculate}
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
              className="bg-white/90 backdrop-blur rounded-2xl p-4 shadow-[0_16px_35px_-24px_rgba(15,23,42,0.35)] border border-white/70 space-y-2"
            >
              <h2 className="text-sm font-bold text-primary uppercase tracking-wide mb-3">{t.result}</h2>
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
      <footer className="bg-[linear-gradient(135deg,hsl(220_20%_15%),hsl(220_26%_12%))] text-background m-0 py-8 px-4">
        <div className="max-w-md mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsHistoryOpen((v) => !v)}
              className="px-3 py-1.5 rounded-full text-[13px] font-semibold border border-background/20 bg-background/10 hover:bg-background/20 transition-colors"
            >
              {t.history}
            </button>
            <button
              onClick={() => setIsAboutOpen(true)}
              className="px-3 py-1.5 rounded-full text-[12px] font-semibold border border-background/20 bg-background/10 hover:bg-background/20 transition-colors"
            >
              {t.aboutUs}
            </button>
          </div>

          {isHistoryOpen && (
            <>
              {savedCalculations.length === 0 ? (
                <div className="text-xs text-background/70">
                  {t.emptyHistory}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      onClick={() => setSavedCalculations([])}
                      className="text-xs font-semibold text-background/80 underline underline-offset-4 hover:opacity-90"
                    >
                      {t.deleteAll}
                    </button>
                  </div>
                  {savedCalculations.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="flex items-center gap-3 rounded-lg border border-background/20 bg-background/5 px-3 py-2"
                    >
                      <button
                        onClick={() => setResult(item.details)}
                        className="flex-1 text-left hover:opacity-90"
                      >
                        <div className="text-sm font-semibold">{item.name}</div>
                        <div className="text-xs text-background/70">{item.summary}</div>
                      </button>
                      <button
                        onClick={() =>
                          setSavedCalculations((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="px-2.5 py-1.5 rounded-md border border-background/30 text-xs font-semibold text-background/90 hover:bg-background/10"
                        aria-label={`Delete ${item.name}`}
                      >
                        {t.delete}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="text-xs text-background/70">{t.contactHint}</div>
        </div>
      </footer>

      {/* About Us Modal */}
      {isAboutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 text-foreground shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold">{t.aboutUs}</h3>
              <button
                onClick={() => setIsAboutOpen(false)}
                className="text-sm font-semibold text-muted-foreground hover:text-foreground"
              >
                {t.close}
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{t.aboutDescription}</p>
              <div>
                <h2 className="text-[15px] font-bold">{t.createdBy}</h2>
                <p className="text-[20px] text-foreground m-0 p-0 hover:text-green-600">
                  Murali Krishnappan
                </p>
                <div className="space-y-3 text-sm mt-3">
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
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TilesCalculator;
