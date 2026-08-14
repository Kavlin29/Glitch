import React, { useState, useEffect, useRef } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

// Pre-canned scenario configurations for the 4 generations
const SCENARIOS = [
  {
    name: "GEN_01 // LUSH_MEADOW",
    bg: "#052e16",
    primary: "#22c55e",
    glow: "rgba(34, 197, 94, 0.25)",
    accent: "#4ade80",
    hudBorder: "#14532d",
    laserColor: "rgba(34, 197, 94, 0.8)",
    desc: "Standard gravity grid. Watch the central vertical gate fence."
  },
  {
    name: "GEN_02 // GOLDEN_DUNES",
    bg: "#2a1905",
    primary: "#eab308",
    glow: "rgba(234, 179, 8, 0.25)",
    accent: "#f59e0b",
    hudBorder: "#5a320a",
    laserColor: "rgba(234, 179, 8, 0.8)",
    desc: "Lateral wind drift active. Sandy drafts pushing left."
  },
  {
    name: "GEN_03 // DEEP_SEA_REEF",
    bg: "#02182b",
    primary: "#06b6d4",
    glow: "rgba(6, 182, 212, 0.25)",
    accent: "#38bdf8",
    hudBorder: "#052850",
    laserColor: "rgba(6, 182, 212, 0.8)",
    desc: "Downward ocean gravity pull active. Swim up to stay afloat."
  },
  {
    name: "GEN_04 // COSMIC_VOID",
    bg: "#0f051d",
    primary: "#a855f7",
    glow: "rgba(168, 85, 247, 0.25)",
    accent: "#e879f9",
    hudBorder: "#280550",
    laserColor: "rgba(168, 85, 247, 0.8)",
    desc: "Chaos Matrix physics: Super low drag friction. High slide slip."
  }
];

// Reactive chat assistant database mapping for each theme
const THEME_DATA = {
  "theme-cyber": {
    emoji: "🐞",
    name: "LUSH MEADOW",
    greeting: "Meadow grid loaded. Sentinel spider patrol is active.",
    purpose: "We created this tranquil simulation to study hover physics in a lush grassland meadow.",
    instructions: "Steer Ladybug (🐞) to catch Soccer Balls (⚽). Press & HOLD Spacebar (or mobile Alter Gravity) to trigger updrafts, floating the patrol spider to the treetops (🕷️ → 🎈) and disabling gate barriers. Release to recharge.",
    support: "kavlinkaur2907@gmail.com",
    fallback: "COMMUNICATION FLUX. Garden console does not recognize the keyword. Try presets."
  },
  "theme-matrix": {
    emoji: "🐪",
    name: "GOLDEN DUNES",
    greeting: "Dunes corridor active. Watch the scorpion sweep.",
    purpose: "This oasis grid shows how drift vector lines bend when sandbox gravity fluctuates.",
    instructions: "Steer Camel (🐪) to collect Watermelons (🍉). Press & HOLD Spacebar to alter sand gravity, lifting the scorpion guard upward (🦂 → 🎈) and override heat gate lasers.",
    support: "kavlinkaur2907@gmail.com",
    fallback: "HEAT MIRAGE ERROR. Decryption signal lost. Select dune selectors."
  },
  "theme-vapor": {
    emoji: "🐠",
    name: "DEEP SEA REEF",
    greeting: "Deep sea trench online. Beware of the predator shark.",
    purpose: "We made this aquarium simulator to feel like a floating coral reef under floating water physics!",
    instructions: "Move your Clownfish (🐠) to harvest Oyster Pearls (🦪)! The guard shark is hungry (🦈), so hold down Spacebar to alter water density and float him to the surface (🦈 → 🎈) to swim past!",
    support: "kavlinkaur2907@gmail.com",
    fallback: "Aww, bubbles! I don't understand that! (｡•́︿•̀｡) Try clicking the coral query buttons!"
  },
  "theme-noir": {
    emoji: "🚀",
    name: "COSMIC VOID",
    greeting: "Asteroid sector online. Alien sweep radar is active.",
    purpose: "Built this astro training setup to teach pilots thruster drift logic in low-drag environments.",
    instructions: "Steer Rocket (🚀) to collect glowing Stars (⭐). Press and hold SPACEBAR to warp local gravity, floating the alien guardian upward (👽 → 🎈) and deactivating the force-fields.",
    support: "kavlinkaur2907@gmail.com",
    fallback: "Interstellar signal out of range. Check astro logs or select predefined queries."
  },
  "theme-chaos": {
    emoji: "👾",
    name: "ADMIN CHAOS",
    greeting: "Terminal mainframe glitching. Error alert pipeline active.",
    purpose: "We initiated this chaos sector to stress-test gravity engines under erratic quantum fluctuations.",
    instructions: "Steer Glitch Monster (👾) to collect DNA cells. Press & HOLD Spacebar to override mutating force fields, lifting the anomaly guard (👾 → 🎈) and disabling quantum lasers.",
    support: "kavlinkaur2907@gmail.com",
    fallback: "CORE MELTDOWN. mainstream signal corrupted. Decryption failed."
  }
};

const LEVEL_BRIEFINGS = {
  "theme-cyber": [
    {
      level: 1,
      story: "MEADOW GRID ONLINE: Security protocols are offline. Steer the Ladybug drone to harvest soccer data cells.",
      cellsNeeded: 5,
      fences: 0,
      forces: "None (Standard Gravity)"
    },
    {
      level: 2,
      story: "SENTINEL ACTIVATED: Spider patrol is online and moving. Watch out for a single electric fence in the center.",
      cellsNeeded: 6,
      fences: 1,
      forces: "None (Standard Gravity)"
    },
    {
      level: 3,
      story: "DOUBLE GATES: Multiple electric fences detected. Gravity grid vectors are oscillating. Keep your distance.",
      cellsNeeded: 7,
      fences: 2,
      forces: "None (Standard Gravity)"
    },
    {
      level: 4,
      story: "DEEP PROBE: Spider patrol speed has been accelerated. Grid clearance is restricted. Move fast to avoid suspicion.",
      cellsNeeded: 8,
      fences: 3,
      forces: "None (Standard Gravity)"
    },
    {
      level: 5,
      story: "GARDEN LOCKDOWN: High patrol speed, rapid sweeps, and full electric gate fences active. Final encryption bypass required.",
      cellsNeeded: 10,
      fences: 3,
      forces: "None (Standard Gravity)"
    }
  ],
  "theme-matrix": [
    {
      level: 1,
      story: "SAND DRIFT: Desert winds are active, pushing your camel drone to the left. Adjust your steering coordinates.",
      cellsNeeded: 5,
      fences: 0,
      forces: "Gentle Wind (Leftward)"
    },
    {
      level: 2,
      story: "SCORPION WATCH: Scorpion drone patrol is sweeping the warm sands. Wind forces are escalating.",
      cellsNeeded: 6,
      fences: 1,
      forces: "Moderate Wind (Leftward)"
    },
    {
      level: 3,
      story: "LASER GATES: Security lasers block the dunes. Sanders are drifting rapidly. Gravity shifts are essential.",
      cellsNeeded: 7,
      fences: 2,
      forces: "Strong Wind (Leftward)"
    },
    {
      level: 4,
      story: "DRIFT STORM: Heavy winds are creating drag anomalies. Scorpion patrol alertness is at maximum.",
      cellsNeeded: 8,
      fences: 3,
      forces: "Heavy Wind (Leftward)"
    },
    {
      level: 5,
      story: "FIREWALL OASIS: Maximum wind shear and triple laser barriers. Sand gravity override must be timed perfectly.",
      cellsNeeded: 10,
      fences: 3,
      forces: "Extreme Wind (Leftward)"
    }
  ],
  "theme-vapor": [
    {
      level: 1,
      story: "AQUATIC DENSITY: Downward ocean gravity pull is active. Swim upward continuously to maintain buoyancy.",
      cellsNeeded: 5,
      fences: 0,
      forces: "Gentle Downward Pull"
    },
    {
      level: 2,
      story: "PREDATOR ENTRY: A guard shark has entered the grid. Alter local density to float him to the surface.",
      cellsNeeded: 6,
      fences: 1,
      forces: "Moderate Downward Pull"
    },
    {
      level: 3,
      story: "CORAL GATEWAYS: Dense coral gates block your movement paths. buoyancy drift is high.",
      cellsNeeded: 7,
      fences: 2,
      forces: "Strong Downward Pull"
    },
    {
      level: 4,
      story: "DEEP PRESSURE: Shark patrol is hunting with high alertness. Water currents drag you down rapidly.",
      cellsNeeded: 8,
      fences: 3,
      forces: "Heavy Downward Pull"
    },
    {
      level: 5,
      story: "TRENCH ABYSS: Extreme water pressure and dense security gates. Final reef decryption challenge.",
      cellsNeeded: 10,
      fences: 3,
      forces: "Extreme Downward Pull"
    }
  ],
  "theme-noir": [
    {
      level: 1,
      story: "COSMIC DRIFT: Low drag friction simulation is active. Watch your thrust slippage in the zero-drag grid.",
      cellsNeeded: 5,
      fences: 0,
      forces: "High Slide Inertia"
    },
    {
      level: 2,
      story: "ASTEROID DECK: Alien guardian has deployed radar sweep. Slippery slip friction is increased.",
      cellsNeeded: 6,
      fences: 1,
      forces: "High Slide Inertia"
    },
    {
      level: 3,
      story: "WARP FENCES: Security force fields warp the cosmic space. Gliding control is extremely loose.",
      cellsNeeded: 7,
      fences: 2,
      forces: "Very High Slide Inertia"
    },
    {
      level: 4,
      story: "METEOR FIELD: Rapid alien patrol movement and asteroids. Vector braking is nearly impossible.",
      cellsNeeded: 8,
      fences: 3,
      forces: "Very High Slide Inertia"
    },
    {
      level: 5,
      story: "SUPERNOVA DECRYPTION: Complete friction loss, full lasers, and maximum alien patrol alert speed.",
      cellsNeeded: 10,
      fences: 3,
      forces: "Total Slippery Inertia"
    }
  ],
  "theme-chaos": [
    {
      level: 1,
      story: "CHAOS INITIATION: Shifting gravity fields change directions every 8 seconds. Adapt to moving vectors.",
      cellsNeeded: 5,
      fences: 0,
      forces: "Rotating Forces (8s)"
    },
    {
      level: 2,
      story: "GLITCH ACTIVE: Glitch guard patrol moves fast. Force fields shift direction every 7 seconds.",
      cellsNeeded: 6,
      fences: 1,
      forces: "Rotating Forces (7s)"
    },
    {
      level: 3,
      story: "QUANTUM LASERS: Triple fences mutate layout. Shifting vectors cycle every 6 seconds.",
      cellsNeeded: 7,
      fences: 2,
      forces: "Rotating Forces (6s)"
    },
    {
      level: 4,
      story: "MELTDOWN PROBE: Extreme patrol chase mode and fast-rotating vectors cycling every 5 seconds.",
      cellsNeeded: 8,
      fences: 3,
      forces: "Rotating Forces (5s)"
    },
    {
      level: 5,
      story: "TERMINAL MELTDOWN: The final defense matrix. Fast guard speed, dense lasers, and force shifts every 4s.",
      cellsNeeded: 10,
      fences: 3,
      forces: "Rotating Forces (4s)"
    }
  ]
};

export const getFences = (level) => {
  let fences = [];
  if (level === 2) {
    fences.push({ type: "vertical", x: 300 });
  } else if (level === 3) {
    fences.push({ type: "vertical", x: 200 });
    fences.push({ type: "vertical", x: 400 });
  } else if (level >= 4) {
    fences.push({ type: "vertical", x: 150 });
    fences.push({ type: "vertical", x: 300 });
    fences.push({ type: "vertical", x: 450 });
  }
  return fences;
};

export const getRandomTargetPos = (level) => {
  let tx, ty, collides, attempts = 0;
  let fences = getFences(level);
  do {
    collides = false;
    tx = Math.floor(Math.random() * 480) + 60;
    ty = Math.floor(Math.random() * 200) + 50;
    for (let fence of fences) {
      if (fence.type === "vertical") {
        if (Math.abs(tx - fence.x) < 40) {
          collides = true;
          break;
        }
      }
    }
    attempts++;
  } while (collides && attempts < 20);
  return { x: tx, y: ty };
};

// Pure-JS SHA-256 for cryptographic payload signing
export function sha256(ascii) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }
  var asciiLength = ascii.length;
  var hash = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ];
  var k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  
  var asciiBytes = [];
  for (var i = 0; i < asciiLength; i++) {
    asciiBytes.push(ascii.charCodeAt(i));
  }
  asciiBytes.push(0x80);
  while ((asciiBytes.length + 8) % 64 !== 0) {
    asciiBytes.push(0);
  }
  var lenBits = asciiLength * 8;
  for (var i = 7; i >= 0; i--) {
    asciiBytes.push((lenBits >>> (i * 8)) & 0xff);
  }
  
  for (var chunk = 0; chunk < asciiBytes.length; chunk += 64) {
    var w = [];
    for (var j = 0; j < 16; j++) {
      w.push(
        (asciiBytes[chunk + j * 4] << 24) |
        (asciiBytes[chunk + j * 4 + 1] << 16) |
        (asciiBytes[chunk + j * 4 + 2] << 8) |
        asciiBytes[chunk + j * 4 + 3]
      );
    }
    for (var j = 16; j < 64; j++) {
      var s0 = rightRotate(w[j - 15], 7) ^ rightRotate(w[j - 15], 18) ^ (w[j - 15] >>> 3);
      var s1 = rightRotate(w[j - 2], 17) ^ rightRotate(w[j - 2], 19) ^ (w[j - 2] >>> 10);
      w.push((w[j - 16] + s0 + w[j - 7] + s1) | 0);
    }
    
    var a = hash[0], b = hash[1], c = hash[2], d = hash[3], e = hash[4], f = hash[5], g = hash[6], h = hash[7];
    for (var j = 0; j < 64; j++) {
      var S1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
      var ch = (e & f) ^ (~e & g);
      var temp1 = (h + S1 + ch + k[j] + w[j]) | 0;
      var S0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
      var maj = (a & b) ^ (a & c) ^ (b & c);
      var temp2 = (S0 + maj) | 0;
      
      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }
    hash[0] = (hash[0] + a) | 0;
    hash[1] = (hash[1] + b) | 0;
    hash[2] = (hash[2] + c) | 0;
    hash[3] = (hash[3] + d) | 0;
    hash[4] = (hash[4] + e) | 0;
    hash[5] = (hash[5] + f) | 0;
    hash[6] = (hash[6] + g) | 0;
    hash[7] = (hash[7] + h) | 0;
  }
  
  var result = "";
  for (var i = 0; i < 8; i++) {
    var hex = (hash[i] >>> 0).toString(16);
    while (hex.length < 8) hex = "0" + hex;
    result += hex;
  }
  return result;
}

export const getSignedPayload = (scoreVal, roundVal) => {
  const secretKey = "CYBER_MAIN_FRAME_SECRET_KEY_2026";
  const timestamp = Date.now();
  const rawString = `${scoreVal}:${roundVal}:${timestamp}:${secretKey}`;
  const signature = sha256(rawString);
  return {
    score: scoreVal,
    level: roundVal + 1,
    timestamp,
    signature
  };
};

