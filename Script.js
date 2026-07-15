// Reversey 4.1 drive - Cleaned and Refactored v12 with Alternative Parts
// ==================================================

// CONSTANTS
// ==================================================
const PARTS_ID = "partsConsumed";
const ACTIONS_ID = "actionsPerformed";
const OUTPUT_PARTS_ID = "outputPartsConsumed";
const OUTPUT_ACTIONS_ID = "outputactionsPerformed";
const MISSING_PARTS_CONTAINER_ID = "missingPartsContainer";

const HIGHLIGHT_CLASSES = {
    BLUE: "Highlightblue",
    GOLD: "Highlightgold", 
    RED: "Highlightred",
    GREEN: "Highlightgreen",
    YELLOW: "Highlightyellow",
    LIGHT_BLUE: "lightblue",
    DUPLICATION: "highlightDuplication"
};

const HIGHLIGHT_COLORS = [
    "color-Orange1", "color-Yellow1", "color-Green1", "color-Blue1", "color-Violet1",
    "color-Orange2", "color-Yellow2", "color-Green2", "color-Blue2", "color-Violet2",
    "color-Orange3", "color-Yellow3", "color-Green3", "color-Blue3", "color-Violet3",
    "color-Orange4", "color-Yellow4", "color-Green4", "color-Blue4", "color-Violet4",
    "color-Orange5", "color-Yellow5", "color-Green5", "color-Blue5", "color-Violet5",
    "Highlight1", "Highlight2", "Highlight3", "Highlight4", "Highlight5",
    "Highlight6", "Highlight7", "Highlight8", "Highlight9", "Highlight10",
    "Highlight11", "Highlight12", "Highlight13", "Highlight14", "Highlight15",
    "Highlight16", "Highlight17", "Highlight18", "Highlight19",
    "Highlightblue", "Highlightyellow"
];

// GLOBAL VARIABLES
// ==================================================
let partsText = "";
let actionsText = "";
let missingPartsOutput = "";
let lastClickedButton = null;

// HIPOT TEST REQUIREMENT MAPPING
// ==================================================
// Parts that require HiPot testing when consumed
const hiPotRequiredParts = {
    "ELEC-PWR-0014": {
        description: "Power Supply Component",
        testVoltage: "Verify voltage specifications per manufacturer requirements"
    },
    "HTFA-HAR-0763": {
        description: "AC Input Harness",
        testVoltage: "Test at rated voltage plus safety margin"
    },
    "WIRE-HAR-0763": {
        description: "AC Input Harness",
        testVoltage: "Test at rated voltage plus safety margin"
    }
    // Add more parts that require HiPot testing as needed
};

// PARENT-CHILD PARTS MAPPING
// ==================================================
// When parent part is consumed, child parts should NOT be consumed
const parentChildPartsMapping = {
    "HTFA-SUB-0031": {
        childParts: ["flm1-mac-0021", "HTFA-GAS-0006", "SENS-GEN-0024"],
        description: "Peltier Assembly contains backing plate, FSR sheet, and force sensing resistor"
    },
    "FLM1-SUB-0074": {
        childParts: ["flm1-gas-0013", "flm1-mac-0021", "SENS-GEN-0024"],
        description: "Peltier Assembly contains backing plate, FSR sheet, and force sensing resistor"
    },
    "FLM1-SUB-0075": {
        childParts: ["flm1-gas-0013", "flm1-mac-0021", "SENS-GEN-0024"],
        description: "Peltier Assembly contains backing plate, FSR sheet, and force sensing resistor"
    },
    "FLM1-SUB-0005": {
        childParts: ["FLM1-GAS-0017", "FLM1-GAS-0018", "FLM1-MAC-0350", "FLM1-MAC-0351", "FLM1-MAC-0383", "FLM1-MAC-0384", "HARD-GEN-0185", "HARD-GEN-0238", "FLM1-MAC-0385"],
        description: "Magnetic Bead Collection Assembly contains backing plate and force sensing resistor"
    }, 
/*     "FLM1-SUB-0018": {
        childParts: ["HARD-MNT-0004"],
        description: "Compressor Mount Assembly contains the EZ Mount"
    } */
    // Add more parent-child relationships as needed
};

// ALTERNATIVE PARTS MAPPING
// ==================================================
// When multiple parts can satisfy the same requirement (either/or scenarios)
const alternativePartsMapping = {
    "flm1-gas-0015": ["BFR0000-4621"], // urethane hard seal sheet alternatives
    "HTFA-GAS-0006": ["FLM1-GAS-0013"], // FSR protection sheet alternatives
    // Add more alternative mappings as needed
};

/**
 * Checks if a required part is satisfied by either the part itself, a parent part, or an alternative part
 */
function isPartSatisfiedByParentOrSelf(requiredPart, partsText) {
    const requiredPartLower = requiredPart.toLowerCase();
    
    // Check if the part itself is present
    if (partsText.includes(requiredPartLower)) {
        return { satisfied: true, satisfiedBy: requiredPart, isParent: false };
    }
    
    // Check if any alternative part is present
    if (alternativePartsMapping[requiredPartLower]) {
        for (const altPart of alternativePartsMapping[requiredPartLower]) {
            if (partsText.includes(altPart.toLowerCase())) {
                return { satisfied: true, satisfiedBy: altPart, isParent: false, isAlternative: true };
            }
        }
    }
    
    // Check if any parent part that contains this child part is present
    for (const [parentPart, mapping] of Object.entries(parentChildPartsMapping)) {
        if (mapping.childParts.some(child => child.toLowerCase() === requiredPartLower)) {
            if (partsText.includes(parentPart.toLowerCase())) {
                return { satisfied: true, satisfiedBy: parentPart, isParent: true };
            }
        }
    }
    
    return { satisfied: false, satisfiedBy: null, isParent: false };
}

