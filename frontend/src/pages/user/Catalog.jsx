import { useState, useMemo, useEffect } from "react";
import Navbar from "../../components/Navbar";
import CategoryDropdown from "../../components/CategoryDropdown";
import {
  RESOURCE_CATEGORIES,
  getCategoryBadge,
  getCategory,
  matchesCategory,
} from "../../constants/categories";

/* ══════════════════════════════════════════════════════════════
   INLINE SVG ICONS (zero external dependencies)
   ══════════════════════════════════════════════════════════════ */

function IconSearch({ className = "w-4 h-4 text-gray-400" }) {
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

function IconClose({ className = "w-4 h-4" }) {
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

function IconBook({ className = "w-4 h-4" }) {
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

function IconTool({ className = "w-4 h-4" }) {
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
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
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

/* ── Hardware Equipment SVGs (aligned with SelectItem.jsx) ── */
function IconBoard({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
      <path d="m7 9 2 2 4-4" />
    </svg>
  );
}

function IconSmartTV({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="13" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function IconProjector({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="7" width="20" height="10" rx="2" />
      <circle cx="8" cy="12" r="3" />
      <line x1="16" y1="10" x2="18" y2="10" />
      <line x1="16" y1="14" x2="18" y2="14" />
    </svg>
  );
}

function IconScreen({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="3" width="20" height="12" rx="1.5" />
      <line x1="12" y1="15" x2="12" y2="21" />
      <line x1="7" y1="21" x2="17" y2="21" />
      <line x1="2" y1="7" x2="22" y2="7" />
    </svg>
  );
}

function IconChair({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 3h10v8H7z" />
      <path d="M5 11h14v4H5z" />
      <line x1="6" y1="15" x2="4" y2="21" />
      <line x1="18" y1="15" x2="20" y2="21" />
    </svg>
  );
}

function IconTable({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 8h18v3H3z" />
      <line x1="5" y1="11" x2="5" y2="20" />
      <line x1="19" y1="11" x2="19" y2="20" />
    </svg>
  );
}

function IconCable({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
      <rect x="2" y="8" width="6" height="6" rx="1" />
      <rect x="16" y="8" width="6" height="6" rx="1" />
      <line x1="5" y1="4" x2="5" y2="8" />
      <line x1="19" y1="4" x2="19" y2="8" />
    </svg>
  );
}

function IconCord({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 5V2" />
      <path d="M19 12h3" />
    </svg>
  );
}

function IconFan({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 10C12 7 13.5 5 15 5s2 1.5 2 3c0 2-2 3.5-5 2z" />
      <path d="M10 12C7 12 5 10.5 5 9s1.5-2 3-2c2 0 3.5 2 2 5z" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   MOCK DATA: RESOURCES (Thesis Books & Academic Research)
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
      "This study presents an automated, deep learning-based diagnostic system for early detection and classification of foliar diseases in agricultural crops. Utilizing convolutional neural network (CNN) architectures trained on over 15,000 augmented leaf images, the proposed mobile framework achieves a 96.8% classification accuracy across 14 plant conditions. The system features offline inference capabilities and an interactive remediation recommendation module for smallholder farmers, significantly reducing response latency and crop yield loss.",
  },
  {
    id: "TH-2025-003",
    title: "Blockchain-Based Microgrid Renewable Energy Trading System",
    author: "Christian David, Monica Lopez, Sean Patrick Tan",
    year: "2025",
    course: "BSIT",
    category: "E-Commerce, Point of Sale (POS) & Online Booking/Service Platforms",
    abstract:
      "This project introduces a peer-to-peer renewable energy trading protocol utilizing smart contracts and localized consensus mechanisms. The platform enables solar microgrid owners to auction surplus wattage directly to neighboring facilities with sub-second settlement and zero transaction intermediaries.",
  },
  {
    id: "TH-2024-004",
    title: "Campus IoT Energy Monitoring and Predictive Power Management System",
    author: "Marcus Chen, Andrea Del Rosario, Rafael Gomez",
    year: "2024",
    course: "BSIT",
    category: "Internet of Things (IoT), Robotics, Biometrics & Geolocation Systems",
    abstract:
      "This research details the design and deployment of an interconnected campus-wide Internet of Things (IoT) sensor mesh to monitor, analyze, and optimize real-time energy consumption across university facilities. Built with ESP32 edge microcontrollers, MQTT publish-subscribe messaging, and time-series analytics pipelines, the system identifies anomalous peak consumption patterns and provides automated HVAC and lighting scheduling, demonstrating an average 18.4% reduction in overall departmental electricity usage.",
  },
  {
    id: "TH-2024-005",
    title: "Predictive Student Retention Analytics Platform Using Gradient Boosting",
    author: "Alyssa Nicole Perez, Kevin Morales, Bea Navarro",
    year: "2024",
    course: "BSIS",
    category: "Interactive Media, E-Learning, Game Development & AR/VR",
    abstract:
      "Student attrition poses operational and educational challenges for academic institutions. This research develops a prognostic retention analytics platform employing extreme gradient boosting (XGBoost) algorithms on multi-semester academic records, attendance metrics, and socioeconomic indicators. With a receiver operating characteristic (AUC-ROC) score of 0.91, the platform identifies at-risk students before midterm evaluations and provides academic advisors with actionable early intervention triggers.",
  },
  {
    id: "TH-2023-006",
    title: "Decentralized Academic Credential Verification Framework on Ethereum",
    author: "Julian Bautista, Kimberly Tan, Joshua Alvarez",
    year: "2023",
    course: "BSCS",
    category: "Management Information Systems (MIS) & Organizational Automation",
    abstract:
      "Academic document tampering and fraudulent diploma dissemination present persistent challenges to higher education institutions. This project introduces a decentralized, tamper-proof credential verification system leveraging Ethereum smart contracts and decentralized identifiers (DIDs). The architecture allows universities to cryptographically sign degree certificates while enabling employers to verify student achievements instantly without intermediary fees or single points of failure.",
  },
  {
    id: "TH-2023-007",
    title: "Healthcare Clinic Patient Flow Optimization and Teleconsultation Portal",
    author: "Nicole Angela Cruz, Ryan James Diaz, Samantha Lim",
    year: "2023",
    course: "BSIS",
    category: "E-Commerce, Point of Sale (POS) & Online Booking/Service Platforms",
    abstract:
      "This investigation details the architecture and evaluation of an integrated clinical triage and telemedicine portal designed for community healthcare centers. By integrating real-time queue simulation and secure WebRTC video consultations, clinic patient waiting intervals were reduced by 42% while sustaining high physician utilization rates.",
  },
  {
    id: "TH-2022-008",
    title: "Cloud-Native Microservices Architecture for High-Volume Disaster Relief Logistics",
    author: "Dominic Santos, Patricia Cruz, Liam Gabriel",
    year: "2022",
    course: "BSIT",
    category: "Management Information Systems (MIS) & Organizational Automation",
    abstract:
      "Effective disaster response demands resilient, fault-tolerant logistics dispatching capable of handling sudden traffic spikes during emergencies. This study implements a containerized, cloud-native microservices architecture on Kubernetes with Redis caching and asynchronous message queues. Stress testing under simulated 50,000 concurrent requests demonstrated sub-second response times and zero message drop rate, validating the framework's operational reliability during crisis situations.",
  },
  {
    id: "TH-2022-009",
    title: "Accessible Real-Time Sign Language Translation Using Computer Vision",
    author: "Elijah Soriano, Janelle Aquino, Miguel Ramos",
    year: "2022",
    course: "BSCS",
    category: "Artificial Intelligence (AI), Machine Learning & Computer Vision",
    abstract:
      "This capstone project introduces a real-time vision-based translation pipeline converting American Sign Language (ASL) gestures into audible synthesized speech and textual output. Utilizing MediaPipe holistic hand landmark detection and bidirectional LSTM networks, the system operates at 32 frames per second on commodity webcams, achieving an 89.2% sentence-level recognition rate across 50 conversational everyday phrases.",
  },
];

/* ══════════════════════════════════════════════════════════════
   MOCK DATA: 9 EQUIPMENT PODS WITH DETAILED MODELS
   ══════════════════════════════════════════════════════════════ */

const EQUIPMENT_PODS = [
  {
    id: "interactive-board",
    name: "Interactive Board",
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
   BADGE COMPONENTS
   ══════════════════════════════════════════════════════════════ */

function CategoryBadge({ category, full = false }) {
  const label = full
    ? (getCategory(category)?.full || category)
    : getCategoryBadge(category);
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#550000]/10 text-[#550000] border border-[#550000]/20 shadow-2xs ${
        full ? "" : "whitespace-nowrap"
      }`}
    >
      {label}
    </span>
  );
}

function CourseBadge({ course }) {
  return (
    <span className="bg-gray-100 text-[#222222] border border-gray-200 text-xs px-2 py-0.5 rounded font-semibold whitespace-nowrap">
      {course}
    </span>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN CATALOG COMPONENT
   ══════════════════════════════════════════════════════════════ */

export default function Catalog() {
  // Active view: 'resources' | 'equipments'
  const [activeTab, setActiveTab] = useState("resources");

  // Modal states
  const [selectedResource, setSelectedResource] = useState(null);
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  // Close modals with Escape key & disable body scroll
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (selectedResource) setSelectedResource(null);
        if (selectedEquipment) setSelectedEquipment(null);
      }
    };

    if (selectedResource || selectedEquipment) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedResource, selectedEquipment]);

  // ── Resource filters ──
  const [resourceSearch, setResourceSearch] = useState("");
  const [resourceCourse, setResourceCourse] = useState("All Courses");
  const [resourceYear, setResourceYear] = useState("All Years");
  const [resourceCategory, setResourceCategory] = useState("All Categories");
  const [resourceSort, setResourceSort] = useState("title-asc");

  // Years 2022 to 2026
  const availableYears = ["2026", "2025", "2024", "2023", "2022"];
  const availableCourses = ["BSCS", "BSIT", "BSIS"];

  const availableCategories = RESOURCE_CATEGORIES;

  // Filtered & Sorted resources
  const filteredResources = useMemo(() => {
    let list = MOCK_RESOURCES.filter((res) => {
      if (resourceCourse !== "All Courses" && res.course !== resourceCourse) {
        return false;
      }
      if (resourceYear !== "All Years" && res.year !== resourceYear) {
        return false;
      }
      if (
        resourceCategory !== "All Categories" &&
        !matchesCategory(res.category, resourceCategory)
      ) {
        return false;
      }
      if (resourceSearch.trim() !== "") {
        const query = resourceSearch.toLowerCase();
        const matchTitle = res.title.toLowerCase().includes(query);
        const matchAuthor = res.author.toLowerCase().includes(query);
        const matchId = res.id.toLowerCase().includes(query);
        const matchCourse = res.course.toLowerCase().includes(query);
        const matchCategory =
          (res.category || "").toLowerCase().includes(query) ||
          (getCategoryBadge(res.category) || "").toLowerCase().includes(query);
        if (
          !matchTitle &&
          !matchAuthor &&
          !matchId &&
          !matchCourse &&
          !matchCategory
        ) {
          return false;
        }
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (resourceSort === "title-asc") return a.title.localeCompare(b.title);
      if (resourceSort === "title-desc") return b.title.localeCompare(a.title);
      if (resourceSort === "year-asc") return Number(a.year) - Number(b.year);
      if (resourceSort === "year-desc") return Number(b.year) - Number(a.year);
      return 0;
    });

    return list;
  }, [
    resourceSearch,
    resourceCourse,
    resourceYear,
    resourceCategory,
    resourceSort,
  ]);

  // ── Resource Pagination States ──
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); // Options: 5, 10, 15, 20

  // Filter Reset Safety: Reset currentPage back to 1 when search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    resourceSearch,
    resourceCourse,
    resourceYear,
    resourceCategory,
    resourceSort,
  ]);

  const totalRecords = filteredResources.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;

  // Derive slice for the table body
  const paginatedResources = useMemo(() => {
    const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
    const startIndex = (validCurrentPage - 1) * itemsPerPage;
    return filteredResources.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredResources, currentPage, itemsPerPage, totalPages]);

  const handleResetResourceFilters = () => {
    setResourceSearch("");
    setResourceCourse("All Courses");
    setResourceYear("All Years");
    setResourceCategory("All Categories");
    setResourceSort("title-asc");
    setCurrentPage(1);
  };

  const isResourceFiltered =
    resourceCourse !== "All Courses" ||
    resourceYear !== "All Years" ||
    resourceCategory !== "All Categories" ||
    resourceSort !== "title-asc" ||
    resourceSearch.trim() !== "";

  // ── Equipment filters ──
  const [equipmentSearch, setEquipmentSearch] = useState("");
  const [equipmentFilterTag, setEquipmentFilterTag] = useState("All");

  const equipmentCategories = [
    "All",
    "Audio/Visual",
    "Furniture",
    "Cables & Power",
  ];

  // Filtered equipment pods
  const filteredEquipments = useMemo(() => {
    return EQUIPMENT_PODS.filter((pod) => {
      // Category tag filter
      if (equipmentFilterTag === "Audio/Visual" && pod.category !== "Audio/Visual") {
        return false;
      }
      if (equipmentFilterTag === "Furniture" && pod.category !== "Furniture") {
        return false;
      }
      if (equipmentFilterTag === "Cables & Power" && pod.category !== "Cables & Power") {
        return false;
      }

      // Search query filter (matches name, description, category, model codes & specs)
      if (equipmentSearch.trim() !== "") {
        const query = equipmentSearch.toLowerCase();
        const matchName = pod.name.toLowerCase().includes(query);
        const matchCategory = pod.category.toLowerCase().includes(query);
        const matchShortDesc = pod.shortDescription.toLowerCase().includes(query);
        const matchFullDesc = pod.fullDescription.toLowerCase().includes(query);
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

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f3f3] text-[#222222] font-sans">
      {/* ═══════════════════════════════════════
          A. NAVBAR
          ═══════════════════════════════════════ */}
      <Navbar />

      {/* ═══════════════════════════════════════
          MAIN CONTENT CONTAINER
          ═══════════════════════════════════════ */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">

        {/* ─────────────────────────────────────
            B. HEADER BANNER + VIEW SWITCHER
            Contains title on the left and Switch (res/equip) on the right
            ───────────────────────────────────── */}
        <section
          className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
          aria-labelledby="catalog-title"
        >
          {/* Left: Heading & Subtitle */}
          <div className="max-w-2xl">
            <h1
              id="catalog-title"
              className="text-2xl sm:text-3xl font-bold text-[#550000] tracking-tight m-0"
            >
              Catalog
            </h1>
            <p className="text-sm text-[#666666] mt-1 font-normal m-0 leading-relaxed">
              Explore available academic thesis books, research resources, and instructional equipment.
            </p>
          </div>

          {/* Right: Switch (Resources / Equipments) inside catalog intro container */}
          <div
            className="inline-flex p-1 bg-[#f7f3f3] border border-[#d3d3d3] rounded-xl shadow-xs shrink-0 self-stretch md:self-auto justify-center"
            role="group"
            aria-label="Catalog View Switcher"
          >
            <button
              id="tab-resources"
              type="button"
              onClick={() => setActiveTab("resources")}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer ${
                activeTab === "resources"
                  ? "bg-[#550000] text-white shadow-sm"
                  : "bg-transparent text-[#666666] hover:text-[#222222]"
              }`}
              aria-pressed={activeTab === "resources"}
            >
              <IconBook />
              <span>Resources</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  activeTab === "resources"
                    ? "bg-white/20 text-white"
                    : "bg-white text-[#666666] border border-[#d3d3d3]"
                }`}
              >
                {MOCK_RESOURCES.length}
              </span>
            </button>

            <button
              id="tab-equipments"
              type="button"
              onClick={() => setActiveTab("equipments")}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer ${
                activeTab === "equipments"
                  ? "bg-[#550000] text-white shadow-sm"
                  : "bg-transparent text-[#666666] hover:text-[#222222]"
              }`}
              aria-pressed={activeTab === "equipments"}
            >
              <IconTool />
              <span>Equipments</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  activeTab === "equipments"
                    ? "bg-white/20 text-white"
                    : "bg-white text-[#666666] border border-[#d3d3d3]"
                }`}
              >
                {EQUIPMENT_PODS.length}
              </span>
            </button>
          </div>
        </section>

        {/* ─────────────────────────────────────
            VIEW 1: RESOURCES (Thesis Books & Papers)
            ───────────────────────────────────── */}
        {activeTab === "resources" && (
          <section className="flex flex-col gap-5" aria-label="Resources Catalog Section">
            {/* Filter & Sort Bar (Compact Horizontal Alignment) */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white rounded-2xl border border-[#d3d3d3] p-3.5 sm:p-4 shadow-sm">
              {/* Filter Dropdowns */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                {/* Course Dropdown */}
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="filter-course"
                    className="text-xs font-semibold text-[#666666]"
                  >
                    Course:
                  </label>
                  <select
                    id="filter-course"
                    value={resourceCourse}
                    onChange={(e) => setResourceCourse(e.target.value)}
                    className="border border-[#d3d3d3] rounded-xl px-2.5 py-1.5 text-xs bg-[#f7f3f3] text-[#222222] font-medium focus:ring-2 focus:ring-[#a12f2f] focus:outline-none cursor-pointer"
                    aria-label="Filter by course"
                  >
                    <option value="All Courses">All Courses</option>
                    {availableCourses.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Year Dropdown */}
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="filter-year"
                    className="text-xs font-semibold text-[#666666]"
                  >
                    Year:
                  </label>
                  <select
                    id="filter-year"
                    value={resourceYear}
                    onChange={(e) => setResourceYear(e.target.value)}
                    className="border border-[#d3d3d3] rounded-xl px-2.5 py-1.5 text-xs bg-[#f7f3f3] text-[#222222] font-medium focus:ring-2 focus:ring-[#a12f2f] focus:outline-none cursor-pointer"
                    aria-label="Filter by publication year"
                  >
                    <option value="All Years">All Years</option>
                    {availableYears.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Category Dropdown (Compact short label when selected, full titles in dropdown) */}
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="filter-category"
                    className="text-xs font-semibold text-[#666666]"
                  >
                    Category:
                  </label>
                  <CategoryDropdown
                    id="filter-category"
                    value={resourceCategory}
                    onChange={(val) => setResourceCategory(val)}
                    isFilter={true}
                    variant="filter-rounded"
                  />
                </div>

                {/* Sort By Dropdown */}
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="filter-sort"
                    className="text-xs font-semibold text-[#666666]"
                  >
                    Sort By:
                  </label>
                  <select
                    id="filter-sort"
                    value={resourceSort}
                    onChange={(e) => setResourceSort(e.target.value)}
                    className="border border-[#d3d3d3] rounded-xl px-2.5 py-1.5 text-xs bg-[#f7f3f3] text-[#222222] font-medium focus:ring-2 focus:ring-[#a12f2f] focus:outline-none cursor-pointer"
                    aria-label="Sort resources"
                  >
                    <option value="title-asc">Title: A to Z</option>
                    <option value="title-desc">Title: Z to A</option>
                    <option value="year-asc">Year: Oldest to Latest</option>
                    <option value="year-desc">Year: Latest to Oldest</option>
                  </select>
                </div>
              </div>

              {/* Search Box */}
              <div className="relative w-full lg:w-64 xl:w-72 shrink-0">
                <input
                  id="resource-search-input"
                  type="text"
                  value={resourceSearch}
                  onChange={(e) => setResourceSearch(e.target.value)}
                  placeholder="Search by title, author, or Code..."
                  className="w-full border border-[#d3d3d3] rounded-xl pl-9 pr-9 py-2 text-xs sm:text-sm bg-white text-[#222222] placeholder-gray-400 focus:ring-2 focus:ring-[#a12f2f] focus:outline-none transition-all"
                  aria-label="Search resources"
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <IconSearch />
                </div>
                {resourceSearch && (
                  <button
                    type="button"
                    onClick={() => setResourceSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-0.5"
                    aria-label="Clear search text"
                  >
                    <IconClose />
                  </button>
                )}
              </div>
            </div>

            {/* Sub-bar: Results Count Indicator */}
            <div className="flex items-center justify-between text-xs text-[#666666] px-1">
              <span>
                Showing <strong className="text-[#222222]">{filteredResources.length}</strong> of {MOCK_RESOURCES.length} resources
                {isResourceFiltered && (
                  <span className="ml-1 text-[#550000] font-semibold">(Filtered)</span>
                )}
              </span>
              {isResourceFiltered && (
                <button
                  type="button"
                  onClick={handleResetResourceFilters}
                  className="font-semibold text-[#550000] hover:text-[#a12f2f] underline cursor-pointer"
                >
                  Reset all filters
                </button>
              )}
            </div>

            {/* Resources Table Card */}
            <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[850px]">
                  <thead>
                    <tr className="bg-[#3a0000] text-white uppercase text-xs font-semibold tracking-wider border-b border-[#3a0000]">
                      <th scope="col" className="px-5 py-3.5 w-28">
                        CODE
                      </th>
                      <th scope="col" className="px-5 py-3.5">
                        Title &amp; Author
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-center w-24">
                        Year
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-center w-24">
                        Course
                      </th>
                      <th scope="col" className="px-5 py-3.5 w-36">
                        Category
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-center w-36">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f0f0]">
                    {paginatedResources.length > 0 ? (
                      paginatedResources.map((res) => (
                        <tr
                          key={res.id}
                          className="border-b border-[#f0f0f0] hover:bg-[#faf8f8] transition-colors"
                        >
                          <td className="px-5 py-4 text-sm font-semibold text-[#550000] whitespace-nowrap align-top">
                            {res.id}
                          </td>
                          <td className="px-5 py-4 align-top">
                            <div className="font-semibold text-[#222222] text-sm leading-snug">
                              {res.title}
                            </div>
                            <div className="text-xs text-[#666666] mt-1 font-normal">
                              {res.author}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-sm text-center text-[#222222] whitespace-nowrap align-top">
                            {res.year}
                          </td>
                          <td className="px-5 py-4 text-center align-top">
                            <CourseBadge course={res.course} />
                          </td>
                          <td className="px-5 py-4 align-top">
                            <CategoryBadge category={res.category} />
                          </td>
                          <td className="px-5 py-4 text-center whitespace-nowrap align-top">
                            <button
                              type="button"
                              onClick={() => setSelectedResource(res)}
                              className="border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                              aria-label={`View abstract for ${res.title}`}
                            >
                              View Abstract
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center">
                          <div className="flex flex-col items-center justify-center gap-2">
                            <IconEmpty />
                            <p className="text-base font-semibold text-[#222222] m-0">
                              No resources found
                            </p>
                            <p className="text-xs text-[#666666] m-0">
                              Try adjusting your keyword search or changing the course, year, or category filter.
                            </p>
                            <button
                              type="button"
                              onClick={handleResetResourceFilters}
                              className="mt-2 text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                            >
                              Clear all filters
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Bottom Table Pagination Footer */}
              <div className="border-t border-[#f0f0f0] bg-white px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 select-none">
                {/* Left: Records and Position Indicator */}
                <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#444444]">
                  <span className="font-medium">
                    Page <strong className="text-[#550000] font-bold">{currentPage}</strong> of{" "}
                    <strong className="text-[#222222] font-bold">{totalPages}</strong>
                  </span>
                  <span className="text-[#d3d3d3]">•</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#f7f3f3] text-[#666666] border border-[#d3d3d3]">
                    {String(totalRecords).padStart(3, "0")} records
                  </span>
                </div>

                {/* Center / Right: Page Selector & Navigation Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Page-size Selector */}
                  <div className="flex items-center gap-1.5 text-xs text-[#666666]">
                    <label htmlFor="items-per-page" className="font-medium hidden sm:inline">
                      Show:
                    </label>
                    <select
                      id="items-per-page"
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
                    <label htmlFor="page-select" className="font-medium hidden sm:inline">
                      Go to:
                    </label>
                    <select
                      id="page-select"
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

                  {/* Prev Button */}
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      currentPage <= 1
                        ? "border-[#d3d3d3] text-[#aaaaaa] cursor-not-allowed opacity-50"
                        : "border-[#550000] text-[#550000] hover:bg-[#550000]/10 cursor-pointer shadow-2xs"
                    }`}
                    aria-label="Previous page"
                  >
                    ← Prev
                  </button>

                  {/* Next Button */}
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                      currentPage >= totalPages
                        ? "bg-[#e8e4e4] text-[#aaaaaa] cursor-not-allowed opacity-60"
                        : "bg-[#550000] hover:bg-[#3a0000] text-white shadow-xs cursor-pointer"
                    }`}
                    aria-label="Next page"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ─────────────────────────────────────
            VIEW 2: EQUIPMENTS (4x4 Card Pod Grid Layout)
            Directly modeled after SelectItem.jsx
            ───────────────────────────────────── */}
        {activeTab === "equipments" && (
          <section className="flex flex-col gap-5" aria-label="Equipments Catalog Section">
            {/* 3A. Search & Quick Category Filter Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-2xl border border-[#d3d3d3] p-4 shadow-sm">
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

            {/* 3B & 3C. 4x4 Equipment Pod Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              {filteredEquipments.length > 0 ? (
                filteredEquipments.map((pod) => {
                  const PodIcon = pod.icon;
                  const totalUnits = pod.models.reduce(
                    (sum, m) => sum + (m.totalUnits || 0),
                    0
                  );
                  const availableUnits = pod.models.reduce(
                    (sum, m) => sum + (m.availableUnits || 0),
                    0
                  );

                  return (
                    <div
                      key={pod.id}
                      id={`pod-${pod.id}`}
                      className="bg-white border border-[#d3d3d3] rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-[#a12f2f] transition-all flex flex-col justify-between h-full group"
                    >
                      <div>
                        {/* Icon */}
                        <div className="bg-[#f7f3f3] text-[#550000] p-3 rounded-xl inline-flex items-center justify-center w-12 h-12 mb-3 group-hover:bg-[#550000]/10 transition-colors shrink-0">
                          <PodIcon className="w-6 h-6" />
                        </div>

                        {/* Title */}
                        <h3 className="text-lg font-bold text-[#222222] mb-3 group-hover:text-[#550000] transition-colors leading-tight">
                          {pod.name}
                        </h3>

                        {/* Replaced description place: 1 Model  Total: X Units */}
                        <div className="flex items-center justify-between mt-1 mb-5">
                          <span className="bg-gray-100 text-[#222222] border border-[#d3d3d3] px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
                            {pod.models.length} {pod.models.length === 1 ? "Model" : "Models"}
                          </span>
                          <span className="text-xs font-medium text-[#444444] whitespace-nowrap">
                            Total: {totalUnits} {totalUnits === 1 ? "Unit" : "Units"}
                          </span>
                        </div>
                      </div>

                      {/* Card Footer / Action */}
                      <div className="mt-auto pt-2">
                        <button
                          id={`btn-show-details-${pod.id}`}
                          type="button"
                          onClick={() => setSelectedEquipment(pod)}
                          className="w-full py-2.5 px-4 rounded-xl border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                        >
                          <span>Show Details</span>
                          <span>→</span>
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
                      No equipment matches your search query &quot;{equipmentSearch}&quot; or the active category filter.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetEquipmentFilters}
                      className="mt-2 text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                    >
                      Clear all filters
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* ═══════════════════════════════════════
          C. "SHOW DETAILS" POP-UP MODAL (EquipmentDetailsModal)
          - Dimmed backdrop with blur
          - General description at the top (no bottom capsules)
          - AVAILABLE MODELS & SPECIFICATIONS
          - Format: Code : Model Name
          - Light gray (X unit) capsule
          ═══════════════════════════════════════ */}
      {selectedEquipment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-equipment-title"
          className="fixed inset-0 z-[1000] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setSelectedEquipment(null)}
        >
          {/* Modal Container */}
          <div
            className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Row: Icon + Title + Close Button */}
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="text-2xl font-bold text-[#550000] flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#f7f3f3] text-[#550000] border border-[#d3d3d3] flex items-center justify-center shrink-0">
                  {(() => {
                    const SelectedIcon = selectedEquipment.icon;
                    return <SelectedIcon className="w-6 h-6" />;
                  })()}
                </div>
                <div>
                  <h2
                    id="modal-equipment-title"
                    className="text-2xl font-bold text-[#550000] m-0 leading-tight"
                  >
                    {selectedEquipment.name}
                  </h2>
                  <span className="text-xs text-[#666666] font-medium block mt-0.5">
                    Category: {selectedEquipment.category}
                  </span>
                </div>
              </div>

              {/* Accessible Close Button (✕) */}
              <button
                id="btn-close-equipment-modal"
                type="button"
                onClick={() => setSelectedEquipment(null)}
                className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-xl transition-colors cursor-pointer shrink-0"
                aria-label="Close equipment details"
              >
                <IconClose />
              </button>
            </div>

            {/* General Equipment Description at the Top */}
            <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl p-4 sm:p-5 mb-6">
              <h3 className="text-xs font-bold text-[#222222] uppercase tracking-wider mb-2">
                EQUIPMENT DESCRIPTION
              </h3>
              <p className="text-xs sm:text-sm text-[#444444] leading-relaxed m-0 text-justify">
                {selectedEquipment.fullDescription}
              </p>
            </div>

            {/* Models List Section (STRICT: NOT A DROPDOWN) */}
            <div className="mb-6">
              <h3 className="text-xs sm:text-sm font-bold text-[#222222] uppercase tracking-wider mb-3">
                AVAILABLE MODELS &amp; SPECIFICATIONS
              </h3>

              <div className="space-y-3">
                {selectedEquipment.models.map((mod) => (
                  <div
                    key={mod.code}
                    className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#a12f2f]/60 transition-colors"
                  >
                    {/* Left / Info Column: Code : Name (colon) & Specs */}
                    <div className="flex-1 pr-0 sm:pr-4">
                      <div className="text-sm font-bold text-[#222222] leading-snug">
                        {mod.code} : {mod.name}
                      </div>
                      <div className="text-xs text-[#666666] mt-1 leading-relaxed">
                        {mod.specs}
                      </div>
                    </div>

                    {/* Right / Stock Capsule: 1 Unit in light gray capsule with dark black text */}
                    <div className="flex items-center justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#d3d3d3]/50">
                      <span className="bg-gray-100 text-[#222222] border border-[#d3d3d3] px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
                        {mod.availableUnits} {mod.availableUnits === 1 ? "Unit" : "Units"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end pt-4 border-t border-[#f0f0f0]">
              <button
                id="btn-footer-close-equipment-modal"
                type="button"
                onClick={() => setSelectedEquipment(null)}
                className="bg-[#550000] hover:bg-[#3a0000] text-white px-6 py-2.5 rounded-full font-semibold text-xs transition-all shadow-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          D. ABSTRACT MODAL (Preserved for Resources)
          ═══════════════════════════════════════ */}
      {selectedResource && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-abstract-title"
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in"
          onClick={() => setSelectedResource(null)}
        >
          {/* Modal Card Surface */}
          <div
            className="bg-white rounded-2xl border border-[#d3d3d3] shadow-2xl w-full max-w-2xl p-6 sm:p-7 relative flex flex-col gap-4 text-left max-h-[85vh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: Resource Title, ID Badge & Close Button */}
            <div className="flex items-start justify-between gap-4 pb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-[#550000] text-white">
                    {selectedResource.id}
                  </span>
                  <CourseBadge course={selectedResource.course} />
                  <CategoryBadge category={selectedResource.category} full />
                </div>
                <h2
                  id="modal-abstract-title"
                  className="text-lg sm:text-xl font-bold text-[#550000] leading-snug m-0"
                >
                  {selectedResource.title}
                </h2>
              </div>

              {/* Close Button */}
              <button
                id="btn-close-modal"
                type="button"
                onClick={() => setSelectedResource(null)}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
                aria-label="Close abstract modal"
              >
                <IconClose />
              </button>
            </div>

            {/* Metadata Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#550000] bg-[#f7f3f3] p-3.5 rounded-xl border border-[#d3d3d3]/60">
              <div>
                <span className="text-[#666666] font-medium block">Author(s):</span>
                <span className="font-semibold text-[#222222] block mt-0.5 text-sm">
                  {selectedResource.author}
                </span>
              </div>
              <div>
                <span className="text-[#666666] font-medium block">Publication Year:</span>
                <span className="font-semibold text-[#222222] block mt-0.5 text-sm">
                  {selectedResource.year}
                </span>
              </div>
            </div>

            {/* Divider */}
            <hr className="border-t border-[#d3d3d3] m-0" />

            {/* Abstract Body */}
            <div>
              <h3 className="text-xs font-bold text-[#666666] uppercase tracking-wider mb-2">
                Abstract
              </h3>
              <p className="text-sm leading-relaxed text-[#444444] max-h-60 overflow-y-auto pr-2 m-0 text-justify">
                {selectedResource.abstract}
              </p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end pt-3 border-t border-[#f0f0f0]">
              <button
                id="btn-footer-close-modal"
                type="button"
                onClick={() => setSelectedResource(null)}
                className="bg-[#550000] hover:bg-[#3a0000] text-white px-5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer shadow-sm"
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