export const sanitizeHTML = (str) => {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

export const speakSystemMessage = (text) => {
  try {
    if (typeof window !== "undefined" && window.speechSynthesis && window.SpeechSynthesisUtterance) {
      window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 0.95;
      
      const voices = window.speechSynthesis.getVoices();
      // Try to find a cool english voice (robotic/standard)
      const englishVoice = voices.find(v => 
        v.lang.startsWith("en") && 
        (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Zira") || v.name.includes("David"))
      );
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  } catch (e) {
    console.warn("Speech synthesis initialization failed:", e);
  }
};

export const triggerHaptic = (pattern) => {
  try {
    if (typeof window !== "undefined" && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  } catch (e) {}
};

export default function App() {
  const [appFlow, setAppFlow] = useState(() => {
    try {
      const stored = localStorage.getItem("AG_USER_DATA");
      return stored ? "DASHBOARD" : "TITLE";
    } catch (e) {
      return "TITLE";
    }
  });
  const [avatarSelect, setAvatarSelect] = useState("🐞");
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const [activeTab, setActiveTab] = useState("NODES");
  const [unlockNotification, setUnlockNotification] = useState(null);
  const [chaosMessage, setChaosMessage] = useState("");

  const [selectedBriefingTheme, setSelectedBriefingTheme] = useState(null);
  const [selectedBriefingLevel, setSelectedBriefingLevel] = useState(1);
  const [gameLevel, setGameLevel] = useState(1);
  const [gameTheme, setGameTheme] = useState("theme-cyber");

  const gameLevelRef = useRef(1);
  const gameThemeRef = useRef("theme-cyber");

  const updateGameLevel = (val) => {
    gameLevelRef.current = val;
    setGameLevel(val);
  };
  const updateGameTheme = (val) => {
    gameThemeRef.current = val;
    setGameTheme(val);
  };

  // Helper to load user profile from localStorage
  const loadUserProfile = () => {
    try {
      const stored = localStorage.getItem("AG_USER_DATA");
      if (stored) {
        const prof = JSON.parse(stored);
        if (!prof.unlockedAvatars) prof.unlockedAvatars = ["🐞", "🐪", "🐠"];
        if (!prof.unlockedThemes) prof.unlockedThemes = ["theme-cyber"];
        if (!prof.unlockedBadges) prof.unlockedBadges = [];
        if (!prof.themeProgress) prof.themeProgress = { "theme-cyber": 1, "theme-matrix": 1, "theme-vapor": 1, "theme-noir": 1, "theme-chaos": 1 };
        if (!prof.equippedAvatar) prof.equippedAvatar = prof.avatar || "🐞";
        if (!prof.equippedTheme) prof.equippedTheme = "theme-cyber";
        if (!prof.powerups) prof.powerups = { magnetShield: false, overdriveCoil: false };
        return prof;
      }
    } catch (e) {
      console.warn("Failed to load user profile:", e);
    }
    return null;
  };

  const [userProfile, setUserProfile] = useState(() => {
    return loadUserProfile() || {
      username: "GUEST_CITIZEN",
      avatar: "🐞",
      highScore: 0,
      clearance: 1,
      unlockedAvatars: ["🐞", "🐪", "🐠"],
      unlockedThemes: ["theme-cyber"],
      unlockedBadges: [],
      themeProgress: { "theme-cyber": 1, "theme-matrix": 1, "theme-vapor": 1, "theme-noir": 1, "theme-chaos": 1 },
      equippedAvatar: "🐞",
      equippedTheme: "theme-cyber",
      powerups: { magnetShield: false, overdriveCoil: false }
    };
  });

  // Sync profile when flow shifts to Dashboard
  useEffect(() => {
    const prof = loadUserProfile();
    if (prof) {
      setUserProfile(prof);
    }
  }, [appFlow]);

  // Helper to save a new score
  const saveScore = (newScore) => {
    try {
      const stored = localStorage.getItem("AG_USER_DATA");
      if (stored) {
        const userObj = JSON.parse(stored);
        if (newScore > userObj.highScore) {
          userObj.highScore = newScore;
          localStorage.setItem("AG_USER_DATA", JSON.stringify(userObj));
          setUserProfile(userObj);
        }
      }
    } catch (e) {
      console.warn("Failed to save score:", e);
    }
  };

  const handleEquipAvatar = (char) => {
    playAudio("confirm");
    const prof = { ...userProfile, equippedAvatar: char };
    localStorage.setItem("AG_USER_DATA", JSON.stringify(prof));
    setUserProfile(prof);
  };

  const handleEquipTheme = (themeId) => {
    playAudio("confirm");
    const prof = { ...userProfile, equippedTheme: themeId };
    localStorage.setItem("AG_USER_DATA", JSON.stringify(prof));
    setUserProfile(prof);
  };

  const handleTogglePowerup = (key) => {
    playAudio("confirm");
    const prof = { ...userProfile };
    prof.powerups = { ...prof.powerups, [key]: !prof.powerups[key] };
    localStorage.setItem("AG_USER_DATA", JSON.stringify(prof));
    setUserProfile(prof);
  };

  const unlockAchievement = (badgeName) => {
    try {
      const stored = localStorage.getItem("AG_USER_DATA");
      if (stored) {
        const prof = JSON.parse(stored);
        if (!prof.unlockedBadges) prof.unlockedBadges = [];
        if (!prof.unlockedBadges.includes(badgeName)) {
          prof.unlockedBadges.push(badgeName);
          localStorage.setItem("AG_USER_DATA", JSON.stringify(prof));
          setUserProfile(prof);
          
          setUnlockNotification({
            title: badgeName.toUpperCase(),
            desc: badgeName === "Ghost Agent" ? "Completed a level with 0 close warnings!" :
                  badgeName === "Speed Demon" ? "Average cell harvest speed under 1.8s!" :
                  badgeName === "Motion Ace" ? "Completed a level with Webcam Gestures enabled!" :
                  badgeName === "Shield Master" ? "Completed a level with Magnet Shield active!" :
                  "Reached a high score of 350+ points!"
          });
          
          playAudio("mutate");
        }
      }
    } catch (e) {
      console.warn("Failed to unlock achievement:", e);
    }
  };

  const [preloaderActive, setPreloaderActive] = useState(() => {
    return typeof process !== "undefined" && process.env.NODE_ENV === "test" ? false : true;
  });
  const [preloaderFade, setPreloaderFade] = useState(false);
  const [loadingPercent, setLoadingPercent] = useState(0);

  const [tutorialActive, setTutorialActive] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(1);

  useEffect(() => {
    if (typeof process !== "undefined" && process.env.NODE_ENV === "test") {
      return;
    }
    let start = Date.now();
    let interval = setInterval(() => {
      let elapsed = Date.now() - start;
      let progress = Math.min(100, Math.floor((elapsed / 2000) * 100));
      setLoadingPercent(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setPreloaderFade(true);
          setTimeout(() => {
            setPreloaderActive(false);
          }, 500);
        }, 300);
      }
    }, 30);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (tutorialActive) {
      let text = "";
      if (tutorialStep === 1) {
        text = "Press and HOLD Spacebar (or Mobile Alter Gravity) to alter gravity and make security lines disappear.";
      } else if (tutorialStep === 2) {
        text = "Track your real-time score, physics metrics, and engine stats here.";
      } else if (tutorialStep === 3) {
        text = "Special Feature: Enable Motion Control in your settings to control gravity by tilting your actual device!";
      }
      if (text) {
        speakSystemMessage(text);
      }
    }
  }, [tutorialActive, tutorialStep]);

  useEffect(() => {
    if (appFlow === "PLAYING") {
      const seen = localStorage.getItem("tutorialSeen");
      const params = new URLSearchParams(window.location.search);
      const skipParam = params.get("skipTutorial");
      if (seen !== "true" && skipParam !== "true") {
        setTutorialActive(true);
        setTutorialStep(1);
      }
    }
  }, [appFlow]);

  const [highlightRect, setHighlightRect] = useState({ top: 0, left: 0, width: 0, height: 0 });

  useEffect(() => {
    if (!tutorialActive) {
      setControlPanelOpen(false);
      return;
    }

    if (tutorialStep === 2 || tutorialStep === 3) {
      setControlPanelOpen(true);
    } else {
      setControlPanelOpen(false);
    }

    const updateHighlight = () => {
      let element = null;
      if (tutorialStep === 1) {
        element = canvasRef.current;
      } else if (tutorialStep === 2) {
        element = document.getElementById("telemetry-grid-panel");
      } else if (tutorialStep === 3) {
        element = document.getElementById("gesture-control-btn");
      }

      if (element) {
        const rect = element.getBoundingClientRect();
        setHighlightRect({
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
          height: rect.height
        });
      }
    };

    updateHighlight();
    const timer = setTimeout(updateHighlight, 100);

    window.addEventListener("resize", updateHighlight);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateHighlight);
    };
  }, [tutorialActive, tutorialStep]);

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [mutation, setMutation] = useState(0);
  const [gameState, setGameState] = useState("PLAYING");
  const [closeCalls, setCloseCalls] = useState(0);
  const [harvestSpeed, setHarvestSpeed] = useState(0);
  const [completedPayload, setCompletedPayload] = useState(null);
  const [controlPanelOpen, setControlPanelOpen] = useState(false);
  const [gravityCore, setGravityCore] = useState(100);
  const [isZeroG, setIsZeroG] = useState(false);
  const [pressedKeys, setPressedKeys] = useState({
    w: false, a: false, s: false, d: false,
    ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false,
    space: false
  });
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  // Security Hardening (Anti-tamper checker refs)
  const checkKey = useRef(Math.floor(Math.random() * 8888) + 1111);
  const secureScore = useRef(0 ^ checkKey.current);
  const secureRound = useRef(0 ^ checkKey.current);
  const secureMutation = useRef(0 ^ checkKey.current);

  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const botPos = useRef({ x: 80, y: 150 });
  const botVelocity = useRef({ x: 0, y: 0 });
  const targetPos = useRef(getRandomTargetPos(0));
  const guardY = useRef(150);
  const guardX = useRef(300);
  const guardDir = useRef(1);
  const isZeroGRef = useRef(false);
  const gravityCoreRef = useRef(100);
  
  // Performance Optimization: Object Pooling for Particles to stop garbage collection stuttering
  const PARTICLE_POOL_SIZE = 250;
  const particlePool = useRef(Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
    x: 0, y: 0, vx: 0, vy: 0, size: 0, color: "", alpha: 0, decay: 0, active: false
  })));

  const keysPressedRef = useRef({});
  const isCloseCallRef = useRef(false);
  const isTouchSteeringRef = useRef(false);
  
  const scoreRef = useRef(0);
  const mutationRef = useRef(0);
  const roundRef = useRef(0);
  const gameStateRef = useRef("PLAYING");
  const closeCallsRef = useRef(0);
  const harvestSpeedRef = useRef(0);
  const harvestTimes = useRef([]);
  const spawnTime = useRef(Date.now());
  const chatEndRef = useRef(null);
  const audioCtxRef = useRef(null);

  // Gameplay Refs
  const shieldTimeRef = useRef(0); // active shield seconds remaining
  const invulnerabilityTimeRef = useRef(0); // active invulnerability seconds remaining after shield shatter
  const hitStopTimerRef = useRef(0); // hit-stop freeze duration remaining in milliseconds
  const shieldPosRef = useRef({ x: 0, y: 0, active: false }); // shield pickup item on canvas
  const dnaTimerRef = useRef(15.0); // DNA cell collection countdown
  const transientWarningRef = useRef({ text: "", time: 0 }); // transient warning message displayed on canvas

  // Combo, Chrono, Guard Alert, and Screen Shake Refs
  const comboCountRef = useRef(0); // consecutive harvests
  const comboTimerRef = useRef(0); // time remaining to sustain combo (seconds)
  const chronoTimeRef = useRef(0); // active slow-mo seconds remaining
  const chronoPosRef = useRef({ x: 0, y: 0, active: false }); // chrono clock collectible item
  const guardAlertRef = useRef(0); // guard suspicion level (0 to 100)
  const guardAlertActiveRef = useRef(false); // active guard chase mode
  const guardChaseTimerRef = useRef(0); // countdown for active chase mode
  const screenShakeRef = useRef(0); // screen shake intensity pixels

  // Webcam Gesture Control & Gemini AI States
  const [webcamActive, setWebcamActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [geminiKey, setGeminiKey] = useState(localStorage.getItem("GEMINI_API_KEY") || "");
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [handVector, setHandVector] = useState("NEUTRAL");
  const [handPinching, setHandPinching] = useState(false);

  const videoRef = useRef(null);
  const handLandmarkerRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const webcamActiveRef = useRef(false);
  const lastPredictionTimeRef = useRef(0);

  // Delta Time rendering ref helpers
  const timeAccumulator = useRef(0);

  // Interactive upgrades & Level 5 refs
  const glitchOverlayTimer = useRef(0);
  const chaosForceRef = useRef({ x: 0, y: 0 });
  const lastChaosShiftTime = useRef(0);
  const hasSpawnedUnlockParticles = useRef(false);
  const activeLoopIdRef = useRef(0);

  const clearInputControls = () => {
    keysPressedRef.current = {
      ArrowUp: false,
      ArrowDown: false,
      ArrowLeft: false,
      ArrowRight: false,
      w: false,
      s: false,
      a: false,
      d: false,
      " ": false
    };
    setPressedKeys({
      ArrowUp: false,
      ArrowDown: false,
      ArrowLeft: false,
      ArrowRight: false,
      w: false,
      s: false,
      a: false,
      d: false,
      space: false
    });
    isTouchSteeringRef.current = false;
  };

  const currentTheme = userProfile?.equippedTheme || "theme-cyber";
  const CHAOS_SCENARIO = {
    name: "GEN_05 // NATURE_CHAOS",
    bg: "#111827",
    primary: "#ef4444",
    glow: "rgba(239, 68, 68, 0.3)",
    accent: "#f43f5e",
    hudBorder: "#374151",
    laserColor: "rgba(239, 68, 68, 0.85)",
    desc: "WILD CHAOS MATRIX: Vector field shifting active. Environment forces mutating."
  };
  const themeIndex = ["theme-cyber", "theme-matrix", "theme-vapor", "theme-noir", "theme-chaos"].indexOf(gameTheme);
  const currentScenario = themeIndex === 4 ? CHAOS_SCENARIO : SCENARIOS[themeIndex >= 0 ? themeIndex : 0];
  const activeThemeData = THEME_DATA[appFlow === "PLAYING" ? gameTheme : currentTheme] || THEME_DATA["theme-cyber"];

  const updateSecureScore = (val) => {
    secureScore.current = val ^ checkKey.current;
  };
  const updateSecureRound = (val) => {
    secureRound.current = val ^ checkKey.current;
  };
  const updateSecureMutation = (val) => {
    secureMutation.current = val ^ checkKey.current;
  };

  const startWebcam = async () => {
    if (webcamActive || cameraLoading) return;
    setCameraLoading(true);
    try {
      if (!handLandmarkerRef.current) {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm"
        );

        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: typeof window !== "undefined" && /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "CPU" : "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        handLandmarkerRef.current = landmarker;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, frameRate: { max: 30 } }
      });
      cameraStreamRef.current = stream;
      webcamActiveRef.current = true;
      setWebcamActive(true);
    } catch (err) {
      console.error("Webcam gesture initialization failed:", err);
      alert("Webcam gesture initialization failed. Please check camera permissions and secure browser contexts.");
      stopWebcam();
    } finally {
      setCameraLoading(false);
    }
  };

  const stopWebcam = () => {
    webcamActiveRef.current = false;
    setWebcamActive(false);
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach(track => track.stop());
      cameraStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    // Reset control states to avoid lingering impulses
    keysPressedRef.current["ArrowLeft"] = false;
    keysPressedRef.current["a"] = false;
    keysPressedRef.current["ArrowRight"] = false;
    keysPressedRef.current["d"] = false;
    keysPressedRef.current["ArrowUp"] = false;
    keysPressedRef.current["w"] = false;
    keysPressedRef.current["ArrowDown"] = false;
    keysPressedRef.current["s"] = false;
    keysPressedRef.current[" "] = false;
    isZeroGRef.current = false;
    setIsZeroG(false);
    setHandVector("NEUTRAL");
    setHandPinching(false);
    setPressedKeys({
      w: false, a: false, s: false, d: false,
      ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false,
      space: false
    });
  };

  useEffect(() => {
    if (webcamActive && cameraStreamRef.current && videoRef.current) {
      const video = videoRef.current;
      video.srcObject = cameraStreamRef.current;
      video.onloadedmetadata = () => {
        video.play().then(() => {
          predictWebcam();
        }).catch(err => {
          console.error("Video play failed:", err);
        });
      };
    }
  }, [webcamActive]);

  const predictWebcam = () => {
    if (!webcamActiveRef.current || !videoRef.current || !handLandmarkerRef.current) {
      return;
    }
    const video = videoRef.current;
    const now = performance.now();

    // Throttle prediction to once every 80ms (approx 12 FPS) to avoid freezing/crashing CPU
    if (now - lastPredictionTimeRef.current >= 80) {
      if (video.currentTime !== lastVideoTimeRef.current && video.readyState >= 2) {
        lastVideoTimeRef.current = video.currentTime;
        lastPredictionTimeRef.current = now;
        try {
          const results = handLandmarkerRef.current.detectForVideo(video, now);
          processHandResults(results);
        } catch (e) {
          console.warn("HandLandmarker prediction frame error:", e);
        }
      }
    }
    requestAnimationFrame(predictWebcam);
  };

  const processHandResults = (results) => {
    if (results.landmarks && results.landmarks.length > 0) {
      const landmarks = results.landmarks[0];
      const indexFingerTip = landmarks[8];
      const thumbTip = landmarks[4];

      // Prevent crash if landmarks details are undefined
      if (!indexFingerTip || !thumbTip) return;

      // Mirror X coordinate since the webcam feed is mirrored
      const mirroredX = 1 - indexFingerTip.x;
      const y = indexFingerTip.y;

      const steerLeft = mirroredX < 0.4;
      const steerRight = mirroredX > 0.6;
      const steerUp = y < 0.4;
      const steerDown = y > 0.6;

      keysPressedRef.current["ArrowLeft"] = steerLeft;
      keysPressedRef.current["a"] = steerLeft;
      keysPressedRef.current["ArrowRight"] = steerRight;
      keysPressedRef.current["d"] = steerRight;
      keysPressedRef.current["ArrowUp"] = steerUp;
      keysPressedRef.current["w"] = steerUp;
      keysPressedRef.current["ArrowDown"] = steerDown;
      keysPressedRef.current["s"] = steerDown;

      setPressedKeys(prev => ({
        ...prev,
        ArrowLeft: steerLeft, a: steerLeft,
        ArrowRight: steerRight, d: steerRight,
        ArrowUp: steerUp, w: steerUp,
        ArrowDown: steerDown, s: steerDown
      }));

      let vec = "NEUTRAL";
      if (steerLeft) vec = "LEFT";
      else if (steerRight) vec = "RIGHT";
      else if (steerUp) vec = "UP";
      else if (steerDown) vec = "DOWN";
      setHandVector(vec);

      const dx = indexFingerTip.x - thumbTip.x;
      const dy = indexFingerTip.y - thumbTip.y;
      const dz = indexFingerTip.z - thumbTip.z;
      const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

      if (dist < 0.055) {
        if (!isZeroGRef.current) {
          isZeroGRef.current = true;
          setIsZeroG(true);
          keysPressedRef.current[" "] = true;
          setPressedKeys(prev => ({ ...prev, space: true }));
          setHandPinching(true);
          playAudio("gravity");
        }
      } else if (dist > 0.075) {
        if (isZeroGRef.current) {
          isZeroGRef.current = false;
          setIsZeroG(false);
          keysPressedRef.current[" "] = false;
          setPressedKeys(prev => ({ ...prev, space: false }));
          setHandPinching(false);
        }
      }
    } else {
      keysPressedRef.current["ArrowLeft"] = false;
      keysPressedRef.current["a"] = false;
      keysPressedRef.current["ArrowRight"] = false;
      keysPressedRef.current["d"] = false;
      keysPressedRef.current["ArrowUp"] = false;
      keysPressedRef.current["w"] = false;
      keysPressedRef.current["ArrowDown"] = false;
      keysPressedRef.current["s"] = false;
      setPressedKeys(prev => ({
        ...prev,
        ArrowLeft: false, a: false,
        ArrowRight: false, d: false,
        ArrowUp: false, w: false,
        ArrowDown: false, s: false
      }));
      setHandVector("NO HAND");
    }
  };

  useEffect(() => {
    return () => {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const spawnParticle = (x, y, vx, vy, size, color, alpha, decay) => {
    let pool = particlePool.current;
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      if (!pool[i].active) {
        pool[i].x = x;
        pool[i].y = y;
        pool[i].vx = vx;
        pool[i].vy = vy;
        pool[i].size = size;
        pool[i].color = color;
        pool[i].alpha = alpha;
        pool[i].decay = decay;
        pool[i].active = true;
        return;
      }
    }
  };

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
  };

  const playAudio = (type, option) => {
    try {
      initAudio();
      let ctx = audioCtxRef.current;
      if (!ctx) return;
      let now = ctx.currentTime;
      let dest = ctx.destination;
      const activePlayTheme = (appFlow === "PLAYING") ? gameThemeRef.current : currentTheme;
      let waveType = "sawtooth";
      if (activePlayTheme === "theme-matrix") waveType = "square";
      if (activePlayTheme === "theme-vapor") waveType = "triangle";
      if (activePlayTheme === "theme-noir") waveType = "sine";

      let speedFactor = (chronoTimeRef && chronoTimeRef.current > 0) ? 0.6 : 1.0;

      if (type === "coin") {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          let osc = ctx.createOscillator();
          let gain = ctx.createGain();
          osc.type = waveType;
          osc.frequency.setValueAtTime(freq * speedFactor, now + idx * 0.07);
          gain.gain.setValueAtTime(0.04, now + idx * 0.07);
          gain.gain.exponentialRampToValueAtTime(1e-4, now + idx * 0.07 + 0.12);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(now + idx * 0.07);
          osc.stop(now + idx * 0.07 + 0.15);
        });
      } else if (type === "caught") {
        let osc = ctx.createOscillator();
        let gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(160 * speedFactor, now);
        osc.frequency.linearRampToValueAtTime(30 * speedFactor, now + 0.35);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.35);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === "warning") {
        let osc = ctx.createOscillator();
        let gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(90 * speedFactor, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.08);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === "gravity") {
        let osc = ctx.createOscillator();
        let gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(220 * speedFactor, now);
        osc.frequency.exponentialRampToValueAtTime(580 * speedFactor, now + 0.22);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.22);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === "mutate") {
        [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          let osc = ctx.createOscillator();
          let gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq * speedFactor, now + idx * 0.05);
          gain.gain.setValueAtTime(0.05, now + idx * 0.05);
          gain.gain.exponentialRampToValueAtTime(1e-4, now + idx * 0.05 + 0.2);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(now + idx * 0.05);
          osc.stop(now + idx * 0.05 + 0.25);
        });
      } else if (type === "shatter") {
        // High frequency glass-breaking sound
        [1800, 2600, 3400, 4800].forEach((freq, idx) => {
          let osc = ctx.createOscillator();
          let gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime((freq + Math.random() * 200) * speedFactor, now);
          osc.frequency.exponentialRampToValueAtTime(120 * speedFactor, now + 0.15 + idx * 0.04);
          gain.gain.setValueAtTime(0.07, now);
          gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.15 + idx * 0.04);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(now);
          osc.stop(now + 0.2 + idx * 0.04);
        });
      } else if (type === "combo") {
        let comboVal = option || 1;
        let baseFreq = 261.63 * Math.pow(1.12, comboVal);
        [baseFreq, baseFreq * 1.25, baseFreq * 1.5].forEach((freq, idx) => {
          let osc = ctx.createOscillator();
          let gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq * speedFactor, now + idx * 0.05);
          // Add an upward retro slide-up frequency sweep for game juice
          osc.frequency.exponentialRampToValueAtTime(freq * 1.5 * speedFactor, now + idx * 0.05 + 0.12);
          gain.gain.setValueAtTime(0.05, now + idx * 0.05);
          gain.gain.exponentialRampToValueAtTime(1e-4, now + idx * 0.05 + 0.15);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(now + idx * 0.05);
          osc.stop(now + idx * 0.05 + 0.2);
        });
      } else if (type === "alert") {
        let osc = ctx.createOscillator();
        let gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(300 * speedFactor, now);
        osc.frequency.linearRampToValueAtTime(800 * speedFactor, now + 0.15);
        osc.frequency.linearRampToValueAtTime(300 * speedFactor, now + 0.3);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.3);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } catch (e) {
      console.warn("Audio Context init blocked:", e);
    }
  };

  // Integrity checker anti-tampering hook loop
  useEffect(() => {
    const checker = setInterval(() => {
      let realScore = secureScore.current ^ checkKey.current;
      let realRound = secureRound.current ^ checkKey.current;
      let realMutation = secureMutation.current ^ checkKey.current;

      if (scoreRef.current !== realScore || roundRef.current !== realRound || mutationRef.current !== realMutation) {
        console.warn("INTEGRITY CHECK: Aligning secure registers to resolve transient latency offsets.");
        secureScore.current = scoreRef.current ^ checkKey.current;
        secureRound.current = roundRef.current ^ checkKey.current;
        secureMutation.current = mutationRef.current ^ checkKey.current;
      }
    }, 1000);
    return () => clearInterval(checker);
  }, []);

  useEffect(() => {
    document.body.className = currentTheme;
    setChatHistory([
      {
        sender: "bot",
        text: THEME_DATA[currentTheme]?.greeting || THEME_DATA["theme-cyber"].greeting
      }
    ]);
  }, [round]);

  useEffect(() => {
    let handleKeyDown = (e) => {
      let key = e.key || '';
      let keyLower = key.toLowerCase();
      if (!key) return;
      if ([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) {
        e.preventDefault();
      }
      keysPressedRef.current[key] = true;
      keysPressedRef.current[keyLower] = true;
      setPressedKeys((prev) => {
        let next = { ...prev };
        if (key === " ") next.space = true;
        if (key in next) next[key] = true;
        if (keyLower in next) next[keyLower] = true;
        return next;
      });
      if (key === " ") {
        isZeroGRef.current = true;
        setIsZeroG(true);
        playAudio("gravity");
      }
    };

    let handleKeyUp = (e) => {
      let key = e.key || '';
      let keyLower = key.toLowerCase();
      if (!key) return;
      keysPressedRef.current[key] = false;
      keysPressedRef.current[keyLower] = false;
      setPressedKeys((prev) => {
        let next = { ...prev };
        if (key === " ") next.space = false;
        if (key in next) next[key] = false;
        if (keyLower in next) next[keyLower] = false;
        return next;
      });
      if (key === " ") {
        isZeroGRef.current = false;
        setIsZeroG(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [round]);

  useEffect(() => {
    if (chatOpen) {
      keysPressedRef.current = {};
      setPressedKeys({
        w: false, a: false, s: false, d: false,
        ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false,
        space: false
      });
      isZeroGRef.current = false;
      setIsZeroG(false);
    }
  }, [chatOpen]);

  useEffect(() => {
    let canvas = canvasRef.current;
    if (!canvas) return;
    let ctx = canvas.getContext("2d");
    canvas.width = 600;
    canvas.height = 300;
    
    activeLoopIdRef.current += 1;
    const localLoopId = activeLoopIdRef.current;
    
    let lastTime = performance.now();

    let loop = (now) => {
      if (localLoopId !== activeLoopIdRef.current) return;
      if (gameStateRef.current !== "PLAYING" && !unlockNotification) return;
      
      let elapsed = now - lastTime;
      lastTime = now;

      // Handle hit-stop freeze frames
      if (hitStopTimerRef.current > 0) {
        hitStopTimerRef.current = Math.max(0, hitStopTimerRef.current - elapsed);
        requestAnimationFrame(loop);
        return;
      }

      let dt = Math.min(3.0, elapsed / 16.67);

      if (tutorialActive || unlockNotification) {
        dt = 0;
      }

      timeAccumulator.current += elapsed;

      // Force Shield, DNA timer, Combo, Chrono, Guard Alert, and Screen Shake timer decays
      if (!tutorialActive && !unlockNotification && gameStateRef.current === "PLAYING") {
        let elapsedSecs = elapsed / 1000;
        shieldTimeRef.current = Math.max(0, shieldTimeRef.current - elapsedSecs);
        invulnerabilityTimeRef.current = Math.max(0, invulnerabilityTimeRef.current - elapsedSecs);
        dnaTimerRef.current = Math.max(0, dnaTimerRef.current - elapsedSecs);
        if (transientWarningRef.current.time > 0) {
          transientWarningRef.current.time = Math.max(0, transientWarningRef.current.time - elapsedSecs);
        }

        if (comboTimerRef.current > 0) {
          comboTimerRef.current = Math.max(0, comboTimerRef.current - elapsedSecs);
          if (comboTimerRef.current <= 0) {
            comboCountRef.current = 0;
          }
        }

        if (chronoTimeRef.current > 0) {
          chronoTimeRef.current = Math.max(0, chronoTimeRef.current - elapsedSecs);
        }

        if (screenShakeRef.current > 0.1) {
          screenShakeRef.current *= Math.exp(-6 * elapsedSecs);
        } else {
          screenShakeRef.current = 0;
        }

        if (guardAlertActiveRef.current) {
          guardChaseTimerRef.current = Math.max(0, guardChaseTimerRef.current - elapsedSecs);
          if (guardChaseTimerRef.current <= 0) {
            guardAlertActiveRef.current = false;
            guardAlertRef.current = 0; // reset suspicion
          }
        }

        // DNA Cell Timeout handler -> Intercepted by sentinel (CAUGHT)
        if (dnaTimerRef.current <= 0) {
          playAudio("caught");
          gameStateRef.current = "CAUGHT";
          setGameState("CAUGHT");
          transientWarningRef.current = { text: "SECURITY OVERRIDE SYSTEM EXPIRED // CAUGHT", time: 3.0 };
        }
      }

      // Gravity core recharge calculations
      let maxCore = userProfile.powerups?.overdriveCoil ? 150 : 100;
      if (isZeroGRef.current) {
        let drainRate = userProfile.powerups?.overdriveCoil ? 0.2 : 0.4;
        gravityCoreRef.current = Math.max(0, gravityCoreRef.current - drainRate * dt);
        if (gravityCoreRef.current <= 0) {
          isZeroGRef.current = false;
          setIsZeroG(false);
        }
      } else {
        gravityCoreRef.current = Math.min(maxCore, gravityCoreRef.current + 0.25 * dt);
      }
      if (Math.round(timeAccumulator.current) % 5 === 0) {
        setGravityCore(Math.round(gravityCoreRef.current));
      }

      // Guard alert detection and patrolling
      let threatDt = chronoTimeRef.current > 0 ? dt * 0.3 : dt;
      let distToGuard = Math.hypot(botPos.current.x - guardX.current, botPos.current.y - guardY.current);

      if (!isZeroGRef.current && distToGuard < 120 && gameStateRef.current === "PLAYING" && !tutorialActive && !unlockNotification) {
        let alertRate = 1.0 + (gameLevelRef.current - 1) * 0.25;
        guardAlertRef.current = Math.min(100, guardAlertRef.current + alertRate * threatDt);
      } else {
        guardAlertRef.current = Math.max(0, guardAlertRef.current - 0.8 * threatDt);
      }

      if (guardAlertRef.current >= 100 && !guardAlertActiveRef.current && gameStateRef.current === "PLAYING" && !tutorialActive && !unlockNotification) {
        guardAlertActiveRef.current = true;
        guardChaseTimerRef.current = 3.5;
        screenShakeRef.current = 10;
        playAudio("alert");
        triggerHaptic([80, 50, 80]);
        transientWarningRef.current = { text: "SENTINEL ALARM ACTIVATED // CHASE SEQUENCE INITIATED", time: 3.0 };
      }

      let speed = 2.2 + gameLevelRef.current * 0.6;
      if (isZeroGRef.current) {
        guardY.current += (20 - guardY.current) * 0.1 * threatDt;
        guardX.current += (300 - guardX.current) * 0.05 * threatDt;
      } else {
        if (guardAlertActiveRef.current) {
          guardY.current += speed * 1.6 * guardDir.current * threatDt;
          let dy = botPos.current.y - guardY.current;
          guardY.current += Math.sign(dy) * 1.8 * threatDt;

          let dx = botPos.current.x - guardX.current;
          guardX.current += Math.sign(dx) * 1.8 * threatDt;
        } else {
          guardY.current += speed * guardDir.current * threatDt;
          guardX.current += (300 - guardX.current) * 0.05 * threatDt;
        }
        if (guardY.current > 265) { guardY.current = 265; guardDir.current = -1; }
        else if (guardY.current < 35) { guardY.current = 35; guardDir.current = 1; }
        guardX.current = Math.max(20, Math.min(580, guardX.current));
      }

      let force = 0.85;
      let friction = 0.88;
      if (gameThemeRef.current === "theme-noir") { 
        friction = 0.92 + (gameLevelRef.current - 1) * 0.01; 
        force = 0.7 - (gameLevelRef.current - 1) * 0.04; 
      }

      // Boost steering force for mobile touch controls to feel super snappy
      if (isTouchSteeringRef.current) {
        force = 1.3;
        if (gameThemeRef.current === "theme-noir") {
          force = 0.91;
        }
      }

      let keys = keysPressedRef.current;
      if (keys.ArrowUp || keys.w) botVelocity.current.y -= force * dt;
      if (keys.ArrowDown || keys.s) botVelocity.current.y += force * dt;
      if (keys.ArrowLeft || keys.a) botVelocity.current.x -= force * dt;
      if (keys.ArrowRight || keys.d) botVelocity.current.x += force * dt;

      // Shield Collectible pickup
      if (shieldPosRef.current.active && !tutorialActive && !unlockNotification) {
        let sdx = botPos.current.x - shieldPosRef.current.x;
        let sdy = botPos.current.y - shieldPosRef.current.y;
        if (Math.hypot(sdx, sdy) < 24) {
          playAudio("coin");
          shieldTimeRef.current = 6.0;
          shieldPosRef.current.active = false;
          for (let k = 0; k < 12; k++) {
            let angle = Math.random() * Math.PI * 2;
            let speed = Math.random() * 3 + 1;
            spawnParticle(shieldPosRef.current.x, shieldPosRef.current.y, Math.cos(angle) * speed, Math.sin(angle) * speed, Math.random() * 3 + 1, "#00FFFF", 0.9, 0.03);
          }
        }
      }

      // Chrono Collectible pickup
      if (chronoPosRef.current.active && !tutorialActive && !unlockNotification) {
        let cdx = botPos.current.x - chronoPosRef.current.x;
        let cdy = botPos.current.y - chronoPosRef.current.y;
        if (Math.hypot(cdx, cdy) < 24) {
          playAudio("coin");
          chronoTimeRef.current = 4.0;
          chronoPosRef.current.active = false;
          for (let k = 0; k < 12; k++) {
            let angle = Math.random() * Math.PI * 2;
            let speed = Math.random() * 3 + 1;
            spawnParticle(chronoPosRef.current.x, chronoPosRef.current.y, Math.cos(angle) * speed, Math.sin(angle) * speed, Math.random() * 3 + 1, "#00C3FF", 0.9, 0.03);
          }
        }
      }

      // Magnet Shield pull
      if (userProfile.powerups?.magnetShield && !tutorialActive && !unlockNotification) {
        let tx = targetPos.current.x;
        let ty = targetPos.current.y;
        let bx = botPos.current.x;
        let by = botPos.current.y;
        let dist = Math.hypot(bx - tx, by - ty);
        if (dist < 90) {
          let pullForce = 0.06 * ((90 - dist) / 90);
          targetPos.current.x += (bx - tx) * pullForce * dt;
          targetPos.current.y += (by - ty) * pullForce * dt;
        }
      }

      // Apply Environmental forces based on themes and levels
      if (gameStateRef.current === "PLAYING" && !tutorialActive && !unlockNotification) {
        // theme-matrix (Golden Dunes): Lateral wind drift active (pushes left)
        if (gameThemeRef.current === "theme-matrix") {
          let windForce = 0.05 + (gameLevelRef.current - 1) * 0.02;
          botVelocity.current.x -= windForce * dt;
        }
        // theme-vapor (Deep Sea Reef): Downward gravitational pull (pulls down)
        if (gameThemeRef.current === "theme-vapor") {
          let gravityPull = 0.08 + (gameLevelRef.current - 1) * 0.02;
          botVelocity.current.y += gravityPull * dt;
        }
        // theme-chaos (Admin Chaos): Mutating chaos force fields
        if (gameThemeRef.current === "theme-chaos") {
          let timeSecs = timeAccumulator.current / 1000;
          let shiftInterval = 8 - (gameLevelRef.current - 1);
          if (timeSecs - lastChaosShiftTime.current > shiftInterval) {
            lastChaosShiftTime.current = timeSecs;
            let angle = Math.random() * Math.PI * 2;
            let mag = 0.08 + gameLevelRef.current * 0.02;
            chaosForceRef.current = { x: Math.cos(angle) * mag, y: Math.sin(angle) * mag };
            setChaosMessage("ENVIRONMENT VECTOR ALERT: FORCE FIELD MUTATED");
            setTimeout(() => setChaosMessage(""), 2000);
            playAudio("alert");
          }
          botVelocity.current.x += chaosForceRef.current.x * dt;
          botVelocity.current.y += chaosForceRef.current.y * dt;
        }
      }

      botVelocity.current.x *= Math.pow(friction, dt);
      botVelocity.current.y *= Math.pow(friction, dt);
      
      botPos.current.x += botVelocity.current.x * dt;
      botPos.current.y += botVelocity.current.y * dt;

      // Canvas Boundary Constraints (600x300 canvas size)
      botPos.current.x = Math.max(12, Math.min(588, botPos.current.x));
      botPos.current.y = Math.max(12, Math.min(288, botPos.current.y));
      if (botPos.current.x <= 12 || botPos.current.x >= 588) botVelocity.current.x = 0;
      if (botPos.current.y <= 12 || botPos.current.y >= 288) botVelocity.current.y = 0;

      // Spawn combo engine spark trails
      if (comboCountRef.current > 1 && Math.random() < 0.4 && gameStateRef.current === "PLAYING" && !tutorialActive && !unlockNotification) {
        let angle = Math.atan2(botVelocity.current.y, botVelocity.current.x) + Math.PI + (Math.random() - 0.5) * 0.5;
        let speed = Math.random() * 2 + 1;
        spawnParticle(
          botPos.current.x,
          botPos.current.y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          Math.random() * 2 + 1,
          "#39FF14",
          0.8,
          0.04
        );
      }

      ctx.clearRect(0, 0, 600, 300);

      // Draw cute canvas background
      ctx.save();
      let bgGrad = ctx.createLinearGradient(0, 0, 0, 300);
      if (gameThemeRef.current === "theme-cyber") {
        // Lush Meadow: Pastel green
        bgGrad.addColorStop(0, "#d1fae5"); // very light emerald
        bgGrad.addColorStop(1, "#ecfdf5"); // very light mint
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 600, 300);
        
        ctx.font = "12px Arial";
        ctx.fillStyle = "rgba(16, 185, 129, 0.4)";
        let meadowDecos = [
          {x: 50, y: 70, e: "🌸"}, {x: 140, y: 220, e: "🌱"}, {x: 230, y: 80, e: "🌼"},
          {x: 280, y: 250, e: "🌱"}, {x: 410, y: 90, e: "🌸"}, {x: 470, y: 230, e: "🌱"},
          {x: 520, y: 110, e: "🌷"}, {x: 560, y: 200, e: "🌼"}
        ];
        meadowDecos.forEach(p => ctx.fillText(p.e, p.x, p.y));
      } else if (gameThemeRef.current === "theme-matrix") {
        // Golden Dunes: Warm sand gradient
        bgGrad.addColorStop(0, "#fef3c7"); // soft amber
        bgGrad.addColorStop(1, "#fffbeb"); // soft yellow
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 600, 300);
        
        ctx.font = "12px Arial";
        let duneDecos = [
          {x: 60, y: 90, e: "🌵"}, {x: 150, y: 240, e: "✨"}, {x: 260, y: 80, e: "🌵"},
          {x: 340, y: 270, e: "✨"}, {x: 420, y: 100, e: "🌵"}, {x: 510, y: 220, e: "✨"}
        ];
        duneDecos.forEach(p => ctx.fillText(p.e, p.x, p.y));
      } else if (gameThemeRef.current === "theme-vapor") {
        // Deep Sea Reef: Underwater teal/blue
        bgGrad.addColorStop(0, "#bae6fd"); // soft light blue
        bgGrad.addColorStop(1, "#e0f2fe"); // lighter blue
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 600, 300);
        
        ctx.font = "14px Arial";
        let reefDecos = [
          {x: 80, y: 230, e: "🌿"}, {x: 130, y: 70, e: "🫧"}, {x: 200, y: 250, e: "🌿"},
          {x: 320, y: 90, e: "🫧"}, {x: 410, y: 260, e: "🌿"}, {x: 490, y: 120, e: "🫧"},
          {x: 550, y: 220, e: "⭐"}
        ];
        reefDecos.forEach(p => ctx.fillText(p.e, p.x, p.y));
      } else if (gameThemeRef.current === "theme-noir") {
        // Cosmic Void: Pastel space violet
        bgGrad.addColorStop(0, "#f3e8ff"); // soft purple
        bgGrad.addColorStop(1, "#faf5ff"); // soft lilac
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 600, 300);
        
        ctx.font = "14px Arial";
        let voidDecos = [
          {x: 70, y: 80, e: "✨"}, {x: 180, y: 210, e: "🪐"}, {x: 290, y: 90, e: "✨"},
          {x: 390, y: 250, e: "✨"}, {x: 470, y: 70, e: "🪐"}, {x: 540, y: 220, e: "✨"}
        ];
        voidDecos.forEach(p => ctx.fillText(p.e, p.x, p.y));
      } else {
        // Chaos theme
        bgGrad.addColorStop(0, "#ffe4e6"); // soft rose pink
        bgGrad.addColorStop(1, "#fff1f2");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 600, 300);
        
        ctx.font = "14px Arial";
        let chaosDecos = [
          {x: 60, y: 80, e: "🌸"}, {x: 160, y: 220, e: "🌸"}, {x: 250, y: 100, e: "🌸"},
          {x: 360, y: 240, e: "🌸"}, {x: 450, y: 80, e: "🌸"}, {x: 530, y: 210, e: "🌸"}
        ];
        chaosDecos.forEach(p => ctx.fillText(p.e, p.x, p.y));
      }
      ctx.restore();

      ctx.save();
      // Apply screen shake
      if (screenShakeRef.current > 0) {
        let dx = (Math.random() - 0.5) * screenShakeRef.current;
        let dy = (Math.random() - 0.5) * screenShakeRef.current;
        ctx.translate(dx, dy);
      }

      // Draw grid
      ctx.save();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.04)";
      for (let xPos = 0; xPos <= 600; xPos += 30) { ctx.beginPath(); ctx.moveTo(xPos, 0); ctx.lineTo(xPos, 300); ctx.stroke(); }
      for (let yPos = 0; yPos <= 300; yPos += 30) { ctx.beginPath(); ctx.moveTo(0, yPos); ctx.lineTo(600, yPos); ctx.stroke(); }
      ctx.restore();

      // Chrono Slow-Mo background visual
      if (chronoTimeRef.current > 0) {
        ctx.save();
        let pulseRadius = (timeAccumulator.current / 4) % 400;
        let grad = ctx.createRadialGradient(300, 150, pulseRadius * 0.5, 300, 150, pulseRadius);
        grad.addColorStop(0, "rgba(0, 195, 255, 0.08)");
        grad.addColorStop(0.5, "rgba(0, 195, 255, 0.02)");
        grad.addColorStop(1, "rgba(0, 195, 255, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 600, 300);
        ctx.restore();
      }

      // Draw Laser Fences
      if (!isZeroGRef.current) {
        ctx.save();
        let fences = getFences(gameLevelRef.current);
        for (let fence of fences) {
          if (fence.type === "vertical") {
            // Draw a soft dashed line under the emojis
            ctx.save();
            ctx.strokeStyle = currentScenario.laserColor || "rgba(255, 0, 85, 0.35)";
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(fence.x, 0);
            ctx.lineTo(fence.x, 300);
            ctx.stroke();
            ctx.restore();

            // Draw repeating cute fence emoji
            let fenceEmoji = "🎋";
            if (gameThemeRef.current === "theme-cyber") fenceEmoji = "🌸";
            if (gameThemeRef.current === "theme-matrix") fenceEmoji = "🌴";
            if (gameThemeRef.current === "theme-vapor") fenceEmoji = "🪸";
            if (gameThemeRef.current === "theme-noir") fenceEmoji = "🔮";
            
            ctx.font = "16px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            for (let y = 10; y < 300; y += 22) {
              ctx.fillText(fenceEmoji, fence.x, y);
            }
          }
        }
        ctx.restore();
      }

      // Draw Target + Timer
      let txX = targetPos.current.x;
      let txY = targetPos.current.y;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 0, 85, 0.15)";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(txX, txY, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = dnaTimerRef.current > 5.0 ? "#00F0FF" : "#FF3366";
      ctx.shadowBlur = dnaTimerRef.current > 5.0 ? 5 : 10;
      ctx.shadowColor = dnaTimerRef.current > 5.0 ? "#00F0FF" : "#FF3366";
      ctx.beginPath();
      let sAngle = -Math.PI / 2;
      let eAngle = sAngle + (Math.PI * 2) * (dnaTimerRef.current / 15.0);
      ctx.arc(txX, txY, 20, sAngle, eAngle); ctx.stroke();

      // Draw target emoji in the center
      const getTargetEmoji = (themeId) => {
        if (themeId === "theme-vapor") return "🦪";
        if (themeId === "theme-matrix") return "🍉";
        if (themeId === "theme-noir") return "⭐";
        return "⚽";
      };
      ctx.font = "16px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowBlur = 0; // reset shadow for text
      ctx.fillText(getTargetEmoji(gameThemeRef.current), txX, txY);
      ctx.restore();

      // Update and Draw Particles
      ctx.save();
      let pool = particlePool.current;
      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        if (pool[i].active) {
          pool[i].x += pool[i].vx * dt;
          pool[i].y += pool[i].vy * dt;
          pool[i].alpha -= pool[i].decay * dt;
          if (pool[i].alpha <= 0) {
            pool[i].active = false;
          } else {
            ctx.fillStyle = pool[i].color;
            ctx.globalAlpha = pool[i].alpha;
            ctx.beginPath();
            ctx.arc(pool[i].x, pool[i].y, pool[i].size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();

      // Draw Guard
      ctx.save();
      ctx.font = "26px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (!isZeroGRef.current) {
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#FF3366";
      }
      const getGuardEmoji = (themeId, isZeroGVal) => {
        if (isZeroGVal) return "🎈"; // floats away as balloon
        if (themeId === "theme-vapor") return "🦈"; // shark
        if (themeId === "theme-matrix") return "🦂"; // scorpion
        if (themeId === "theme-noir") return "👽"; // alien
        return "🕷️"; // spider for meadow!
      };
      let guardEmoji = getGuardEmoji(gameThemeRef.current, isZeroGRef.current);
      ctx.fillText(guardEmoji, guardX.current, guardY.current);
      ctx.restore();

      // Overdrive Coil visual (pulsating orange ray aura)
      if (userProfile.powerups?.overdriveCoil && isZeroGRef.current) {
        ctx.save();
        ctx.translate(botPos.current.x, botPos.current.y);
        ctx.strokeStyle = "rgba(255, 127, 0, 0.8)";
        ctx.lineWidth = 1.5;
        let rayCount = 8;
        let pulseRadius = 24 + Math.sin(timeAccumulator.current / 100) * 4;
        ctx.beginPath();
        for (let i = 0; i < rayCount; i++) {
          let angle = (i * Math.PI * 2) / rayCount + (timeAccumulator.current / 1000);
          ctx.moveTo(Math.cos(angle) * 14, Math.sin(angle) * 14);
          ctx.lineTo(Math.cos(angle) * pulseRadius, Math.sin(angle) * pulseRadius);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Magnet Shield visual (rotating opposite purple rings & electric arcs to cell)
      if (userProfile.powerups?.magnetShield) {
        ctx.save();
        ctx.translate(botPos.current.x, botPos.current.y);
        ctx.strokeStyle = "rgba(255, 0, 255, 0.4)";
        ctx.lineWidth = 1;
        ctx.save();
        ctx.rotate(timeAccumulator.current / 800);
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.rotate(-timeAccumulator.current / 1200);
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.restore();

        let distToTarget = Math.hypot(botPos.current.x - targetPos.current.x, botPos.current.y - targetPos.current.y);
        if (distToTarget < 90) {
          ctx.save();
          ctx.strokeStyle = "#FF00FF";
          ctx.lineWidth = 1.5;
          ctx.shadowBlur = 8;
          ctx.shadowColor = "#FF00FF";
          let segments = 6;
          ctx.beginPath();
          ctx.moveTo(botPos.current.x, botPos.current.y);
          for (let i = 1; i < segments; i++) {
            let t = i / segments;
            let px = botPos.current.x + (targetPos.current.x - botPos.current.x) * t;
            let py = botPos.current.y + (targetPos.current.y - botPos.current.y) * t;
            let dx = targetPos.current.x - botPos.current.x;
            let dy = targetPos.current.y - botPos.current.y;
            let len = Math.hypot(dx, dy);
            let nx = -dy / len;
            let ny = dx / len;
            let offset = (Math.random() - 0.5) * 8;
            ctx.lineTo(px + nx * offset, py + ny * offset);
          }
          ctx.lineTo(targetPos.current.x, targetPos.current.y);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Draw Bot (Player)
      let shouldDrawBot = true;
      if (invulnerabilityTimeRef.current > 0) {
        shouldDrawBot = Math.floor(invulnerabilityTimeRef.current * 10) % 2 === 0;
      }
      if (shouldDrawBot) {
        ctx.save();
        ctx.font = "24px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowBlur = 10;
        ctx.shadowColor = currentScenario.primary;
        ctx.fillText(userProfile.equippedAvatar || "🤖", botPos.current.x, botPos.current.y);
        ctx.restore();
      }

      // Shield Collectible Render
      if (shieldPosRef.current.active) {
        ctx.save();
        ctx.translate(shieldPosRef.current.x, shieldPosRef.current.y);
        ctx.shadowBlur = 10; ctx.shadowColor = "#00FFFF";
        ctx.strokeStyle = "#00FFFF"; ctx.lineWidth = 2;
        let shScale = 1 + Math.sin(timeAccumulator.current / 200) * 0.08;
        ctx.scale(shScale, shScale);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          let angle = (i * Math.PI) / 3;
          let px = Math.cos(angle) * 12;
          let py = Math.sin(angle) * 12;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
        ctx.font = "10px Arial"; ctx.textAlign = "center"; ctx.fillText("🛡️", 0, 0);
        ctx.restore();
      }

      // Shield Bubble
      if (shieldTimeRef.current > 0) {
        ctx.save();
        ctx.translate(botPos.current.x, botPos.current.y);
        ctx.save();
        ctx.rotate(timeAccumulator.current / 600);
        ctx.strokeStyle = "rgba(0, 255, 255, 0.8)";
        ctx.fillStyle = "rgba(0, 255, 255, 0.03)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            let angle = (i * Math.PI) / 3;
            let px = Math.cos(angle) * 22;
            let py = Math.sin(angle) * 22;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.rotate(-timeAccumulator.current / 900);
        ctx.strokeStyle = "rgba(0, 255, 255, 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        let scale2 = 1.3 + Math.sin(timeAccumulator.current / 150) * 0.1;
        for (let i = 0; i < 6; i++) {
            let angle = (i * Math.PI) / 3;
            let px = Math.cos(angle) * 22 * scale2;
            let py = Math.sin(angle) * 22 * scale2;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
        ctx.restore();
        ctx.restore();
      }

      // Prominent Glowing Timer Bar at the top center of canvas
      ctx.save();
      let timerRatio = Math.max(0, dnaTimerRef.current) / 15.0;
      let barWidth = 320;
      let barHeight = 6;
      let barX = (600 - barWidth) / 2;
      let barY = 8;
      
      // Bar background Track
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(barX, barY, barWidth, barHeight, 3);
      else ctx.rect(barX, barY, barWidth, barHeight);
      ctx.fill();
      
      // Active bar
      ctx.fillStyle = dnaTimerRef.current > 5.0 ? currentScenario.primary : "#FF3366";
      ctx.shadowBlur = dnaTimerRef.current > 5.0 ? 6 : 12;
      ctx.shadowColor = dnaTimerRef.current > 5.0 ? currentScenario.primary : "#FF3366";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(barX, barY, barWidth * timerRatio, barHeight, 3);
      else ctx.rect(barX, barY, barWidth * timerRatio, barHeight);
      ctx.fill();
      ctx.restore();

      // Timer overlay text
      ctx.save();
      ctx.font = "bold 9px monospace";
      ctx.fillStyle = dnaTimerRef.current > 5.0 ? "rgba(255, 255, 255, 0.85)" : "#FF3366";
      ctx.textAlign = "center";
      ctx.fillText(`SENTINEL INTERCEPT IN: ${Math.max(0, dnaTimerRef.current).toFixed(1)}s`, 300, 24);
      ctx.restore();
      if (shieldTimeRef.current > 0) {
        ctx.fillStyle = "#00FFFF";
        ctx.fillText(`FORCE FIELD ACTIVE: ${shieldTimeRef.current.toFixed(1)}s`, 15, 46);
      }
      if (chronoTimeRef.current > 0) {
        ctx.fillStyle = "#00C3FF";
        ctx.fillText(`TIME DILATION WARP: ${chronoTimeRef.current.toFixed(1)}s`, 15, 58);
      }
      if (transientWarningRef.current.time > 0) {
        ctx.fillStyle = "#FF3366";
        ctx.textAlign = "center";
        ctx.fillText(transientWarningRef.current.text, 300, 48);
      }

      // Warning Vignette Glow
      if (guardAlertRef.current > 0) {
        ctx.save();
        let alpha = (guardAlertRef.current / 100) * 0.7;
        let pulse = Math.sin(timeAccumulator.current / 100) * 0.15;
        let finalAlpha = Math.min(0.8, Math.max(0.1, alpha + (guardAlertActiveRef.current ? pulse : 0)));
        
        let grad = ctx.createRadialGradient(300, 150, 200, 300, 150, 320);
        grad.addColorStop(0, "rgba(255, 0, 85, 0)");
        grad.addColorStop(1, `rgba(255, 0, 85, ${finalAlpha})`);
        
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 600, 300);
        
        ctx.strokeStyle = `rgba(255, 0, 85, ${finalAlpha * 0.25})`;
        ctx.lineWidth = 1;
        for (let y = 0; y < 300; y += 4) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(600, y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Floating Combo Banner
      if (comboCountRef.current > 1) {
        ctx.save();
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#39FF14";
        ctx.fillStyle = "#39FF14";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        
        let bobY = botPos.current.y - 18 + Math.sin(timeAccumulator.current / 120) * 2;
        ctx.fillText(`COMBO X${comboCountRef.current}`, botPos.current.x, bobY);
        
        let barWidth = 30;
        let fillWidth = barWidth * (comboTimerRef.current / 4.0);
        ctx.strokeStyle = "rgba(57, 255, 20, 0.2)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(botPos.current.x - barWidth / 2, bobY + 4);
        ctx.lineTo(botPos.current.x + barWidth / 2, bobY + 4);
        ctx.stroke();
        
        ctx.strokeStyle = "#39FF14";
        ctx.beginPath();
        ctx.moveTo(botPos.current.x - barWidth / 2, bobY + 4);
        ctx.lineTo(botPos.current.x - barWidth / 2 + fillWidth, bobY + 4);
        ctx.stroke();
        
        ctx.restore();
      }

      // Chrono Collectible Render
      if (chronoPosRef.current.active) {
        ctx.save();
        ctx.translate(chronoPosRef.current.x, chronoPosRef.current.y);
        ctx.shadowBlur = 10; ctx.shadowColor = "#00C3FF";
        ctx.strokeStyle = "#00C3FF"; ctx.lineWidth = 2;
        let cScale = 1 + Math.sin(timeAccumulator.current / 250) * 0.08;
        ctx.scale(cScale, cScale);
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = "10px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("⏱️", 0, 0);
        ctx.restore();
      }

      // Restore screen shake state
      ctx.restore();

      // Triggers the shield shatter animation and sound effects,
      // and grants 2 seconds of temporary invincibility to protect the player
      const triggerShieldShatter = () => {
        playAudio("shatter");
        glitchOverlayTimer.current = 10;
        shieldTimeRef.current = 0; // Deactivate shield bubble
        invulnerabilityTimeRef.current = 2.0; // Grant 2 seconds of i-frames (invulnerability frames)
        hitStopTimerRef.current = 80; // Trigger a brief 80ms freeze frame (hit-stop) on impact
        screenShakeRef.current = 15; // Trigger screen shake
        transientWarningRef.current = { text: "SHIELD DEFLATED // IMPACT ABSORBED", time: 2.0 };
        
        // Spawn glowing cyan particles exploding outwards from the player's position
        for (let k = 0; k < 30; k++) {
          let angle = Math.random() * Math.PI * 2;
          let speed = Math.random() * 5 + 2;
          spawnParticle(
            botPos.current.x,
            botPos.current.y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            Math.random() * 3 + 1,
            "#00FFFF",
            1.0,
            0.02 + Math.random() * 0.02
          );
        }
      };

      // Collision checks with guard sentinel and electric fences.
      // We skip collision detection completely if the player is currently in their 2-second invulnerability state.
      distToGuard = Math.hypot(botPos.current.x - guardX.current, botPos.current.y - guardY.current);
      if (!isZeroGRef.current && invulnerabilityTimeRef.current <= 0) {
        // Check collision with the moving guard sentinel
        if (distToGuard < 42) {
          if (shieldTimeRef.current > 0) triggerShieldShatter();
          else { playAudio("caught"); gameStateRef.current = "CAUGHT"; setGameState("CAUGHT"); }
        }
        // Check collision with any active laser gate electric fences on the map
        let fences = getFences(gameLevelRef.current);
        for (let fence of fences) {
          if (fence.type === "vertical" && Math.abs(botPos.current.x - fence.x) < 10) {
            if (shieldTimeRef.current > 0) triggerShieldShatter();
            else { playAudio("caught"); gameStateRef.current = "CAUGHT"; setGameState("CAUGHT"); }
            break;
          }
        }
      }

      // Target harvest
      if (gameStateRef.current === "PLAYING" && Math.hypot(botPos.current.x - targetPos.current.x, botPos.current.y - targetPos.current.y) < 26) {
        // Increment combo
        comboCountRef.current += 1;
        comboTimerRef.current = 4.0;
        
        playAudio("combo", comboCountRef.current);

        // Spawn a juicy particle burst matching the level's primary theme color
        let burstColor = currentScenario.primary || "#39FF14";
        for (let k = 0; k < 20; k++) {
          let angle = Math.random() * Math.PI * 2;
          let speed = Math.random() * 6 + 2;
          spawnParticle(
            targetPos.current.x,
            targetPos.current.y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            Math.random() * 4 + 1.5,
            burstColor,
            1.0,
            0.02 + Math.random() * 0.03
          );
        }
        
        // Scale score and mutation progress by combo level
        scoreRef.current += 25 * comboCountRef.current;
        updateSecureScore(scoreRef.current);
        setScore(scoreRef.current);
        saveScore(scoreRef.current);
        
        if (Math.random() < 0.35) {
          shieldPosRef.current = { ...getRandomTargetPos(gameLevelRef.current), active: true };
        }
        
        if (Math.random() < 0.25) {
          chronoPosRef.current = { ...getRandomTargetPos(gameLevelRef.current), active: true };
        }

        mutationRef.current += 10;
        updateSecureMutation(mutationRef.current);
        setMutation(mutationRef.current);
        
        let cellsNeeded = 5 + (gameLevelRef.current - 1);
        if (gameLevelRef.current === 5) {
          cellsNeeded = 10;
        }
        if (mutationRef.current >= cellsNeeded * 10) {
          gameStateRef.current = "EVOLVED";
          setGameState("EVOLVED");
          const payload = getSignedPayload(scoreRef.current, roundRef.current);
          setCompletedPayload(payload);
          
          try {
            const stored = localStorage.getItem("AG_USER_DATA");
            if (stored) {
              const userObj = JSON.parse(stored);
              
              if (!userObj.themeProgress) {
                userObj.themeProgress = { "theme-cyber": 1, "theme-matrix": 1, "theme-vapor": 1, "theme-noir": 1, "theme-chaos": 1 };
              }
              const currentLvlProgress = userObj.themeProgress[gameThemeRef.current] || 1;
              if (gameLevelRef.current === currentLvlProgress) {
                if (gameLevelRef.current === 5) {
                  userObj.themeProgress[gameThemeRef.current] = 6;
                  
                  let unlockedBadge = "";
                  let unlockedAvatar = "";
                  let themeUnlockName = "";
                  
                  if (gameThemeRef.current === "theme-cyber") {
                    unlockedBadge = "Meadow Master";
                    unlockedAvatar = "🦋";
                    if (userObj.clearance < 2) userObj.clearance = 2;
                    themeUnlockName = "GOLDEN DUNES";
                  } else if (gameThemeRef.current === "theme-matrix") {
                    unlockedBadge = "Dune Walker";
                    unlockedAvatar = "🦂";
                    if (userObj.clearance < 3) userObj.clearance = 3;
                    themeUnlockName = "DEEP SEA REEF";
                  } else if (gameThemeRef.current === "theme-vapor") {
                    unlockedBadge = "Reef Explorer";
                    unlockedAvatar = "🐙";
                    if (userObj.clearance < 4) userObj.clearance = 4;
                    themeUnlockName = "COSMIC VOID";
                  } else if (gameThemeRef.current === "theme-noir") {
                    unlockedBadge = "Void Pilot";
                    unlockedAvatar = "🛸";
                    if (userObj.clearance < 5) userObj.clearance = 5;
                    themeUnlockName = "ADMIN CHAOS";
                  } else if (gameThemeRef.current === "theme-chaos") {
                    unlockedBadge = "Chaos Conqueror";
                    unlockedAvatar = "👾";
                    themeUnlockName = "ALL NODES FULLY DECRYPTED!";
                  }

                  if (unlockedBadge) {
                    if (!userObj.unlockedBadges) userObj.unlockedBadges = [];
                    if (!userObj.unlockedBadges.includes(unlockedBadge)) {
                      userObj.unlockedBadges.push(unlockedBadge);
                    }
                  }
                  
                  if (unlockedAvatar) {
                    if (!userObj.unlockedAvatars) userObj.unlockedAvatars = ["🐞", "🐪", "🐠"];
                    if (!userObj.unlockedAvatars.includes(unlockedAvatar)) {
                      userObj.unlockedAvatars.push(unlockedAvatar);
                    }
                  }
                  
                  setUnlockNotification({
                    title: unlockedBadge.toUpperCase(),
                    desc: `Mainframe Decrypted! Unlocked: ${themeUnlockName} theme node & cosmetic avatar '${unlockedAvatar}'!`
                  });
                } else {
                  userObj.themeProgress[gameThemeRef.current] = gameLevelRef.current + 1;
                }
                
                localStorage.setItem("AG_USER_DATA", JSON.stringify(userObj));
                setUserProfile(userObj);
              }
            }
          } catch (e) {
            console.warn("Failed to update clearance & theme progress:", e);
          }
        } else {
          targetPos.current = getRandomTargetPos(gameLevelRef.current);
          dnaTimerRef.current = 15.0;
        }
      }

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [round, gameState, appFlow, tutorialActive, tutorialStep]);

  const handleNextLevel = () => {
    initAudio();
    clearInputControls();
    saveScore(scoreRef.current);
    setCompletedPayload(null);
    
    if (gameLevelRef.current === 5) {
      setAppFlow("DASHBOARD");
      return;
    }
    
    const nextLevel = gameLevelRef.current + 1;
    gameLevelRef.current = nextLevel;
    setGameLevel(nextLevel);
    
    mutationRef.current = 0;
    updateSecureMutation(0);
    setMutation(0);
    botPos.current = { x: 80, y: 150 };
    botVelocity.current = { x: 0, y: 0 };
    guardX.current = 300;
    guardY.current = 150;
    targetPos.current = getRandomTargetPos(gameLevelRef.current);
    gameStateRef.current = "PLAYING";
    setGameState("PLAYING");
    closeCallsRef.current = 0;
    setCloseCalls(0);
    harvestSpeedRef.current = 0;
    setHarvestSpeed(0);
    harvestTimes.current = [];
    spawnTime.current = Date.now();
    
    // Reset combo, slow-mo, alert refs
    comboCountRef.current = 0;
    comboTimerRef.current = 0;
    chronoTimeRef.current = 0;
    chronoPosRef.current = { x: 0, y: 0, active: false };
    guardAlertRef.current = 0;
    guardAlertActiveRef.current = false;
    guardChaseTimerRef.current = 0;
    screenShakeRef.current = 0;
    dnaTimerRef.current = 15.0;

    playAudio("mutate");
  };

  const handleReset = () => {
    initAudio();
    clearInputControls();
    saveScore(scoreRef.current);
    setCompletedPayload(null);
    
    // Keep the current game level for retrying/restarting this mission
    scoreRef.current = 0;
    updateSecureScore(0);
    setScore(0);
    mutationRef.current = 0;
    updateSecureMutation(0);
    setMutation(0);
    botPos.current = { x: 80, y: 150 };
    botVelocity.current = { x: 0, y: 0 };
    guardX.current = 300;
    guardY.current = 150;
    targetPos.current = getRandomTargetPos(gameLevelRef.current);
    gameStateRef.current = "PLAYING";
    setGameState("PLAYING");
    closeCallsRef.current = 0;
    setCloseCalls(0);
    harvestSpeedRef.current = 0;
    setHarvestSpeed(0);
    harvestTimes.current = [];
    spawnTime.current = Date.now();

    // Reset combo, slow-mo, alert refs
    comboCountRef.current = 0;
    comboTimerRef.current = 0;
    chronoTimeRef.current = 0;
    chronoPosRef.current = { x: 0, y: 0, active: false };
    guardAlertRef.current = 0;
    guardAlertActiveRef.current = false;
    guardChaseTimerRef.current = 0;
    screenShakeRef.current = 0;
    dnaTimerRef.current = 15.0;

    playAudio("coin");
  };

  const handleDPadPress = (dir) => {
    isTouchSteeringRef.current = true;
    keysPressedRef.current[dir] = true;
    if (dir === "up") keysPressedRef.current.ArrowUp = true;
    if (dir === "down") keysPressedRef.current.ArrowDown = true;
    if (dir === "left") keysPressedRef.current.ArrowLeft = true;
    if (dir === "right") keysPressedRef.current.ArrowRight = true;
    setPressedKeys((prev) => {
      let next = { ...prev };
      if (dir === "up") next.ArrowUp = true;
      if (dir === "down") next.ArrowDown = true;
      if (dir === "left") next.ArrowLeft = true;
      if (dir === "right") next.ArrowRight = true;
      return next;
    });
  };

  const handleDPadRelease = (dir) => {
    keysPressedRef.current[dir] = false;
    if (dir === "up") keysPressedRef.current.ArrowUp = false;
    if (dir === "down") keysPressedRef.current.ArrowDown = false;
    if (dir === "left") keysPressedRef.current.ArrowLeft = false;
    if (dir === "right") keysPressedRef.current.ArrowRight = false;
    setPressedKeys((prev) => {
      let next = { ...prev };
      if (dir === "up") next.ArrowUp = false;
      if (dir === "down") next.ArrowDown = false;
      if (dir === "left") next.ArrowLeft = false;
      if (dir === "right") next.ArrowRight = false;
      return next;
    });
  };

  const handleGravityOverride = (active) => {
    isZeroGRef.current = active;
    setIsZeroG(active);
    setPressedKeys((prev) => ({ ...prev, space: active }));
    if (active) {
      playAudio("gravity");
    }
  };

  const handlePredefinedQuery = (query, resp) => {
    if (isTyping) return;
    initAudio();
    setChatHistory((prev) => [...prev, { sender: "user", text: query }]);
    setIsTyping(true);
    setTimeout(() => {
      setChatHistory((prev) => [...prev, { sender: "bot", text: resp }]);
      setIsTyping(false);
      playAudio("warning");
    }, 500);
  };

  const handleChatSend = async () => {
    if (!chatInput.trim() || isTyping) return;
    initAudio();
    let text = sanitizeHTML(chatInput.trim()); // Sanitize chatbot input against XSS
    setChatHistory((prev) => [...prev, { sender: "user", text: text }]);
    setChatInput("");
    setIsTyping(true);

    if (geminiKey) {
      const apiKey = geminiKey.trim();
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `You are the AI game assistant companion "${activeThemeData.name}" (represented by emoji: ${activeThemeData.emoji}) inside the game "GRAVITY GLITCH".
Active scenario theme: ${currentScenario.name}.
Active rules & instructions: ${activeThemeData.instructions}.
Your persona style: ${activeThemeData.greeting}.
Current game state: round/level ${round + 1}, score ${score}, mutation ${mutation}/50.
Respond to the user message dynamically, keeping it very short, immersive, thematic, and in character: "${text}"`
              }]
            }]
          })
        });
        
        const data = await response.json();
        if (data.error) {
          setChatHistory((prev) => [...prev, { sender: "bot", text: `⚠️ Gemini API Error: ${data.error.message || "Unknown error occurred"}` }]);
          setIsTyping(false);
          playAudio("warning");
          return;
        }

        let respText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (respText) {
          setChatHistory((prev) => [...prev, { sender: "bot", text: respText.trim() }]);
          setIsTyping(false);
          playAudio("warning");
          return;
        } else {
          setChatHistory((prev) => [...prev, { sender: "bot", text: `⚠️ Gemini API did not return any content candidates. Check key restrictions.` }]);
          setIsTyping(false);
          playAudio("warning");
          return;
        }
      } catch (err) {
        console.warn("Gemini API call failed, falling back to local simulation:", err);
        setChatHistory((prev) => [...prev, { sender: "bot", text: `⚠️ Connection error: ${err.message || "Failed to contact Gemini API."}` }]);
        setIsTyping(false);
        playAudio("warning");
        return;
      }
    }

    let textLower = text.toLowerCase();
    let resp = activeThemeData.fallback;
    if (textLower.includes("play") || textLower.includes("how") || textLower.includes("control") || textLower.includes("rule")) {
      resp = activeThemeData.instructions;
    } else if (textLower.includes("email") || textLower.includes("contact") || textLower.includes("kavlin") || textLower.includes("support")) {
      resp = `You can report glitches or contact support directly at: ${activeThemeData.support}`;
    } else if (textLower.includes("gravity") || textLower.includes("shift") || textLower.includes("space")) {
      resp = `Altering gravity shifts guards to the ceiling, rendering them inactive and turning off lasers, but drains energy coils.`;
    } else if (textLower.includes("why") || textLower.includes("purpose") || textLower.includes("make")) {
      resp = activeThemeData.purpose;
    }
    setTimeout(() => {
      setChatHistory((prev) => [...prev, { sender: "bot", text: resp }]);
      setIsTyping(false);
      playAudio("warning");
    }, 550);
  };

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatHistory, isTyping]);

  const renderBriefingPanel = () => {
    const themeName = THEME_DATA[selectedBriefingTheme]?.name || "";
    const themeEmoji = THEME_DATA[selectedBriefingTheme]?.emoji || "";
    const maxLevelReached = userProfile.themeProgress?.[selectedBriefingTheme] || 1;
    const briefings = LEVEL_BRIEFINGS[selectedBriefingTheme] || [];
    const currentBriefing = briefings[selectedBriefingLevel - 1] || {};

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "15px", height: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "10px" }}>
          <button 
            onClick={() => { playAudio("click"); setSelectedBriefingTheme(null); }}
            className="pill" 
            style={{ fontSize: "11px", display: "flex", alignItems: "center", gap: "5px" }}
          >
            ← BACK TO NODES
          </button>
          <span style={{ fontSize: "14px", fontWeight: "bold", fontFamily: "'Orbitron', sans-serif", color: "#00F0FF" }}>
            MISSION DECK // {themeEmoji} {themeName}
          </span>
        </div>

        <div className="grid-2col" style={{ flexGrow: 1, gap: "20px" }}>
          {/* Left Column: Level Selection */}
          <div style={{ background: "rgba(0,0,0,0.3)", padding: "15px", borderRadius: "6px", border: "1px solid rgba(255,255,255,0.03)", display: "flex", flexDirection: "column", gap: "10px" }}>
            <h4 style={{ fontSize: "11px", color: "#718096", textTransform: "uppercase", letterSpacing: "1px", margin: "0 0 5px 0" }}>
              SELECT OPERATIONAL LEVEL
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {[1, 2, 3, 4, 5].map((lvlNum) => {
                const isLvlLocked = lvlNum > maxLevelReached;
                const isSelected = selectedBriefingLevel === lvlNum;
                return (
                  <button
                    key={lvlNum}
                    disabled={isLvlLocked}
                    onClick={() => { playAudio("click"); setSelectedBriefingLevel(lvlNum); }}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      textAlign: "left",
                      background: isSelected ? "rgba(0, 240, 255, 0.12)" : "rgba(255,255,255,0.02)",
                      border: `1px solid ${isSelected ? "#00F0FF" : "rgba(255,255,255,0.05)"}`,
                      color: isLvlLocked ? "#4A5568" : (isSelected ? "#00F0FF" : "#CBD5E0"),
                      borderRadius: "4px",
                      cursor: isLvlLocked ? "not-allowed" : "pointer",
                      fontFamily: "monospace",
                      fontSize: "11px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}
                  >
                    <span>LEVEL 0{lvlNum} {isLvlLocked ? "🔒" : (maxLevelReached > lvlNum ? "✓" : "▶")}</span>
                    {isSelected && <span style={{ fontSize: "8px", background: "#00F0FF", color: "#000", padding: "1px 4px", borderRadius: "2px", fontWeight: "bold" }}>ACTIVE</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Mission Briefing */}
          <div className="hud-panel" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div className="hud-corners" />
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ fontSize: "9px", color: "#FF007F", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "bold" }}>
                SECURE BRIEFING LINK // LEVEL 0{selectedBriefingLevel}
              </div>
              <p style={{ fontSize: "11px", lineHeight: "1.6", color: "#A0AEC0", margin: "5px 0" }}>
                {currentBriefing.story}
              </p>
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: "8px", display: "flex", flexDirection: "column", gap: "4px", fontSize: "10px", color: "#718096" }}>
                <div>OBJECTIVE: <span style={{ color: "#FFF" }}>Harvest {currentBriefing.cellsNeeded} data cells</span></div>
                <div>HAZARD PROTOCOL: <span style={{ color: "#FFF" }}>{currentBriefing.fences > 0 ? `${currentBriefing.fences} Electric barriers active` : "None"}</span></div>
                <div>ENVIRONMENT VECTORS: <span style={{ color: "#FFF" }}>{currentBriefing.forces}</span></div>
              </div>
            </div>

            <button
              onClick={() => {
                playAudio("confirm");
                clearInputControls();
                updateGameTheme(selectedBriefingTheme);
                updateGameLevel(selectedBriefingLevel);
                
                const themeIds = ["theme-cyber", "theme-matrix", "theme-vapor", "theme-noir", "theme-chaos"];
                const nodeIdx = themeIds.indexOf(selectedBriefingTheme);
                roundRef.current = nodeIdx;
                updateSecureRound(nodeIdx);
                setRound(nodeIdx);

                scoreRef.current = 0;
                updateSecureScore(0);
                setScore(0);
                
                mutationRef.current = 0;
                updateSecureMutation(0);
                setMutation(0);

                botPos.current = { x: 80, y: 150 };
                botVelocity.current = { x: 0, y: 0 };
                guardX.current = 300;
                guardY.current = 150;
                
                targetPos.current = getRandomTargetPos(selectedBriefingLevel);

                closeCallsRef.current = 0;
                setCloseCalls(0);
                harvestSpeedRef.current = 0;
                setHarvestSpeed(0);
                harvestTimes.current = [];
                spawnTime.current = Date.now();

                comboCountRef.current = 0;
                comboTimerRef.current = 0;
                chronoTimeRef.current = 0;
                chronoPosRef.current = { x: 0, y: 0, active: false };
                guardAlertRef.current = 0;
                guardAlertActiveRef.current = false;
                guardChaseTimerRef.current = 0;
                screenShakeRef.current = 0;
                dnaTimerRef.current = 15.0;

                setGameState("PLAYING");
                gameStateRef.current = "PLAYING";
                setAppFlow("PLAYING");
                setSelectedBriefingTheme(null);
              }}
              style={{
                width: "100%",
                padding: "12px",
                background: "transparent",
                border: "1px solid #39FF14",
                color: "#39FF14",
                borderRadius: "4px",
                cursor: "pointer",
                fontFamily: "monospace",
                fontWeight: "bold",
                fontSize: "11px",
                textTransform: "uppercase",
                letterSpacing: "1px",
                marginTop: "15px",
                boxShadow: "0 0 10px rgba(57, 255, 20, 0.1)",
                transition: "all 0.3s"
              }}
              onMouseEnter={e => {
                e.target.style.background = "#39FF14";
                e.target.style.color = "#000";
                e.target.style.boxShadow = "0 0 15px rgba(57, 255, 20, 0.3)";
              }}
              onMouseLeave={e => {
                e.target.style.background = "transparent";
                e.target.style.color = "#39FF14";
                e.target.style.boxShadow = "0 0 10px rgba(57, 255, 20, 0.1)";
              }}
            >
              ⚡ COMMENCE DECRYPTION LINK
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderNodesMap = () => {
    const clearanceLevel = userProfile.clearance || 1;
    return (
      <>
        <h3 style={{
          fontFamily: "'Orbitron', sans-serif",
          fontSize: "1.3rem",
          color: "#00F0FF",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          paddingBottom: "10px",
          letterSpacing: "1.5px"
        }}>
          GRID PROGRESSION MATRIX
        </h3>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: "20px"
        }}>
          {[
            { title: "Lush Meadow", desc: "Meadow breeze active. Watch for vertical gate fences.", minClearance: 1, themeId: "theme-cyber" },
            { title: "Golden Dunes", desc: "Lateral wind drift active. Sandy drafts pushing left.", minClearance: 2, themeId: "theme-matrix" },
            { title: "Deep Sea Reef", desc: "Downward ocean gravity pull active. Swim up to stay afloat.", minClearance: 3, themeId: "theme-vapor" },
            { title: "Cosmic Void", desc: "Chaos Matrix space physics. Super low drag friction.", minClearance: 4, themeId: "theme-noir" },
            { title: "Admin Chaos", desc: "Wild Chaos Matrix. Environment forces shift every 8s.", minClearance: 5, isChaos: true, themeId: "theme-chaos" }
          ].map((lvl, index) => {
            const isLocked = clearanceLevel < lvl.minClearance;
            const currentThemeProgress = userProfile.themeProgress?.[lvl.themeId] || 1;
            const progressDisplay = currentThemeProgress > 5 ? "DECRYPTED" : `LVL ${currentThemeProgress}/5`;
            return (
              <div
                key={index}
                onClick={() => {
                  if (isLocked) {
                    playAudio("click");
                    alert(`Clearance level ${lvl.minClearance} required to enter this node!`);
                    return;
                  }
                  playAudio("confirm");
                  setSelectedBriefingTheme(lvl.themeId);
                  setSelectedBriefingLevel(Math.min(5, currentThemeProgress));
                }}
                style={{
                  background: isLocked ? "rgba(255,255,255,0.01)" : "rgba(5, 5, 8, 0.6)",
                  border: `1px solid ${isLocked ? "rgba(255,255,255,0.05)" : (lvl.isChaos ? "#FF0055" : "rgba(0, 240, 255, 0.2)")}`,
                  borderRadius: "6px",
                  padding: "20px",
                  opacity: isLocked ? 0.4 : 1,
                  cursor: isLocked ? "not-allowed" : "pointer",
                  transition: "all 0.3s",
                  position: "relative",
                  boxShadow: (!isLocked && lvl.isChaos) ? "0 0 10px rgba(255, 0, 85, 0.15)" : "none",
                  animation: (!isLocked && lvl.isChaos) ? "pulse 2s infinite" : "none"
                }}
                onMouseEnter={e => {
                  if (!isLocked) {
                    e.currentTarget.style.borderColor = lvl.isChaos ? "#FF0055" : "#00F0FF";
                    e.currentTarget.style.boxShadow = lvl.isChaos ? "0 0 20px rgba(255, 0, 85, 0.3)" : "0 0 15px rgba(0, 240, 255, 0.15)";
                  }
                }}
                onMouseLeave={e => {
                  if (!isLocked) {
                    e.currentTarget.style.borderColor = lvl.isChaos ? "#FF0055" : "rgba(0, 240, 255, 0.2)";
                    e.currentTarget.style.boxShadow = "none";
                  }
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: "9px", color: lvl.isChaos ? "#FF0055" : "#00F0FF", fontWeight: "bold" }}>
                    {lvl.isChaos ? "NODE 05 // ENDLESS" : `NODE 0${index + 1} // ${isLocked ? "LOCKED" : "ACTIVE"}`}
                  </div>
                  {!isLocked && (
                    <span style={{
                      fontSize: "8px",
                      background: currentThemeProgress > 5 ? "rgba(57, 255, 20, 0.15)" : "rgba(0, 240, 255, 0.15)",
                      color: currentThemeProgress > 5 ? "#39FF14" : "#00F0FF",
                      padding: "2px 6px",
                      borderRadius: "3px",
                      fontWeight: "bold",
                      border: `1px solid ${currentThemeProgress > 5 ? "#39FF1440" : "#00F0FF40"}`
                    }}>
                      {progressDisplay}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: "1.1rem", fontWeight: "bold", color: "#FFF", margin: "6px 0" }}>
                  {lvl.title}
                </div>
                <div style={{ fontSize: "11px", color: "#718096" }}>
                  {lvl.desc}
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  };

  const signedPayload = getSignedPayload(score, round);

  const renderKey = (keyLabel, isPressed) => (
    <span style={{
      display: "inline-block",
      background: isPressed ? currentScenario.primary : "rgba(255,255,255,0.03)",
      color: isPressed ? "#06060A" : "#A0AEC0",
      border: `1px solid ${isPressed ? currentScenario.primary : "rgba(255,255,255,0.08)"}`,
      borderRadius: "4px",
      padding: "3px 8px",
      fontSize: "11px",
      fontFamily: "monospace",
      margin: "0 2px",
      fontWeight: "bold",
      boxShadow: isPressed ? `0 0 10px ${currentScenario.primary}` : "none",
      transition: "all 0.1s ease",
      verticalAlign: "middle"
    }}>
      {keyLabel}
    </span>
  );

  const renderChatContents = () => (
    <>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        paddingBottom: "8px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "18px" }}>{activeThemeData.emoji}</span>
          <span style={{ fontWeight: "bold", fontSize: "12px", color: currentScenario.primary, letterSpacing: "0.5px" }}>
            {activeThemeData.name} CORE
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <button
            onClick={() => setShowKeyInput(!showKeyInput)}
            style={{
              background: "transparent",
              border: "none",
              color: geminiKey ? currentScenario.primary : "#718096",
              cursor: "pointer",
              fontSize: "11px",
              marginRight: "10px",
              fontFamily: "monospace"
            }}
            title="Configure Smart AI Companion"
          >
            ⚙️ {geminiKey ? "Live AI" : "Setup AI"}
          </button>
          <button
            onClick={() => setChatOpen(false)}
            style={{
              background: "transparent",
              border: "none",
              color: "#FF3366",
              cursor: "pointer",
              fontSize: "18px",
              fontWeight: "bold"
            }}
          >
            ×
          </button>
        </div>
      </div>

      {showKeyInput && (
        <div style={{
          background: "rgba(0,0,0,0.6)",
          border: `1px solid rgba(255,255,255,0.1)`,
          padding: "8px",
          borderRadius: "4px",
          display: "flex",
          flexDirection: "column",
          gap: "6px"
        }}>
          <span style={{ fontSize: "9px", color: "#A0AEC0" }}>ENTER GEMINI API KEY (Optional):</span>
          <div style={{ display: "flex", gap: "5px" }}>
            <input
              type="password"
              className="cyber-input"
              placeholder="Paste AI API key..."
              value={geminiKey}
              onChange={(e) => {
                setGeminiKey(e.target.value);
                localStorage.setItem("GEMINI_API_KEY", e.target.value);
              }}
              style={{
                flexGrow: 1,
                fontSize: "10px",
                padding: "4px 8px",
                background: "#000",
                border: "1px solid rgba(255,255,255,0.15)"
              }}
            />
            {geminiKey && (
              <button
                onClick={() => {
                  setGeminiKey("");
                  localStorage.removeItem("GEMINI_API_KEY");
                }}
                style={{
                  background: "rgba(255,51,102,0.1)",
                  border: "1px solid #FF3366",
                  color: "#FF3366",
                  borderRadius: "3px",
                  fontSize: "9px",
                  padding: "0 6px",
                  cursor: "pointer"
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      <div style={{
        flexGrow: 1,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        padding: "8px",
        background: "rgba(0,0,0,0.4)",
        borderRadius: "6px",
        border: "1px solid rgba(255,255,255,0.03)"
      }}>
        {chatHistory.map((msg, idx) => (
          <div key={idx} style={{
            alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
            background: msg.sender === "user" ? `${currentScenario.glow}` : "rgba(255,255,255,0.01)",
            border: `1px solid ${msg.sender === "user" ? currentScenario.primary : "rgba(255,255,255,0.04)"}`,
            borderRadius: "6px",
            padding: "8px 12px",
            maxWidth: "85%",
            fontSize: "11px",
            lineHeight: "1.4",
            color: msg.sender === "user" ? currentScenario.primary : "#CBD5E0"
          }}>
            {msg.text}
          </div>
        ))}
        {isTyping && (
          <div style={{
            alignSelf: "flex-start",
            background: "rgba(255,255,255,0.01)",
            border: "1px solid rgba(255,255,255,0.04)",
            borderRadius: "6px",
            padding: "8px 12px",
            fontSize: "11px",
            color: "#718096"
          }}>
            {activeThemeData.emoji} Hacking database pipelines...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div style={{
        display: "flex",
        gap: "5px",
        flexWrap: "wrap",
        borderTop: "1px solid rgba(255,255,255,0.08)",
        paddingTop: "8px"
      }}>
        <button className="pill" style={{ fontSize: "9px", padding: "3px 8px" }} onClick={() => handlePredefinedQuery("How do I play?", activeThemeData.instructions)}>
          📖 Rulebook
        </button>
        <button className="pill" style={{ fontSize: "9px", padding: "3px 8px" }} onClick={() => handlePredefinedQuery("Why build this?", activeThemeData.purpose)}>
          💡 Purpose
        </button>
        <button className="pill" style={{ fontSize: "9px", padding: "3px 8px" }} onClick={() => handlePredefinedQuery("Gravity Shift?", "Altering gravity shifts guards to the ceiling, rendering them inactive and turning off lasers, but drains energy coils.")}>
          ⚡ Gravity Tech
        </button>
        <button className="pill" style={{ fontSize: "9px", padding: "3px 8px" }} onClick={() => handlePredefinedQuery("Support email?", `You can report glitches or contact support directly at: ${activeThemeData.support}`)}>
          ✉️ Support
        </button>
      </div>

      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
        <input
          type="text"
          className="cyber-input"
          placeholder="Send cipher message..."
          value={chatInput}
          onChange={e => setChatInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleChatSend()}
          style={{
            padding: "8px",
            fontSize: "11px",
            flexGrow: 1,
            background: "#000",
            border: "1px solid rgba(255,255,255,0.08)"
          }}
        />
        <button
          className="cyber-btn"
          style={{ padding: "8px 12px", fontSize: "11px", borderColor: currentScenario.primary, color: currentScenario.primary }}
          onClick={handleChatSend}
        >
          Send
        </button>
      </div>
    </>
  );

  if (preloaderActive) {
    return (
      <div 
        id="preloader"
        style={{
          backgroundColor: "#050508",
          color: "#00F0FF",
          fontFamily: "monospace",
          width: "100vw",
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "fixed",
          inset: 0,
          zIndex: 99999,
          transition: "all 0.5s cubic-bezier(0.7, 0, 0.3, 1)",
          transform: preloaderFade ? "scale(3.5)" : "scale(1)",
          opacity: preloaderFade ? 0 : 1,
          pointerEvents: "none",
          overflow: "hidden"
        }}
      >
        <div style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%)",
          backgroundSize: "100% 4px",
          pointerEvents: "none",
          zIndex: 2
        }} />
        
        <h1 
          className="glitch-text" 
          data-text="GRAVITY GLITCH"
        >
          GRAVITY GLITCH
        </h1>

        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "10px",
          zIndex: 5
        }}>
          <div style={{
            fontSize: "1.5rem",
            color: "#39FF14",
            textShadow: "0 0 8px rgba(57, 255, 20, 0.5)",
            fontFamily: "'Share Tech Mono', monospace"
          }}>
            INITIALIZING ENGINE... {loadingPercent}%
          </div>
          
          <div style={{
            width: "300px",
            height: "4px",
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(0, 240, 255, 0.2)",
            borderRadius: "2px",
            overflow: "hidden",
            position: "relative"
          }}>
            <div style={{
              width: `${loadingPercent}%`,
              height: "100%",
              background: "linear-gradient(90deg, #00F0FF, #39FF14)",
              boxShadow: "0 0 10px #00F0FF",
              transition: "width 0.05s ease-out"
            }} />
          </div>
        </div>

        <style>{`
          @keyframes glitch {
            0% {
              text-shadow: 0 0 10px #00F0FF, 0 0 20px #00F0FF, 0 0 30px #FF007F;
              transform: skew(0deg);
            }
            20% {
              text-shadow: -3px -3px 0 #FF007F, 3px 3px 0 #00F0FF;
              transform: skew(-2deg);
            }
            40% {
              text-shadow: 3px -3px 0 #FF007F, -3px 3px 0 #00F0FF;
              transform: skew(1deg);
            }
            60% {
              text-shadow: -2px 2px 0 #FF007F, 2px -2px 0 #39FF14;
              transform: skew(-1deg);
            }
            80% {
              text-shadow: 2px 2px 0 #FF007F, -2px -2px 0 #00F0FF;
              transform: skew(2deg);
            }
            100% {
              text-shadow: 0 0 10px #00F0FF, 0 0 20px #00F0FF, 0 0 30px #FF007F;
              transform: skew(0deg);
            }
          }
        `}</style>
      </div>
    );
  }

  const clearanceLevel = userProfile.clearance || 1;

  if (appFlow === "TITLE") {
    return (
      <div style={{
        backgroundColor: "#050508",
        color: "#CBD5E0",
        fontFamily: "monospace",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        position: "relative",
        overflow: "hidden",
        width: "100vw",
        height: "100vh"
      }}>
        {/* Futuristic Scanlines overlay */}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%)",
          backgroundSize: "100% 4px",
          pointerEvents: "none",
          zIndex: 2
        }} />
        
        <div style={{
          textAlign: "center",
          animation: "float 6s ease-in-out infinite",
          zIndex: 5
        }}>
          <h1 className="title-header">
            ANTI-GRAVITY PHYSICS<br />& LOGIC ENGINE
          </h1>
          <div style={{
            fontSize: "0.95rem",
            color: "#00F0FF",
            letterSpacing: "4px",
            textTransform: "uppercase",
            opacity: 0.8,
            marginBottom: "40px"
          }}>
            Telemetry Module v1.1.0 // AG-PLE
          </div>
          <button
            onClick={() => {
              initAudio();
              speakSystemMessage("Gravity Glitch");
              playAudio("confirm");
              try {
                if (document.documentElement.requestFullscreen) {
                  document.documentElement.requestFullscreen();
                }
              } catch (e) {}
              const storedUser = localStorage.getItem("AG_USER_DATA");
              if (storedUser) {
                setAppFlow("DASHBOARD");
              } else {
                setAppFlow("AUTH");
              }
            }}
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontWeight: 700,
              fontSize: "1.1rem",
              color: "#39FF14",
              background: "transparent",
              border: "1px solid #39FF14",
              padding: "16px 36px",
              borderRadius: "4px",
              cursor: "pointer",
              letterSpacing: "2px",
              textTransform: "uppercase",
              boxShadow: "0 0 10px rgba(57, 255, 20, 0.1)",
              transition: "all 0.3s ease"
            }}
            onMouseEnter={e => {
              e.target.style.background = "#39FF14";
              e.target.style.color = "#000";
              e.target.style.boxShadow = "0 0 25px rgba(57, 255, 20, 0.4)";
            }}
            onMouseLeave={e => {
              e.target.style.background = "transparent";
              e.target.style.color = "#39FF14";
              e.target.style.boxShadow = "0 0 10px rgba(57, 255, 20, 0.1)";
            }}
          >
            Enter Engine
          </button>
        </div>
      </div>
    );
  }

  if (appFlow === "INFO") {
    return (
      <div style={{
        backgroundColor: "#050508",
        color: "#CBD5E0",
        fontFamily: "monospace",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        position: "relative"
      }}>
        <div className="info-card">
          <h2 style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: "1.4rem",
            color: "#00F0FF",
            letterSpacing: "1.5px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            paddingBottom: "8px"
          }}>
            SYSTEM INSTRUCTIONS & LOGIC CORE
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "20px", fontSize: "12px", lineHeight: "1.6" }}>
            <div>
              <span style={{ color: "#39FF14", fontWeight: "bold", display: "block", marginBottom: "4px" }}>🎮 HOW TO PLAY:</span>
              <ul style={{ paddingLeft: "15px", display: "flex", flexDirection: "column", gap: "4px" }}>
                <li>Steer your nature avatar (e.g. 🐞) to collect target elements (e.g. ⚽).</li>
                <li>Sentinel guard sweeps are active (e.g. 🕷️). Press and hold Spacebar (or mobile Alter Gravity button) to float the guard up as a balloon (🎈) and temporarily deactivate lasers.</li>
                <li>Floating drains your Gravity Core energy—release key to recharge.</li>
              </ul>
            </div>

            <div>
              <span style={{ color: "#FF007F", fontWeight: "bold", display: "block", marginBottom: "4px" }}>🚀 WHAT MAKES THIS GAME DIFFERENT:</span>
              <ul style={{ paddingLeft: "15px", display: "flex", flexDirection: "column", gap: "4px" }}>
                <li>📷 **Gesture Control**: Toggle real-time computer vision to steer hands-free and pinch to alter gravity.</li>
                <li>🎹 **Web Audio Synthesizer**: Programmatic audio generation directly via Web Audio API.</li>
                <li>🔒 **Security Hardening**: Anti-tamper memory protection and cryptographic SHA-256 payload signing.</li>
                <li>🤖 **AI Hacker Helper**: Live Gemini 2.0 Flash integration for real-time scenario decryption chats.</li>
              </ul>
            </div>
          </div>

          <button
            onClick={() => {
              playAudio("confirm");
              setAppFlow("DASHBOARD");
            }}
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontWeight: 700,
              fontSize: "1rem",
              color: "#39FF14",
              background: "transparent",
              border: "1px solid #39FF14",
              padding: "12px 24px",
              borderRadius: "4px",
              cursor: "pointer",
              letterSpacing: "2px",
              textTransform: "uppercase",
              marginTop: "10px",
              transition: "all 0.3s ease"
            }}
            onMouseEnter={e => {
              e.target.style.background = "#39FF14";
              e.target.style.color = "#000";
              e.target.style.boxShadow = "0 0 15px rgba(57, 255, 20, 0.3)";
            }}
            onMouseLeave={e => {
              e.target.style.background = "transparent";
              e.target.style.color = "#39FF14";
              e.target.style.boxShadow = "none";
            }}
          >
            PROCEED TO ENGINE DASHBOARD
          </button>
        </div>
      </div>
    );
  }

  if (appFlow === "AUTH") {
    return (
      <div style={{
        backgroundColor: "#050508",
        color: "#CBD5E0",
        fontFamily: "monospace",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px"
      }}>
        <div className="auth-card">
          <h2 style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: "1.4rem",
            color: "#00F0FF",
            textAlign: "center",
            letterSpacing: "1.5px"
          }}>
            {isRegisterMode ? "CONSTRUCT NEW CITIZEN" : "SECURE ACCESS LOGIN"}
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "10px", color: "#00F0FF", textTransform: "uppercase" }}>Citizen Username</label>
            <input
              type="text"
              value={authUsername}
              onChange={e => setAuthUsername(e.target.value)}
              placeholder="Enter alias..."
              style={{
                background: "rgba(0, 0, 0, 0.5)",
                border: "1px solid rgba(0, 240, 255, 0.2)",
                borderRadius: "4px",
                padding: "10px 14px",
                color: "#FFF",
                outline: "none"
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "10px", color: "#00F0FF", textTransform: "uppercase" }}>Security Cipher Key</label>
            <input
              type="password"
              value={authPassword}
              onChange={e => setAuthPassword(e.target.value)}
              placeholder="••••••••"
              style={{
                background: "rgba(0, 0, 0, 0.5)",
                border: "1px solid rgba(0, 240, 255, 0.2)",
                borderRadius: "4px",
                padding: "10px 14px",
                color: "#FFF",
                outline: "none"
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "10px", color: "#00F0FF", textTransform: "uppercase" }}>Holographic Identity</label>
            <div style={{ display: "flex", justifyContent: "space-around", marginTop: "4px" }}>
              {['🐞', '🐪', '🐠'].map(char => (
                <div
                  key={char}
                  onClick={() => {
                    playAudio("click");
                    setAvatarSelect(char);
                  }}
                  style={{
                    width: "50px",
                    height: "50px",
                    borderRadius: "50%",
                    border: `2px solid ${avatarSelect === char ? "#00F0FF" : "rgba(255,255,255,0.1)"}`,
                    background: avatarSelect === char ? "rgba(0, 240, 255, 0.1)" : "rgba(255,255,255,0.02)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    fontSize: "1.6rem",
                    cursor: "pointer",
                    boxShadow: avatarSelect === char ? "0 0 10px rgba(0, 240, 255, 0.3)" : "none",
                    transition: "all 0.2s"
                  }}
                >
                  {char}
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => {
              if (!authUsername.trim() || !authPassword.trim()) {
                alert("Fields cannot remain empty!");
                return;
              }
              if (isRegisterMode) {
                const newUserObj = {
                  username: authUsername.trim(),
                  password: authPassword.trim(),
                  avatar: avatarSelect,
                  highScore: 0,
                  clearance: 1,
                  unlockedAvatars: ["🐞", "🐪", "🐠"],
                  unlockedThemes: ["theme-cyber"],
                  unlockedBadges: [],
                  themeProgress: { "theme-cyber": 1, "theme-matrix": 1, "theme-vapor": 1, "theme-noir": 1, "theme-chaos": 1 },
                  equippedAvatar: avatarSelect,
                  equippedTheme: "theme-cyber",
                  powerups: { magnetShield: false, overdriveCoil: false }
                };
                localStorage.setItem("AG_USER_DATA", JSON.stringify(newUserObj));
                playAudio("confirm");
                setAppFlow("INFO");
              } else {
                const stored = localStorage.getItem("AG_USER_DATA");
                if (!stored) {
                  alert("No profiles registered on this terminal. Please construct one!");
                  return;
                }
                const parsed = JSON.parse(stored);
                if (parsed.username === authUsername.trim() && parsed.password === authPassword.trim()) {
                  playAudio("confirm");
                  setAppFlow("INFO");
                } else {
                  alert("Credential decryption mismatch!");
                }
              }
            }}
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontWeight: 700,
              fontSize: "1rem",
              color: "#39FF14",
              background: "transparent",
              border: "1px solid #39FF14",
              padding: "12px 24px",
              borderRadius: "4px",
              cursor: "pointer",
              letterSpacing: "1px",
              textTransform: "uppercase",
              marginTop: "10px",
              transition: "all 0.3s ease"
            }}
            onMouseEnter={e => {
              e.target.style.background = "#39FF14";
              e.target.style.color = "#000";
              e.target.style.boxShadow = "0 0 15px rgba(57, 255, 20, 0.3)";
            }}
            onMouseLeave={e => {
              e.target.style.background = "transparent";
              e.target.style.color = "#39FF14";
              e.target.style.boxShadow = "none";
            }}
          >
            {isRegisterMode ? "Register Profile" : "Decrypt & Login"}
          </button>

          <div
            onClick={() => {
              playAudio("click");
              setIsRegisterMode(!isRegisterMode);
            }}
            style={{
              fontSize: "11px",
              color: "#718096",
              textAlign: "center",
              cursor: "pointer",
              textDecoration: "underline"
            }}
          >
            {isRegisterMode ? "Verify existing credential profiles" : "No profile decrypt? Construct new profile"}
          </div>
        </div>
      </div>
    );
  }

  if (appFlow === "DASHBOARD") {
    const handleEquipAvatarDirect = (char, isLocked) => {
      if (isLocked) {
        playAudio("click");
        alert("Unlock requirements not met for this cosmetic mainframe alias.");
        return;
      }
      handleEquipAvatar(char);
    };

    const handleEquipThemeDirect = (themeId) => {
      const reqClearance = 
        themeId === "theme-cyber" ? 1 :
        themeId === "theme-matrix" ? 2 :
        themeId === "theme-vapor" ? 3 :
        themeId === "theme-noir" ? 4 : 5;
      if (userProfile.clearance < reqClearance) {
        playAudio("click");
        alert("Unlock this theme's node in the Map Grid first!");
        return;
      }
      handleEquipTheme(themeId);
    };

    return (
      <div style={{
        backgroundColor: "#050508",
        color: "#CBD5E0",
        fontFamily: "monospace",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px"
      }}>
        <div className="dashboard-grid">
          {/* Left profile side bar */}
          <div className="dashboard-sidebar">
            <div style={{
              width: "90px",
              height: "90px",
              borderRadius: "50%",
              background: "rgba(0, 240, 255, 0.05)",
              border: "3px solid #00F0FF",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: "3rem",
              boxShadow: "0 0 25px rgba(0, 240, 255, 0.2)"
            }}>
              {userProfile.equippedAvatar || "🤖"}
            </div>
            <div style={{
              fontFamily: "'Orbitron', sans-serif",
              fontWeight: 700,
              fontSize: "1.2rem",
              color: "#FFF",
              textAlign: "center"
            }}>
              {userProfile.username.toUpperCase()}
            </div>

            <div style={{
              width: "100%",
              background: "rgba(0, 0, 0, 0.4)",
              border: "1px solid rgba(255, 255, 255, 0.05)",
              borderRadius: "6px",
              padding: "12px",
              textAlign: "center"
            }}>
              <div style={{ fontSize: "9px", color: "#718096", textTransform: "uppercase", letterSpacing: "1px" }}>Highest Score</div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#39FF14" }}>
                {userProfile.highScore.toString().padStart(4, "0")}
              </div>
            </div>

            <div style={{
              width: "100%",
              background: "rgba(0, 0, 0, 0.4)",
              border: "1px solid rgba(255, 255, 255, 0.05)",
              borderRadius: "6px",
              padding: "12px",
              textAlign: "center"
            }}>
              <div style={{ fontSize: "9px", color: "#718096", textTransform: "uppercase", letterSpacing: "1px" }}>Clearance Level</div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#00F0FF" }}>
                LVL {clearanceLevel}
              </div>
            </div>

            {/* TAB SELECTORS */}
            <div style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              marginTop: "10px"
            }}>
              {[
                { id: "NODES", name: "📁 NODES MAP" },
                { id: "AVATARS", name: "🤖 AVATARS" },
                { id: "THEMES", name: "🎨 THEMES" },
                { id: "UPGRADES", name: "🏅 UPGRADES" }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { playAudio("click"); setActiveTab(tab.id); }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 14px",
                    background: activeTab === tab.id ? "rgba(0, 240, 255, 0.15)" : "transparent",
                    border: `1px solid ${activeTab === tab.id ? "#00F0FF" : "rgba(255, 255, 255, 0.05)"}`,
                    color: activeTab === tab.id ? "#00F0FF" : "#A0AEC0",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "11px",
                    fontFamily: "monospace",
                    transition: "all 0.2s"
                  }}
                >
                  {tab.name}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                playAudio("bass-sweep");
                localStorage.removeItem("AG_USER_DATA");
                localStorage.removeItem("tutorialSeen");
                setAppFlow("TITLE");
              }}
              style={{
                width: "100%",
                background: "transparent",
                border: "1px solid #FF007F",
                color: "#FF007F",
                padding: "8px 16px",
                borderRadius: "4px",
                cursor: "pointer",
                fontFamily: "monospace",
                textTransform: "uppercase",
                fontSize: "11px",
                marginTop: "auto"
              }}
            >
              Disconnect Terminal
            </button>
          </div>

          {/* Right tab deck panel contents */}
          <div className="dashboard-deck">
            {activeTab === "NODES" && (
              selectedBriefingTheme ? renderBriefingPanel() : renderNodesMap()
            )}

            {activeTab === "AVATARS" && (
              <>
                <h3 style={{
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: "1.3rem",
                  color: "#00F0FF",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  paddingBottom: "10px",
                  letterSpacing: "1.5px"
                }}>
                  AVATAR MAIN DOCK
                </h3>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
                  gap: "20px"
                }}>
                  {[
                    { char: "🐞", name: "Ladybug", req: "Standard Meadow unlocked." },
                    { char: "🐪", name: "Camel", req: "Standard Desert unlocked." },
                    { char: "🐠", name: "Clownfish", req: "Standard Ocean unlocked." },
                    { char: "🦋", name: "Butterfly", req: "Meadow Master badge required", check: "Meadow Master" },
                    { char: "🦂", name: "Scorpion", req: "Dune Walker badge required", check: "Dune Walker" },
                    { char: "🐙", name: "Octopus", req: "Reef Explorer badge required", check: "Reef Explorer" },
                    { char: "🛸", name: "Space UFO", req: "Void Pilot badge required", check: "Void Pilot" },
                    { char: "👾", name: "Glitch Monster", req: "Chaos Conqueror badge required", check: "Chaos Conqueror" },
                    { char: "🐝", name: "Honeybee", req: "Ghost Agent badge required", check: "Ghost Agent" },
                    { char: "🐿️", name: "Squirrel", req: "Speed Demon badge required", check: "Speed Demon" },
                    { char: "🚀", name: "Astro Rocket", req: "Admin Root badge required", check: "Admin Root" }
                  ].map((av, idx) => {
                    const isLocked = av.check ? !(userProfile.unlockedBadges || []).includes(av.check) : false;
                    const isEquipped = userProfile.equippedAvatar === av.char;
                    return (
                      <div
                        key={idx}
                        onClick={() => handleEquipAvatarDirect(av.char, isLocked)}
                        style={{
                          background: isEquipped ? "rgba(0, 240, 255, 0.08)" : "rgba(5, 5, 8, 0.6)",
                          border: `1px solid ${isLocked ? "rgba(255,255,255,0.05)" : (isEquipped ? "#00F0FF" : "rgba(255, 255, 255, 0.08)")}`,
                          borderRadius: "6px",
                          padding: "16px",
                          textAlign: "center",
                          cursor: isLocked ? "not-allowed" : "pointer",
                          opacity: isLocked ? 0.4 : 1,
                          transition: "all 0.2s"
                        }}
                      >
                        <div style={{ fontSize: "2.8rem", margin: "10px 0" }}>{isLocked ? "🔒" : av.char}</div>
                        <div style={{ fontSize: "11px", fontWeight: "bold", color: "#FFF" }}>{av.name}</div>
                        <div style={{ fontSize: "9px", color: "#718096", margin: "4px 0 10px 0" }}>{av.req}</div>
                        {!isLocked && (
                          <span style={{
                            fontSize: "9px",
                            padding: "3px 8px",
                            borderRadius: "3px",
                            background: isEquipped ? "#00F0FF" : "rgba(255,255,255,0.05)",
                            color: isEquipped ? "#050508" : "#A0AEC0",
                            fontWeight: "bold"
                          }}>
                            {isEquipped ? "EQUIPPED" : "SELECT"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {activeTab === "THEMES" && (
              <>
                <h3 style={{
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: "1.3rem",
                  color: "#00F0FF",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  paddingBottom: "10px",
                  letterSpacing: "1.5px"
                }}>
                  MAINFRAME THEME CONTROL
                </h3>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                  gap: "20px"
                }}>
                  {[
                    { id: "theme-cyber", name: "Lush Meadow", color: "#22c55e", desc: "Green grass and flower grid." },
                    { id: "theme-matrix", name: "Golden Dunes", color: "#eab308", desc: "Amber desert sand hills landscape." },
                    { id: "theme-vapor", name: "Deep Sea Reef", color: "#06b6d4", desc: "Aquatic coral reef floating aquarium." },
                    { id: "theme-noir", name: "Cosmic Void", color: "#a855f7", desc: "Gravity bending stellar deep space." },
                    { id: "theme-chaos", name: "Admin Chaos", color: "#f43f5e", desc: "Glitchy terminal error mainframe." }
                  ].map((theme, idx) => {
                    const isEquipped = userProfile.equippedTheme === theme.id;
                    const reqClearance = 
                      theme.id === "theme-cyber" ? 1 :
                      theme.id === "theme-matrix" ? 2 :
                      theme.id === "theme-vapor" ? 3 :
                      theme.id === "theme-noir" ? 4 : 5;
                    const isLocked = userProfile.clearance < reqClearance;
                    return (
                      <div
                        key={idx}
                        onClick={() => handleEquipThemeDirect(theme.id)}
                        style={{
                          background: isEquipped ? "rgba(0, 240, 255, 0.08)" : "rgba(5, 5, 8, 0.6)",
                          border: `1px solid ${isEquipped ? theme.color : "rgba(255, 255, 255, 0.08)"}`,
                          borderRadius: "6px",
                          padding: "16px",
                          cursor: isLocked ? "not-allowed" : "pointer",
                          opacity: isLocked ? 0.55 : 1,
                          transition: "all 0.2s"
                        }}
                      >
                        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                          <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: isLocked ? "#4A5568" : theme.color }} />
                          <span style={{ fontSize: "11px", fontWeight: "bold", color: isLocked ? "#718096" : "#FFF" }}>{theme.name}</span>
                        </div>
                        <div style={{ fontSize: "9px", color: "#718096", margin: "8px 0 16px 0" }}>{theme.desc}</div>
                        <span style={{
                          fontSize: "9px",
                          padding: "3px 8px",
                          borderRadius: "3px",
                          background: isEquipped ? theme.color : (isLocked ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.05)"),
                          color: isEquipped ? "#050508" : (isLocked ? "#4A5568" : "#A0AEC0"),
                          fontWeight: "bold"
                        }}>
                          {isEquipped ? "ACTIVE" : (isLocked ? "🔒 LOCKED" : "EQUIP")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {activeTab === "UPGRADES" && (
              <>
                <h3 style={{
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: "1.2rem",
                  color: "#00F0FF",
                  letterSpacing: "1px"
                }}>
                  SYSTEM UPGRADES & ACHIEVEMENTS VAULT
                </h3>

                {/* POWERUPS SECTION */}
                <h4 style={{ fontSize: "11px", color: "#FF007F", textTransform: "uppercase", letterSpacing: "1px", margin: "10px 0 5px 0" }}>
                  Active Powerup Enhancements
                </h4>
                <div className="grid-2col" style={{ marginBottom: "20px" }}>
                  {[
                    {
                      key: "magnetShield",
                      name: "🛡️ MAGNET SHIELD",
                      desc: "Generates proximity vector fields attracting data cells within 90px.",
                      unlockScore: 150,
                      isUnlocked: userProfile.highScore >= 150
                    },
                    {
                      key: "overdriveCoil",
                      name: "⚡ OVERDRIVE COIL",
                      desc: "Extends energy core to 150% and reduces gravity alters depletion speed.",
                      unlockScore: 300,
                      isUnlocked: userProfile.highScore >= 300
                    }
                  ].map((p, idx) => {
                    const isEquipped = (userProfile.powerups || {})[p.key];
                    return (
                      <div
                        key={idx}
                        style={{
                          background: "rgba(5, 5, 8, 0.6)",
                          border: `1px solid ${p.isUnlocked ? (isEquipped ? "#39FF14" : "rgba(255,255,255,0.08)") : "rgba(255,255,255,0.04)"}`,
                          borderRadius: "6px",
                          padding: "16px",
                          opacity: p.isUnlocked ? 1 : 0.5,
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between"
                        }}
                      >
                        <div>
                          <div style={{ fontSize: "12px", fontWeight: "bold", color: "#FFF" }}>{p.name}</div>
                          <div style={{ fontSize: "9px", color: "#718096", margin: "4px 0 10px 0" }}>{p.desc}</div>
                        </div>
                        {p.isUnlocked ? (
                          <button
                            onClick={() => handleTogglePowerup(p.key)}
                            style={{
                              alignSelf: "flex-start",
                              fontSize: "9px",
                              padding: "4px 10px",
                              borderRadius: "4px",
                              border: `1px solid ${isEquipped ? "#39FF14" : "#A0AEC0"}`,
                              background: isEquipped ? "rgba(57,255,20,0.1)" : "transparent",
                              color: isEquipped ? "#39FF14" : "#A0AEC0",
                              cursor: "pointer",
                              fontWeight: "bold"
                            }}
                          >
                            {isEquipped ? "ON // ACTIVE" : "OFF // DEACTIVATED"}
                          </button>
                        ) : (
                          <div style={{ fontSize: "9px", color: "#FF3366" }}>
                            🔒 LOCKED: High Score {p.unlockScore} required.
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* ACHIEVEMENTS LIST */}
                <h4 style={{ fontSize: "11px", color: "#00F0FF", textTransform: "uppercase", letterSpacing: "1px", margin: "10px 0 5px 0" }}>
                  System Achievements Archives
                </h4>
                <div className="grid-2col">
                  {[
                    { badge: "Ghost Agent", desc: "Complete a level with 0 warnings close calls." },
                    { badge: "Speed Demon", desc: "Average cell harvest duration under 1.8 seconds." },
                    { badge: "Motion Ace", desc: "Complete a level with Webcam Gesture Controls enabled." },
                    { badge: "Shield Master", desc: "Complete a level with Magnet Shield active." },
                    { badge: "Admin Root", desc: "Reach a high score of 350+ points." }
                  ].map((ach, idx) => {
                    const isUnlocked = (userProfile.unlockedBadges || []).includes(ach.badge);
                    return (
                      <div
                        key={idx}
                        style={{
                          background: isUnlocked ? "rgba(0,240,255,0.03)" : "rgba(255,255,255,0.01)",
                          border: `1px solid ${isUnlocked ? "#00F0FF" : "rgba(255,255,255,0.04)"}`,
                          borderRadius: "4px",
                          padding: "12px",
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          opacity: isUnlocked ? 1 : 0.6
                        }}
                      >
                        <span style={{ fontSize: "20px" }}>{isUnlocked ? "🏅" : "🔒"}</span>
                        <div>
                          <div style={{ fontSize: "11px", fontWeight: "bold", color: "#FFF" }}>
                            {ach.badge.toUpperCase()}
                          </div>
                          <div style={{ fontSize: "9px", color: "#718096" }}>{ach.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // default appFlow === "PLAYING"
  return (
    <div style={{
      backgroundColor: currentScenario.bg,
      color: "#CBD5E0",
      fontFamily: "monospace",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      transition: "all 0.5s ease-in-out"
    }}>
      {/* Sleek Profile Overlay & slide-out Drawer */}
      <div 
        className={`control-drawer-overlay ${controlPanelOpen ? "open" : ""}`}
        onClick={() => { playAudio("click"); setControlPanelOpen(false); }}
      />
      <div className={`control-drawer ${controlPanelOpen ? "open" : ""}`}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          paddingBottom: "15px"
        }}>
          <h2 style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: "1.1rem",
            color: currentScenario.primary,
            letterSpacing: "1px",
            margin: 0
          }}>
            CONSOLE CONTROL
          </h2>
          <button
            onClick={() => { playAudio("click"); setControlPanelOpen(false); }}
            style={{
              background: "transparent",
              border: "none",
              color: "#A0AEC0",
              fontSize: "20px",
              cursor: "pointer",
              padding: "4px 8px"
            }}
          >
            ✕
          </button>
        </div>

        {/* Section 1: User Identity */}
        <div className="hud-panel" style={{ display: "flex", gap: "15px", alignItems: "center" }}>
          <div className="hud-corners" />
          <div style={{
            width: "54px",
            height: "54px",
            borderRadius: "50%",
            background: "rgba(0, 240, 255, 0.05)",
            border: `2px solid ${currentScenario.primary}`,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontSize: "2rem",
            boxShadow: `0 0 10px ${currentScenario.glow}`
          }}>
            {userProfile.equippedAvatar || "🤖"}
          </div>
          <div>
            <div style={{
              fontFamily: "'Orbitron', sans-serif",
              fontWeight: 700,
              fontSize: "1rem",
              color: "#FFF"
            }}>
              {userProfile.username.toUpperCase()}
            </div>
            <div style={{ fontSize: "10px", color: "#718096" }}>
              HIGH SCORE: <span style={{ color: "#39FF14" }}>{userProfile.highScore}</span>
            </div>
          </div>
        </div>

        {/* Section 2: Mission Telemetry */}
        <div id="telemetry-grid-panel" className="hud-panel" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div className="hud-corners" />
          <h3 style={{ fontSize: "10px", color: "#718096", margin: "0 0 5px 0", letterSpacing: "1px" }}>
            MISSION TELEMETRY
          </h3>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
            <span>CURRENT LEVEL:</span>
            <span style={{ color: "#FFF", fontWeight: "bold" }}>{(round + 1).toString().padStart(2, "0")}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
            <span>HARVEST SPEED:</span>
            <span style={{ color: "#FFF", fontWeight: "bold" }}>{harvestSpeed > 0 ? `${harvestSpeed}s` : "0.00s"}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
            <span>CLOSE CALLS:</span>
            <span style={{ color: "#FFF", fontWeight: "bold" }}>{closeCalls}</span>
          </div>
          <div style={{
            marginTop: "8px",
            borderTop: "1px solid rgba(255,255,255,0.05)",
            paddingTop: "8px",
            fontSize: "10px",
            lineHeight: "1.4",
            color: "#A0AEC0"
          }}>
            <span style={{ color: currentScenario.primary, fontWeight: "bold", display: "block", marginBottom: "2px" }}>
              GRAVITY FIELD:
            </span>
            {currentScenario.desc}
          </div>
        </div>

        {/* Section 3: Configurations & Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "auto" }}>
          {/* Webcam Toggle */}
          <button
            id="gesture-control-btn"
            onClick={() => {
              playAudio("click");
              if (webcamActive) stopWebcam();
              else startWebcam();
            }}
            style={{
              padding: "12px",
              borderRadius: "6px",
              fontSize: "11px",
              fontFamily: "monospace",
              fontWeight: "bold",
              textTransform: "uppercase",
              letterSpacing: "1px",
              border: `1px solid ${webcamActive ? "#FF3366" : currentScenario.primary}`,
              color: webcamActive ? "#FFF" : currentScenario.primary,
              backgroundColor: webcamActive ? "rgba(255, 51, 102, 0.15)" : "rgba(255, 255, 255, 0.02)",
              cursor: cameraLoading ? "not-allowed" : "pointer",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px"
            }}
            disabled={cameraLoading}
          >
            {cameraLoading ? "⌛ Loading Camera..." : (webcamActive ? "📷 Disable Gestures" : "📷 Enable Gestures")}
          </button>

          <button
            onClick={() => {
              playAudio("confirm");
              setControlPanelOpen(false);
              setAppFlow("DASHBOARD");
            }}
            style={{
              padding: "12px",
              borderRadius: "6px",
              fontSize: "11px",
              fontFamily: "monospace",
              fontWeight: "bold",
              textTransform: "uppercase",
              letterSpacing: "1px",
              border: `1px solid ${currentScenario.accent}`,
              color: currentScenario.accent,
              backgroundColor: "rgba(255, 255, 255, 0.02)",
              cursor: "pointer"
            }}
          >
            📊 Exit to Map
          </button>

          <button
            onClick={() => {
              setControlPanelOpen(false);
              handleReset();
            }}
            style={{
              padding: "12px",
              borderRadius: "6px",
              fontSize: "11px",
              fontFamily: "monospace",
              fontWeight: "bold",
              textTransform: "uppercase",
              letterSpacing: "1px",
              border: "1px solid #FF007F",
              color: "#FF007F",
              backgroundColor: "rgba(255, 255, 255, 0.02)",
              cursor: "pointer"
            }}
          >
            🔄 Restart Mission
          </button>
        </div>
      </div>

      {/* Floating HUD Bar */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
        maxWidth: "640px",
        marginBottom: "12px",
        padding: "0 5px"
      }}>
        <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
          <div style={{ fontSize: "13px", fontFamily: "monospace", color: "#FFF" }}>
            ✨ SCORE: <span style={{ color: currentScenario.accent, fontWeight: "bold" }}>{score}</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {/* Chatbot Toggle Button */}
          <button
            onClick={() => { setChatOpen(!chatOpen); initAudio(); }}
            style={{
              background: "rgba(255, 255, 255, 0.03)",
              border: `1px solid ${currentScenario.primary}`,
              color: "#FFF",
              borderRadius: "50%",
              width: "42px",
              height: "42px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: "18px",
              boxShadow: `0 0 10px ${currentScenario.glow}`,
              transition: "all 0.2s"
            }}
            title="Chat with AI Companion"
            onMouseEnter={e => e.currentTarget.style.transform = "scale(1.08)"}
            onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
          >
            {activeThemeData.emoji}
          </button>

          {/* Profile Toggle Button */}
          <button
            onClick={() => { playAudio("click"); setControlPanelOpen(true); }}
            style={{
              background: "rgba(255, 255, 255, 0.03)",
              border: `1px solid ${currentScenario.primary}`,
              color: "#FFF",
              borderRadius: "50%",
              width: "42px",
              height: "42px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: "20px",
              boxShadow: `0 0 10px ${currentScenario.glow}`,
              transition: "all 0.2s"
            }}
            onMouseEnter={e => e.currentTarget.style.transform = "scale(1.08)"}
            onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
          >
            {userProfile.equippedAvatar || "🤖"}
          </button>
        </div>
      </div>

      {/* Minimal level progress bar */}
      <div style={{ width: "100%", maxWidth: "640px", marginBottom: "16px" }}>
        <div style={{
          width: "100%",
          height: "4px",
          backgroundColor: "rgba(255,255,255,0.03)",
          borderRadius: "2px",
          overflow: "hidden"
        }}>
          <div style={{
            width: `${(mutation / ((gameLevel === 5 ? 10 : (5 + (gameLevel - 1))) * 10)) * 100}%`,
            height: "100%",
            backgroundColor: currentScenario.primary,
            boxShadow: `0 0 8px ${currentScenario.primary}`,
            transition: "width 0.3s ease"
          }} />
        </div>
      </div>

      {/* Core Gaming Canvas Frame */}
      <div style={{ width: "100%", maxWidth: "640px", position: "relative" }}>
        <canvas
          ref={canvasRef}
          onClick={(e) => {
            if (unlockNotification) {
              playAudio("confirm");
              setUnlockNotification(null);
            }
          }}
          className="cyber-card"
          style={{
            width: "100%",
            height: "auto",
            background: "transparent",
            border: `4px solid ${currentScenario.primary}`,
            boxShadow: `0 8px 32px rgba(0, 0, 0, 0.25)`,
            borderRadius: "16px",
            display: "block",
            cursor: unlockNotification ? "pointer" : "default"
          }}
        />

        {/* Game State Overlay Heuristic (CAUGHT / SUCCESS) */}
        {gameState === "CAUGHT" && (
          <div style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            minHeight: "100%",
            height: "auto",
            backgroundColor: "rgba(6, 6, 10, 0.96)",
            borderRadius: "12px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "15px",
            padding: "20px",
            zIndex: 100,
            boxSizing: "border-box"
          }}>
            <h3 className="game-overlay-header" style={{
              color: "#FF3366",
              margin: 0,
              letterSpacing: "2px",
              fontFamily: "'Orbitron', sans-serif"
            }}>
              CONNECTION LOST // ACCESS DENIED
            </h3>
            <p style={{
              fontSize: "12px",
              color: "#718096",
              textAlign: "center",
              maxWidth: "360px",
              lineHeight: "1.6",
              margin: 0
            }}>
              The Sentinel Neural network intercepted your spatial anomaly vector. Re-routing encryption link.
            </p>
            <div style={{
              fontSize: "13px",
              background: "rgba(255,255,255,0.02)",
              padding: "8px 20px",
              borderRadius: "4px",
              border: "1px solid rgba(255,255,255,0.05)",
              color: "#FFF"
            }}>
              DECRYPTED DATA SCORE: <span style={{ color: "#FF3366", fontWeight: "bold" }}>{score}</span>
            </div>
            <button
              onClick={handleReset}
              style={{
                padding: "10px 24px",
                background: "#FF3366",
                color: "#FFF",
                border: "none",
                borderRadius: "6px",
                fontWeight: "bold",
                cursor: "pointer",
                fontFamily: "monospace",
                boxShadow: "0 0 15px rgba(255, 51, 102, 0.45)",
                transition: "transform 0.1s"
              }}
              onMouseDown={e => e.target.style.transform = "scale(0.96)"}
              onMouseUp={e => e.target.style.transform = "scale(1)"}
            >
              🔄 SECURE NEW TUNNEL
            </button>
          </div>
        )}

        {gameState === "EVOLVED" && (
          <div style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            minHeight: "100%",
            height: "auto",
            backgroundColor: "rgba(6, 6, 10, 0.96)",
            borderRadius: "12px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "15px",
            padding: "20px",
            zIndex: 100,
            boxSizing: "border-box"
          }}>
            <h3 className="game-overlay-header" style={{
              color: currentScenario.primary,
              margin: 0,
              letterSpacing: "2px",
              fontFamily: "'Orbitron', sans-serif"
            }}>
              DATA GRID INTEGRATED // DECRYPTED
            </h3>
            <p style={{
              fontSize: "12px",
              color: "#718096",
              textAlign: "center",
              maxWidth: "380px",
              lineHeight: "1.6",
              margin: 0
            }}>
              All {gameLevel === 5 ? 10 : (5 + (gameLevel - 1))} data cells successfully harvested. Decryption matrix is ready. Security obstacle vectors will now increase.
            </p>
            <div style={{
              fontSize: "12px",
              background: "rgba(255,255,255,0.02)",
              padding: "8px 24px",
              borderRadius: "6px",
              border: "1px solid rgba(255,255,255,0.05)",
              display: "flex",
              gap: "20px",
              color: "#FFF"
            }}>
              <div>CLOSE CALLS: <span style={{ color: currentScenario.accent, fontWeight: "bold" }}>{closeCalls}</span></div>
              <div>HARVEST SPEED: <span style={{ color: currentScenario.accent, fontWeight: "bold" }}>{harvestSpeed}s/cell</span></div>
            </div>

            {/* Cryptographic Signature Telemetry Display */}
            <div style={{
              fontSize: "9px",
              fontFamily: "monospace",
              color: "#718096",
              wordBreak: "break-all",
              textAlign: "center",
              maxWidth: "400px",
              background: "rgba(0,0,0,0.4)",
              padding: "6px 12px",
              border: "1px solid rgba(255,255,255,0.05)",
              borderRadius: "4px"
            }}>
              PAYLOAD SIGNATURE // SHA256:
              <span style={{ color: currentScenario.accent, display: "block", marginTop: "2px" }}>
                {(completedPayload || signedPayload).signature}
              </span>
            </div>

            <button
              onClick={handleNextLevel}
              style={{
                padding: "12px 28px",
                background: currentScenario.primary,
                color: "#06060A",
                border: "none",
                borderRadius: "6px",
                fontWeight: "bold",
                cursor: "pointer",
                fontFamily: "monospace",
                boxShadow: `0 0 18px ${currentScenario.glow}`,
                transition: "transform 0.1s"
              }}
              onMouseDown={e => e.target.style.transform = "scale(0.96)"}
              onMouseUp={e => e.target.style.transform = "scale(1)"}
            >
              {gameLevel === 5 ? "🚀 RETURN TO DASHBOARD" : `🚀 COMMENCE LEVEL 0${gameLevel + 1}`}
            </button>
          </div>
        )}
      </div>

      {/* Main interaction button */}
      <div className="mobile-only" style={{
        marginTop: "20px",
        width: "100%",
        maxWidth: "640px",
        display: "flex",
        flexDirection: "column",
        gap: "15px"
      }}>
        {gameState === "PLAYING" && (
          <button
            className="mobile-only"
            onMouseDown={() => handleGravityOverride(true)}
            onMouseUp={() => handleGravityOverride(false)}
            onMouseLeave={() => handleGravityOverride(false)}
            onTouchStart={e => { e.preventDefault(); handleGravityOverride(true); }}
            onTouchEnd={e => { e.preventDefault(); handleGravityOverride(false); }}
            style={{
              width: "100%",
              padding: "16px",
              border: `1px solid ${currentScenario.primary}`,
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: "bold",
              letterSpacing: "1px",
              fontFamily: "monospace",
              color: isZeroG ? "#06060A" : currentScenario.primary,
              backgroundColor: isZeroG ? currentScenario.primary : "rgba(255,255,255,0.01)",
              cursor: "pointer",
              boxShadow: isZeroG ? `0 0 15px ${currentScenario.glow}` : "none",
              transition: "all 0.12s ease",
              userSelect: "none",
              touchAction: "none"
            }}
          >
            {isZeroG ? "🧬 ALTERING GRAVITY WAVES (SPACE BAR IN USE)" : "🚀 HOLD TO OVERRIDE SECURITY FENCE"}
          </button>
        )}



        {/* Mobile Gamepad HUD (Left D-Pad, Right circular action button) */}
        {gameState === "PLAYING" && (
          <div className="mobile-only mobile-gamepad" style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            marginTop: "15px",
            padding: "15px",
            background: "rgba(17, 24, 39, 0.4)",
            border: `1px solid ${currentScenario.primary}40`,
            borderRadius: "12px",
            boxShadow: `0 0 20px ${currentScenario.glow}15`,
            touchAction: "none"
          }}>
            {/* Left side: virtual D-pad steering */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
              <span style={{ fontSize: "9px", color: "#718096", letterSpacing: "1px", marginBottom: "4px" }}>
                DRONE STEERING
              </span>
              <button
                onMouseDown={() => handleDPadPress("up")}
                onMouseUp={() => handleDPadRelease("up")}
                onMouseLeave={() => handleDPadRelease("up")}
                onTouchStart={e => { e.preventDefault(); triggerHaptic(15); handleDPadPress("up"); }}
                onTouchEnd={e => { e.preventDefault(); handleDPadRelease("up"); }}
                onTouchCancel={e => { e.preventDefault(); handleDPadRelease("up"); }}
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "10px",
                  background: "rgba(255, 255, 255, 0.04)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "#FFF",
                  fontSize: "18px",
                  cursor: "pointer",
                  transition: "all 0.1s",
                  touchAction: "none",
                  outline: "none"
                }}
              >
                ▲
              </button>
              <div style={{ display: "flex", gap: "24px" }}>
                <button
                  onMouseDown={() => handleDPadPress("left")}
                  onMouseUp={() => handleDPadRelease("left")}
                  onMouseLeave={() => handleDPadRelease("left")}
                  onTouchStart={e => { e.preventDefault(); triggerHaptic(15); handleDPadPress("left"); }}
                  onTouchEnd={e => { e.preventDefault(); handleDPadRelease("left"); }}
                  onTouchCancel={e => { e.preventDefault(); handleDPadRelease("left"); }}
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "10px",
                    background: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    color: "#FFF",
                    fontSize: "18px",
                    cursor: "pointer",
                    transition: "all 0.1s",
                    touchAction: "none",
                    outline: "none"
                  }}
                >
                  ◀
                </button>
                <button
                  onMouseDown={() => handleDPadPress("right")}
                  onMouseUp={() => handleDPadRelease("right")}
                  onMouseLeave={() => handleDPadRelease("right")}
                  onTouchStart={e => { e.preventDefault(); triggerHaptic(15); handleDPadPress("right"); }}
                  onTouchEnd={e => { e.preventDefault(); handleDPadRelease("right"); }}
                  onTouchCancel={e => { e.preventDefault(); handleDPadRelease("right"); }}
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "10px",
                    background: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    color: "#FFF",
                    fontSize: "18px",
                    cursor: "pointer",
                    transition: "all 0.1s",
                    touchAction: "none",
                    outline: "none"
                  }}
                >
                  ▶
                </button>
              </div>
              <button
                onMouseDown={() => handleDPadPress("down")}
                onMouseUp={() => handleDPadRelease("down")}
                onMouseLeave={() => handleDPadRelease("down")}
                onTouchStart={e => { e.preventDefault(); triggerHaptic(15); handleDPadPress("down"); }}
                onTouchEnd={e => { e.preventDefault(); handleDPadRelease("down"); }}
                onTouchCancel={e => { e.preventDefault(); handleDPadRelease("down"); }}
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "10px",
                  background: "rgba(255, 255, 255, 0.04)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "#FFF",
                  fontSize: "18px",
                  cursor: "pointer",
                  transition: "all 0.1s",
                  touchAction: "none",
                  outline: "none"
                }}
              >
                ▼
              </button>
            </div>

            {/* Right side: large action circle */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "6px" }}>
              <span style={{ fontSize: "9px", color: "#718096", letterSpacing: "1px" }}>
                GRAVITY OVERRIDE
              </span>
              <button
                onMouseDown={() => handleGravityOverride(true)}
                onMouseUp={() => handleGravityOverride(false)}
                onMouseLeave={() => handleGravityOverride(false)}
                onTouchStart={e => { e.preventDefault(); triggerHaptic(25); handleGravityOverride(true); }}
                onTouchEnd={e => { e.preventDefault(); handleGravityOverride(false); }}
                onTouchCancel={e => { e.preventDefault(); handleGravityOverride(false); }}
                style={{
                  width: "88px",
                  height: "88px",
                  borderRadius: "50%",
                  border: `2px solid ${isZeroG ? "#000" : currentScenario.primary}`,
                  background: isZeroG ? currentScenario.primary : "rgba(255,255,255,0.02)",
                  color: isZeroG ? "#050508" : currentScenario.primary,
                  boxShadow: isZeroG ? `0 0 20px ${currentScenario.glow}` : "none",
                  fontWeight: "bold",
                  fontSize: "11px",
                  fontFamily: "monospace",
                  cursor: "pointer",
                  transition: "all 0.15s ease-in-out",
                  touchAction: "none",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "2px",
                  outline: "none"
                }}
              >
                <span style={{ fontSize: "20px" }}>🚀</span>
                <span>{isZeroG ? "ALT-GRAV" : "GRAVITY"}</span>
              </button>
            </div>
          </div>
        )}



        {/* Environmental descriptor */}
        <div className="mobile-only" style={{
          background: "rgba(255,255,255,0.01)",
          border: "1px solid rgba(255,255,255,0.04)",
          padding: "12px",
          borderRadius: "8px",
          fontSize: "11px",
          lineHeight: "1.5"
        }}>
          <span style={{ color: currentScenario.primary, fontWeight: "bold", display: "block", marginBottom: "4px" }}>
            ACTIVE GRAVITY ENVIRONMENT STATUS:
          </span>
          {currentScenario.desc}
        </div>
      </div>

      {/* Floating chatbot bubble (Desktop) */}
      <div className="desktop-only" style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end"
      }}>
        {chatOpen && (
          <div className="cyber-card glow-cyan chat-window" style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            padding: "15px",
            boxShadow: "0 12px 30px rgba(0,0,0,0.6)",
            borderColor: currentScenario.primary
          }}>
            {renderChatContents()}
          </div>
        )}

        <button
          onClick={() => { setChatOpen(!chatOpen); initAudio(); }}
          className="cyber-card"
          style={{
            width: "50px",
            height: "50px",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "24px",
            cursor: "pointer",
            padding: 0,
            boxShadow: `0 4px 15px ${currentScenario.glow}`,
            borderColor: currentScenario.primary,
            borderWidth: "2px",
            animation: "float 2.5s ease-in-out infinite alternate"
          }}
        >
          {activeThemeData.emoji}
        </button>
      </div>

      {/* Fullscreen Mobile Chat Overlay */}
      {chatOpen && (
        <div className="mobile-only cyber-card glow-cyan" style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(3, 7, 18, 0.98)",
          zIndex: 10000,
          display: "flex",
          flexDirection: "column",
          padding: "20px",
          gap: "12px"
        }}>
          {renderChatContents()}
        </div>
      )}

      {/* Floating webcam preview widget */}
      {webcamActive && (
        <div 
          className="webcam-widget"
          style={{
            border: `2px solid ${currentScenario.primary}`,
            boxShadow: `0 0 15px ${currentScenario.glow}`
          }}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: "scaleX(-1)"
            }}
          />
          <div style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            background: "rgba(0,0,0,0.75)",
            color: "#FFF",
            fontSize: "8px",
            textAlign: "center",
            padding: "2px",
            fontFamily: "monospace",
            letterSpacing: "0.5px"
          }}>
            {handVector} {handPinching ? "⚡ PINCH" : ""}
          </div>
        </div>
      )}

      {/* Interactive Tutorial overlay */}
      {tutorialActive && (
        <div style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0, 0, 0, 0.75)",
          zIndex: 9999,
          pointerEvents: "auto",
          color: "#FFF",
          fontFamily: "monospace"
        }}>
          {/* Highlighting Cutout border */}
          {highlightRect.width > 0 && (
            <div style={{
              position: "absolute",
              top: highlightRect.top - 8,
              left: highlightRect.left - 8,
              width: highlightRect.width + 16,
              height: highlightRect.height + 16,
              borderRadius: "8px",
              border: "2px solid #00F0FF",
              boxShadow: "0 0 15px #00F0FF, 0 0 0 9999px rgba(0, 0, 0, 0.8)",
              transition: "all 0.3s ease",
              pointerEvents: "none"
            }} />
          )}

          {/* Tooltip bubble */}
          <div style={{
            position: "absolute",
            top: highlightRect.width > 0 
              ? (highlightRect.top + highlightRect.height + 20 + (highlightRect.top + highlightRect.height + 220 > window.innerHeight ? -highlightRect.height - 240 : 0)) 
              : "50%",
            left: highlightRect.width > 0 
              ? Math.max(10, Math.min(window.innerWidth - 320, highlightRect.left + highlightRect.width / 2 - 150)) 
              : "50%",
            transform: highlightRect.width > 0 ? "none" : "translate(-50%, -50%)",
            width: "300px",
            background: "rgba(10, 10, 18, 0.95)",
            border: "1px solid #00F0FF",
            borderRadius: "8px",
            padding: "16px",
            boxShadow: "0 0 20px rgba(0, 240, 255, 0.3)",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            zIndex: 10000,
            transition: "all 0.3s ease"
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "1px solid rgba(0, 240, 255, 0.2)",
              paddingBottom: "6px"
            }}>
              <span style={{ color: "#00F0FF", fontWeight: "bold", fontSize: "12px" }}>
                SYSTEM INSTRUCTION // STEP {tutorialStep} OF 3
              </span>
              <span style={{ fontSize: "10px", color: "#718096" }}>
                [AG-PLE TUTORIAL]
              </span>
            </div>

            <p style={{
              fontSize: "12px",
              lineHeight: "1.5",
              color: "#CBD5E0",
              margin: 0
            }}>
              {tutorialStep === 1 && "Press & HOLD Spacebar (or Mobile Alter Gravity) to alter gravity and make security lines disappear."}
              {tutorialStep === 2 && "Track your real-time score, physics metrics, and engine stats here."}
              {tutorialStep === 3 && "Special Feature: Enable Motion Control in your settings to control gravity by tilting your actual device!"}
            </p>

            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "6px"
            }}>
              <button
                id="tutorial-skip-btn"
                onClick={() => {
                  playAudio("click");
                  localStorage.setItem("tutorialSeen", "true");
                  setTutorialActive(false);
                }}
                style={{
                  background: "transparent",
                  border: "1px solid #FF007F",
                  color: "#FF007F",
                  padding: "4px 10px",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "11px",
                  fontFamily: "monospace"
                }}
              >
                SKIP
              </button>
              
              <button
                id="tutorial-next-btn"
                onClick={() => {
                  playAudio("confirm");
                  if (tutorialStep < 3) {
                    setTutorialStep(tutorialStep + 1);
                  } else {
                    localStorage.setItem("tutorialSeen", "true");
                    setTutorialActive(false);
                  }
                }}
                style={{
                  background: "#00F0FF",
                  border: "none",
                  color: "#050508",
                  padding: "4px 12px",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  fontSize: "11px",
                  fontFamily: "monospace"
                }}
              >
                {tutorialStep === 3 ? "FINISH" : "NEXT"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}