// PARTS TO ACTIONS MAPPING
// ==================================================
const partsActionsMapping = {
    "BFR0000-2293": ["Bezel Insert"],	
    "BFR0000-2437": ["edge load actuator block", "rebuilt Trolley", "Trolly Assembly"],
    "BFR0000-2438": ["edge load hook", "rebuilt Trolley", "Trolly Assembly"],
    "BFR0000-2439": ["edge load plunger", "rebuilt Trolley", "Trolly Assembly"],
	"BFR0001-2480": ["Reservoir Discharge Atomizer", "Atomizer",],
    "BFR0000-3344": ["Manifold Pressure Board"],
	"BFR0000-3450": ["cover, geartrain", "geartrain", "cover"],
	"BFR0000-3708": ["Silicone Window Bladder", "Window Bladder", "Silicone WB"],
    "BFR0000-3709": ["Window SpotFire SP7180"],
    "BFR0000-4621": ["molded window bladder tech bulletin", "MWB TB", "MWB Tech Bulletin", "TB MWB", "Molded Window bladder bulletin", "Replace the Urethane Sheet", "Replaced urethane sheet", "manifold PM", "urethane hard seal sheet", "urethane hardseal sheet"],
    "BFR0001-0523": ["Bead Beater Driver Board", "bead beater board"],	
    "BFR0000-5079|FLM1-MAC-0021|HTFA-GAS-0006": ["Molded Window Bladder Tech Bulletin", "MWB TB", "MWB Tech Bulletin", "TB MWB", "Molded Window bladder bulletin", "molded window bladder", "window bladder"],
    "BFR0000-5079": ["molded window bladder tech bulletin", "MWB TB", "replaced molded window bladder", "Molded Window bladder bulletin", "MWB Tech Bulletin", "TB MWB", "molded window bladder", "Replace the MWB - Complete", "MWB"],
    "BFR0000-5241": ["clamp tech bulletin", "Clamp TB"],
    "BFR0000-5269": ["edge load hook spring", "rebuilt Trolley", "Trolly Assembly"],
	"BFR0000-5933": ["PCBA, SOM", "SOM PCBA"],
	"BFR0000-7714": ["Carrier Board", "PCBA module carrier"],
    "BFR0001-0768": ["Edge Load Plunger Spring", "rebuilt Trolley", "Trolly Assembly"],
    "BFR0001-0769": ["Edge Load Pivot Pin", "rebuilt Trolley", "Trolly Assembly"],
	"BFR0001-4546": ["Pouch Loading Control"],
	"BFR0001-6554": ["GIB"],
	"BFR0000-7712": ["Thermal Controller", "Thermal Board"],
	"BFR0000-7716": ["Thermal Controller Power Harness", "Power Harness"],
	"BFR0000-8569": ["VEAB"],
    "BFR0000-8840": ["molded window bladder tech bulletin", "MWB TB", "MWB Tech Bulletin", "Molded Window bladder bulletin", "TB MWB", "Screw, 2-56 x .125"],
	"BFR0001-3009": ["Reservoir"],
	"BFR0001-5230": ["Spiral Cable Wrap"],
	
	"BFR0002-7329": ["OPTICS LED FILTER HOLDER", "FILTER HOLDER", "Replaced camera board"],
	"BFR0002-7333": ["TINA FILTER", "Replaced camera board", "LED filter"],
	"BFR0002-7334": ["DIFFUSER", "Replaced camera board"],
	"BFR0002-9407": ["Acrylic Window Radius Edge", "Acrylic Window"],
	"BFS0000-2414": ["THERMOCYCLER", "Peltier"],
	"BFS0000-3092": ["Pouch loading sensor"],
	"BFS0000-3440": ["Pouch Load Motor"],
	"BFS0000-3246": ["Pouch Sealing Mechanism Subassembly", "Pouch Seal", "Seal Bar"],
	
    "BEAR-RAD-0028": ["bearing"],
    "ELEC-CAB-0052": ["CABLE ETHERNET", "ETHERNET CABLE"],
    "ELEC-PWR-0014": ["Hi-Pot"],
    "FANS-CVR-0007": ["FAN COVER", "FAN COVER MESH", "Fan PM"],
	
	"FAST-FLM-0003": ["Seal Bar", "Seal Bar Mech", "pouch sealing mechanism"],
	"FAST-MAC-0003": ["Plunger Front Plate"],
	"FAST-MOD-0003": ["Clear Protective Sheet", "Clear Sheet"],
	"FAST-MOD-0004": ["Hardseal Force Distribution Sheet", "hard seal force distribution sheet", "hard seal sheet", "hardseal sheet", "Urethane Sheet"],
	"FAST-MOL-0019": ["Pouch Manipulation Bladder", "Manipulation Bladder", "Pouch Bladder"],
	"FAST-MOL-0063": ["Grommet"],
	"FAST-MAC-0054": ["NEST PILOT"],
	"FAST-PNU-0001": ["Compressor"],
    "FAST-SUB-0002": ["Fluorimeter Assembly", "Replace the Fluorimeter"],
	"FAST-SUB-0010": ["PLUNGER SUB", "PLUNGER SUBASSEMBLY", "plunger"],
	
	
	
    "FLM1-GAS-0013": ["FSR PROTECTION SHEET", "Subassembly PM", "Subassy PM", "Sub PM", "FSR PROTECTION SHEET"],
    "FLM1-GAS-0015": ["Manifold PM", "urethane hard seal sheet", "hazy gasket"],
    "FLM1-GAS-0017": ["Plunger Block", "END PLATE GASKET", "replaced Pistons"],
    "FLM1-GAS-0018": ["Plunger Block", "Valve Plate Gasket", "replaced Pistons", "air routing plate gasket"],
    "FLM1-MAC-0021": ["LIQUID PRESSURE SENSE BACKING PLATE", "Subassembly PM", "Subassy PM", "Sub PM", "peltier pressure sheet", "Backing plate", "liquid pressure sense plate"],
    "FLM1-MAC-0036": ["Support Lid Pivot Right", "Support Lid Pivot", "Lid Pivot", "pivot feet"],
    "FLM1-MAC-0038": ["Latch Push Button", "button latch"],
	"FLM1-MAC-0095": ["POUCH SENSE"],
	"FLM1-MAC-0101": ["RIGID FITMENT", "RIGID", "PLUNGER SUPPORT, RIGID FITMENT", "plunger support"],
    "FLM1-MAC-0105": ["LID HINGE BAR"],
    "FLM1-MAC-0163": ["Acrylic Window", "WINDOW, ACRYLIC"],
    "FLM1-MAC-0166": ["SEAL BAR BRACKET", "seal bar carrier", "Sealbar carrier"],
    "FLM1-MAC-0188": ["interface sheet"],
	"FLM1-MAC-0231": ["POUCH LOCATOR"],
    "FLM1-MAC-0295": ["LINKAGE TRANFERT LEFT", "Left, and Right Transfer Linkage's", "Left Transfer Linkage", "lid linkages", "transfer linkages"],
    "FLM1-MAC-0296": ["LINKAGE TRANFERT RIGHT", "Left, and Right Transfer Linkage's", "Right Transfer Linkage", "lid linkages", "transfer linkages"],
    "FLM1-MAC-0300": ["LINKAGE, FOLLOWER GEAR", "LINKAGE FOLLOWER GEAR", "LINKAGE GEAR", "follower gear"],
    "FLM1-MAC-0302": ["DAMPER BLOCK"],
    "FLM1-MAC-0303": ["spring preload", "spring, preload"],
	"FLM1-MAC-0306": ["optics shroud"],
    "FLM1-MAC-0322": ["air routing plate"],
    "FLM1-MAC-0330": ["LID SHORT LINKAGE", "SHORT LINKAGE"],
    "FLM1-MAC-0324": ["FA 2.0 BUTTON LED LIGHT PIPE", "LED Light Pipe", "Replace the Light Pipe", "lid light pipe", "Light Pipe"],
    "FLM1-MAC-0350": ["Plunger Block", "Piston Block End Plate", "replaced Pistons"],
    "FLM1-MAC-0351": ["Plunger Block", "Piston Block manifold", "replaced Pistons"],
    "FLM1-MAC-0367": ["Pinned Lever Linkage", "Lever Linkage", "pinned lever"],
    "FLM1-MAC-0383": ["Plunger Block", "replaced Pistons", "plunger", "Replace the Plunger's, Spring's, and O-Ring's"],
    "FLM1-MAC-0384": ["Plunger Block", "replaced Pistons", "plunger", "Replace the Plunger's, Spring's, and O-Ring's"],
    "FLM1-MAC-0385": ["Plunger Block", "replaced Pistons", "plunger", "Replace the Plunger's, Spring's, and O-Ring's"],
    "FLM1-MAC-0158": ["HTFA POUCH PRESENT"],
    "FLM1-MOD-0008": ["ring interface gasket", "Replace the Molded Bladder, and Gasket", "Replace the Molded Bladder and Gasket"],
    "FLM1-MOD-0014": ["MANIFOLD HS GASKET", "HS GASKET"],
	"FLM1-MOD-0023": ["THERMAL GASKET"],
    "FLM1-MOL-0023": ["replaced molded bladder", "Replace the Molded Bladder"],
    "FLM1-SHT-0018": ["Electronics Shield", "Shield", "Electronic Sheild"],
    "FLM1-SUB-0002": ["SUBASSY, MAGN. BEAD COLLECTION", "Subassembly PM", "Subassy PM", "Sub PM"],
    "FLM1-SUB-0005": ["Replaced plunger block", "plunger subassembly"],
    "FLM1-SUB-0006": ["BEAD BEATER", "Manifold PM", "Man PM"],
    "FLM1-SUB-0018": ["SUBASSY, COMPRESSOR MOUNT ASSY", "Subassembly PM", "Subassy PM", "Sub PM"],
    "FLM1-SUB-0044": ["window bladder", "Manifold PM"],
    "FLM1-SUB-0075": ["Peltier Assembly", "Peltier Assy", "Replaced the Peltier", "Replaced Peltier", "Peltier ASM Replaced"],
    "FLM1-SUB-0078": ["Seal Bar Cal", "Sealbar Cal", "Replace the Seal Bar", "replaced seal bar"],
    "HARD-BLT-0005": ["TIMING BELT"],
    "HARD-FOT-0200": ["BUMPER FEET"],
    "HARD-GEN-0119": ["SPR., CENTURY", "Replace the Light Pipe Spring", "light pipe spring"],
    "HARD-GEN-0125": ["Washer, Flat .12 ID x .25 OD x 0.02-0.04", "Nylon washer", "Washer, Flat"],
    "HARD-GEN-0131": ["1.26Spring, Lid Hinge Custom", "Lid Hinge Custom", "Replace the Lid Hinge Spring", "lid hinge spring"],
    "HARD-GEN-0136": ["compression spring ", "Manifold PM"],
    "HARD-GEN-0152": ["WASH. NYL. #4 .25 OD X .003 IN", "washer", "WASH NYL"], 
    "HARD-GEN-0185": ["Plunger Block", "replaced Pistons", "plunger", "Replace the Plunger's, Spring's, and O-Ring's"],
    "HARD-GEN-0196": ["Plunger Block", "replaced Pistons", "plunger", "Replace the Plunger's, Spring's, and O-Ring's"],
    "HARD-GEN-0238": ["Plunger Block", "replaced Pistons", "plunger", "Replace the Plunger's, Spring's, and O-Ring's"],
    "HARD-GEN-0278": ["Damper, rotary", "Damper"],
    "HARD-GEN-0283": ["SCREW COVER", "grey screw cap"],
    "HARD-GEN-0652": ["Push Nut"],
    "HARD-GEN-0663": ["Replaced Grommet", "Grommet", "Replaced worn grommet"],
    "HARD-MNT-0003": ["CARD GUIDE, 50MM TALL", "CARD GUIDE", "CARD GUIDE, TALL", "TALL CARD GUIDE"],
    "HARD-MNT-0004": ["HARGRAVES EZ MOUNT", "HARGRAVES", "EZ MOUNT"],
    "HARD-MNT-0005": ["CABLE TIE"],
    "HARD-PNU-0006": ["manifold barbed connector"],
    "HTFA-BEAT-0733": ["HTFA BEAD BEATER", "Bead beater wire harness"],
    "HTFA-GAS-0006": ["FSR PROTECTION SHEET", "FSR SHEET", "Subassembly PM", "Subassy PM", "Sub PM"],
    "HTFA-HAR-0739": ["Pouch Front Switch", "Pouch Front"],
    "HTFA-HAR-0740": ["Seal Bar Retract", "SealBar Retract", "Seal Bar Retracted"],
    "HTFA-HAR-0741": ["Loader Home Switch", "HTFA Loader Home Switch", "Loader Home", "HTFA home switch"],
    "HTFA-HAR-0742": ["Sealbar Engage", "Sealbar Engaged", "Seal bar Engage", "Seal bar Engaged"],
    "HTFA-HAR-0731": ["Power Harness Bulletin", "Power Harness Tech Bulletin", "Power Harness TB"],
    "HTFA-HAR-0732": ["power supply fan", "Fan PM"],
    "HTFA-HAR-0738": ["Replace the Seal Bar ACTURATOR", "Replace the Seal Bar Actuator", "Replaced Seal Bar ACTURATOR", "Replaced Seal Bar Actuator", "SEALBAR harness"],
    "HTFA-HAR-0763": ["AC Input Harness", "Hi-Pot"],
    "HTFA-HAR-0768": ["PANEL LED TO IMAGE MASTER", "LED TO IMAGE MASTER", "PANEL LED TO IMAGE"],
    "HTFA-HAR-0769": ["IMAGE MASTER", "replaced LVDS Harness"],
    "HTFA-HAR-0770": ["Control/ Power Image Harness"],
    "HTFA-MAC-0008": ["FLUORIMETER HOUSING DOOR"],
    "HTFA-MAC-0014": ["manifold sheet clamp"],
    "HTFA-MAC-0016": ["replaced Edge Load Plate", "Edge Load Plate", "PLATE EDGE LOAD"],
    "HTFA-MAC-0023": ["Sealbar Actuation Plate", "Actuation Plate"],
    "HTFA-MAC-0024": ["GIB"],
    "HTFA-MAC-0028": ["Actuation Pin", "Plunger-Sealbar Actuation", "Sealbar Actuation Plunger"],
    "HTFA-MAC-0029": ["Pin-Sealbar Plunger", "Plunger-Pin"],
    "HTFA-MAC-0032": ["Sealbar Plate Right", "Seal bar Plate Right", "Block-Sealbar Plate Right", "Block Seal-Bar Plate", "Block-Seal Bar Plate", "Block-Sealbar Plate Right", "Right Seal Bar Plate"],
    "HTFA-MAC-0033": ["Replace the Seal Bar Carrier", "replaced seal bar carrier"],
	"HTFA-MAC-0034": ["RETAINING BLOCK"],
	"HTFA-MAC-0035": ["RETAINING BLOCK"],
	"HTFA-MAC-0043": ["front panel", "Front Plate"],
	"HTFA-MAC-0081": ["link connect block"],
	"HTFA-MAC-0111": ["Cam Block"],
    "HTFA-MAC-0129": ["Manifold upgraded", "manifold"],
    "HTFA-MAC-0134": ["front guide sealbar", "guide sealbar front", "guide sealbar, front"],
    "HTFA-MAC-0158": ["HTFA POUCH PRESENT", "Block-Sealbar Plate Right", "Sealbar Plate Right", "Seal bar Plate Right", "Block-Sealbar Plate Right", "Block Seal-Bar Plate", "Block-Seal Bar Plate", "Block-Sealbar Plate Right", "pouch present lever"],
    "HTFA-MOL-0015": ["LEAD SCREW PULLEY", "LEAD SCREW PULLY"],
    "HTFA-MOL-0016": ["Pulley", "pully", "Motor Pully"],
    "HTFA-PRT-0002": ["Electrical Label", "Torch Module Electrical Label"],
    "HTFA-SHT-0009": ["HTFA instrument cover", "INSTRUMENT TOP COVER"],
    "HTFA-SHT-0010": ["missing front tab", "Center Tab", "Front Tab"],
    "HTFA-SHT-0011": ["Bracket; PCBA Motor Control", "Bracket", "Motor Control Bracket", "motion control board support"],
    "HTFA-SHT-0049": ["Chassis Base", "instrument chassis"],
	"HTFA-SUB-0025": ["Reservoir"],
    "HTFA-SUB-0031": ["Temp Cal", "Temperature Calibration", "replaced peltier", "Replaced the peltier plate"],
    "HTFA-SUB-0119": ["Manifold upgraded", "manifold"],
    "HTFA-SUB-0120": ["Compressor TB", "Replaced Compressor","Replaced the Compressor", "updated Compressor", "Compressor Tech Bulletin", "Replace the Compressor", "Sub PM", "Subassembly PM", "Installed New Compressor"],
    "LABL-PRT-0025": ["Instrument Reset Label", "reset sticker"],
    "MOTR-STP-0014": ["stepper motor replaced", "Stepper motor replaced", "MOTOR LINEAR STEPPER", "retractor motor", "stepper motor"],
    "OPTO-LEN-0014": ["Optics calibration", "Calibrated the Optic's", "Optical Calibration - Complete", "LENS, L02 DIFFUSEDS"],
    "PCBA-SUB-0803": ["Valve Distribution Board", "VLV DISTRIBUTION ASSY PCBA", "valve distribution pcb"],
    "PCBA-SUB-0836": ["FA THERMOCYCLER", "THERMOCYCLER board", "Thermo board", "Replaced the thermoboard", "Thermal Board"],
    "PCBA-SUB-0838": ["Updated the Camera Board", "Replaced the Camera Board", "Replaced camera board", "Replaced 2.0 camera board"],
    "PCBA-SUB-0839": ["IMAGE MASTER", "master board", "masterboard"],
    "PCBA-SUB-0847": ["Seal Bar Calibration", "Seal Bar Cal", "SB Cal"],
    "PCBA-SUB-0851": ["Status LED", "Panel LED", "Panel LED replace", "Replace Panel LED", "Status LED replaced", "Panel LED replaced", "Panel LED replace", "Replace Panel LED", "Status LED", "Replace the Panel LED"],
    "PCBA-SUB-0854": ["FA BUTTON LED", "BUTTON LED", "LED board"],
	"PCBA-SUB-0856": ["EXCITATION LED"],
    "PCBA-SUB-1201": ["Replaced Motion control Board", "motion control board"],
    "POWR-ENT-0007": ["power entry"],
    "RAPD-PRT-0029": ["ground label", "label, ground"],
    "SENS-GEN-0024": ["FORCE SENSING RESISTOR", "Subassembly PM", "Subassy PM", "Sub PM"],
	"WIRE-HAR-1362": ["camera wire harness"],
    "WIRE-HAR-0206": ["Case Fan"],
    "WIRE-HAR-0242": ["HRNS, LID-LOCKING VLV", "LID-LOCKING VLV", "lid lock valve"],
    "WIRE-HAR-0253": ["INLINE COMPRESSOR", "compressor wire harness"],
	"WIRE-HAR-0258": ["harnesses", "harness"],
    "WIRE-HAR-0263": ["HRNS, BLUE LED", "HRNS BLUE LED"],
	"WIRE-HAR-0233": ["harnesses", "harness"],
	"WIRE-HAR-0244": ["harnesses", "harness"],
	"WIRE-HAR-0256": ["harnesses", "harness"],
	"WIRE-HAR-0258": ["harnesses", "harness"],
	"WIRE-HAR-0261": ["harnesses", "harness"],
    "WIRE-HAR-0560": ["peltier power harness", "HRNS, PELTIER PWR", "peltier power", "power and backplane harnesses"],
    "WIRE-HAR-0554": ["Valve"],
    "WIRE-HAR-0563": ["FA LID SWITCH", "LID SWITCH"],
    "WIRE-HAR-0564": ["INLINE LID SWITCH", "INLINE LID", "INLINE LID harness", "lid switch"],
    "WIRE-HAR-0573": ["HIGH-LOW VALVE", "hi/low valve", "hi-lo valve", "hi/lo valve"],
    "WIRE-HAR-0614": ["LVDS", "LVDS IMAGE BOARD TO CAMERA", "LVDS CAMERA", "Image Master Harness"],
	"WIRE-HAR-0617": ["Bead Beater wire harness"],
    "WIRE-HAR-0699": ["fa hi-lo manifold valve"],
    "WIRE-HAR-0720": ["case fan"],
    "WIRE-HAR-0721": ["BACKPLANE THERMAL CONTROL", "Backplane wire harness", "backplane thermal control", "peltier backplane harness", "backplane harness"],
    "WIRE-HAR-0730": ["Vent Valve", "valve vent reservoir"],
    "WIRE-HAR-0731": ["Peltier Power Harness Bulletin", "Power Harness Bulletin", "Peltier Power Harness Tech Bulletin", "Power Harness Tech Bulletin", "Peltier power harness Replaced", "Replaced Peltier power harness", "htfa peltier power", " Peltier Power Harness", "peltier power", "power and backplane harnesses"],
    "WIRE-HAR-0732": ["Fan PM", "power supply fan"],
    "WIRE-HAR-0733": ["HTFA BEAD BEATER", "Bead beater wire harness"],
    "WIRE-HAR-0736": ["backplane wire harness","Backplane Thermal Control Harness", "back plane harness", "HARNESS, BACKPLANE", "power and backplane harnesses", "data transfer cable", "Backplane Harness"],
    "WIRE-HAR-0739": ["Pouch Front Switch", "Pouch Front"],
    "WIRE-HAR-0741": ["Loader Home Switch", "HTFA Loader Home Switch", "Loader Home", "HTFA home switch", "home switch"],
    "WIRE-HAR-0825": ["HTFA I2C IMAGE MASTER TO THERMO"],
    "WIRE-HAR-0827": ["HTFA I2C IMAGE MASTER TO VALVE"],
    "WIRE-HAR-0742": ["Sealbar Engage", "Sealbar Engaged", "Seal bar Engage", "Seal bar Engaged"],
    "WIRE-HAR-0743": ["Pouch Hooked Switch", "Pouch Hooked"],
    "WIRE-HAR-0763": ["AC Input Harness", "Hi-Pot"],
    "WIRE-HAR-0768": ["PANEL LED TO IMAGE MASTER", "LED TO IMAGE MASTER", "PANEL LED TO IMAGE"],
    "WIRE-HAR-0769": ["IMAGE MASTER", "replaced LVDS Harness"],
    "WIRE-HAR-0770": ["Control/ Power Image Harness", "HTFA CONTROL/POWER IMAGE"],
    "WIRE-HAR-0794": ["seal bar harness"],
    "WIRE-HAR-1317": ["Manifold upgraded", "manifold"],
    "WIRE-HAR-1318": ["Manifold upgraded", "manifold"],
	"WIRE-HAR-1355": ["Seal Bar Harness", "sealbar wire harness"],
    "WIRE-HAR-1354": ["Harness, Thermistor", "Thermistor Harness", "Thermal Sensor"],
	"WIRE-HAR-1356": ["case fan"],
	"WIRE-HAR-1362": ["Harness, Camera", "Camera Harness", "camera wire harness"],
	"WIRE-HAR-1367": ["Harness, Pneumatic Controller", "Pneumatic Controller Harness", "Pneumatic Control Harness", "Peltier Thermistor Harness"],
	"WIRE-HAR-1381": ["peltier thermistors"],
	"WIRE-HAR-1385": ["Panel LED Harness"]

};
const partRequiredQuantities = {
    // ── Quantity = 2 ──────────────────────────────────────────────
    // "XXXX-XXX-XXXX": 2,   // Example paired component
	"FLM1-MAC-0036": 2,
    // ── Quantity = 3 ──────────────────────────────────────────────
    // "XXXX-XXX-XXXX": 3,   // Example triplet set
	"SENS-GEN-0024": 3,
    // ── Quantity = 4 ──────────────────────────────────────────────
    // "XXXX-XXX-XXXX": 4,   // Example quad set
	"HARD-GEN-0136": 4,
    // ─────────────────────────────────────────────────────────────
    // Add your multi-quantity parts above.
    // Any part NOT listed here defaults to an expected qty of 1.
};

