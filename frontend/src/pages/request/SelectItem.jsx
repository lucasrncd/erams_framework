import { useState, useMemo, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import RequestNavbar from "../../components/RequestNavbar";
import CategoryDropdown from "../../components/CategoryDropdown";
import {
  RESOURCE_CATEGORIES,
  getCategoryBadge,
  getCategory,
  matchesCategory,
} from "../../constants/categories";

/* ══════════════════════════════════════════════════════════════
   INLINE SVG ICONS (zero external icon dependency)
   ══════════════════════════════════════════════════════════════ */

function IconBook({ className = "w-7 h-7" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function IconMonitorHardware({ className = "w-7 h-7" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function IconSearch({ className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconClose({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IconCheck({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconBox({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}

/* Equipment specific SVGs */
function IconProjector({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="7" width="20" height="10" rx="2" />
      <circle cx="8" cy="12" r="3" />
      <line x1="16" y1="10" x2="18" y2="10" />
      <line x1="16" y1="14" x2="18" y2="14" />
    </svg>
  );
}

function IconSmartTV({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="13" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function IconChair({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 3h10v8H7z" />
      <path d="M5 11h14v4H5z" />
      <line x1="6" y1="15" x2="4" y2="21" />
      <line x1="18" y1="15" x2="20" y2="21" />
    </svg>
  );
}

function IconTable({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h18v3H3z" />
      <line x1="5" y1="11" x2="5" y2="20" />
      <line x1="19" y1="11" x2="19" y2="20" />
    </svg>
  );
}

function IconCable({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
      <rect x="2" y="8" width="6" height="6" rx="1" />
      <rect x="16" y="8" width="6" height="6" rx="1" />
      <line x1="5" y1="4" x2="5" y2="8" />
      <line x1="19" y1="4" x2="19" y2="8" />
    </svg>
  );
}

function IconCord({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 5V2" />
      <path d="M19 12h3" />
    </svg>
  );
}

function IconFan({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 10C12 7 13.5 5 15 5s2 1.5 2 3c0 2-2 3.5-5 2z" />
      <path d="M10 12C7 12 5 10.5 5 9s1.5-2 3-2c2 0 3.5 2 2 5z" />
    </svg>
  );
}

function IconBoard({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
      <path d="m7 9 2 2 4-4" />
    </svg>
  );
}

function IconEmpty({ className = "w-11 h-11 text-gray-400" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   MOCK DATA: RESOURCES & EQUIPMENTS (White Screen removed)
   ══════════════════════════════════════════════════════════════ */

const MOCK_RESOURCES = [
  {
    id: "TH-2026-001",
    title: "Adaptive Autonomous Drone Navigation for Disaster Surveillance",
    author: "Gabriel Mendoza, Beatrice Alcantara, Kenneth Sy",
    year: "2026",
    course: "BSCS",
    category: "Artificial Intelligence (AI), Machine Learning & Computer Vision",
    abstract:
      "This study proposes an autonomous obstacle-avoidance and path-planning system for unmanned aerial vehicles (UAVs) operating in post-disaster terrains. Incorporating reinforcement learning and edge-accelerated LiDAR processing, the platform achieves robust waypoint navigation under zero-GPS conditions with real-time survivor heat-mapping.",
  },
  {
    id: "TH-2025-002",
    title: "Automated Plant Disease Detection Using Convolutional Neural Networks",
    author: "Sophia Rodriguez, Ethan Vance, Chloe Mercado",
    year: "2025",
    course: "BSCS",
    category: "Artificial Intelligence (AI), Machine Learning & Computer Vision",
    abstract:
      "An automated, deep learning-based diagnostic system for early detection and classification of foliar diseases in agricultural crops utilizing CNN architectures trained on augmented leaf images with 96.8% accuracy.",
  },
  {
    id: "TH-2025-003",
    title: "Blockchain-Based Microgrid Renewable Energy Trading System",
    author: "Christian David, Monica Lopez, Sean Patrick Tan",
    year: "2025",
    course: "BSIT",
    category: "E-Commerce, Point of Sale (POS) & Online Booking/Service Platforms",
    abstract:
      "A peer-to-peer renewable energy trading protocol utilizing smart contracts and localized consensus mechanisms enabling solar microgrid owners to auction surplus wattage directly to neighboring facilities.",
  },
  {
    id: "TH-2024-004",
    title: "Campus IoT Energy Monitoring and Predictive Power Management",
    author: "Marcus Chen, Andrea Del Rosario, Rafael Gomez",
    year: "2024",
    course: "BSIT",
    category: "Internet of Things (IoT), Robotics, Biometrics & Geolocation Systems",
    abstract:
      "Interconnected campus-wide IoT sensor mesh to monitor, analyze, and optimize real-time energy consumption across university facilities with an average 18.4% reduction in electricity usage.",
  },
  {
    id: "TH-2024-005",
    title: "Predictive Student Retention Analytics Platform Using Gradient Boosting",
    author: "Alyssa Nicole Perez, Kevin Morales, Bea Navarro",
    year: "2024",
    course: "BSIS",
    category: "Interactive Media, E-Learning, Game Development & AR/VR",
    abstract:
      "This research develops a prognostic retention analytics platform employing extreme gradient boosting (XGBoost) algorithms on multi-semester academic records, attendance metrics, and socioeconomic indicators with a 0.91 AUC-ROC.",
  },
  {
    id: "TH-2023-006",
    title: "Decentralized Academic Credential Verification on Ethereum",
    author: "Julian Bautista, Kimberly Tan, Joshua Alvarez",
    year: "2023",
    course: "BSCS",
    category: "Management Information Systems (MIS) & Organizational Automation",
    abstract:
      "Tamper-proof credential verification system leveraging Ethereum smart contracts and decentralized identifiers (DIDs) for instant university certificate validation.",
  },
  {
    id: "TH-2023-007",
    title: "Healthcare Clinic Patient Flow Optimization and Teleconsultation Portal",
    author: "Nicole Angela Cruz, Ryan James Diaz, Samantha Lim",
    year: "2023",
    course: "BSIS",
    category: "E-Commerce, Point of Sale (POS) & Online Booking/Service Platforms",
    abstract:
      "Integrated clinical triage and telemedicine portal for community health centers. Reduced waiting intervals by 42% while sustaining optimal physician scheduling.",
  },
  {
    id: "TH-2022-008",
    title: "Cloud-Native Microservices for High-Volume Disaster Relief Logistics",
    author: "Dominic Santos, Patricia Cruz, Liam Gabriel",
    year: "2022",
    course: "BSIT",
    category: "Management Information Systems (MIS) & Organizational Automation",
    abstract:
      "A containerized cloud-native microservices architecture on Kubernetes with Redis caching and asynchronous queues tested under 50,000 concurrent requests with sub-second response times.",
  },
  {
    id: "TH-2021-009",
    title: "Accessible Real-Time Sign Language Translation Using Computer Vision",
    author: "Elijah Soriano, Janelle Aquino, Miguel Ramos",
    year: "2021",
    course: "BSCS",
    category: "Artificial Intelligence (AI), Machine Learning & Computer Vision",
    abstract:
      "Real-time vision translation converting ASL gestures into audible synthesized speech and text via MediaPipe holistic landmark tracking and bidirectional LSTM networks.",
  },
];

const EQUIPMENT_PODS = [
  {
    id: "interactive-board",
    name: "Interactive Board",
    title: "Interactive Board",
    category: "Audio/Visual",
    shortDescription: "Smart interactive presentation touchscreen display with stylus input and digital canvas tools.",
    fullDescription: "Large-format interactive touchscreen displays engineered for active instructional seminars, defense presentations, and collaborative workshops. Supports 20-point multi-finger touch, dual-stylus input, direct HDMI/Type-C projection, and built-in interactive whiteboard canvas tools.",
    location: "Multimedia Lab / Audio-Visual Center (AVR-1)",
    icon: IconBoard,
    models: [
      {
        code: "IB-2026-1",
        name: "Promethean ActivPanel 75\" 4K Pro",
        specs: "75\" 4K UHD Ultra-HD, 20-Point Multi-Touch, Stylus Pen, Android & Windows OS compatible, HDMI/USB-C",
        availableUnits: 1,
        totalUnits: 1,
        status: "Available",
      },
    ],
  },
  {
    id: "smart-tv",
    name: "Smart TV",
    title: "Smart TV",
    category: "Audio/Visual",
    shortDescription: "4K ultra-high-definition television display screen for high-clarity presentations and conference viewing.",
    fullDescription: "High-resolution commercial displays for conference rooms, symposium showcases, and lecture halls. Equipped with wireless screen mirroring, HDMI 2.1 pass-through, and calibrated color accuracy for media-rich demonstrations.",
    location: "AV Equipment Hub - 3rd Floor",
    icon: IconSmartTV,
    models: [
      {
        code: "STV-2026-1",
        name: "Samsung 55\" Crystal UHD 4K (CU7000)",
        specs: "3840x2160 4K UHD, HDR10+, 3x HDMI, 2x USB, Wireless Screen Mirroring & DeX support",
        availableUnits: 2,
        totalUnits: 2,
        status: "Available",
      },
      {
        code: "STV-2026-2",
        name: "LG 65\" UHD Commercial Display (UR7800)",
        specs: "65\" 4K UHD Display, Quad Core 4K Processor, Apple AirPlay 2 & Miracast, HDMI 2.1 eARC",
        availableUnits: 1,
        totalUnits: 1,
        status: "Available",
      },
      {
        code: "STV-2026-3",
        name: "TCL 43\" Digital Presentation Display (43S450G)",
        specs: "43\" 4K UHD Google TV, Dolby Audio, Bluetooth 5.0, Chromecast built-in, 3x HDMI",
        availableUnits: 1,
        totalUnits: 1,
        status: "Available",
      },
    ],
  },
  {
    id: "projector",
    name: "Projector",
    title: "Projector",
    category: "Audio/Visual",
    shortDescription: "High-definition classroom multimedia digital projectors for lecture halls, defenses, and assemblies.",
    fullDescription: "High-lumen digital projectors capable of clear imagery under ambient daylight conditions. Suitable for thesis defenses, departmental seminars, and classroom presentations. Includes HDMI and VGA connectivity with remote control.",
    location: "Equipment Custodian Office (AVR-1)",
    icon: IconProjector,
    models: [
      {
        code: "PRJ-2026-A",
        name: "Epson EB-X06 3LCD Multimedia Projector",
        specs: "3600 Lumens Brightness, XGA (1024x768), 3LCD 3-Chip Technology, 16,000:1 Contrast, HDMI/VGA",
        availableUnits: 4,
        totalUnits: 5,
        status: "Available",
      },
      {
        code: "PRJ-2026-B",
        name: "ViewSonic PA503W WXGA Projector",
        specs: "3800 Lumens, WXGA (1280x800), SuperColor Technology, 22,000:1 Contrast, HDMI/VGA Inputs",
        availableUnits: 2,
        totalUnits: 2,
        status: "Available",
      },
      {
        code: "PRJ-2026-C",
        name: "Acer X1123HP SVGA DLP Projector",
        specs: "4000 Lumens, SVGA (800x600), Acer BlueLightShield, 20,000:1 Contrast, HDMI/VGA/Composite",
        availableUnits: 1,
        totalUnits: 2,
        status: "Available",
      },
    ],
  },
  {
    id: "chair",
    name: "Chair",
    title: "Chair",
    category: "Furniture",
    shortDescription: "Ergonomic stackable chairs for classroom, thesis panel defense, and departmental event seating.",
    fullDescription: "Standard institutional and event seating inventory. Stackable and lightweight for rapid arrangement during panel evaluations, student conferences, audience seating, and faculty gatherings.",
    location: "General Logistics Warehouse / Annex Hall",
    icon: IconChair,
    models: [
      {
        code: "CHR-2026-BLK",
        name: "Black Ergonomic Mesh Stacking Chair",
        specs: "Breathable lumbar mesh back, contoured cushioned foam seat, chrome steel frame, integrated armrests",
        availableUnits: 18,
        totalUnits: 20,
        status: "Available",
      },
      {
        code: "CHR-2026-WHT",
        name: "White Conference Sled Chair",
        specs: "High-impact polypropylene white shell, sled-base chrome steel legs, non-marking protective floor glides",
        availableUnits: 24,
        totalUnits: 25,
        status: "Available",
      },
      {
        code: "CHR-2026-CRM",
        name: "Cream Stacking Event Chair",
        specs: "High-density stackable up to 12 chairs high, padded cream vinyl upholstery, powder-coated steel frame",
        availableUnits: 35,
        totalUnits: 40,
        status: "Available",
      },
    ],
  },
  {
    id: "table",
    name: "Table",
    title: "Table",
    category: "Furniture",
    shortDescription: "Reinforced laboratory workstations and foldable utility conference tables for exhibits and defenses.",
    fullDescription: "Robust institutional tables suited for computer laboratory equipment, panelist defense seating, workshop hardware layouts, and project exhibits.",
    location: "General Logistics Warehouse",
    icon: IconTable,
    models: [
      {
        code: "TBL-2026-LAB",
        name: "Standard Lab Workstation Table",
        specs: "150cm x 75cm x 75cm, Chemical-resistant heavy laminate top, dual cable grommets, steel box-beam frame",
        availableUnits: 8,
        totalUnits: 10,
        status: "Available",
      },
      {
        code: "TBL-2026-CNF",
        name: "Foldable Conference Utility Table",
        specs: "180cm x 60cm x 74cm, High-density blow-molded polyethylene top, heavy-duty folding steel legs with locking rings",
        availableUnits: 5,
        totalUnits: 6,
        status: "Available",
      },
    ],
  },
  {
    id: "hdmi-cable",
    name: "HDMI Cable",
    title: "HDMI Cable",
    category: "Cables & Power",
    shortDescription: "High-speed 4K UHD video and audio connection cables across assorted lengths and interface adapters.",
    fullDescription: "Gold-plated HDMI interconnects certified for high-bandwidth video, audio return channels, and presentation compatibility. Essential for connecting laptops to TVs and digital projectors.",
    location: "IT Helpdesk & Tool Crib",
    icon: IconCable,
    models: [
      {
        code: "HDMI-2026-1.5M",
        name: "HDMI 1.5m 4K High-Speed Cable",
        specs: "1.5 meters, HDMI 2.0 18Gbps Bandwidth, 4K@60Hz HDR, 24K Gold-Plated Connectors, Nylon Braided",
        availableUnits: 12,
        totalUnits: 12,
        status: "Available",
      },
      {
        code: "HDMI-2026-3M",
        name: "HDMI 3m 4K Extended Reach Cable",
        specs: "3.0 meters, HDMI 2.0 4K UHD, Triple-Shielded Oxygen-Free Copper, Molded Strain-Relief Boots",
        availableUnits: 9,
        totalUnits: 10,
        status: "Available",
      },
      {
        code: "HDMI-2026-5M",
        name: "HDMI 5m High-Speed Long-Run Cable",
        specs: "5.0 meters, 4K UHD 60Hz, Dual Ferrite Cores for EMI/RFI Noise Suppression, Flexible PVC Jacket",
        availableUnits: 6,
        totalUnits: 6,
        status: "Available",
      },
      {
        code: "HDMI-2026-10M",
        name: "HDMI 10m Heavy Duty Reel Cable",
        specs: "10.0 meters, Integrated Active Signal Booster Chipset, Heavy-Duty Armored Sheath for Stage/Auditorium",
        availableUnits: 3,
        totalUnits: 3,
        status: "Available",
      },
      {
        code: "HDMI-2026-USBC",
        name: "Type-C to HDMI 4K Adapter Cable (2m)",
        specs: "2.0 meters, USB Type-C (Thunderbolt 3/4 compatible) to HDMI Male, 4K@60Hz Plug-and-Play, Aluminum Shell",
        availableUnits: 7,
        totalUnits: 8,
        status: "Available",
      },
    ],
  },
  {
    id: "extension-cord",
    name: "Extension Cord",
    title: "Extension Cord",
    category: "Cables & Power",
    shortDescription: "Heavy-duty grounded multi-gang power reels and surge protectors for defense setups and exhibits.",
    fullDescription: "Grounded electrical distribution cords with safety shuttered sockets, illuminated power switches, and heavy gauge copper wiring to safely power multiple computers, projectors, and fans.",
    location: "IT Helpdesk & Tool Crib",
    icon: IconCord,
    models: [
      {
        code: "EXT-2026-3G",
        name: "3-Gang 3m Universal Extension Strip",
        specs: "3 Universal Grounded Outlets, 3-Meter Cord, 10A / 2500W Max, Individual Illuminated Safety Switches",
        availableUnits: 10,
        totalUnits: 12,
        status: "Available",
      },
      {
        code: "EXT-2026-4G",
        name: "4-Gang 5m Heavy Duty Wheel Reel",
        specs: "4 Universal Grounded Sockets, 5-Meter Heavy-Gauge Cord, Resettable Thermal Breaker, High-Impact Reel Frame",
        availableUnits: 6,
        totalUnits: 8,
        status: "Available",
      },
      {
        code: "EXT-2026-6G",
        name: "6-Gang Surge Protector Power Strip",
        specs: "6 Grounded Outlets + 2 USB-A Charging Ports, 1050 Joules Surge Protection, Overload Switch, 3m Cable",
        availableUnits: 4,
        totalUnits: 5,
        status: "Available",
      },
    ],
  },
  {
    id: "electric-fan",
    name: "Electric Fan",
    title: "Electric Fan",
    category: "Furniture",
    shortDescription: "High-velocity multi-speed oscillating floor, wall, and circulator fans for event climate control.",
    fullDescription: "Heavy-duty electric cooling fans designed to maintain comfortable air circulation during campus events, project exhibitions, and large lecture assemblies.",
    location: "General Logistics Warehouse",
    icon: IconFan,
    models: [
      {
        code: "EF-2026-IND",
        name: "Industrial Stand Fan 18\"",
        specs: "18-inch Precision Aluminum Blades, 3-Speed Rotary Control, 90° Wide Oscillation, Height-Adjustable Heavy Steel Pole",
        availableUnits: 7,
        totalUnits: 8,
        status: "Available",
      },
      {
        code: "EF-2026-WAL",
        name: "Wall-Mounted Oscillating Fan 16\"",
        specs: "16-inch Aerodynamic Blades, Dual Pull-String Speed & Oscillation Control, Thermal Fuse Motor Safety",
        availableUnits: 4,
        totalUnits: 4,
        status: "Available",
      },
      {
        code: "EF-2026-DSK",
        name: "Desk Turbo Air Circulator 12\"",
        specs: "12-inch Deep-Pitch Aerodynamic Grill, 3-Speed Quiet Induction Motor, 90° Vertical Tilt Head",
        availableUnits: 5,
        totalUnits: 6,
        status: "Available",
      },
    ],
  },
];

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT: SelectItem (Step 1 Only)
   ══════════════════════════════════════════════════════════════ */

export default function SelectItem() {
  const navigate = useNavigate();
  const location = useLocation();

  // Local state for type selection: null | 'equipment' | 'resource'
  const [itemType, setItemType] = useState(location.state?.itemType ?? null);

  // Equipment configuration state: { [id]: { selected: boolean, model: string, quantity: number } }
  const [selectedEquipments, setSelectedEquipments] = useState(
    location.state?.selectedEquipments ?? {}
  );

  // Single Resource selection state (strictly 1 resource)
  const [selectedResource, setSelectedResource] = useState(
    location.state?.selectedResource ?? null
  );

  // Modal states
  const [activeModalPod, setActiveModalPod] = useState(null);
  const [selectedModelCode, setSelectedModelCode] = useState("");
  const [tempQty, setTempQty] = useState(1);
  const [abstractResource, setAbstractResource] = useState(null);

  // Close modals with Escape key & disable body scroll
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (activeModalPod) setActiveModalPod(null);
        if (abstractResource) setAbstractResource(null);
      }
    };

    if (activeModalPod || abstractResource) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeModalPod, abstractResource]);

  // Notification / confirmation feedback
  const [stepNotification, setStepNotification] = useState(null);

  // Equipment Filter states: Category tag & Search (Aligned with Equipment Catalog)
  const [equipmentSearch, setEquipmentSearch] = useState("");
  const [equipmentFilterTag, setEquipmentFilterTag] = useState("All");

  const equipmentCategories = [
    "All",
    "Audio/Visual",
    "Furniture",
    "Cables & Power",
  ];

  // Filtered equipment pods matching Equipment Catalog
  const filteredEquipments = useMemo(() => {
    return EQUIPMENT_PODS.filter((pod) => {
      if (equipmentFilterTag === "Audio/Visual" && pod.category !== "Audio/Visual") {
        return false;
      }
      if (equipmentFilterTag === "Furniture" && pod.category !== "Furniture") {
        return false;
      }
      if (equipmentFilterTag === "Cables & Power" && pod.category !== "Cables & Power") {
        return false;
      }

      if (equipmentSearch.trim() !== "") {
        const query = equipmentSearch.toLowerCase();
        const matchName = pod.name.toLowerCase().includes(query);
        const matchCategory = pod.category?.toLowerCase().includes(query);
        const matchShortDesc = pod.shortDescription?.toLowerCase().includes(query);
        const matchFullDesc = pod.fullDescription?.toLowerCase().includes(query);
        const matchModels = pod.models.some(
          (m) =>
            m.code.toLowerCase().includes(query) ||
            m.name.toLowerCase().includes(query) ||
            m.specs.toLowerCase().includes(query)
        );

        if (
          !matchName &&
          !matchCategory &&
          !matchShortDesc &&
          !matchFullDesc &&
          !matchModels
        ) {
          return false;
        }
      }

      return true;
    });
  }, [equipmentSearch, equipmentFilterTag]);

  const handleResetEquipmentFilters = () => {
    setEquipmentSearch("");
    setEquipmentFilterTag("All");
  };

  // Resource Filter states: Course, Year, Category, Sort By, Search
  const [courseFilter, setCourseFilter] = useState("All Courses");
  const [yearFilter, setYearFilter] = useState("All Years");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [sortFilter, setSortFilter] = useState("title-asc");
  const [searchQuery, setSearchQuery] = useState("");

  // Pagination states for Resource view
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); // Options: 5, 10, 15, 20

  // Reset pagination to page 1 when search query or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, courseFilter, yearFilter, categoryFilter, sortFilter]);

  // Equipment count calculations
  const savedEquipmentEntries = Object.entries(selectedEquipments).filter(
    ([, item]) => item && item.selected && item.quantity > 0
  );
  const totalEquipTypes = savedEquipmentEntries.length;
  const totalEquipUnits = savedEquipmentEntries.reduce(
    (sum, [, item]) => sum + (item.quantity || 0),
    0
  );

  // Determine if at least 1 item is chosen
  const hasItemsChosen =
    itemType === "equipment"
      ? totalEquipTypes > 0
      : itemType === "resource"
      ? selectedResource !== null
      : false;

  // Filtered resources list with course, year, category, sort, and search
  const filteredResources = useMemo(() => {
    let list = MOCK_RESOURCES.filter((res) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        res.title.toLowerCase().includes(q) ||
        res.author.toLowerCase().includes(q) ||
        res.id.toLowerCase().includes(q);

      const matchesCourse = courseFilter === "All Courses" || res.course === courseFilter;
      const matchesYear = yearFilter === "All Years" || res.year === yearFilter;
      const matchesCategoryFilter =
        categoryFilter === "All Categories" || matchesCategory(res.category, categoryFilter);

      return matchesSearch && matchesCourse && matchesYear && matchesCategoryFilter;
    });

    // Sort order
    list = [...list].sort((a, b) => {
      if (sortFilter === "title-asc") {
        return a.title.localeCompare(b.title);
      } else if (sortFilter === "title-desc") {
        return b.title.localeCompare(a.title);
      } else if (sortFilter === "year-asc") {
        return Number(a.year) - Number(b.year);
      } else if (sortFilter === "year-desc") {
        return Number(b.year) - Number(a.year);
      }
      return 0;
    });

    return list;
  }, [searchQuery, courseFilter, yearFilter, categoryFilter, sortFilter]);

  // Total filtered records and total pages calculation
  const totalRecords = filteredResources.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;

  // Sliced paginated resources for table body
  const paginatedResources = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredResources.slice(start, start + itemsPerPage);
  }, [filteredResources, currentPage, itemsPerPage]);

  // Open modal for pod configuration
  const handleOpenPodModal = (pod) => {
    const current = selectedEquipments[pod.id];
    setActiveModalPod(pod);
    const foundModel =
      pod.models.find(
        (m) =>
          m.code === current?.modelCode ||
          m.name === current?.modelName ||
          current?.model?.includes(m.code)
      ) || pod.models[0];

    setSelectedModelCode(foundModel.code);
    const maxLimit = foundModel.availableUnits || 1;
    setTempQty(current?.quantity ? Math.min(current.quantity, maxLimit) : 1);
  };

  // Switch selected model inside modal and cap quantity to new model's max units
  const handleSelectModel = (mod) => {
    setSelectedModelCode(mod.code);
    const maxLimit = mod.availableUnits || 1;
    setTempQty((prev) => Math.min(Math.max(1, Number(prev) || 1), maxLimit));
  };

  // Save configured pod
  const handleSavePod = () => {
    if (!activeModalPod) return;
    const chosenModel =
      activeModalPod.models.find((m) => m.code === selectedModelCode) ||
      activeModalPod.models[0];
    const maxLimit = chosenModel.availableUnits || 1;
    const finalQty = Math.min(
      Math.max(1, parseInt(tempQty, 10) || 1),
      maxLimit
    );
    setSelectedEquipments((prev) => ({
      ...prev,
      [activeModalPod.id]: {
        selected: true,
        title: activeModalPod.name,
        model: `${chosenModel.code} : ${chosenModel.name}`,
        modelCode: chosenModel.code,
        modelName: chosenModel.name,
        specs: chosenModel.specs,
        quantity: finalQty,
        maxQty: maxLimit,
      },
    }));
    setActiveModalPod(null);
  };

  // Remove configured pod
  const handleRemovePod = () => {
    if (!activeModalPod) return;
    setSelectedEquipments((prev) => {
      const copy = { ...prev };
      delete copy[activeModalPod.id];
      return copy;
    });
    setActiveModalPod(null);
  };

  // Currently selected model object in active modal
  const selectedModelObj =
    activeModalPod?.models.find((m) => m.code === selectedModelCode) ||
    activeModalPod?.models[0];
  const currentModelMax = selectedModelObj?.availableUnits || 1;

  // Toggle resource row selection (Strict 1 resource limit)
  const handleSelectResourceRow = (res) => {
    if (selectedResource && selectedResource.id === res.id) {
      setSelectedResource(null);
    } else {
      setSelectedResource(res);
    }
  };

  // Back button handler: scrolls to top and navigates to dashboard if on type selection
  const handleBack = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (itemType !== null) {
      setItemType(null);
    } else {
      navigate("/user/dashboard");
    }
  };

  // Next button click handler
  const handleNext = () => {
    if (!hasItemsChosen) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    navigate("/request/info", {
      state: {
        itemType,
        selectedEquipments: itemType === "equipment" ? selectedEquipments : undefined,
        selectedResource: itemType === "resource" ? selectedResource : undefined,
        formData: location.state?.formData,
        formDetails: location.state?.formDetails || location.state?.formData,
      },
    });
  };

  // Dynamic header text (only used when itemType !== null)
  const headerHeading =
    itemType === "equipment"
      ? "Select Equipment"
      : "Select Resource";

  return (
    <div className="bg-[#f7f3f3] min-h-screen pb-12 font-sans text-[#222222]">
      {/* ═══════════════════════════════════════
          1. DEDICATED TOP BAR (RequestNavbar)
          Copies the exact structure and CSS of Dashboard Navbar,
          with centered "Request Flow" title
          ═══════════════════════════════════════ */}
      <RequestNavbar />

      {/* Main Page Layout Container */}
      <div className="w-full px-4 sm:px-6 md:px-8 mt-5">
        {/* ═══════════════════════════════════════
            2A. TOP HEADER CARD (White Surface)
            Only rendered once itemType is chosen
            ═══════════════════════════════════════ */}
        {itemType !== null && (
          <section
            className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4 max-w-7xl mx-auto"
            aria-labelledby="header-card-heading"
          >
            {/* Left Side: Dynamic Heading & Subtitle */}
            <div className="text-left w-full md:w-auto">
              <h2
                id="header-card-heading"
                className="text-2xl font-bold text-[#3a0000] tracking-tight leading-tight m-0"
              >
                {headerHeading}
              </h2>
              <p className="text-xs sm:text-sm text-[#666666] font-normal mt-1 leading-relaxed m-0">
                Choose the type of item you want to request and configure details.
              </p>
            </div>

            {/* Right Side: Compact Circled Stepper (1 – 4) */}
            <nav aria-label="Request flow stepper" className="shrink-0 select-none">
              <ol className="flex items-center gap-2 sm:gap-2.5 text-xs whitespace-nowrap">
                {/* Step 1: Active solid maroon circle with label */}
                <li className="flex items-center gap-1.5" aria-current="step">
                  <div className="w-7 h-7 text-xs font-bold bg-[#550000] text-white flex items-center justify-center rounded-full shadow-2xs">
                    1
                  </div>
                  <span className="text-xs font-bold text-[#550000]">
                    Select Item
                  </span>
                </li>

                <span className="text-gray-400 font-bold text-xs" aria-hidden="true">→</span>

                {/* Step 2: Small border circle with label */}
                <li className="flex items-center gap-1.5 opacity-80">
                  <div className="w-7 h-7 text-xs text-[#666666] border border-[#d3d3d3] flex items-center justify-center rounded-full bg-white">
                    2
                  </div>
                  <span className="text-xs text-[#666666]">
                    Request Info
                  </span>
                </li>

                <span className="text-gray-300 font-bold text-xs" aria-hidden="true">→</span>

                {/* Step 3: Summary */}
                <li className="flex items-center gap-1.5 opacity-60" title="Step 3: Summary">
                  <div className="w-7 h-7 text-xs text-[#999999] border border-[#d3d3d3] flex items-center justify-center rounded-full bg-white">
                    3
                  </div>
                  <span className="text-xs text-[#999999]">
                    Summary
                  </span>
                </li>

                <span className="text-gray-300 font-bold text-xs" aria-hidden="true">→</span>

                {/* Step 4: Terms & Conditions */}
                <li className="flex items-center gap-1.5 opacity-60" title="Step 4: Terms & Conditions">
                  <div className="w-7 h-7 text-xs text-[#999999] border border-[#d3d3d3] flex items-center justify-center rounded-full bg-white">
                    4
                  </div>
                  <span className="text-xs text-[#999999]">
                    Terms &amp; Conditions
                  </span>
                </li>
              </ol>
            </nav>
          </section>
        )}

        {/* Optional Notification Toast */}
        {stepNotification && (
          <div className="max-w-7xl mx-auto mb-6">
            <div
              role="alert"
              className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl p-3.5 text-sm font-medium flex items-center justify-between shadow-2xs"
            >
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">
                  ✓
                </span>
                <span>{stepNotification}</span>
              </div>
              <button
                type="button"
                onClick={() => setStepNotification(null)}
                className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════
            2B. BOTTOM CONTENT CONTAINER (White Surface)
            ═══════════════════════════════════════ */}
        <section
          className={`bg-white rounded-2xl border border-[#d3d3d3] shadow-sm max-w-7xl mx-auto flex flex-col justify-between ${
            itemType === null ? "p-6 sm:p-8" : "p-6 sm:p-8 min-h-[480px]"
          }`}
          aria-label="Step 1 Content"
        >
          {/* ─────────────────────────────────────
              PHASE 1: TYPE SELECTION (itemType === null)
              Clean view without excessive top spacing
              ───────────────────────────────────── */}
          {itemType === null && (
            <div className="w-full max-w-2xl mx-auto flex flex-col items-center pt-2 pb-2">
              {/* Center-aligned prompt */}
              <div className="text-center mb-6">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#3a0000] tracking-tight m-0">
                  What type of item would you like to request?
                </h3>
                <p className="text-xs sm:text-sm text-[#666666] font-normal mt-2 leading-relaxed m-0 max-w-lg mx-auto">
                  Choose between borrowing physical laboratory equipment or requesting academic research resources.
                </p>
              </div>

              {/* Responsive 2-Box Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                {/* 1. Resources Box */}
                <div
                  id="card-select-resource"
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                    setItemType("resource");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                      setItemType("resource");
                    }
                  }}
                  className="group bg-white rounded-2xl border border-[#d3d3d3] hover:border-[#a12f2f] p-7 flex flex-col items-start text-left cursor-pointer transition-all duration-200 transform hover:-translate-y-1 hover:shadow-lg select-none"
                >
                  <div className="w-14 h-14 rounded-full bg-[#550000]/10 text-[#550000] group-hover:bg-[#550000] group-hover:text-white flex items-center justify-center mb-4 transition-colors duration-200">
                    <IconBook className="w-7 h-7" />
                  </div>
                  <h4 className="text-xl font-bold text-[#222222] group-hover:text-[#550000] transition-colors m-0 mb-1.5">
                    Resources
                  </h4>
                  <p className="text-xs sm:text-sm text-[#666666] leading-relaxed m-0 flex-1 mb-5">
                    Academic thesis books, capstone research documents, journals, and learning materials.
                  </p>
                  <div className="mt-auto flex items-center gap-1.5 text-[#550000] font-bold text-xs sm:text-sm">
                    <span>Browse Resources</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </div>

                {/* 2. Equipments Box */}
                <div
                  id="card-select-equipment"
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                    setItemType("equipment");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                      setItemType("equipment");
                    }
                  }}
                  className="group bg-white rounded-2xl border border-[#d3d3d3] hover:border-[#a12f2f] p-7 flex flex-col items-start text-left cursor-pointer transition-all duration-200 transform hover:-translate-y-1 hover:shadow-lg select-none"
                >
                  <div className="w-14 h-14 rounded-full bg-[#550000]/10 text-[#550000] group-hover:bg-[#550000] group-hover:text-white flex items-center justify-center mb-4 transition-colors duration-200">
                    <IconMonitorHardware className="w-7 h-7" />
                  </div>
                  <h4 className="text-xl font-bold text-[#222222] group-hover:text-[#550000] transition-colors m-0 mb-1.5">
                    Equipments
                  </h4>
                  <p className="text-xs sm:text-sm text-[#666666] leading-relaxed m-0 flex-1 mb-5">
                    Classroom projectors, smart TVs, screens, tables, chairs, and connection cables.
                  </p>
                  <div className="mt-auto flex items-center gap-1.5 text-[#550000] font-bold text-xs sm:text-sm">
                    <span>Select Equipment</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </div>
              </div>

              {/* Back Button for Phase 1 (navigates to dashboard top) */}
              <div className="mt-8 flex items-center justify-center">
                <button
                  id="btn-flow-back"
                  type="button"
                  onClick={handleBack}
                  className="bg-white hover:bg-gray-100 text-gray-700 border border-[#d3d3d3] font-semibold text-xs sm:text-sm px-7 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  ← Back
                </button>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────
              PHASE 2A: EQUIPMENT VIEW (itemType === 'equipment')
              Matches Design Structure of Equipment Catalog
              ───────────────────────────────────── */}
          {itemType === "equipment" && (
            <div className="flex-1 flex flex-col gap-5">
              {/* Top Sub-header Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                      setItemType(null);
                    }}
                    className="text-xs font-semibold text-[#550000] hover:no-underline inline-flex items-center gap-1 cursor-pointer bg-white px-3 py-1.5 rounded-lg border border-[#d3d3d3] hover:border-[#550000] hover:bg-gray-50 transition-colors"
                  >
                    ← Switch Type
                  </button>
                  <div>
                    <h3 className="text-lg font-bold text-[#3a0000] m-0">
                      Select Equipment
                    </h3>
                    <p className="text-xs text-[#666666] m-0 mt-0.5">
                      Choose equipment items, select model specifications, and set quantities.
                    </p>
                  </div>
                </div>

                <span className="text-xs text-gray-500 font-medium">
                  {totalEquipTypes} of {EQUIPMENT_PODS.length} equipments configured ({totalEquipUnits} total units)
                </span>
              </div>

              {/* 3A. Search & Quick Category Filter Bar (Copied directly from Equipment Catalog) */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-2xl border border-[#d3d3d3] p-4 shadow-xs">
                {/* Quick Category / Availability filter tags */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#666666] mr-1 hidden sm:inline">
                    Filter:
                  </span>
                  {equipmentCategories.map((cat) => {
                    const isActive = equipmentFilterTag === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setEquipmentFilterTag(cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isActive
                            ? "bg-[#550000] text-white shadow-xs"
                            : "bg-[#f7f3f3] text-[#666666] hover:text-[#222222] border border-[#d3d3d3] hover:border-[#a12f2f]"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                {/* Search & Clear Filter Button Group */}
                <div className="flex items-center gap-2 w-full md:w-auto">
                  <div className="relative flex-1 md:w-80">
                    <input
                      id="equipment-search-input"
                      type="text"
                      value={equipmentSearch}
                      onChange={(e) => setEquipmentSearch(e.target.value)}
                      placeholder="Search equipments..."
                      className="w-full border border-[#d3d3d3] rounded-xl pl-9 pr-9 py-2 text-xs sm:text-sm bg-white text-[#222222] placeholder-gray-400 focus:ring-2 focus:ring-[#a12f2f] focus:outline-none transition-all"
                      aria-label="Search equipments"
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                      <IconSearch />
                    </div>
                    {equipmentSearch && (
                      <button
                        type="button"
                        onClick={() => setEquipmentSearch("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-0.5"
                        aria-label="Clear search"
                      >
                        <IconClose />
                      </button>
                    )}
                  </div>

                  {(equipmentFilterTag !== "All" || equipmentSearch.trim() !== "") && (
                    <button
                      id="btn-clear-equipment-filters"
                      type="button"
                      onClick={handleResetEquipmentFilters}
                      className="shrink-0 px-3 py-2 rounded-xl text-xs font-semibold text-[#550000] bg-[#550000]/10 hover:bg-[#550000] hover:text-white border border-[#550000]/20 transition-all cursor-pointer whitespace-nowrap shadow-2xs"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>

              {/* Sub-bar: Results Count & Active Filters Indicator */}
              <div className="flex items-center justify-between text-xs text-[#666666] px-1">
                <span>
                  Showing <strong className="text-[#222222]">{filteredEquipments.length}</strong> of {EQUIPMENT_PODS.length} equipment items
                  {equipmentFilterTag !== "All" && (
                    <span className="ml-1 text-[#550000] font-semibold">({equipmentFilterTag})</span>
                  )}
                </span>
                {(equipmentSearch || equipmentFilterTag !== "All") && (
                  <button
                    type="button"
                    onClick={handleResetEquipmentFilters}
                    className="font-semibold text-[#550000] hover:text-[#a12f2f] underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                )}
              </div>

              {/* 3B & 3C. 4x4 Equipment Pod Grid (Copied design structure from Equipment Catalog) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-4">
                {filteredEquipments.length > 0 ? (
                  filteredEquipments.map((pod) => {
                    const PodIcon = pod.icon;
                    const current = selectedEquipments[pod.id];
                    const isSaved = current && current.selected && current.quantity > 0;
                    const totalUnits = pod.models.reduce(
                      (sum, m) => sum + (m.totalUnits || 0),
                      0
                    );

                    return (
                      <div
                        key={pod.id}
                        id={`pod-${pod.id}`}
                        className={`bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-full group relative ${
                          isSaved
                            ? "border-2 border-[#550000] bg-[#550000]/[0.02] shadow-xs"
                            : "border border-[#d3d3d3] hover:border-[#a12f2f]"
                        }`}
                      >
                        <div>
                          {/* Top Row: Icon + Indicator (if configured) */}
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div
                              className={`p-3 rounded-xl inline-flex items-center justify-center w-12 h-12 shrink-0 transition-colors ${
                                isSaved
                                  ? "bg-[#550000] text-white"
                                  : "bg-[#f7f3f3] text-[#550000] group-hover:bg-[#550000]/10"
                              }`}
                            >
                              <PodIcon className="w-6 h-6" />
                            </div>

                            {isSaved ? (
                              <span className="bg-[#550000] text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-2xs flex items-center gap-1">
                                <IconCheck className="w-3.5 h-3.5" />
                                <span>{current.quantity} {current.quantity === 1 ? "Unit" : "Units"}</span>
                              </span>
                            ) : null}
                          </div>

                          {/* Title */}
                          <h3 className="text-lg font-bold text-[#222222] mb-3 group-hover:text-[#550000] transition-colors leading-tight">
                            {pod.name}
                          </h3>

                          {/* Replaced description place: 1 Model  Total: X Units */}
                          <div className="flex items-center justify-between mt-1 mb-4">
                            <span className="bg-gray-100 text-[#222222] border border-[#d3d3d3] px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
                              {pod.models.length} {pod.models.length === 1 ? "Model" : "Models"}
                            </span>
                            <span className="text-xs font-medium text-[#444444] whitespace-nowrap">
                              Total: {totalUnits} {totalUnits === 1 ? "Unit" : "Units"}
                            </span>
                          </div>

                          {/* Selected Model Tag (if configured) */}
                          {isSaved && (
                            <div className="mb-4 text-xs bg-[#550000]/5 text-[#550000] border border-[#550000]/20 rounded-lg px-2.5 py-1.5 font-medium truncate">
                              Selected: <strong className="font-semibold">{current.modelCode || current.model}</strong>
                            </div>
                          )}
                        </div>

                        {/* Card Footer / Action Button */}
                        <div className="mt-auto pt-2">
                          <button
                            id={`btn-configure-${pod.id}`}
                            type="button"
                            onClick={() => handleOpenPodModal(pod)}
                            className={`w-full py-2.5 px-4 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs ${
                              isSaved
                                ? "bg-[#550000] hover:bg-[#3a0000] text-white"
                                : "border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white"
                            }`}
                          >
                            <span>{isSaved ? "Modify Configuration" : "Configure"}</span>
                            <span>{isSaved ? "✎" : "→"}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-full bg-white rounded-2xl border border-[#d3d3d3] p-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <IconEmpty />
                      <h3 className="text-base font-semibold text-[#222222] m-0">
                        No equipment found
                      </h3>
                      <p className="text-xs text-[#666666] m-0 max-w-md">
                        No equipment matches your search query &quot;{equipmentSearch}&quot; or the active filter.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetEquipmentFilters}
                        className="mt-2 text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                      >
                        Clear filters
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────
              PHASE 2B: RESOURCES VIEW (itemType === 'resource')
              ───────────────────────────────────── */}
          {itemType === "resource" && (
            <div className="flex-1 flex flex-col">
              {/* Sub-header Bar with short description */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3 mb-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                      setItemType(null);
                    }}
                    className="text-xs font-semibold text-[#550000] hover:no-underline inline-flex items-center gap-1 cursor-pointer bg-white px-3 py-1.5 rounded-lg border border-[#d3d3d3] hover:border-[#550000] hover:bg-gray-50 transition-colors"
                  >
                    ← Switch Type
                  </button>
                  <div>
                    <h3 className="text-lg font-bold text-[#3a0000] m-0">
                      Select Resource
                    </h3>
                    <p className="text-xs text-[#666666] m-0 mt-0.5">
                      Click any learning resource row to configure and select.
                    </p>
                  </div>
                </div>

                <span className="text-xs text-gray-500 font-medium">
                  {selectedResource
                    ? "1 of 1 learning resource selected"
                    : "0 of 1 learning resource selected"}
                </span>
              </div>

              {/* Catalog Filters Toolbar: Course, Year, Category, Sort By, then Search (Compact 1-line alignment) */}
              <div className="bg-[#faf8f8] rounded-xl border border-[#d3d3d3] p-3 mb-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                  {/* 1. Course Dropdown */}
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="filter-course" className="text-xs font-semibold text-gray-700">
                      Course:
                    </label>
                    <select
                      id="filter-course"
                      value={courseFilter}
                      onChange={(e) => setCourseFilter(e.target.value)}
                      className="border border-[#d3d3d3] rounded-lg px-2.5 py-1 text-xs bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#550000] cursor-pointer"
                    >
                      <option value="All Courses">All Courses</option>
                      <option value="BSCS">BSCS</option>
                      <option value="BSIT">BSIT</option>
                      <option value="BSIS">BSIS</option>
                    </select>
                  </div>

                  {/* 2. Year Dropdown */}
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="filter-year" className="text-xs font-semibold text-gray-700">
                      Year:
                    </label>
                    <select
                      id="filter-year"
                      value={yearFilter}
                      onChange={(e) => setYearFilter(e.target.value)}
                      className="border border-[#d3d3d3] rounded-lg px-2.5 py-1 text-xs bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#550000] cursor-pointer"
                    >
                      <option value="All Years">All Years</option>
                      <option value="2026">2026</option>
                      <option value="2025">2025</option>
                      <option value="2024">2024</option>
                      <option value="2023">2023</option>
                      <option value="2022">2022</option>
                      <option value="2021">2021</option>
                    </select>
                  </div>

                  {/* 3. Category Dropdown (Compact short label when selected, full titles in dropdown) */}
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="filter-cat" className="text-xs font-semibold text-gray-700">
                      Category:
                    </label>
                    <CategoryDropdown
                      id="filter-cat"
                      value={categoryFilter}
                      onChange={(val) => setCategoryFilter(val)}
                      isFilter={true}
                      variant="filter-box"
                    />
                  </div>

                  {/* 4. Sort By Dropdown */}
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="filter-sort" className="text-xs font-semibold text-gray-700">
                      Sort By:
                    </label>
                    <select
                      id="filter-sort"
                      value={sortFilter}
                      onChange={(e) => setSortFilter(e.target.value)}
                      className="border border-[#d3d3d3] rounded-lg px-2.5 py-1 text-xs bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#550000] cursor-pointer"
                    >
                      <option value="title-asc">Title: A to Z</option>
                      <option value="title-desc">Title: Z to A</option>
                      <option value="year-asc">Year: Oldest to Latest</option>
                      <option value="year-desc">Year: Latest to Oldest</option>
                    </select>
                  </div>
                </div>

                {/* 5. Search input */}
                <div className="relative w-full sm:w-56 xl:w-60 shrink-0">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title, author, or code..."
                    className="w-full border border-[#d3d3d3] rounded-lg pl-8 pr-3 py-1.5 text-xs text-gray-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#550000]"
                  />
                  <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400">
                    <IconSearch className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>

              {/* Resources Table */}
              <div className="rounded-xl border border-[#d3d3d3] overflow-hidden mb-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[720px]">
                    <thead>
                      <tr className="bg-[#550000] text-white uppercase text-xs font-semibold tracking-wider">
                        <th scope="col" className="px-4 py-3 w-28">CODE</th>
                        <th scope="col" className="px-4 py-3">Title &amp; Author</th>
                        <th scope="col" className="px-4 py-3 text-center w-20">Year</th>
                        <th scope="col" className="px-4 py-3 text-center w-24">Course</th>
                        <th scope="col" className="px-4 py-3 w-32">Category</th>
                        <th scope="col" className="px-4 py-3 text-center w-28">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-xs">
                      {paginatedResources.length > 0 ? (
                        paginatedResources.map((res) => {
                          const isSelected = selectedResource?.id === res.id;
                          const isMuted = selectedResource !== null && !isSelected;

                          return (
                            <tr
                              key={res.id}
                              onClick={() => handleSelectResourceRow(res)}
                              className={`transition-all cursor-pointer ${
                                isSelected
                                  ? "border-2 border-[#550000] bg-[#550000]/5 font-semibold"
                                  : isMuted
                                  ? "opacity-50 hover:opacity-80 hover:bg-gray-50"
                                  : "hover:bg-gray-50/80"
                              }`}
                            >
                              <td className="px-4 py-3 font-bold text-[#550000] whitespace-nowrap align-top">
                                {res.id}
                              </td>
                              <td className="px-4 py-3 align-top">
                                <div className="text-gray-900 font-bold leading-snug">
                                  {res.title}
                                </div>
                                <div className="text-[11px] text-gray-500 mt-0.5">
                                  {res.author}
                                </div>
                              </td>
                              <td className="px-4 py-3 text-center text-gray-700 whitespace-nowrap align-top">
                                {res.year}
                              </td>
                              <td className="px-4 py-3 text-center align-top">
                                <span className="bg-gray-100 text-[#222222] border border-gray-200 text-xs px-2 py-0.5 rounded font-semibold whitespace-nowrap">
                                  {res.course}
                                </span>
                              </td>
                              <td className="px-4 py-3 align-top">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#550000]/10 text-[#550000] border border-[#550000]/20 whitespace-nowrap shadow-2xs">
                                  {getCategoryBadge(res.category)}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center whitespace-nowrap align-top">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setAbstractResource(res);
                                  }}
                                  className="border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer"
                                >
                                  View Abstract
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-xs text-gray-400">
                            No resources match your filter criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Bottom Pagination Footer UI */}
                <div className="border-t border-[#f0f0f0] bg-white px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 select-none">
                  {/* Left Section: Page Indicator & Records Count */}
                  <div className="flex items-center gap-3 text-xs sm:text-sm text-[#444444]">
                    <span className="font-medium">
                      Page <strong className="text-[#550000] font-bold">{currentPage}</strong> of{" "}
                      <strong className="text-[#222222] font-bold">{totalPages}</strong>
                    </span>
                    <span className="text-[#d3d3d3]">•</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#f7f3f3] text-[#666666] border border-[#d3d3d3]">
                      {String(totalRecords).padStart(3, "0")} records
                    </span>
                  </div>

                  {/* Right Section: Page-size, Jump & Previous/Next Controls */}
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Page-size Selector */}
                    <div className="flex items-center gap-1.5 text-xs text-[#666666]">
                      <label htmlFor="items-per-page-select" className="font-medium hidden sm:inline">
                        Show:
                      </label>
                      <select
                        id="items-per-page-select"
                        value={itemsPerPage}
                        onChange={(e) => {
                          const newSize = Number(e.target.value);
                          setItemsPerPage(newSize);
                          const newTotalPages = Math.ceil(totalRecords / newSize) || 1;
                          setCurrentPage((prev) => Math.min(prev, newTotalPages));
                        }}
                        className="border border-[#d3d3d3] hover:border-[#550000] rounded-full px-2.5 py-1 bg-white text-xs font-semibold text-[#222222] focus:outline-none cursor-pointer"
                        aria-label="Items per page"
                      >
                        <option value={5}>5 rows</option>
                        <option value={10}>10 rows</option>
                        <option value={15}>15 rows</option>
                        <option value={20}>20 rows</option>
                      </select>
                    </div>

                    {/* Page Jump / Page Selector Dropdown */}
                    <div className="flex items-center gap-2 text-xs text-[#666666]">
                      <label htmlFor="page-select-request" className="font-medium hidden sm:inline">
                        Go to:
                      </label>
                      <select
                        id="page-select-request"
                        value={currentPage}
                        onChange={(e) => setCurrentPage(Number(e.target.value))}
                        className="border border-[#d3d3d3] hover:border-[#550000] rounded-full px-3 py-1 bg-white text-xs font-semibold text-[#222222] focus:outline-none cursor-pointer"
                        aria-label="Jump to page"
                      >
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                          <option key={pageNum} value={pageNum}>
                            Page {pageNum}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Previous Button (Prev) */}
                    <button
                      id="btn-pagination-prev"
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                      className={
                        currentPage > 1
                          ? "flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border border-[#550000] text-[#550000] hover:bg-[#550000]/10 cursor-pointer shadow-2xs transition-all"
                          : "border border-[#d3d3d3] text-[#aaaaaa] cursor-not-allowed opacity-50 px-4 py-1.5 rounded-full text-xs font-semibold"
                      }
                      aria-label="Previous page"
                    >
                      <span>←</span>
                      <span>Prev</span>
                    </button>

                    {/* Next Button (Next) */}
                    <button
                      id="btn-pagination-next"
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                      className={
                        currentPage < totalPages
                          ? "bg-[#550000] hover:bg-[#3a0000] text-white font-bold px-4 py-1.5 rounded-full text-xs shadow-xs cursor-pointer transition-all"
                          : "bg-[#e8e4e4] text-[#aaaaaa] cursor-not-allowed opacity-60 px-4 py-1.5 rounded-full text-xs font-semibold"
                      }
                      aria-label="Next page"
                    >
                      <span>Next</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────
              4. BOTTOM TOTAL BAR & CENTERED ACTIONS
              (Only rendered once itemType !== null)
              ───────────────────────────────────── */}
          {itemType !== null && (
            <div className="mt-auto pt-4" aria-label="Selection Summary & Actions">
              {/* Warning placed at the bottom before Selected Resource: {title} */}
              {itemType === "resource" && (
                <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-xl p-3 text-sm font-medium mb-3 flex items-center gap-2 shadow-2xs">
                  <span>⚠️</span>
                  <span>1 learning resource per requestor only.</span>
                </div>
              )}

              {/* Total Selected Bar */}
              <div
                id="total-selected-bar"
                className="w-full bg-[#550000] text-white rounded-xl py-3 px-6 shadow-sm flex items-center justify-between mb-6 flex-wrap gap-2"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white shrink-0">
                    <IconBox className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold tracking-wide">
                    {itemType === "equipment" && (
                      totalEquipTypes > 0
                        ? `${totalEquipTypes} equipment types, ${totalEquipUnits} total units selected`
                        : "No items selected"
                    )}
                    {itemType === "resource" && (
                      selectedResource
                        ? `Selected Resource: ${selectedResource.title} (1 unit)`
                        : "No items selected"
                    )}
                  </span>
                </div>

                {hasItemsChosen && (
                  <span className="text-[11px] bg-white/20 text-white px-2.5 py-0.5 rounded-full font-semibold">
                    Step 1 Ready
                  </span>
                )}
              </div>

              {/* Centered Action Buttons */}
              <div className="flex items-center justify-center gap-4">
                {/* Back Button */}
                <button
                  id="btn-flow-back"
                  type="button"
                  onClick={handleBack}
                  className="bg-white hover:bg-gray-100 text-gray-700 border border-[#d3d3d3] font-semibold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  ← Back
                </button>

                {/* Next Button */}
                <button
                  id="btn-flow-next"
                  type="button"
                  onClick={handleNext}
                  disabled={!hasItemsChosen}
                  className={`font-semibold text-xs sm:text-sm px-8 py-3 rounded-xl shadow-md transition-all cursor-pointer ${
                    !hasItemsChosen
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
                      : "bg-[#550000] hover:bg-[#3a0000] text-white hover:shadow-lg active:scale-95"
                  }`}
                >
                  Next: Request Info →
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ═══════════════════════════════════════
          POD CONFIGURATION MODAL (Equipment)
          Shows Description at top, Models & Specifications list,
          and quantity selection capped by selected model max unit
          ═══════════════════════════════════════ */}
      {activeModalPod && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-equipment-config-title"
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in"
          onClick={() => setActiveModalPod(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#d3d3d3] shadow-2xl w-full max-w-2xl p-6 sm:p-7 relative flex flex-col text-left max-h-[90vh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header: Icon, Name, Category & Close Button */}
            <div className="flex items-center justify-between pb-4 border-b border-[#f0f0f0] mb-5">
              <div className="flex items-center gap-3">
                <div className="bg-[#f7f3f3] text-[#550000] p-3 rounded-xl inline-flex items-center justify-center w-12 h-12 shrink-0">
                  {(() => {
                    const ActiveIcon = activeModalPod.icon;
                    return <ActiveIcon className="w-6 h-6" />;
                  })()}
                </div>
                <div>
                  <h2
                    id="modal-equipment-config-title"
                    className="text-2xl font-bold text-[#550000] m-0 leading-tight"
                  >
                    {activeModalPod.name}
                  </h2>
                  <span className="text-xs text-[#666666] font-medium block mt-0.5">
                    Category: {activeModalPod.category}
                  </span>
                </div>
              </div>

              {/* Close Button (✕) */}
              <button
                id="btn-close-equipment-modal"
                type="button"
                onClick={() => setActiveModalPod(null)}
                className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-xl transition-colors cursor-pointer shrink-0"
                aria-label="Close configuration modal"
              >
                <IconClose />
              </button>
            </div>

            {/* General Equipment Description at the Top */}
            <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl p-4 sm:p-5 mb-5">
              <h3 className="text-xs font-bold text-[#222222] uppercase tracking-wider mb-2">
                EQUIPMENT DESCRIPTION
              </h3>
              <p className="text-xs sm:text-sm text-[#444444] leading-relaxed m-0 text-justify">
                {activeModalPod.fullDescription}
              </p>
            </div>

            {/* Models & Specifications Section */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs sm:text-sm font-bold text-[#222222] uppercase tracking-wider m-0">
                  AVAILABLE MODELS &amp; SPECIFICATIONS
                </h3>
                <span className="text-[11px] text-[#666666] font-medium">
                  Click a model to select
                </span>
              </div>

              <div className="space-y-3">
                {activeModalPod.models.map((mod) => {
                  const isModelSelected = selectedModelCode === mod.code;
                  const isAvailable = mod.availableUnits > 0;

                  return (
                    <div
                      key={mod.code}
                      onClick={() => {
                        if (!isAvailable) return;
                        handleSelectModel(mod);
                      }}
                      className={`rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                        !isAvailable
                          ? "opacity-50 border border-gray-200 bg-gray-50 cursor-not-allowed"
                          : isModelSelected
                          ? "border-2 border-[#550000] bg-[#550000]/5 ring-1 ring-[#550000] cursor-pointer shadow-2xs"
                          : "border border-[#d3d3d3] bg-[#f7f3f3] hover:border-[#a12f2f]/60 hover:bg-[#faf7f7] cursor-pointer"
                      }`}
                    >
                      {/* Left: Radio indicator + Model Code : Name (colon) & Specs */}
                      <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0 pr-0 sm:pr-4">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 transition-colors ${
                            isModelSelected
                              ? "border-[#550000] bg-[#550000]"
                              : "border-[#d3d3d3] bg-white"
                          }`}
                        >
                          {isModelSelected && (
                            <div className="w-2 h-2 rounded-full bg-white" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-[#222222] leading-snug">
                            {mod.code} : {mod.name}
                          </div>
                          <div className="text-xs text-[#666666] mt-1 leading-relaxed">
                            {mod.specs}
                          </div>
                        </div>
                      </div>

                      {/* Right / Stock Capsule: 1 Unit in light gray capsule with dark black text (no parentheses) */}
                      <div className="flex items-center justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#d3d3d3]/50">
                        <span className="bg-gray-100 text-[#222222] border border-[#d3d3d3] px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
                          {mod.availableUnits} {mod.availableUnits === 1 ? "Unit" : "Units"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quantity Selector Section (capped according to selected model max unit) */}
            <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
              <div>
                <span className="text-xs font-bold text-[#222222] uppercase tracking-wider block">
                  Select Quantity
                </span>
                <span className="text-xs text-[#666666] mt-0.5 block">
                  Available for <strong className="text-[#550000]">{selectedModelObj?.code || "selected model"}</strong>:{" "}
                  <strong className="text-[#222222]">{currentModelMax} {currentModelMax === 1 ? "unit" : "units"} max</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#666666] sm:hidden">Quantity:</span>
                <div className="inline-flex items-center bg-white border border-[#d3d3d3] rounded-xl p-1 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setTempQty((q) => Math.max(1, (Number(q) || 1) - 1))}
                    disabled={Number(tempQty) <= 1}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 text-gray-700 hover:bg-[#550000] hover:text-white transition-colors disabled:opacity-40 text-sm font-bold cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={currentModelMax}
                    value={tempQty}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "") {
                        setTempQty("");
                      } else {
                        const num = parseInt(val, 10);
                        if (!isNaN(num)) {
                          setTempQty(Math.min(Math.max(1, num), currentModelMax));
                        }
                      }
                    }}
                    onBlur={() => {
                      const num = parseInt(tempQty, 10);
                      if (isNaN(num) || num < 1) {
                        setTempQty(1);
                      } else if (num > currentModelMax) {
                        setTempQty(currentModelMax);
                      }
                    }}
                    className="w-14 text-center font-bold text-sm text-[#3a0000] bg-transparent border-0 focus:outline-none"
                    aria-label="Quantity input"
                  />
                  <button
                    type="button"
                    onClick={() => setTempQty((q) => Math.min(currentModelMax, (Number(q) || 0) + 1))}
                    disabled={Number(tempQty) >= currentModelMax}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 text-gray-700 hover:bg-[#550000] hover:text-white transition-colors disabled:opacity-40 text-sm font-bold cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-[#f0f0f0] mt-2">
              {selectedEquipments[activeModalPod.id]?.selected ? (
                <button
                  type="button"
                  onClick={handleRemovePod}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
                >
                  Remove from Request
                </button>
              ) : (
                <div />
              )}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModalPod(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="btn-save-equipment-config"
                  type="button"
                  onClick={handleSavePod}
                  className="bg-[#550000] hover:bg-[#3a0000] text-white px-5 py-2.5 rounded-xl font-semibold text-xs transition-all shadow-sm cursor-pointer"
                >
                  Confirm Configuration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          ABSTRACT MODAL (Resource)
          ═══════════════════════════════════════ */}
      {abstractResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={() => setAbstractResource(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#d3d3d3] max-w-lg w-full p-6 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[11px] font-bold text-[#550000] uppercase tracking-wider">
                  {abstractResource.id}
                </span>
                <h4 className="text-base font-bold text-gray-900 m-0 mt-0.5 leading-snug">
                  {abstractResource.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setAbstractResource(null)}
                className="text-gray-400 hover:text-gray-700 p-1 cursor-pointer"
                aria-label="Close"
              >
                <IconClose className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
              <span><strong>Author:</strong> {abstractResource.author}</span>
              <span>•</span>
              <span><strong>Year:</strong> {abstractResource.year}</span>
              <span>•</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#550000]/10 text-[#550000] border border-[#550000]/20">
                {getCategory(abstractResource.category)?.full || abstractResource.category}
              </span>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl text-xs text-gray-700 leading-relaxed max-h-56 overflow-y-auto">
              <strong className="block text-gray-900 mb-1">Abstract:</strong>
              {abstractResource.abstract}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  handleSelectResourceRow(abstractResource);
                  setAbstractResource(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer ${
                  selectedResource?.id === abstractResource.id
                    ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    : "bg-[#550000] hover:bg-[#3a0000] text-white"
                }`}
              >
                {selectedResource?.id === abstractResource.id
                  ? "Deselect Resource"
                  : "Select this Resource"}
              </button>
              <button
                type="button"
                onClick={() => setAbstractResource(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
