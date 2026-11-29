/*
  OBSIDIAN — collection data.
  ---------------------------------------------------------------
  SAMPLE CONTENT. Every lot below (name, year, story, specs) is a
  placeholder written to match its studio image. Replace with real
  inventory before launch. Prices are intentionally not shown:
  "by private treaty" is the house style.

  Fields
    id      image key: assets/img/v/<id>-2000.webp (+ -1000, -detail-1600/-900)
    kind    "auto" | "moto"
    year    four digits (rolls like an odometer)
    name    coachwork title
    line    one italic line under the name
    story   two or three sentences for the dossier
    specs   [label, value] pairs, shown in order
    detail  caption for the second (cockpit / close-up) image
*/
window.OBSIDIAN_LOTS = [
  {
    id: "c01", kind: "auto", year: 1929, name: "Boat-tail Speedster",
    line: "Aluminium, mahogany and nerve.",
    story: "Its tail was shaped by a boat builder and its bonnet by a racing engineer, and somehow they agreed. Sit low, look down that louvred aluminium, and the century simply falls away.",
    specs: [["Engine", "Straight-eight"], ["Coachwork", "Polished aluminium, mahogany tail"], ["Interior", "Oxblood hide"], ["Steering", "Right-hand drive"]],
    detail: "Engine-turned dash, four cream dials, a wheel the size of a promise."
  },
  {
    id: "c02", kind: "auto", year: 1933, name: "Torpedo Tourer",
    line: "Four seats, no roof, no apology.",
    story: "Built for long roads and longer lunches. The bonnet is strapped down with leather, the screen folds flat, and the radiator stands upright like it has somewhere to be.",
    specs: [["Engine", "Six-cylinder"], ["Coachwork", "Open tourer"], ["Finish", "British racing green"], ["Interior", "Tan hide"]],
    detail: "A radiator shell polished by ninety winters of attention."
  },
  {
    id: "c03", kind: "auto", year: 1937, name: "Streamline Coupé",
    line: "Art Deco, moving at rest.",
    story: "Every line runs backwards, as if the wind had sculpted it on the way past. The rear wheels hide behind spats, and the two-tone lacquer is divided by a single blade of chrome.",
    specs: [["Engine", "Straight-six"], ["Coachwork", "Fastback coupé, rear spats"], ["Finish", "Black lacquer over oxblood"], ["Interior", "Oxblood mohair"]],
    detail: "An ivory wheel and a dashboard that belongs in a museum of light."
  },
  {
    id: "c04", kind: "auto", year: 1938, name: "Grand Limousine",
    line: "For arrivals that end conversations.",
    story: "The chauffeur sits forward behind glass. You sit behind walnut, deep in grey cloth, with a crystal vase at your shoulder. This is not transport. It is an entrance.",
    specs: [["Engine", "V12"], ["Coachwork", "Formal limousine, division"], ["Finish", "Gloss black, silver coachline"], ["Interior", "Dove-grey cloth, burr walnut"]],
    detail: "The rear compartment: walnut tables, silk blinds, absolute quiet."
  },
  {
    id: "c05", kind: "auto", year: 1949, name: "Barchetta",
    line: "Built to win. Kept to be adored.",
    story: "Hand-beaten aluminium over a frame light enough to lift. No roof, no doors worth the name, just a tiny screen and an engine that sings all the way to the redline.",
    specs: [["Engine", "V12"], ["Coachwork", "Open two-seater, hand-formed"], ["Finish", "Rosso"], ["Interior", "Red hide"]],
    detail: "Wood rim, drilled spokes, an open gate. Nothing between you and it."
  },
  {
    id: "c06", kind: "auto", year: 1955, name: "Alloy Roadster",
    line: "The open road, in pale silver-blue.",
    story: "Lean, low and made of alloy, with cutaway doors you can rest an elbow on. It was built for country lanes at dawn, and it still behaves like dawn is the only hour that matters.",
    specs: [["Engine", "Straight-six"], ["Coachwork", "Aluminium two-seater"], ["Finish", "Pale silver-blue"], ["Interior", "Red hide"]],
    detail: "Red hide, a thin wooden wheel, and the sky for a roof."
  },
  {
    id: "c09", kind: "auto", year: 1956, name: "Jet-Age Concept",
    line: "A dream from the jet age, made solid.",
    story: "A bubble canopy, a single dorsal fin, a nose like a fuselage. It was drawn when the future looked like an aircraft, and it has never once looked ordinary since.",
    specs: [["Engine", "Experimental V8"], ["Coachwork", "One-off coupé, bubble canopy"], ["Finish", "Midnight blue metallic"], ["Interior", "Grey hide"]],
    detail: "The fin: one stroke of blue against the dark."
  },
  {
    id: "c07", kind: "auto", year: 1957, name: "Tailfin Convertible",
    line: "Optimism, cast in chrome.",
    story: "Ivory over seafoam, whitewalls, and fins that reach for the sky. Lower the roof and the whole decade comes back with the wind.",
    specs: [["Engine", "V8"], ["Coachwork", "Convertible"], ["Finish", "Ivory over seafoam"], ["Interior", "White hide"]],
    detail: "A tail lamp shaped like a jet exhaust, set in a chrome blade."
  },
  {
    id: "c08", kind: "auto", year: 1961, name: "Fastback Grand Tourer",
    line: "A long bonnet is a promise.",
    story: "Opalescent bronze that turns to gold in low light. The bonnet seems to go on forever; the cabin sits back, tight and tailored, like it was cut to measure for one driver.",
    specs: [["Engine", "Straight-six, twin cam"], ["Coachwork", "Fastback coupé"], ["Finish", "Opalescent bronze"], ["Interior", "Tan hide"]],
    detail: "Wood, aluminium and tan hide, exactly where your hands expect them."
  },
  {
    id: "c10", kind: "auto", year: 1965, name: "Shooting Brake",
    line: "A grand tourer that packs for the weekend.",
    story: "The front of a thoroughbred, the back of a country estate. Two doors, a glass tailgate, and room for the luggage, the hamper and the dog.",
    specs: [["Engine", "Straight-six"], ["Coachwork", "Two-door shooting brake"], ["Finish", "Tobacco brown metallic"], ["Interior", "Tan hide"]],
    detail: "Tailgate up: leather cases, a wicker hamper, a tartan rug."
  },
  {
    id: "c11", kind: "auto", year: 1966, name: "Endurance Prototype",
    line: "Twenty-four hours, distilled.",
    story: "Barely waist high, built to run flat out through the night. Bare aluminium, riveted by hand, with no paint to hide behind and nothing on it that does not earn its place.",
    specs: [["Engine", "Mid-mounted V8"], ["Coachwork", "Endurance coupé"], ["Finish", "Bare aluminium"], ["Interior", "Riveted alloy, racing harness"]],
    detail: "A cockpit made of rivets, dials and intent."
  },
  {
    id: "c12", kind: "auto", year: 1968, name: "Muscle Fastback",
    line: "Black, loud, and entirely unrepentant.",
    story: "Hidden headlamps, a scooped bonnet and a big V8 underneath it. It does not ask for attention. It simply takes it, and then it clears its throat.",
    specs: [["Engine", "Big-block V8"], ["Coachwork", "Fastback coupé"], ["Finish", "Gloss black"], ["Wheels", "Redline tyres"]],
    detail: "Under the bonnet: orange-red rocker covers and a chrome crown."
  },
  {
    id: "c13", kind: "auto", year: 1969, name: "Rally Coupé",
    line: "Mud on the arches. Honour in the stages.",
    story: "Small, raised and purposeful, with four spotlights to turn night into day. Inside: a roll cage, harnesses and the stopwatches of someone who meant it.",
    specs: [["Engine", "Four-cylinder, twin cam"], ["Coachwork", "Two-door rally coupé"], ["Finish", "White, matte black bonnet"], ["Interior", "Caged, harnessed"]],
    detail: "Trip meter, twin stopwatches, a map light on a stalk."
  },
  {
    id: "c14", kind: "auto", year: 1972, name: "Wedge Berlinetta",
    line: "The future, as drawn in 1972.",
    story: "Folded like paper and sharp as a blade, with the engine behind your shoulders and the headlamps asleep in the nose. It still looks like tomorrow.",
    specs: [["Engine", "Mid-mounted V12"], ["Coachwork", "Wedge coupé"], ["Finish", "Burnt orange"], ["Interior", "Tan hide"]],
    detail: "An angular pod of dials and a gate you can hear click."
  },
  {
    id: "c15", kind: "auto", year: 1976, name: "Expedition 4×4",
    line: "Every continent. No complaints.",
    story: "A spare wheel on the bonnet, jerry cans on the roof, a brass compass on the dash. It was built to be useful in places with no roads, and it wears the proof with pride.",
    specs: [["Engine", "Six-cylinder"], ["Coachwork", "Two-door utility"], ["Finish", "Sand"], ["Interior", "Canvas"]],
    detail: "A compass, two gear levers and the honest wear of distance."
  },
  {
    id: "m01", kind: "moto", year: 1928, name: "Board-Track Racer",
    line: "No brakes. Only conviction.",
    story: "Built for wooden bowls where riders leaned at impossible angles. Long, low and stripped to the essentials: a V-twin, a sprung saddle, and courage.",
    specs: [["Engine", "V-twin"], ["Frame", "Diamond, rigid"], ["Finish", "Olive green"], ["Brakes", "None, by design"]],
    detail: "Exposed valves, finned cylinders, a saddle on a coil spring."
  },
  {
    id: "m02", kind: "moto", year: 1956, name: "Café Racer",
    line: "From café to café, at full lean.",
    story: "Clip-on bars, rear-set pegs and a polished alloy tank you can see your face in. It was made for the ton on a Sunday morning, and it remembers every one of them.",
    specs: [["Engine", "Parallel twin"], ["Frame", "Featherbed-style cradle"], ["Finish", "Polished alloy tank"], ["Seat", "Humped single"]],
    detail: "Quick-release filler cap and two black-faced clocks."
  },
  {
    id: "m03", kind: "moto", year: 1973, name: "Sport Twin",
    line: "Italian red. Transverse soul.",
    story: "A half fairing, a round headlamp and a V-twin set across the frame, its cylinders reaching out into the wind. Red where it matters, brushed aluminium where it counts.",
    specs: [["Engine", "Transverse V-twin"], ["Fairing", "Half, round headlamp"], ["Finish", "Red, brushed alloy"], ["Wheels", "Cast alloy"]],
    detail: "Two cylinders, two headers, one red tank."
  },
  {
    id: "m04", kind: "moto", year: 1978, name: "Desert Scrambler",
    line: "Dust is a kind of patina.",
    story: "A high pipe, knobbly tyres and a sand-coloured tank that has seen real sand. Not restored to within an inch of its life: kept honest, and ready to go.",
    specs: [["Engine", "Single-cylinder"], ["Exhaust", "High-level, heat shield"], ["Finish", "Sand, original patina"], ["Tyres", "Knobbly"]],
    detail: "Perforated heat shield, dust in the fins, nothing hidden."
  }
];