/**
 * Parts where quantity legitimately varies — NO validation is performed.
 * Add consumables or any part whose count cannot be predicted.
 */
const variableQuantityParts = new Set([
    // "XXXX-XXX-XXXX",   // Example variable-use consumable
	"FLM1-MAC-0209",
	"HARD-GEN-0125",
	"WIRE-HAR-0554",
	"BFR0000-8840",
    // ─────────────────────────────────────────────────────────────
    // Add your variable-quantity parts above.
]);

/**
 * Parts that can be replaced in any quantity from 1 up to a maximum.
 * Use this for parts where there are N installed on each unit but you
 * may only need to replace some of them (e.g. 4 bumper feet — replace 1-4).
 * Key  : part number (uppercase)
 * Value: maximum allowed quantity
 */
const partMaxQuantities = {
    "HARD-GEN-0652": 2,
	"HARD-FOT-0200": 4,   // Bumper feet — 4 per unit, replace any number
	"FLM1-MAC-0243": 2,
	"FLM1-MAC-0367": 2,
	"BFR0000-8840": 2,
	"BFR0001-6554": 3,
	"FLM1-MAC-0173": 3,
	"WIRE-HAR-1354": 2,
	"HARD-GEN-0093": 2,
	"HARD-GEN-0661": 3,
	"HARD-GEN-0238": 12,
	"HARD-GEN-1244": 16,
	"HARD-GEN-0196": 11,
	"HTFA-MAC-0028": 2,
	"FLM1-MAC-0384": 6,
	"FLM1-MAC-0385": 5,
	"WIRE-HAR-0699": 8,
    // ─────────────────────────────────────────────────────────────
    // Add your max-quantity parts above.
};


