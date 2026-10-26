import React, { useState, useMemo, useEffect } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import EditResourceModal from '../../components/admin/EditResourceModal';
import AddResourceModal from '../../components/admin/AddResourceModal';
import EditEquipmentModal from '../../components/admin/EditEquipmentModal';
import AddEquipmentModal from '../../components/admin/AddEquipmentModal';
import ResourceTableRow from '../../components/admin/ResourceTableRow';
import CategoryDropdown from '../../components/CategoryDropdown';
import { RESOURCE_CATEGORIES, matchesCategory } from '../../constants/categories';

/* ══════════════════════════════════════════════════════════════
   INLINE SVG ICONS (Equipments & Utilities)
   ══════════════════════════════════════════════════════════════ */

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

function IconSmartTV({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="13" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function IconProjector({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="7" width="20" height="10" rx="2" />
      <circle cx="8" cy="12" r="3" />
      <line x1="16" y1="10" x2="18" y2="10" />
      <line x1="16" y1="14" x2="18" y2="14" />
    </svg>
  );
}

function IconChair({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 3h10v8H7z" />
      <path d="M5 11h14v4H5z" />
      <line x1="6" y1="15" x2="4" y2="21" />
      <line x1="18" y1="15" x2="20" y2="21" />
    </svg>
  );
}

function IconTable({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h18v3H3z" />
      <line x1="5" y1="11" x2="5" y2="20" />
      <line x1="19" y1="11" x2="19" y2="20" />
    </svg>
  );
}

function IconCable({ className = "w-6 h-6" }) {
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

function IconCord({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 5V2" />
      <path d="M19 12h3" />
    </svg>
  );
}

function IconFan({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 10C12 7 13.5 5 15 5s2 1.5 2 3c0 2-2 3.5-5 2z" />
      <path d="M10 12C7 12 5 10.5 5 9s1.5-2 3-2c2 0 3.5 2 2 5z" />
    </svg>
  );
}

function IconBox({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}

// Icon resolver helper for equipment pod cards
const getEquipmentIcon = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('board')) return IconBoard;
  if (n.includes('tv') || n.includes('television') || n.includes('display')) return IconSmartTV;
  if (n.includes('projector')) return IconProjector;
  if (n.includes('chair') || n.includes('seat')) return IconChair;
  if (n.includes('table') || n.includes('desk')) return IconTable;
  if (n.includes('hdmi') || n.includes('cable') || n.includes('wire')) return IconCable;
  if (n.includes('cord') || n.includes('extension') || n.includes('power strip')) return IconCord;
  if (n.includes('fan')) return IconFan;
  return IconBox;
};

/**
 * Initial Mock Data: Resources (Mapped to 5 Official Categories)
 */
const INITIAL_RESOURCES = [
  {
    id: 'TH-2022-009',
    title: 'Accessible Real-Time Sign Language Translation Using Computer Vision',
    authors: 'Elijah Soriano, Janelle Aquino, Miguel Ramos',
    year: '2022',
    course: 'BSCS',
    category: 'Artificial Intelligence (AI), Machine Learning & Computer Vision',
    abstract: 'This capstone project introduces a real-time vision-based translation pipeline converting American Sign Language (ASL) gestures into audible synthesized speech and textual output.'
  },
  {
    id: 'TH-2026-001',
    title: 'Adaptive Autonomous Drone Navigation for Disaster Surveillance',
    authors: 'Gabriel Mendoza, Beatrice Alcantara, Kenneth Sy',
    year: '2026',
    course: 'BSCS',
    category: 'Artificial Intelligence (AI), Machine Learning & Computer Vision',
    abstract: 'An autonomous aerial system utilizing lightweight edge ML models to map obstacle-dense environments during search-and-rescue operations.'
  },
  {
    id: 'TH-2025-002',
    title: 'Automated Plant Disease Detection Using Convolutional Neural Networks',
    authors: 'Sophia Rodriguez, Ethan Vance, Chloe Mercado',
    year: '2025',
    course: 'BSCS',
    category: 'Artificial Intelligence (AI), Machine Learning & Computer Vision',
    abstract: 'A deep learning mobile application designed to detect early leaf blight and parasitic infections in commercial crop yields.'
  },
  {
    id: 'TH-2025-003',
    title: 'Blockchain-Based Microgrid Renewable Energy Trading System',
    authors: 'Christian David, Monica Lopez, Sean Patrick Tan',
    year: '2025',
    course: 'BSIT',
    category: 'E-Commerce, Point of Sale (POS) & Online Booking/Service Platforms',
    abstract: 'A decentralized peer-to-peer energy auction marketplace ensuring cryptographically validated ledger distribution across municipal solar panels.'
  },
  {
    id: 'TH-2024-004',
    title: 'Centralized Healthcare Records Management with Zero-Knowledge Proofs',
    authors: 'Hannah Dela Cruz, Joshua Reyes, Nicole Santos',
    year: '2024',
    course: 'BSIT',
    category: 'Management Information Systems (MIS) & Organizational Automation',
    abstract: 'An interoperable electronic health record platform encrypting sensitive patient diagnostics using cryptographic zk-SNARK verifications.'
  },
  {
    id: 'TH-2023-005',
    title: 'Cloud-Native Enterprise Resource Planning for Academic Institutions',
    authors: 'Mark Villanueva, Angela Perez, Patricia Flores',
    year: '2023',
    course: 'BSIS',
    category: 'Management Information Systems (MIS) & Organizational Automation',
    abstract: 'A unified microservice cloud infrastructure coordinating enrollment, grading, and tuition accounting with automated audit reporting.'
  },
  {
    id: 'TH-2024-006',
    title: 'Smart Irrigation and Crop Soil Quality Telemetry via LoRaWAN',
    authors: 'Daniel Lim, Andrea Castillo, Rafael Tan',
    year: '2024',
    course: 'BSIT',
    category: 'Internet of Things (IoT), Robotics, Biometrics & Geolocation Systems',
    abstract: 'A long-range wireless sensor mesh continuously logging soil moisture, pH, and ambient humidity for precision automated fertigation.'
  },
  {
    id: 'TH-2023-007',
    title: 'Predictive Analytics for Student Academic Performance and Attrition',
    authors: 'Alyssa Garcia, Kevin Bautista, Camille Navarro',
    year: '2023',
    course: 'BSIS',
    category: 'Interactive Media, E-Learning, Game Development & AR/VR',
    abstract: 'Machine learning classification trees correlating historical learning management system engagement to identify early-risk student demographics.'
  },
  {
    id: 'TH-2022-008',
    title: 'Microservices-Based Scalable E-Commerce Engine for Agritech Produce',
    authors: 'Justin Morales, Samantha Cruz, Carlo Diaz',
    year: '2022',
    course: 'BSCS',
    category: 'E-Commerce, Point of Sale (POS) & Online Booking/Service Platforms',
    abstract: 'A distributed event-driven digital marketplace connecting local cooperatives directly with commercial buyers through live order book matching.'
  }
];

/**
 * Initial Mock Data: 8 Equipment Categories (White Screen removed as requested)
 * Matches the reference card UI:
 * - Interactive Board: 1 Model | Total: 1 Unit
 * - Smart TV: 3 Models | Total: 4 Units
 */
const INITIAL_EQUIPMENTS = [
  {
    id: 'EQ-001',
    name: 'Interactive Board',
    category: 'Audio/Visual',
    description: 'Smart interactive presentation touchscreen display with stylus input and digital canvas tools.',
    models: [
      { id: 'm-ib-1', modelCode: 'IB-2026-1', name: 'Promethean ActivPanel 75" 4K Pro', specification: '75" 4K UHD, 20-Point Multi-Touch, Stylus Pen, Android & Windows OS compatible, HDMI/USB-C', quantity: 1 }
    ]
  },
  {
    id: 'EQ-002',
    name: 'Smart TV',
    category: 'Audio/Visual',
    description: 'High-resolution display with integrated wireless casting and digital applications for conference viewing.',
    models: [
      { id: 'm-tv-1', modelCode: 'STV-55', name: 'Samsung 55" Crystal UHD (CU7000)', specification: '3840x2160 4K UHD, HDR10+, 3x HDMI, 2x USB, Wireless Screen Mirroring', quantity: 2 },
      { id: 'm-tv-2', modelCode: 'STV-65', name: 'LG 65" UHD NanoCell (UR7800)', specification: '65" 4K NanoCell IPS Display, WebOS, Apple AirPlay 2, Bluetooth 5.0', quantity: 1 },
      { id: 'm-tv-3', modelCode: 'STV-43', name: 'TCL 43" Digital Display (43S450G)', specification: '43" 4K UHD Google TV, Dolby Audio, Bluetooth 5.0, Chromecast built-in', quantity: 1 }
    ]
  },
  {
    id: 'EQ-003',
    name: 'Projector',
    category: 'Audio/Visual',
    description: 'High-definition optical projection device for classroom, thesis defense, and auditorium display.',
    models: [
      { id: 'm-prj-1', modelCode: 'PRJ-2026-A', name: 'Epson EB-X06 3LCD Projector', specification: '3600 Lumens Brightness, XGA Resolution, 3LCD 3-Chip Technology, HDMI/VGA', quantity: 5 },
      { id: 'm-prj-2', modelCode: 'PRJ-2026-B', name: 'ViewSonic PA503W WXGA', specification: '3800 Lumens, WXGA (1280x800), SuperColor Technology, Dual HDMI Inputs', quantity: 3 },
      { id: 'm-prj-3', modelCode: 'PRJ-2026-C', name: 'Acer X1123HP SVGA DLP Projector', specification: '4000 Lumens, SVGA (800x600), Acer BlueLightShield, HDMI/VGA/Composite', quantity: 2 }
    ]
  },
  {
    id: 'EQ-004',
    name: 'Chair',
    category: 'Furniture',
    description: 'Ergonomic stackable chairs for classroom, thesis panel defense, and departmental event seating.',
    models: [
      { id: 'm-chr-1', modelCode: 'CHR-2026-BLK', name: 'Black Ergonomic Mesh Stacking Chair', specification: 'Breathable lumbar mesh back, contoured cushioned seat, chrome steel frame', quantity: 20 },
      { id: 'm-chr-2', modelCode: 'CHR-2026-WHT', name: 'White Conference Sled Chair', specification: 'Polypropylene shell, sled-base chrome steel legs, non-marking glides', quantity: 25 },
      { id: 'm-chr-3', modelCode: 'CHR-2026-CRM', name: 'Cream Stacking Event Chair', specification: 'Stackable up to 12 high, padded cream vinyl upholstery, powder-coated steel', quantity: 40 }
    ]
  },
  {
    id: 'EQ-005',
    name: 'Table',
    category: 'Furniture',
    description: 'Reinforced laboratory workstations and foldable utility conference tables for exhibits and defenses.',
    models: [
      { id: 'm-tbl-1', modelCode: 'TBL-2026-LAB', name: 'Standard Lab Workstation Table', specification: '150cm x 75cm x 75cm, Chemical-resistant laminate top, dual cable grommets', quantity: 10 },
      { id: 'm-tbl-2', modelCode: 'TBL-2026-CNF', name: 'Foldable Conference Utility Table', specification: '180cm x 60cm x 74cm, Blow-molded polyethylene top, heavy-duty folding legs', quantity: 6 }
    ]
  },
  {
    id: 'EQ-006',
    name: 'HDMI Cable',
    category: 'Cables & Power',
    description: 'High-speed 4K UHD video and audio connection cables across assorted lengths and interface adapters.',
    models: [
      { id: 'm-hdmi-1', modelCode: 'HDMI-1.5M', name: 'HDMI 1.5m 4K High-Speed Cable', specification: '1.5m, HDMI 2.0 18Gbps, 4K@60Hz HDR, 24K Gold-Plated Connectors, Nylon Braided', quantity: 15 },
      { id: 'm-hdmi-2', modelCode: 'HDMI-3.0M', name: 'HDMI 3m 4K Extended Reach Cable', specification: '3.0m, HDMI 2.0 4K UHD, Triple-Shielded Oxygen-Free Copper, Molded Strain Relief', quantity: 12 },
      { id: 'm-hdmi-3', modelCode: 'HDMI-5.0M', name: 'HDMI 5m High-Speed Long-Run Cable', specification: '5.0m, 4K UHD 60Hz, Dual Ferrite Cores for EMI/RFI Noise Suppression', quantity: 8 },
      { id: 'm-hdmi-4', modelCode: 'HDMI-10M', name: 'HDMI 10m Heavy Duty Reel Cable', specification: '10.0m, Integrated Active Signal Booster Chipset, Heavy-Duty Armored Sheath', quantity: 4 },
      { id: 'm-hdmi-5', modelCode: 'HDMI-USBC', name: 'Type-C to HDMI 4K Adapter Cable (2m)', specification: '2.0m, USB Type-C (Thunderbolt 3/4) to HDMI Male, 4K@60Hz Plug-and-Play', quantity: 8 }
    ]
  },
  {
    id: 'EQ-007',
    name: 'Extension Cord',
    category: 'Cables & Power',
    description: 'Heavy-duty grounded multi-gang power reels and surge protectors for defense setups and exhibits.',
    models: [
      { id: 'm-ext-1', modelCode: 'EXT-3G', name: '3-Gang 3m Universal Extension Strip', specification: '3 Universal Grounded Outlets, 3-Meter Cord, 10A / 2500W Max, Individual Safety Switches', quantity: 14 },
      { id: 'm-ext-2', modelCode: 'EXT-4G', name: '4-Gang 5m Heavy Duty Wheel Reel', specification: '4 Universal Sockets, 5-Meter Heavy-Gauge Cord, Resettable Thermal Breaker', quantity: 8 },
      { id: 'm-ext-3', modelCode: 'EXT-6G', name: '6-Gang Surge Protector Power Strip', specification: '6 Outlets + 2 USB Ports, 1050 Joules Surge Protection, Overload Switch, 3m Cable', quantity: 6 }
    ]
  },
  {
    id: 'EQ-008',
    name: 'Electric Fan',
    category: 'Furniture',
    description: 'High-velocity multi-speed oscillating floor, wall, and circulator fans for event climate control.',
    models: [
      { id: 'm-ef-1', modelCode: 'EF-IND', name: 'Industrial Stand Fan 18"', specification: '18-inch Precision Aluminum Blades, 3-Speed Rotary Control, 90° Wide Oscillation', quantity: 10 },
      { id: 'm-ef-2', modelCode: 'EF-WAL', name: 'Wall-Mounted Oscillating Fan 16"', specification: '16-inch Aerodynamic Blades, Dual Pull-String Speed & Oscillation Control', quantity: 5 },
      { id: 'm-ef-3', modelCode: 'EF-DSK', name: 'Desk Turbo Air Circulator 12"', specification: '12-inch Deep-Pitch Grill, 3-Speed Quiet Induction Motor, 90° Vertical Tilt Head', quantity: 7 }
    ]
  }
];

export default function EditCatalog() {
  // Main catalog items state
  const [resources, setResources] = useState(INITIAL_RESOURCES);
  const [equipments, setEquipments] = useState(INITIAL_EQUIPMENTS);

  // Active top tab: 'resources' | 'equipment'
  const [activeCatalogTab, setActiveCatalogTab] = useState('resources');

  // Resources Filter & Search states
  const [selectedCourse, setSelectedCourse] = useState('All Courses');
  const [selectedYear, setSelectedYear] = useState('All Years (2022-2026)');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [sortOption, setSortOption] = useState('Title: A to Z');
  const [searchQuery, setSearchQuery] = useState('');

  // Equipments Filter & Search states
  const [equipmentSearchQuery, setEquipmentSearchQuery] = useState('');
  const [selectedEquipmentCategory, setSelectedEquipmentCategory] = useState('All');

  // Modals state for Resources
  const [editingResource, setEditingResource] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Modals state for Equipments
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [isEditEquipmentModalOpen, setIsEditEquipmentModalOpen] = useState(false);
  const [isAddEquipmentModalOpen, setIsAddEquipmentModalOpen] = useState(false);

  // Toast notification feedback
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  /* ──────────────────────────────────────────────────────────
     Resources Filter and Sort Memoized Logic
     ────────────────────────────────────────────────────────── */
  const filteredResources = useMemo(() => {
    return resources
      .filter((item) => {
        if (selectedCourse !== 'All Courses' && item.course !== selectedCourse) {
          return false;
        }

        if (
          selectedYear !== 'All Years (2022-2026)' &&
          item.year !== selectedYear
        ) {
          return false;
        }

        if (
          selectedCategory !== 'All Categories' &&
          !matchesCategory(item.category, selectedCategory)
        ) {
          return false;
        }

        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = item.title?.toLowerCase().includes(q);
          const matchAuthors = item.authors?.toLowerCase().includes(q);
          const matchId = item.id?.toLowerCase().includes(q);
          const matchCategory = item.category?.toLowerCase().includes(q);
          if (!matchTitle && !matchAuthors && !matchId && !matchCategory) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOption === 'Title: A to Z') {
          return a.title.localeCompare(b.title);
        }
        if (sortOption === 'Title: Z to A') {
          return b.title.localeCompare(a.title);
        }
        if (sortOption === 'Newest First') {
          const yearDiff = Number(b.year || 0) - Number(a.year || 0);
          return yearDiff !== 0 ? yearDiff : b.id.localeCompare(a.id);
        }
        if (sortOption === 'Oldest First') {
          const yearDiff = Number(a.year || 0) - Number(b.year || 0);
          return yearDiff !== 0 ? yearDiff : a.id.localeCompare(b.id);
        }
        return 0;
      });
  }, [resources, selectedCourse, selectedYear, selectedCategory, sortOption, searchQuery]);

  // ── Resource Pagination States ──
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); // Options: 5, 10, 15, 20

  // Filter Reset Safety: Reset currentPage back to 1 when search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCourse, selectedYear, selectedCategory, sortOption]);

  const totalRecords = filteredResources.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;

  // Derive slice for the table body
  const paginatedResources = useMemo(() => {
    const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
    const startIndex = (validCurrentPage - 1) * itemsPerPage;
    return filteredResources.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredResources, currentPage, itemsPerPage, totalPages]);

  const isResourceFilterModified =
    searchQuery.trim() !== '' ||
    selectedCourse !== 'All Courses' ||
    selectedYear !== 'All Years (2022-2026)' ||
    selectedCategory !== 'All Categories';

  const handleResetResourceFilters = () => {
    setSelectedCourse('All Courses');
    setSelectedYear('All Years (2022-2026)');
    setSelectedCategory('All Categories');
    setSortOption('Title: A to Z');
    setSearchQuery('');
    setCurrentPage(1);
  };

  /* ──────────────────────────────────────────────────────────
     Equipments Filter Memoized Logic
     ────────────────────────────────────────────────────────── */
  const filteredEquipments = useMemo(() => {
    return equipments.filter((item) => {
      // Category filter
      if (selectedEquipmentCategory !== 'All' && item.category !== selectedEquipmentCategory) {
        return false;
      }

      // Search query filter: by name, model, or description
      if (equipmentSearchQuery.trim() !== '') {
        const q = equipmentSearchQuery.toLowerCase().trim();
        const matchName = item.name?.toLowerCase().includes(q);
        const matchDesc = item.description?.toLowerCase().includes(q);
        const matchId = item.id?.toLowerCase().includes(q);
        const matchModels = item.models?.some(
          (m) =>
            m.name?.toLowerCase().includes(q) ||
            m.modelCode?.toLowerCase().includes(q) ||
            m.specification?.toLowerCase().includes(q)
        );

        if (!matchName && !matchDesc && !matchId && !matchModels) {
          return false;
        }
      }

      return true;
    });
  }, [equipments, selectedEquipmentCategory, equipmentSearchQuery]);

  const isEquipmentFilterModified =
    equipmentSearchQuery.trim() !== '' ||
    selectedEquipmentCategory !== 'All';

  const handleResetEquipmentFilters = () => {
    setEquipmentSearchQuery('');
    setSelectedEquipmentCategory('All');
  };

  /* ──────────────────────────────────────────────────────────
     Resources CRUD Handlers
     ────────────────────────────────────────────────────────── */
  const handleOpenEditModal = (item) => {
    setEditingResource(item);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditingResource(null);
    setIsEditModalOpen(false);
  };

  const handleUpdateResource = (updatedItem) => {
    setResources((prev) =>
      prev.map((r) => (r.id === updatedItem.id ? updatedItem : r))
    );
    showToast(`Updated "${updatedItem.title}" successfully.`);
  };

  const handleDeleteResource = (resourceId) => {
    const itemToDelete = resources.find((r) => r.id === resourceId);
    setResources((prev) => prev.filter((r) => r.id !== resourceId));
    showToast(`Removed "${itemToDelete?.title || resourceId}" from catalog.`);
  };

  const handleAddResource = (newItem) => {
    const nextSeq = String(resources.length + 1).padStart(3, '0');
    const assignedYear = newItem.year || new Date().getFullYear().toString();
    const generatedId = `TH-${assignedYear}-${nextSeq}`;

    const resourceWithId = {
      ...newItem,
      id: generatedId,
    };

    setResources((prev) => [resourceWithId, ...prev]);
    showToast(`Added "${resourceWithId.title}" to catalog.`);
  };

  /* ──────────────────────────────────────────────────────────
     Equipments CRUD Handlers
     ────────────────────────────────────────────────────────── */
  const handleOpenEditEquipmentModal = (item) => {
    setEditingEquipment(item);
    setIsEditEquipmentModalOpen(true);
  };

  const handleCloseEditEquipmentModal = () => {
    setEditingEquipment(null);
    setIsEditEquipmentModalOpen(false);
  };

  const handleUpdateEquipment = (updatedItem) => {
    setEquipments((prev) =>
      prev.map((e) => (e.id === updatedItem.id ? updatedItem : e))
    );
    showToast(`Updated "${updatedItem.name}" details successfully.`);
  };

  const handleDeleteEquipment = (equipmentId) => {
    const itemToDelete = equipments.find((e) => e.id === equipmentId);
    setEquipments((prev) => prev.filter((e) => e.id !== equipmentId));
    showToast(`Removed "${itemToDelete?.name || equipmentId}" from catalog.`);
  };

  const handleAddEquipment = (newItem) => {
    const nextSeq = String(equipments.length + 1).padStart(3, '0');
    const generatedId = `EQ-${nextSeq}`;

    const equipmentWithId = {
      ...newItem,
      id: generatedId,
    };

    setEquipments((prev) => [equipmentWithId, ...prev]);
    showToast(`Added "${equipmentWithId.name}" to equipment catalog.`);
  };

  return (
    <div className="min-h-screen bg-[#f7f3f3] flex">
      {/* ── Left Sidebar ── */}
      <AdminSidebar />

      {/* ── Right Content Area ── */}
      <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed top-6 right-6 z-50 bg-[#222222] text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg border border-white/10 flex items-center gap-2 animate-fade-in">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4ade80"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ══════════════════════════════════════════
            A. TOP HEADER CARD
        ══════════════════════════════════════════ */}
        <div className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Left Section */}
          <div>
            <h1 className="text-2xl font-bold text-[#222222]">
              Edit Catalog
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              Manage learning resources, equipment categories, models, and inventory quantities.
            </p>
          </div>

          {/* Right Section — Top Switch Capsule */}
          <div className="bg-[#e8e4e4] p-1 rounded-full flex items-center gap-1 border border-[#d3d3d3]">
            {/* Resources Tab */}
            <button
              type="button"
              onClick={() => setActiveCatalogTab('resources')}
              className={
                activeCatalogTab === 'resources'
                  ? 'bg-[#550000] text-white font-semibold px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-all'
                  : 'text-[#666666] hover:text-[#222222] px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer'
              }
              aria-label="View Resources Catalog"
            >
              <svg
                width="16"
                height="16"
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
              <span>Resources</span>
              <span
                className={
                  activeCatalogTab === 'resources'
                    ? 'bg-white/20 text-white rounded-full px-2 py-0.5 text-xs font-bold'
                    : 'bg-[#d3d3d3] text-[#555555] rounded-full px-2 py-0.5 text-xs font-bold'
                }
              >
                {resources.length}
              </span>
            </button>

            {/* Equipments Tab */}
            <button
              type="button"
              onClick={() => setActiveCatalogTab('equipment')}
              className={
                activeCatalogTab === 'equipment'
                  ? 'bg-[#550000] text-white font-semibold px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-all'
                  : 'text-[#666666] hover:text-[#222222] px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer'
              }
              aria-label="View Equipment Catalog"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                <line x1="12" y1="22.08" x2="12" y2="12" />
              </svg>
              <span>Equipments</span>
              <span
                className={
                  activeCatalogTab === 'equipment'
                    ? 'bg-white/20 text-white rounded-full px-2 py-0.5 text-xs font-bold'
                    : 'bg-[#d3d3d3] text-[#555555] rounded-full px-2 py-0.5 text-xs font-bold'
                }
              >
                {equipments.length}
              </span>
            </button>
          </div>
        </div>

        {/* ══════════════════════════════════════════
            B. TAB CONTENT
        ══════════════════════════════════════════ */}
        {activeCatalogTab === 'equipment' ? (
          /* ══════════════════════════════════════════
              EQUIPMENTS TAB VIEW (4x4 Pod Grid)
          ══════════════════════════════════════════ */
          <>
            {/* 1. Search & Clear Filter Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {['All', 'Audio/Visual', 'Furniture', 'Cables & Power'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedEquipmentCategory(cat)}
                    className={
                      selectedEquipmentCategory === cat
                        ? "bg-[#550000] text-white px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-xs transition-all cursor-pointer"
                        : "bg-white text-[#666666] hover:text-[#222222] border border-[#d3d3d3] hover:border-[#a12f2f] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer"
                    }
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search Bar & Clear Filter Button Group */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative w-full sm:w-80">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#999999] pointer-events-none"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    value={equipmentSearchQuery}
                    onChange={(e) => setEquipmentSearchQuery(e.target.value)}
                    placeholder="Search equipment by name, model, or description..."
                    className="w-full border border-[#d3d3d3] rounded-full pl-9 pr-4 py-2 text-xs bg-white text-[#222222] placeholder-[#999999] focus:ring-1 focus:ring-[#550000] focus:border-[#550000] focus:outline-none transition-all shadow-2xs"
                  />
                </div>

                {/* Clear Filter button directly beside the search bar */}
                {isEquipmentFilterModified && (
                  <button
                    type="button"
                    onClick={handleResetEquipmentFilters}
                    className="flex items-center gap-1.5 px-4 py-2 bg-white border border-[#d3d3d3] hover:border-[#550000] text-[#550000] hover:bg-[#550000]/5 rounded-full text-xs font-semibold transition-all cursor-pointer shadow-xs whitespace-nowrap animate-fade-in"
                    title="Clear search and filters"
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                    <span>Clear Filter</span>
                  </button>
                )}
              </div>
            </div>

            {/* 2. 4x4 Equipment Pod Grid */}
            {filteredEquipments.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {filteredEquipments.map((item) => {
                  const IconComponent = getEquipmentIcon(item.name);
                  const totalModels = item.models ? item.models.length : 0;
                  const totalUnits = item.models
                    ? item.models.reduce((sum, m) => sum + (Number(m.quantity) || 0), 0)
                    : 0;

                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-[#d3d3d3] rounded-3xl p-6 shadow-sm hover:shadow-md hover:border-[#a12f2f] transition-all flex flex-col justify-between h-full group"
                    >
                      {/* Top Part: Icon, Title, and Model / Unit Counts */}
                      <div>
                        {/* Soft maroon icon container (Top Left) */}
                        <div className="bg-[#f7f3f3] text-[#550000] p-3 rounded-2xl inline-flex items-center justify-center w-12 h-12 mb-4 transition-colors group-hover:bg-[#550000]/10">
                          <IconComponent className="w-6 h-6" />
                        </div>

                        {/* Equipment Name */}
                        <h2 className="text-xl font-bold text-[#111111] mb-3 group-hover:text-[#550000] transition-colors">
                          {item.name}
                        </h2>

                        {/* Model capsule badge and Total Unit count row (Description removed) */}
                        <div className="flex items-center justify-between gap-2 mb-6">
                          {/* Capsule Pill for Model Count */}
                          <span className="px-3.5 py-1 bg-white border border-[#d3d3d3] rounded-full text-xs font-semibold text-[#222222] shadow-2xs">
                            {totalModels} {totalModels === 1 ? 'Model' : 'Models'}
                          </span>

                          {/* Total Units text on the right */}
                          <span className="text-xs font-medium text-[#444444]">
                            Total: {totalUnits} {totalUnits === 1 ? 'Unit' : 'Units'}
                          </span>
                        </div>
                      </div>

                      {/* Action Button: Capsule outline "Edit Details" */}
                      <button
                        type="button"
                        onClick={() => handleOpenEditEquipmentModal(item)}
                        className="w-full py-2.5 px-4 rounded-full border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                        <span>Edit Details</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#d3d3d3] p-12 text-center shadow-sm mb-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-[#f7f3f3] text-[#550000] rounded-full flex items-center justify-center">
                  <IconBox className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[#222222]">
                  No equipment items match the current search criteria.
                </h3>
                <p className="text-xs text-[#666666] mt-1 max-w-sm mx-auto">
                  Try adjusting your search terms or clearing active filters to display items.
                </p>
                <button
                  type="button"
                  onClick={handleResetEquipmentFilters}
                  className="mt-4 border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white px-5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </>
        ) : (
          /* ══════════════════════════════════════════
              RESOURCES TAB VIEW (Existing Table & Filters)
          ══════════════════════════════════════════ */
          <>
            {/* Filters & Search Toolbar (Compact 1-line alignment) */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-4">
              {/* Left Filter Group */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                {/* Course Dropdown */}
                <div className="flex items-center gap-1.5">
                  <label htmlFor="filter-course" className="text-xs font-semibold text-[#444444]">
                    Course:
                  </label>
                  <select
                    id="filter-course"
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="border border-[#d3d3d3] rounded-full px-3 py-1.5 text-xs bg-white text-[#222222] focus:outline-none focus:border-[#550000] cursor-pointer"
                  >
                    <option value="All Courses">All Courses</option>
                    <option value="BSCS">BSCS</option>
                    <option value="BSIT">BSIT</option>
                    <option value="BSIS">BSIS</option>
                  </select>
                </div>

                {/* Year Dropdown */}
                <div className="flex items-center gap-1.5">
                  <label htmlFor="filter-year" className="text-xs font-semibold text-[#444444]">
                    Year:
                  </label>
                  <select
                    id="filter-year"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="border border-[#d3d3d3] rounded-full px-3 py-1.5 text-xs bg-white text-[#222222] focus:outline-none focus:border-[#550000] cursor-pointer"
                  >
                    <option value="All Years (2022-2026)">All Years (2022-2026)</option>
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                    <option value="2023">2023</option>
                    <option value="2022">2022</option>
                  </select>
                </div>

                {/* Category Dropdown (Compact short label when selected, full titles in dropdown) */}
                <div className="flex items-center gap-1.5">
                  <label htmlFor="filter-category" className="text-xs font-semibold text-[#444444]">
                    Category:
                  </label>
                  <CategoryDropdown
                    id="filter-category"
                    value={selectedCategory}
                    onChange={(val) => setSelectedCategory(val)}
                    isFilter={true}
                    variant="filter-pill"
                  />
                </div>

                {/* Sort By Dropdown */}
                <div className="flex items-center gap-1.5">
                  <label htmlFor="filter-sort" className="text-xs font-semibold text-[#444444]">
                    Sort By:
                  </label>
                  <select
                    id="filter-sort"
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value)}
                    className="border border-[#d3d3d3] rounded-full px-3 py-1.5 text-xs bg-white text-[#222222] focus:outline-none focus:border-[#550000] cursor-pointer"
                  >
                    <option value="Title: A to Z">Title: A to Z</option>
                    <option value="Title: Z to A">Title: Z to A</option>
                    <option value="Newest First">Newest First</option>
                    <option value="Oldest First">Oldest First</option>
                  </select>
                </div>
              </div>

              {/* Right Search Input & Clear Filter Button */}
              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                <div className="relative w-full sm:w-56 xl:w-64">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#999999] pointer-events-none"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by title, author, or Code..."
                    className="w-full border border-[#d3d3d3] rounded-full pl-9 pr-4 py-1.5 text-xs bg-white text-[#222222] placeholder-[#999999] focus:ring-1 focus:ring-[#550000] focus:border-[#550000] focus:outline-none transition-all"
                  />
                </div>

                {isResourceFilterModified && (
                  <button
                    type="button"
                    onClick={handleResetResourceFilters}
                    className="flex items-center gap-1.5 px-4 py-2 bg-white border border-[#d3d3d3] hover:border-[#550000] text-[#550000] hover:bg-[#550000]/5 rounded-full text-xs font-semibold transition-all cursor-pointer shadow-xs whitespace-nowrap animate-fade-in"
                    title="Clear all filters"
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                    <span>Clear Filter</span>
                  </button>
                )}
              </div>
            </div>

            {/* Main Resources Data Table */}
            <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-sm overflow-hidden mb-12">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-[#550000] text-white uppercase text-xs font-bold tracking-wider">
                      <th className="py-3.5 px-4 text-left font-bold w-32">CODE</th>
                      <th className="py-3.5 px-4 text-left font-bold">TITLE & AUTHOR</th>
                      <th className="py-3.5 px-4 text-center font-bold w-24">YEAR</th>
                      <th className="py-3.5 px-4 text-center font-bold w-28">COURSE</th>
                      <th className="py-3.5 px-4 text-center font-bold w-36">CATEGORY</th>
                      <th className="py-3.5 px-4 text-center font-bold w-36">ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedResources.length > 0 ? (
                      paginatedResources.map((item) => (
                        <ResourceTableRow
                          key={item.id}
                          item={item}
                          onEdit={handleOpenEditModal}
                        />
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-12 px-4 text-center">
                          <p className="text-sm font-semibold text-[#444444]">
                            No learning resources match the current filter criteria.
                          </p>
                          <p className="text-xs text-[#666666] mt-1">
                            Try adjusting your search terms or clearing active filters.
                          </p>
                          <button
                            type="button"
                            onClick={handleResetResourceFilters}
                            className="mt-4 border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer"
                          >
                            Reset All Filters
                          </button>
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
                    <label htmlFor="items-per-page-admin" className="font-medium hidden sm:inline">
                      Show:
                    </label>
                    <select
                      id="items-per-page-admin"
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
                    <label htmlFor="page-select-admin" className="font-medium hidden sm:inline">
                      Go to:
                    </label>
                    <select
                      id="page-select-admin"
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
          </>
        )}

        {/* ══════════════════════════════════════════
            C. FLOATING "+ ADD ITEMS" BUTTON
        ══════════════════════════════════════════ */}
        <button
          type="button"
          onClick={() => {
            if (activeCatalogTab === 'equipment') {
              setIsAddEquipmentModalOpen(true);
            } else {
              setIsAddModalOpen(true);
            }
          }}
          className="fixed bottom-8 right-8 z-40 bg-[#550000] hover:bg-[#3a0000] text-white px-6 py-3 rounded-full font-bold text-sm shadow-xl flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
          aria-label={
            activeCatalogTab === 'equipment'
              ? 'Add new equipment category'
              : 'Add new learning resource'
          }
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>
            {activeCatalogTab === 'equipment' ? 'Add Equipment' : 'Add Items'}
          </span>
        </button>

        {/* ══════════════════════════════════════════
            D. RESOURCE MODALS
        ══════════════════════════════════════════ */}
        <EditResourceModal
          isOpen={isEditModalOpen}
          resource={editingResource}
          onClose={handleCloseEditModal}
          onSave={handleUpdateResource}
          onDelete={handleDeleteResource}
        />

        <AddResourceModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddResource}
        />

        {/* ══════════════════════════════════════════
            E. EQUIPMENT MODALS
        ══════════════════════════════════════════ */}
        <EditEquipmentModal
          isOpen={isEditEquipmentModalOpen}
          equipment={editingEquipment}
          onClose={handleCloseEditEquipmentModal}
          onSave={handleUpdateEquipment}
          onDelete={handleDeleteEquipment}
        />

        <AddEquipmentModal
          isOpen={isAddEquipmentModalOpen}
          onClose={() => setIsAddEquipmentModalOpen(false)}
          onAdd={handleAddEquipment}
        />
      </main>
    </div>
  );
}