// TERM TO PARTS MAPPINGS
// ==================================================
const commonTermToPartsMap = {
    "clamp tech bulletin": ["BFR0000-5241"],
    "molded window bladder tech bulletin": ["BFR0000-4621", "BFR0000-5079", "BFR0000-8840"],
    "bladder tech bulletin": ["BFR0000-4621", "BFR0000-5079", "BFR0000-8840"],
    "mwb tech bulletin": ["BFR0000-4621", "BFR0000-5079", "BFR0000-8840"],
    "mwb bulletin": ["BFR0000-4621", "BFR0000-5079", "BFR0000-8840"],
    "mwb tb": ["BFR0000-4621", "BFR0000-5079", "BFR0000-8840"],
    "plunger block": ["FLM1-GAS-0017", "FLM1-GAS-0018", "FLM1-MAC-0350", "FLM1-MAC-0351", "FLM1-MAC-0383", "FLM1-MAC-0384", "HARD-GEN-0185", "HARD-GEN-0238", "FLM1-MAC-0385"],
    "plunger assembly": ["FLM1-GAS-0018", "FLM1-GAS-0017", "FLM1-MAC-0350", "FLM1-MAC-0351", "FLM1-MAC-0383", "FLM1-MAC-0384", "HARD-GEN-0185", "HARD-GEN-0238", "FLM1-MAC-0385"],
    "plunger assy": ["FLM1-GAS-0018", "FLM1-GAS-0017", "FLM1-MAC-0350", "FLM1-MAC-0351", "FLM1-MAC-0383", "FLM1-MAC-0384", "HARD-GEN-0185", "HARD-GEN-0238", "FLM1-MAC-0385"],
    "plunger": ["FLM1-MAC-0383", "FLM1-MAC-0384", "FLM1-MAC-0385", "HARD-GEN-0238", "FLM1-GAS-0017", "HARD-GEN-0196"],
    " mount": ["HARD-MNT-0004"],
    "light pipe": ["flm1-mac-0324"],
    "comp mount": ["HARD-MNT-0004"],
    "compressor mount": ["HARD-MNT-0004"],
    "compressor foot": ["HARD-MNT-0004"],
    "compressor feet": ["HARD-MNT-0004"],
    "thermo board": ["PCBA-SUB-0836"],
    "seal bar cal": ["FLM1-SUB-0078"],
    "replaced seal bar": ["FLM1-SUB-0078"],
    "camera board": ["PCBA-SUB-0838"],
    "excitation led": ["PCBA-SUB-0856", "flm1-mod-0023", "OPTO-LEN-0014"],
    "lvds cable": ["WIRE-HAR-0614"],
    "led filter": ["OPTO-FIL-0124"],
    "urethane": ["flm1-gas-0015", "FAST-MOD-0004"],
    "hard seal sheet": ["flm1-gas-0015"],
    "diffuser": ["OPTO-LEN-0014"],
    "backing plate": ["flm1-mac-0021", "SENS-GEN-0024", "HTFA-GAS-0006"],
    "plunger spring": ["HARD-GEN-0136"]
};

const torchSpecificTermToPartsMap = {
    ...commonTermToPartsMap,
    "compressor bulletin": ["HTFA-SUB-0120"],
    "compressor tech bulletin": ["HTFA-SUB-0120"],
    "compressor tb": ["HTFA-SUB-0120"],
    "plunger pin": ["HTFA-MAC-0029"],
    "center tab": ["HTFA-SHT-0010"],
    "front tab": ["HTFA-SHT-0010"],
    "replaced fa panel led": ["PCBA-SUB-0851"],
    "replace the panel led": ["PCBA-SUB-0851"],
    "panel led": ["PCBA-SUB-0851"],
    "status led": ["PCBA-SUB-0851"],
    "replace the front plate": ["HTFA-MAC-0043", "LABL-PRT-0025"],
    "peltier power harness bulletin": ["WIRE-HAR-0731"],
    "replace the peltier": ["HTFA-SUB-0031"],
    "backplane thermal control harness": ["WIRE-HAR-0721"],
    "replaced htfa motion control to switches": ["WIRE-HAR-0751"],
    "replaced htfa loader home switch": ["WIRE-HAR-0741"],
    "replace the loader home switch": ["WIRE-HAR-0741"],
    "replace the pouch front switch": ["WIRE-HAR-0739"],
    "pouch front switch": ["WIRE-HAR-0739"],
    "replace edge load plate": ["HTFA-MAC-0016"],
    "replace the edge load plate": ["HTFA-MAC-0016"],
    "replaced lead screw pulley": ["HTFA-MOL-0015"],
    "replaced motor stepper": ["MOTR-STP-0124"],
    "motor stepper replaced": ["MOTR-STP-0124"],
    "seal bar actuator": ["HTFA-MAC-0028", "Plunger-Sealbar Actuation", "htfa sealbar actuation plate sub", "HTFA-MAC-0023"],
    "subassembly pm": ["HTFA-GAS-0006", "FLM1-SUB-0006", "HTFA-SUB-0120", "FLM1-SUB-0002", "FLM1-MAC-0021", "SENS-GEN-0024"],
    "valve control harness": ["WIRE-HAR-1318"],
    "replaced edge load pulley": ["HTFA-MOL-0016"]
};

const pmTermToPartsMap = {
    // "fan pm": ["FANS-CVR-0007", "WIRE-HAR-0611"],
    "manifold pm": ["FLM1-SUB-0044"]
	// "manifold pm": ["FLM1-SUB-0044", "HARD-GEN-0136", "FLM1-GAS-0015"],
/*     "sub pm": ["FLM1-SUB-0018", "FLM1-SUB-0006", "FLM1-GAS-0013", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"],
    "subassembly pm": ["FLM1-SUB-0018", "FLM1-SUB-0006", "FLM1-GAS-0013", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"],
    "subassy pm": ["FLM1-SUB-0018", "FLM1-SUB-0006", "FLM1-GAS-0013", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"],
    "sub assy pm": ["FLM1-SUB-0018", "FLM1-SUB-0006", "FLM1-GAS-0013", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"] */
};

const torchPmTermToPartsMap = {
    "fan pm": ["WIRE-HAR-0732"],
    "manifold pm": ["HARD-GEN-0136", "BFR0000-4621"],
    "subassembly pm": ["HTFA-SUB-0120", "FLM1-SUB-0006", "HTFA-GAS-0006", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"],
    "subassy pm": ["HTFA-SUB-0120", "FLM1-SUB-0006", "HTFA-GAS-0006", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"],
    "sub assy pm": ["HTFA-SUB-0120", "FLM1-SUB-0006", "HTFA-GAS-0006", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"],
    "sub pm": ["HTFA-SUB-0120", "FLM1-SUB-0006", "HTFA-GAS-0006", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"],
    "valve control wire harness tb": ["WIRE-HAR-0722", "WIRE-HAR-0723", "WIRE-HAR-0724"],
    "seal bar update": ["FLM1-SUB-0078"],
    "actuator block tb": ["BFR0000-2437", "BFR0000-2438", "BFR0001-0769", "BFR0001-0768", "BFR0000-5269", "HTFA-SUB-0032", "HTFA-MOD-0023"],
    "3 piece gasket tb": ["HTFA-MOD-0038", "HTFA-MAC-0124", "HTFA-MOD-0037"],
    "peltier power harness tb": ["WIRE-HAR-0731"],
    "clear sheet clamp tb": ["BFR0000-5241"],
    "compressor tb": ["HTFA-SUB-0120"],
    "molded window bladder tb": ["BFR0000-8840", "BFR0000-4621", "BFR0000-5079"],
	"molded window bladder tech bulletin": ["BFR0000-8840", "BFR0000-4621", "BFR0000-5079"],
    "mwb tb": ["BFR0000-8840", "BFR0000-4621", "BFR0000-5079"]
};

// SPOTFIRE SPECIFIC MAPPINGS
// ==================================================
const spotfireSpecificTermToPartsMap = {
    ...commonTermToPartsMap,
    // Add SpotFire-specific overrides here
    // For example, if SpotFire uses different parts for the same action:
    // "some action": ["SPOTFIRE-PART-NUMBER"],
};

const spotfirePmTermToPartsMap = {
    "fan pm": ["FANS-CVR-0007", "WIRE-HAR-0611"],
    "manifold pm": ["FLM1-SUB-0044", "HARD-GEN-0136", "FLM1-GAS-0015"],
    "sub pm": ["FLM1-SUB-0018", "FLM1-SUB-0006", "FLM1-GAS-0013", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"],
    "subassembly pm": ["FLM1-SUB-0018", "FLM1-SUB-0006", "FLM1-GAS-0013", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"],
    "subassy pm": ["FLM1-SUB-0018", "FLM1-SUB-0006", "FLM1-GAS-0013", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"],
    "sub assy pm": ["FLM1-SUB-0018", "FLM1-SUB-0006", "FLM1-GAS-0013", "FLM1-MAC-0021", "SENS-GEN-0024", "FLM1-SUB-0002"]
};

// UTILITY FUNCTIONS
// ==================================================

/**
 * Clears the missing parts container
 */
function clearMissingParts() {
    const missingPartsContainer = document.getElementById(MISSING_PARTS_CONTAINER_ID);
    if (missingPartsContainer) {
        missingPartsContainer.innerHTML = "";
        console.log("Missing parts container cleared");
    }
}

/**
 * Handles button click events with active state management
 */
function handleButtonClick(button) {
    console.log("Button clicked:", button.id);
    
    if (lastClickedButton) {
        lastClickedButton.classList.remove('active');
    }
    
    button.classList.add('active');
    lastClickedButton = button;
}

/**
 * Adjusts the main element margin based on header and nav heights
 */
function adjustMainMarginTop() {
    const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
    const navHeight = document.querySelector('.nav')?.offsetHeight || 0;
    const totalHeight = headerHeight + navHeight;
    
    const mainElement = document.querySelector('.main');
    if (mainElement) {
        mainElement.style.marginTop = totalHeight + 'px';
    }
}

/**
 * Escapes special characters for regex
 */
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\    "replaced lead sc');
}

/**
 * Inserts line breaks before "PC-" occurrences (except the first)
 */
function insertLineBreaksBeforePC(text) {
    let pcCounter = 0;
    return text.replace(/(pc-)/gi, (match) => {
        pcCounter++;
        return pcCounter > 1 ? '<br>' + match : match;
    });
}

/**
 * Updates output text elements with current input values
 */
function updateOutputText() {
    const partsConsumedText = document.getElementById(PARTS_ID)?.value || "";
    const actionsPerformedText = document.getElementById(ACTIONS_ID)?.value || "";

    const outputParts = document.getElementById(OUTPUT_PARTS_ID);
    const outputActions = document.getElementById(OUTPUT_ACTIONS_ID);
    
    if (outputParts) outputParts.innerHTML = partsConsumedText;
    if (outputActions) outputActions.innerHTML = actionsPerformedText;
}

/**
 * Scrolls to top and applies highlighting function
 */
function scrollToTopAndHighlight(highlightFunction) {
    window.scrollTo(0, 0);
    console.log("Scrolled to top");

    const outputParts = document.getElementById(OUTPUT_PARTS_ID);
    const outputActions = document.getElementById(OUTPUT_ACTIONS_ID);
    
    if (outputParts) outputParts.scrollTop = 0;
    if (outputActions) outputActions.scrollTop = 0;

    if (typeof highlightFunction === "function") {
        highlightFunction();
    }
}

/**
 * Finds common words between two text strings
 */
function findCommonWords(text1, text2) {
    const words1 = text1.toLowerCase().match(/\b[a-zA-Z]+\b/g) || [];
    const words2 = text2.toLowerCase().match(/\b[a-zA-Z]+\b/g) || [];
    return words1.filter(word => words2.includes(word));
}

// HIGHLIGHTING FUNCTIONS
// ==================================================

/**
 * General function to highlight terms in both parts and actions
 */
function highlightTerms(partsId, actionsId, regex, highlightClass, highlightColor = null) {
    let partsText = document.getElementById(partsId)?.value || "";
    let actionsText = document.getElementById(actionsId)?.value || "";

    // Insert line breaks after PC- instances (except first)
    let pcCounter = 0;
    partsText = partsText.replace(/PC-/g, (match) => {
        pcCounter++;
        return pcCounter > 1 ? '<br>' + match : match;
    });

    const outputParts = document.getElementById(OUTPUT_PARTS_ID);
    const outputActions = document.getElementById(OUTPUT_ACTIONS_ID);

    if (outputParts && outputActions) {
        const styleAttribute = highlightColor ? `style="background-color: ${highlightColor};"` : "";
        const highlightedParts = partsText.replace(regex, match => 
            `<span class="${highlightClass}" ${styleAttribute}>${match}</span>`);
        const highlightedActions = actionsText.replace(regex, match => 
            `<span class="${highlightClass}" ${styleAttribute}>${match}</span>`);

        outputParts.innerHTML = highlightedParts;
        outputActions.innerHTML = highlightedActions;
    }
}

/**
 * Highlights a specific term in the actions text
 */
function highlightTermInActions(term, actionsText, className) {
    const regex = new RegExp(escapeRegExp(term), "gi");
    return actionsText.replace(regex, match => `<span class="${className}">${match}</span>`);
}

/**
 * Highlights a specific part in the parts text
 */
function highlightPartInParts(part, partsText, className) {
    const regex = new RegExp(escapeRegExp(part), "gi");
    return partsText.replace(regex, match => `<span class="${className}">${match}</span>`);
}

/**
 * Highlights specific text in an element
 */
function highlightText(elementId, text, className) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const innerHTML = element.innerHTML;
    const regex = new RegExp(escapeRegExp(text), "gi");
    element.innerHTML = innerHTML.replace(regex, match => 
        `<span class="${className}">${match}</span>`);
}

// SPECIFIC HIGHLIGHTING FUNCTIONS
// ==================================================

/**
 * Highlights required protection sheets and bladders
 */
function highlightRequired() {
    const regex = /Bladder Protection Sheet|Wrap Around Bladder Protection Sheet|FLM1-GAS-0003|HTFA-GAS-0001/gi;
    highlightTerms(PARTS_ID, ACTIONS_ID, regex, HIGHLIGHT_CLASSES.BLUE);
    console.log("Required items highlighting complete");
}

/**
 * Highlights common words between parts and actions
 */
function highlightCommonWords() {
    const partsConsumedText = document.getElementById(PARTS_ID)?.value || "";
    const actionsPerformedText = document.getElementById(ACTIONS_ID)?.value || "";
    const commonWords = findCommonWords(partsConsumedText, actionsPerformedText);
    
    // Exclude short words and words with numbers
    const filteredCommonWords = commonWords.filter(word => 
        !/(\b(\w{1,2})\b(\s|$))/g.test(word) && !/\b(?:\d+\w*|\w*\d+)\b/.test(word));

    if (filteredCommonWords.length > 0) {
        highlightTerms(PARTS_ID, ACTIONS_ID, 
            new RegExp(filteredCommonWords.join("|"), "gi"), HIGHLIGHT_CLASSES.GOLD);
    }
}

/**
 * Highlights "Replaced" occurrences
 */
function highlightReplaced() {
    const regex = /Replaced/gi;
    highlightTerms(PARTS_ID, ACTIONS_ID, regex, HIGHLIGHT_CLASSES.BLUE);
    console.log("Replaced highlighting complete");
}

/**
 * Highlights calibration-related terms
 */
function highlightCal() {
    const regex = /Pressure Calibration|Seal Bar Calibration|Temperature Calibration|Optic's Calibration|Optics Cal|Optical Calibration|Calibrated|Calibrate| Cal|DX-TCO-129481|DX-TCO-148296|dx-tco-142575|TCO-142575|fct|TCO|DX-TCO-153468/gi;
    highlightTerms(PARTS_ID, ACTIONS_ID, regex, HIGHLIGHT_CLASSES.RED);
}

/**
 * Highlights bead beater related terms
 */
function highlightBB() {
    const regex = /Bead Beater/gi;
    highlightTerms(PARTS_ID, ACTIONS_ID, regex, HIGHLIGHT_CLASSES.BLUE);
}

/**
 * Highlights switch related terms
 */
function highlightSwitch() {
    const regex = /Switch/gi;
    highlightTerms(PARTS_ID, ACTIONS_ID, regex, HIGHLIGHT_CLASSES.GREEN);
}

/**
 * Highlights specific subassembly part numbers and checks for HiPot test requirements
 */
function highlightSubAssy() {
    // Highlight subassembly part numbers
    const regex = /HTFA-SUB-0119|FLM1-SUB-0005|FLM2-SUB-0081/gi;
    highlightTerms(PARTS_ID, ACTIONS_ID, regex, HIGHLIGHT_CLASSES.GREEN);
    
    // Check for HiPot test requirements
    const partsConsumedText = document.getElementById(PARTS_ID)?.value.toLowerCase() || "";
    let hiPotOutput = "";
    let hasHiPotParts = false;
    const foundHiPotParts = [];
    
    // Check each HiPot required part
    Object.keys(hiPotRequiredParts).forEach(part => {
        const partLower = part.toLowerCase();
        
        if (partsConsumedText.includes(partLower)) {
            hasHiPotParts = true;
            const partInfo = hiPotRequiredParts[part];
            foundHiPotParts.push({
                partNumber: part,
                description: partInfo.description,
                testVoltage: partInfo.testVoltage
            });
            
            // Also highlight the HiPot part in the output
            const outputParts = document.getElementById(OUTPUT_PARTS_ID);
            if (outputParts) {
                const partRegex = new RegExp(`\\b${escapeRegExp(part)}\\b`, "gi");
                outputParts.innerHTML = outputParts.innerHTML.replace(partRegex, match => 
                    `<span style="background-color: #FFE082; border: 2px solid #FF6B00; padding: 2px; font-weight: bold;" title="⚡ HI-POT TEST REQUIRED">${match}</span>`
                );
            }
        }
    });
    
    // Generate warning output if HiPot parts were found
    if (hasHiPotParts) {
        hiPotOutput += '<div style="border: 3px solid #FF6B00; padding: 15px; background-color: #FFF3E0; margin: 10px 0; border-radius: 5px;">';
        hiPotOutput += '<strong style="color: #FF6B00; font-size: 18px;">⚡ SAFETY NOTICE: HI-POT TEST REQUIRED ⚡</strong><br><br>';
        
        foundHiPotParts.forEach(partInfo => {
            hiPotOutput += `<span style="color: #E65100;"><strong>Part: ${partInfo.partNumber.toUpperCase()}</strong></span><br>`;
            hiPotOutput += `&nbsp;&nbsp;&nbsp;→ Component: ${partInfo.description}<br>`;
            hiPotOutput += `&nbsp;&nbsp;&nbsp;→ Test Requirement: ${partInfo.testVoltage}<br>`;
            hiPotOutput += `&nbsp;&nbsp;&nbsp;→ <strong style="color: #D84315;">MUST perform Hi-Pot test before unit completion</strong><br><br>`;
        });
        
        hiPotOutput += '<span style="color: #BF360C; font-weight: bold;">⚠️ CRITICAL: Verify Hi-Pot test completion before releasing unit to customer</span><br>';
        hiPotOutput += '</div>';
        
        // Add HiPot output to missing parts container
        const missingContainer = document.getElementById(MISSING_PARTS_CONTAINER_ID);
        if (missingContainer) {
            const currentContent = missingContainer.innerHTML;
            missingContainer.innerHTML = currentContent + hiPotOutput;
        }
        
        console.log("HiPot test required - warning displayed");
    }
}

/**
 * Highlights duplicate part numbers
 */
function highlightDuplications() {
    let partsText = document.getElementById(PARTS_ID)?.value || "";
    
    const regexPattern = /\b([A-Z]{4}\d{4}-\d{4}|\w{4}-\w{3}-\w{4})\b/g;
    const partsArray = partsText.match(regexPattern);
    
    if (!partsArray) return;

    // Count occurrences of each part
    const partsMap = partsArray.reduce((acc, part) => {
        acc[part] = (acc[part] || 0) + 1;
        return acc;
    }, {});

    // Find duplications
    const duplications = Object.keys(partsMap).filter(part => partsMap[part] > 1);

    // Highlight duplications
    if (duplications.length > 0) {
        duplications.forEach(dupPart => {
            const dupRegex = new RegExp(`\\b${escapeRegExp(dupPart)}\\b`, "g");
            partsText = partsText.replace(dupRegex, match => 
                `<span class="${HIGHLIGHT_CLASSES.DUPLICATION}">${match}</span>`);
        });
    }

    // Insert line breaks and update output
    partsText = insertLineBreaksBeforePC(partsText);
    const outputParts = document.getElementById(OUTPUT_PARTS_ID);
    if (outputParts) {
        outputParts.innerHTML = partsText;
    }
}

// MAIN PROCESSING FUNCTIONS
// ==================================================

/**
 * Processes parts to actions mapping with highlighting
 */
function PartsToActions() {
    console.log("PartsToActions function called");
    
    let partsText = document.getElementById(PARTS_ID)?.value || "";
    let actionsText = document.getElementById(ACTIONS_ID)?.value || "";

    // Handle line breaks for PC-
    partsText = partsText.replace(/PC-/g, "\nPC-");

    // Set initial text for output elements
    const outputParts = document.getElementById(OUTPUT_PARTS_ID);
    const outputActions = document.getElementById(OUTPUT_ACTIONS_ID);
    
    if (outputParts) outputParts.innerText = partsText;
    if (outputActions) outputActions.innerText = actionsText;

    // Convert to lowercase for comparison
    const lowerCasePartsText = partsText.toLowerCase();
    const lowerCaseActionsText = actionsText.toLowerCase();

    let colorIndex = 0;

    for (const [key, actions] of Object.entries(partsActionsMapping)) {
        const lowerCaseKey = key.toLowerCase();
        
        if (lowerCasePartsText.includes(lowerCaseKey)) {
            let actionFound = false;

            actions.forEach(action => {
                const lowerCaseAction = action.toLowerCase();
                if (lowerCaseActionsText.includes(lowerCaseAction)) {
                    actionFound = true;
                    highlightText(OUTPUT_ACTIONS_ID, action, HIGHLIGHT_COLORS[colorIndex]);
                }
            });

            if (actionFound) {
                highlightText(OUTPUT_PARTS_ID, key, HIGHLIGHT_COLORS[colorIndex]);
                colorIndex = (colorIndex + 1) % HIGHLIGHT_COLORS.length;
            } else {
                highlightText(OUTPUT_PARTS_ID, key, HIGHLIGHT_CLASSES.RED);
            }
        }
    }

    // Highlight the word "Replaced" in light blue
    highlightText(OUTPUT_ACTIONS_ID, "Replaced", HIGHLIGHT_CLASSES.LIGHT_BLUE);
    
    // Check for HiPot test requirements
    let hiPotOutput = "";
    let hasHiPotParts = false;
    const foundHiPotParts = [];
    
    Object.keys(hiPotRequiredParts).forEach(part => {
        const partLower = part.toLowerCase();
        
        if (lowerCasePartsText.includes(partLower)) {
            hasHiPotParts = true;
            const partInfo = hiPotRequiredParts[part];
            foundHiPotParts.push({
                partNumber: part,
                description: partInfo.description,
                testVoltage: partInfo.testVoltage
            });
            
            // Highlight the HiPot part in the output
            if (outputParts) {
                const partRegex = new RegExp(`\\b${escapeRegExp(part)}\\b`, "gi");
                outputParts.innerHTML = outputParts.innerHTML.replace(partRegex, match => 
                    `<span style="background-color: #FFE082; border: 2px solid #FF6B00; padding: 2px; font-weight: bold;" title="⚡ HI-POT TEST REQUIRED">${match}</span>`
                );
            }
        }
    });
    
    // Generate warning output if HiPot parts were found
    if (hasHiPotParts) {
        hiPotOutput += '<div style="border: 3px solid #FF6B00; padding: 15px; background-color: #FFF3E0; margin: 10px 0; border-radius: 5px;">';
        hiPotOutput += '<strong style="color: #FF6B00; font-size: 18px;">⚡ SAFETY NOTICE: HI-POT TEST REQUIRED ⚡</strong><br><br>';
        
        foundHiPotParts.forEach(partInfo => {
            hiPotOutput += `<span style="color: #E65100;"><strong>Part: ${partInfo.partNumber.toUpperCase()}</strong></span><br>`;
            hiPotOutput += `&nbsp;&nbsp;&nbsp;→ Component: ${partInfo.description}<br>`;
            hiPotOutput += `&nbsp;&nbsp;&nbsp;→ Test Requirement: ${partInfo.testVoltage}<br>`;
            hiPotOutput += `&nbsp;&nbsp;&nbsp;→ <strong style="color: #D84315;">MUST perform Hi-Pot test before unit completion</strong><br><br>`;
        });
        
        hiPotOutput += '<span style="color: #BF360C; font-weight: bold;">⚠️ CRITICAL: Verify Hi-Pot test completion before releasing unit to customer</span><br>';
        hiPotOutput += '</div>';
        
        // Add HiPot output to missing parts container
        const missingContainer = document.getElementById(MISSING_PARTS_CONTAINER_ID);
        if (missingContainer) {
            const currentContent = missingContainer.innerHTML;
            missingContainer.innerHTML = currentContent + hiPotOutput;
        }
        
        console.log("HiPot test required - warning displayed in PartsToActions");
    }
    
    console.log("PartsToActions function complete");
}

/**
 * Checks for redundant parts consumption (parent-child relationships)
 */
function checkParentChildRedundancy() {
    const partsText = document.getElementById(PARTS_ID)?.value.toLowerCase() || "";
    let redundancyOutput = "";
    let hasRedundancies = false;
    
    Object.keys(parentChildPartsMapping).forEach(parentPart => {
        const parentPartLower = parentPart.toLowerCase();
        
        if (partsText.includes(parentPartLower)) {
            const mapping = parentChildPartsMapping[parentPart];
            const consumedChildParts = mapping.childParts.filter(childPart => 
                partsText.includes(childPart.toLowerCase()));
            
            if (consumedChildParts.length > 0) {
                hasRedundancies = true;
                redundancyOutput += `<span class="redText"><strong>⚠️ REDUNDANCY ERROR:</strong> ${parentPart.toUpperCase()} was consumed but also found individual child parts: <strong>${consumedChildParts.join(", ").toUpperCase()}</strong><br>`;
                redundancyOutput += `&nbsp;&nbsp;&nbsp;→ Action Required: Remove child parts from consumption and scrap them separately<br>`;
                redundancyOutput += `&nbsp;&nbsp;&nbsp;→ Reason: ${mapping.description}</span><br><br>`;
            }
        }
    });
    
    // Add redundancy output to missing parts container with prominent styling
    const missingContainer = document.getElementById(MISSING_PARTS_CONTAINER_ID);
    if (missingContainer && redundancyOutput) {
        const currentContent = missingContainer.innerHTML;
        const redundancyHeader = hasRedundancies ? 
            '<div style="border: 2px solid red; padding: 10px; background-color: #ffe6e6; margin: 10px 0;"><strong style="color: red; font-size: 16px;">🚨 CRITICAL: PART REDUNDANCY DETECTED 🚨</strong><br>' :
            '<br><strong>Redundancy Checks:</strong><br>';
        const redundancyFooter = hasRedundancies ? '</div>' : '';
        
        missingContainer.innerHTML = currentContent + redundancyHeader + redundancyOutput + redundancyFooter;
    }
    
    return redundancyOutput;
}

/**
 * Highlights redundant parts in the parts text with special styling
 */
function highlightRedundantPartsInText(inputText = null) {
    let partsText = inputText || document.getElementById(PARTS_ID)?.value || "";
    
    Object.keys(parentChildPartsMapping).forEach(parentPart => {
        const parentPartLower = parentPart.toLowerCase();
        
        if (partsText.toLowerCase().includes(parentPartLower)) {
            const mapping = parentChildPartsMapping[parentPart];
            
            // Check if children are also present
            const consumedChildParts = mapping.childParts.filter(childPart => 
                partsText.toLowerCase().includes(childPart.toLowerCase()));
            
            if (consumedChildParts.length > 0) {
                // Only highlight as redundant if there are child parts also consumed
                
                // Highlight parent part with orange/warning color (but keep any existing green if it was completing a PM)
                const parentRegex = new RegExp(`(<span[^>]*class="[^"]*Highlightgreen[^"]*"[^>]*>)?\\b(${escapeRegExp(parentPart)})\\b(</span>)?`, "gi");
                partsText = partsText.replace(parentRegex, (match, openTag, partText, closeTag) => {
                    if (openTag && closeTag) {
                        // Already highlighted green (PM completion), add redundancy warning as additional styling
                        return `<span class="Highlightgreen" style="border: 2px solid orange; box-shadow: 0 0 5px orange;" title="PM COMPLETE but REDUNDANCY: This parent part includes child parts that are also consumed">${partText}</span>`;
                    } else {
                        // Not highlighted for PM, just redundancy warning
                        return `<span class="Highlightorange" style="border: 2px solid red; font-weight: bold;" title="REDUNDANCY: This parent part includes child parts that are also consumed">${partText}</span>`;
                    }
                });
                
                // Highlight child parts with red (error) - these should be removed
                consumedChildParts.forEach(childPart => {
                    const childRegex = new RegExp(`(<span[^>]*class="[^"]*Highlightgreen[^"]*"[^>]*>)?\\b(${escapeRegExp(childPart)})\\b(</span>)?`, "gi");
                    partsText = partsText.replace(childRegex, (match, openTag, partText, closeTag) => {
                        // Always highlight redundant child parts in red with error styling
                        return `<span class="${HIGHLIGHT_CLASSES.RED}" style="border: 2px solid red; font-weight: bold; text-decoration: line-through;" title="REDUNDANCY ERROR: This child part is included in ${parentPart} - REMOVE from consumption and scrap separately">${partText}</span>`;
                    });
                });
            }
        }
    });
    
    return partsText;
}

/**
 * Generic function to process actions to parts mapping
 */
function processActionsToPartsMapping(termToPartsMap, clearMissing = true) {
    if (clearMissing) {
        missingPartsOutput = "";
    }
    
    let partsText = document.getElementById(PARTS_ID)?.value.toLowerCase() || "";
    let actionsText = document.getElementById(ACTIONS_ID)?.value.toLowerCase() || "";
    let outputPartsText = document.getElementById(PARTS_ID)?.value || "";

    Object.keys(termToPartsMap).forEach(term => {
        if (actionsText.includes(term.toLowerCase())) {
            const missingParts = [];
            const satisfiedParts = [];
            
            // Check each required part to see if it's satisfied by itself or a parent
            termToPartsMap[term].forEach(part => {
                const partCheck = isPartSatisfiedByParentOrSelf(part, partsText);
                
                if (partCheck.satisfied) {
                    satisfiedParts.push({
                        part: part,
                        satisfiedBy: partCheck.satisfiedBy,
                        isParent: partCheck.isParent
                    });
                } else {
                    missingParts.push(part);
                }
            });

            // Add missing parts to output
            if (missingParts.length > 0) {
                missingPartsOutput += `<span class="redText">${term} did not consume ${missingParts.join(", ")}</span><br>`;
            }

            // Highlight the term in actions (green if all satisfied, red if missing parts)
            actionsText = highlightTermInActions(term, actionsText, 
                missingParts.length === 0 ? HIGHLIGHT_CLASSES.GREEN : HIGHLIGHT_CLASSES.RED);

            // First, highlight parts that satisfy PM requirements (GREEN for completion)
            termToPartsMap[term].forEach(part => {
                const partCheck = isPartSatisfiedByParentOrSelf(part, partsText);
                
                if (partCheck.satisfied) {
                    // Highlight the actual part that satisfied the requirement in GREEN
                    outputPartsText = highlightPartInParts(partCheck.satisfiedBy, outputPartsText, HIGHLIGHT_CLASSES.GREEN);
                } else {
                    // Part is missing, highlight in red if present (shouldn't happen, but safety check)
                    outputPartsText = highlightPartInParts(part, outputPartsText, HIGHLIGHT_CLASSES.RED);
                }
            });
        }
    });

    // SECOND PASS: Apply redundancy highlighting (this will override green with warning colors for redundant parts)
    outputPartsText = highlightRedundantPartsInText(outputPartsText);
    
    // Insert line breaks before "PC-", except the first instance
    outputPartsText = insertLineBreaksBeforePC(outputPartsText);
    
    const outputParts = document.getElementById(OUTPUT_PARTS_ID);
    const outputActions = document.getElementById(OUTPUT_ACTIONS_ID);
    const missingContainer = document.getElementById(MISSING_PARTS_CONTAINER_ID);
    
    if (outputParts) outputParts.innerHTML = outputPartsText;
    if (outputActions) outputActions.innerHTML = actionsText;
    if (missingContainer) missingContainer.innerHTML = missingPartsOutput;
    
    // Check for parent-child redundancies
    checkParentChildRedundancy();
    
    // Check for HiPot test requirements
    let hiPotOutput = "";
    let hasHiPotParts = false;
    const foundHiPotParts = [];
    
    Object.keys(hiPotRequiredParts).forEach(part => {
        const partLower = part.toLowerCase();
        
        if (partsText.includes(partLower)) {
            hasHiPotParts = true;
            const partInfo = hiPotRequiredParts[part];
            foundHiPotParts.push({
                partNumber: part,
                description: partInfo.description,
                testVoltage: partInfo.testVoltage
            });
            
            // Highlight the HiPot part in the output
            if (outputParts) {
                const partRegex = new RegExp(`\\b${escapeRegExp(part)}\\b`, "gi");
                outputParts.innerHTML = outputParts.innerHTML.replace(partRegex, match => 
                    `<span style="background-color: #FFE082; border: 2px solid #FF6B00; padding: 2px; font-weight: bold;" title="⚡ HI-POT TEST REQUIRED">${match}</span>`
                );
            }
        }
    });
    
    // Generate warning output if HiPot parts were found
    if (hasHiPotParts) {
        hiPotOutput += '<div style="border: 3px solid #FF6B00; padding: 15px; background-color: #FFF3E0; margin: 10px 0; border-radius: 5px;">';
        hiPotOutput += '<strong style="color: #FF6B00; font-size: 18px;">⚡ SAFETY NOTICE: HI-POT TEST REQUIRED ⚡</strong><br><br>';
        
        foundHiPotParts.forEach(partInfo => {
            hiPotOutput += `<span style="color: #E65100;"><strong>Part: ${partInfo.partNumber.toUpperCase()}</strong></span><br>`;
            hiPotOutput += `&nbsp;&nbsp;&nbsp;→ Component: ${partInfo.description}<br>`;
            hiPotOutput += `&nbsp;&nbsp;&nbsp;→ Test Requirement: ${partInfo.testVoltage}<br>`;
            hiPotOutput += `&nbsp;&nbsp;&nbsp;→ <strong style="color: #D84315;">MUST perform Hi-Pot test before unit completion</strong><br><br>`;
        });
        
        hiPotOutput += '<span style="color: #BF360C; font-weight: bold;">⚠️ CRITICAL: Verify Hi-Pot test completion before releasing unit to customer</span><br>';
        hiPotOutput += '</div>';
        
        // Add HiPot output to missing parts container
        if (missingContainer) {
            const currentContent = missingContainer.innerHTML;
            missingContainer.innerHTML = currentContent + hiPotOutput;
        }
        
        console.log("HiPot test required - warning displayed in parts-to-actions");
    }
}

/**
 * 2.0 Actions to Parts Search
 */
function actionToPartsSearch2() {
    processActionsToPartsMapping(commonTermToPartsMap);
}

/**
 * Torch Actions to Parts Search
 */
function actionToPartsSearchT() {
    processActionsToPartsMapping(torchSpecificTermToPartsMap);
}

/**
 * Spotfire Actions to Parts Search
 */
function actionToPartsSearchSF() {
    // Using common mapping for SpotFire (same as 2.0)
    processActionsToPartsMapping(commonTermToPartsMap);
}

/**
 * All PMs for 2.0 systems
 */
function allPMs2() {
    processActionsToPartsMapping(pmTermToPartsMap);
}

/**
 * All PMs for Torch systems
 */
/* function allPMsT() {
    processActionsToPartsMapping(torchPmTermToPartsMap);
}
 */
/**
 * Standalone function to check for redundant parts only
 */
function highlightRedundantParts() {
    let partsText = document.getElementById(PARTS_ID)?.value || "";
    
    // Apply redundancy highlighting
    partsText = highlightRedundantPartsInText();
    
    // Insert line breaks for PC- formatting
    partsText = insertLineBreaksBeforePC(partsText);
    
    // Update the output
    const outputParts = document.getElementById(OUTPUT_PARTS_ID);
    if (outputParts) {
        outputParts.innerHTML = partsText;
    }
    
    // Clear and run redundancy check
    const missingContainer = document.getElementById(MISSING_PARTS_CONTAINER_ID);
    if (missingContainer) {
        missingContainer.innerHTML = "";
    }
    
    checkParentChildRedundancy();
    console.log("Redundant parts check complete");
}

/**
 * Parses part entries and their quantities from both supported text formats.
 *
 * ── Format 1  (new, multi-line block) ────────────────────────────────────────
 *   PC-1359463
 *   FA PANEL LED ESD
 *   PCBA-SUB-0851
 *   1916250516:7565492
 *   1.00
 *   Select Item 3
 *
 *   Rule: quantity is the line immediately before "Select Item N";
 *         the part number is found by scanning back up to 5 lines for a
 *         string that matches a known part-number pattern.
 *
 * ── Format 2  (older, inline keyword) ────────────────────────────────────────
 *   Part Used FLM1-SUB-0002 Lot/Serial Number 2097907A:8268657 Quantity 1 Unit Of Measure
 *
 * @param  {string} text - Raw text from the Parts Consumed textarea.
 * @returns {Array<{partNumber:string, quantity:number, format:number}>}
 */
// Part number pattern helpers — module scope so highlightDuplications can use them too.
// 3-segment  →  PCBA-SUB-0851 | FLM1-MAC-0021 | WIRE-HAR-0563
// 2-segment  →  BFR0000-2293  | BFS0000-3092
// Deliberately excludes work-order numbers like PC-1359463 (7-digit suffix).
const _threeSegment = /^[A-Z0-9]{2,8}-[A-Z]{2,4}\d*-\d{3,5}$/i;
const _twoSegment   = /^[A-Z]{2,4}\d{4}-\d{3,5}$/i;

function isPartNumber(str) {
    return _threeSegment.test(str) || _twoSegment.test(str);
}

function parsePartEntries(text) {
    const entries = [];

    // ── Format 2: scan for inline keyword blocks ──────────────────────────────
    const fmt2 = /Part Used\s+(\S+)\s+Lot\/Serial Number\s+\S+\s+Quantity\s+(\d+(?:\.\d+)?)\s+Unit Of Measure/gi;
    let m;
    while ((m = fmt2.exec(text)) !== null) {
        const partNum = m[1].toUpperCase();
        const qty     = parseFloat(m[2]);
        if (isPartNumber(partNum) && !isNaN(qty)) {
            entries.push({ partNumber: partNum, quantity: qty, format: 2 });
        }
    }

    // ── Format 1: scan lines for "Select Item N" as block terminators ─────────
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
        if (!/^Select Item\s+\d+$/i.test(lines[i].trim())) continue;
        if (i < 1) continue;

        // The line immediately before "Select Item" is the quantity.
        const qty = parseFloat(lines[i - 1].trim());
        if (isNaN(qty)) continue;

        // Walk back up to 5 lines to find the part number.
        for (let j = i - 2; j >= Math.max(0, i - 5); j--) {
            const candidate = lines[j].trim();
            if (isPartNumber(candidate)) {
                entries.push({ partNumber: candidate.toUpperCase(), quantity: qty, format: 1 });
                break;
            }
        }
    }

    return entries;
}


/**
 * Detects duplicate part entries and validates quantities.
 *
 * Quantity rules (in priority order):
 *   1. Parts in variableQuantityParts  → skipped entirely
 *   2. Parts in partRequiredQuantities → must match the listed value (2 / 3 / 4)
 *   3. All other parts                 → must have quantity 1
 *
 * Highlighting priority (quantity error takes precedence over duplicate):
 *   🔴 Red border  = quantity mismatch
 *   🟣 Purple      = duplicate entry (existing DUPLICATION class)
 *
 * Results are written to the outputPartsConsumed element and the
 * missingPartsContainer (green ✅ if no issues, otherwise warnings).
 */
function highlightDuplications() {
    const rawText = document.getElementById(PARTS_ID)?.value || "";
    let outputText = rawText;

    // ── Step 1: Count every part-number occurrence in the raw text ─────────────
    // Same two-flavour pattern used by parsePartEntries.
    const scanPattern = /\b([A-Z0-9]{2,8}-[A-Z]{2,4}\d*-\d{3,5}|[A-Z]{2,4}\d{4}-\d{3,5})\b/gi;
    const allFound    = rawText.match(scanPattern) || [];

    const partCounts = allFound.reduce((acc, part) => {
        const upper = part.toUpperCase();
        acc[upper] = (acc[upper] || 0) + 1;
        return acc;
    }, {});

    const duplicates = new Set(
        Object.keys(partCounts).filter(p => partCounts[p] > 1)
    );

    // ── Step 2: Parse entries and validate quantities ──────────────────────────
    const entries     = parsePartEntries(rawText);
    const qtyIssueMap = {};   // upper-case part → { expected, actual, isMultiRequired }

    for (const entry of entries) {
        const upper = entry.partNumber;

        if (variableQuantityParts.has(upper)) continue;   // exempt — no check

        // Determine which rule applies, in priority order:
        //   1. exact set — must equal the required qty (e.g. always replace all 3)
        //   2. max qty   — can be 1 up to max, but not zero or over (e.g. 1–4 bumper feet)
        //   3. default   — must be exactly 1
        const isExactRequired = !!partRequiredQuantities[upper];
        const isMaxAllowed    = !!partMaxQuantities[upper];

        let issueType = null;   // "exact" | "max" | "default"
        let expected  = 1;
        let max       = null;

        if (isExactRequired) {
            expected  = partRequiredQuantities[upper];
            if (entry.quantity !== expected) issueType = "exact";
        } else if (isMaxAllowed) {
            max = partMaxQuantities[upper];
            if (entry.quantity < 1 || entry.quantity > max) issueType = "max";
        } else {
            if (entry.quantity !== 1) issueType = "default";
        }

        if (issueType) {
            const key = `${upper}::${entry.quantity}`;
            if (!qtyIssueMap[key]) {
                qtyIssueMap[key] = { partNumber: upper, expected, max, actual: entry.quantity, issueType };
            }
        }
    }

    const qtyIssues = Object.values(qtyIssueMap);

    // ── Step 3: Single-pass text replacement (qty errors win over duplicates) ──
    outputText = outputText.replace(scanPattern, (match) => {
        const upper    = match.toUpperCase();
        const qtyIssue = qtyIssues.find(i => i.partNumber === upper);
        const isDup    = duplicates.has(upper);

        if (qtyIssue) {
            let tip;
            if (qtyIssue.issueType === "exact") {
                tip = `⚠️ Must replace as a set of ${qtyIssue.expected} — found qty ${qtyIssue.actual}`;
            } else if (qtyIssue.issueType === "max") {
                tip = `⚠️ Quantity must be 1–${qtyIssue.max} — found qty ${qtyIssue.actual}`;
            } else {
                tip = `⚠️ Expected qty 1 — found qty ${qtyIssue.actual}`;
            }
            return `<span style="background-color:#FF8A80;border:2px solid #D32F2F;`
                 + `padding:1px 3px;font-weight:bold;border-radius:3px;" title="${tip}">`
                 + `${match}</span>`;
        }
        if (isDup) {
            return `<span class="${HIGHLIGHT_CLASSES.DUPLICATION}" `
                 + `title="Duplicate entry (×${partCounts[upper]})">${match}</span>`;
        }
        return match;
    });

    // ── Step 3b: Highlight valid qty > 1 values in the output text ───────────────
    // These are parts that parsed cleanly and are within allowed range, but whose
    // quantity is > 1 and worth drawing attention to (e.g. "3 of 4 bumper feet").
    const validMultiQtyParts = new Set();
    for (const entry of entries) {
        if (entry.quantity <= 1) continue;
        const upper = entry.partNumber;
        if (variableQuantityParts.has(upper)) continue;
        const key = `${upper}::${entry.quantity}`;
        if (!qtyIssueMap[key]) validMultiQtyParts.add(upper);  // no error = valid
    }

    if (validMultiQtyParts.size > 0) {
        const qtyHighlight = (qty) =>
            `<span style="background-color:#FFF9C4;border:1px solid #F9A825;`
          + `padding:1px 4px;font-weight:bold;border-radius:3px;" `
          + `title="Quantity: ${qty}">${qty}</span>`;

        // Format 2: "Part Used PARTNUM Lot/Serial Number ... Quantity N Unit Of Measure"
        outputText = outputText.replace(
            /(Part Used\s+)([\S]+)(\s+Lot\/Serial Number\s+\S+\s+Quantity\s+)(\d+(?:\.\d+)?)(\s+Unit Of Measure)/gi,
            (match, p1, partRaw, p3, qty, p5) => {
                const upper = partRaw.replace(/<[^>]+>/g, '').toUpperCase();
                if (validMultiQtyParts.has(upper) && parseFloat(qty) > 1) {
                    return `${p1}${partRaw}${p3}${qtyHighlight(qty)}${p5}`;
                }
                return match;
            }
        );

        // Format 1: the quantity sits on the line immediately before "Select Item N".
        // Split on newlines, find Select Item blocks, walk back to confirm the part,
        // then wrap the qty line value.
        const lines = outputText.split('\n');
        for (let i = 0; i < lines.length; i++) {
            const stripped = lines[i].replace(/<[^>]+>/g, '').trim();
            if (!/^Select Item\s+\d+$/i.test(stripped) || i < 1) continue;

            const qtyRaw = lines[i - 1].replace(/<[^>]+>/g, '').trim();
            const qty    = parseFloat(qtyRaw);
            if (isNaN(qty) || qty <= 1) continue;

            // Confirm the associated part number is in our valid-multi set
            for (let j = i - 2; j >= Math.max(0, i - 5); j--) {
                const candidate = lines[j].replace(/<[^>]+>/g, '').trim();
                if (isPartNumber(candidate) && validMultiQtyParts.has(candidate.toUpperCase())) {
                    // Replace only the bare number text on that line, preserving any
                    // existing spans (e.g. if the part itself was already highlighted)
                    lines[i - 1] = lines[i - 1].replace(qtyRaw, qtyHighlight(qtyRaw));
                    break;
                }
            }
        }
        outputText = lines.join('\n');
    }

    // ── Step 4: Build warning HTML for the missingPartsContainer ──────────────
    let warningsHTML = "";

    // Duplicate section
    if (duplicates.size > 0) {
        warningsHTML += '<div style="border:3px solid #7B1FA2;padding:15px;'
                     +  'background-color:#F3E5F5;margin:10px 0;border-radius:5px;">';
        warningsHTML += '<strong style="color:#4A148C;font-size:16px;">'
                     +  '⚠️ DUPLICATE PART ENTRIES DETECTED</strong><br><br>';
        duplicates.forEach(part => {
            warningsHTML += `<span style="color:#4A148C;"><strong>${part}</strong> `
                         +  `appears ${partCounts[part]} times</span><br>`;
        });
        warningsHTML += '</div>';
    }

    // Quantity-error section
    if (qtyIssues.length > 0) {
        warningsHTML += '<div style="border:3px solid #D32F2F;padding:15px;'
                     +  'background-color:#FFEBEE;margin:10px 0;border-radius:5px;">';
        warningsHTML += '<strong style="color:#B71C1C;font-size:16px;">'
                     +  '🔢 QUANTITY VALIDATION ERRORS</strong><br><br>';

        qtyIssues.forEach(issue => {
            warningsHTML += `<span style="color:#C62828;"><strong>${issue.partNumber}</strong></span><br>`;
            if (issue.issueType === "exact") {
                warningsHTML += `&nbsp;&nbsp;→ Must be replaced as a <strong>set of ${issue.expected}</strong>`
                             +  ` — found quantity <strong>${issue.actual}</strong><br>`;
                warningsHTML += `&nbsp;&nbsp;&nbsp;&nbsp;<em style="color:#7F0000;">`
                             +  `When one is changed, all must be changed together.</em><br><br>`;
            } else if (issue.issueType === "max") {
                warningsHTML += `&nbsp;&nbsp;→ Valid quantity is <strong>1–${issue.max}</strong>`
                             +  ` — found quantity <strong>${issue.actual}</strong><br><br>`;
            } else {
                warningsHTML += `&nbsp;&nbsp;→ Expected quantity <strong>1</strong>`
                             +  ` — found quantity <strong>${issue.actual}</strong><br><br>`;
            }
        });

        warningsHTML += '</div>';
    }

    // All-clear banner when nothing is wrong
    if (!warningsHTML) {
        warningsHTML = '<div style="border:2px solid #388E3C;padding:10px;'
                     + 'background-color:#E8F5E9;margin:10px 0;border-radius:5px;">'
                     + '<strong style="color:#1B5E20;">✅ No duplicate or quantity issues detected</strong>'
                     + '</div>';
    }

    // ── Step 5: Update the DOM ─────────────────────────────────────────────────
    outputText = insertLineBreaksBeforePC(outputText);

    const outputParts = document.getElementById(OUTPUT_PARTS_ID);
    if (outputParts) outputParts.innerHTML = outputText;

    const missingContainer = document.getElementById(MISSING_PARTS_CONTAINER_ID);
    if (missingContainer) missingContainer.innerHTML = warningsHTML;

    console.log(
        `Duplication check: ${duplicates.size} duplicate(s), ${qtyIssues.length} qty issue(s)`
    );
}


// EVENT LISTENERS AND INITIALIZATION
// ==================================================

/**
 * Initialize the application when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', function() {
    adjustMainMarginTop();
    console.log("Application initialized");
});

/**
 * Handle window resize events
 */
window.addEventListener('resize', adjustMainMarginTop);

/**
 * Export functions for global access (if needed)
 */
window.ReverseApp = {
    // Utility functions
    clearMissingParts,
    handleButtonClick,
    adjustMainMarginTop,
    updateOutputText,
    scrollToTopAndHighlight,
    
    // Highlighting functions
    highlightRequired,
    highlightCommonWords,
    highlightReplaced,
    highlightCal,
    highlightBB,
    highlightSwitch,
    highlightSubAssy,
    highlightDuplications,
    highlightRedundantParts,
    
    // Main processing functions
    PartsToActions,
    actionToPartsSearch2,
    actionToPartsSearchT,
    actionToPartsSearchSF,
    allPMs2,
    allPMsT,
    
    // Redundancy checking
    checkParentChildRedundancy
};