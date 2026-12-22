import React, { useState, useEffect, useRef } from 'react';
import {
  Plane,
  FileText,
  Settings,
  ArrowLeft,
  Home,
  CheckSquare,
  Square,
  Camera,
  Video,
  File,
  Trash2,
  Edit3,
  Plus,
  Download,
  Upload,
  Printer,
  Share2,
  Eye,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Calendar,
  MapPin,
  Layers,
  Shield,
  Save,
  RefreshCw,
  FolderOpen
} from 'lucide-react';

// ==========================================
// 1. UTILITAIRES & DONNÉES DE DÉMONSTRATION
// ==========================================

// Générateur d'illustrations SVG propres encodées en Data URL (zéro dépendance externe)
const createDemoSvgDataUrl = (title, subtitle, accent = '#111827') => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#F3F4F6"/>
      <rect x="24" y="24" width="752" height="452" rx="12" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="2"/>
      <rect x="48" y="48" width="44" height="44" rx="8" fill="#111827"/>
      <path d="M70 58 L74 68 L84 72 L74 74 L74 82 L78 85 L78 87 L70 84 L62 87 L62 85 L66 82 L66 74 L56 72 L66 68 Z" fill="#FFFFFF"/>
      <text x="108" y="68" font-family="sans-serif" font-size="16" font-weight="700" fill="#111827">DOUANE FRANÇAISE — FICHE VISUELLE</text>
      <text x="108" y="88" font-family="sans-serif" font-size="12" fill="#6B7280">DOCUMENTATION OPÉRATIONNELLE DE FOUILLE</text>
      <line x1="48" y1="112" x2="752" y2="112" stroke="#E5E7EB" stroke-width="2"/>
      <rect x="120" y="150" width="560" height="230" rx="12" fill="#F9FAFB" stroke="#D1D5DB" stroke-dasharray="6,6" stroke-width="2"/>
      <circle cx="400" cy="240" r="38" fill="${accent}" opacity="0.1"/>
      <path d="M400 218 L412 238 L430 245 L412 250 L412 264 L418 269 L418 272 L400 267 L382 272 L382 269 L388 264 L388 250 L370 245 L388 238 Z" fill="${accent}"/>
      <text x="400" y="315" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="#111827">${title}</text>
      <text x="400" y="346" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#4B5563">${subtitle}</text>
      <text x="400" y="432" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#9CA3AF">Image de référence — Modifiable ou remplaçable dans l'Espace Administrateur</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const STORAGE_KEYS = {
  MODELS: 'douane_avion_models_v1',
  RUBRIQUES: 'douane_avion_rubriques_v1',
  MEDIA: 'douane_avion_media_v1',
  REPORTS: 'douane_avion_reports_v1',
  DRAFT: 'douane_avion_draft_v1'
};

const DEFAULT_MODELS = {
  AIRBUS: ['AIRBUS A350', 'AIRBUS A320', 'AIRBUS A380', 'AIRBUS A330', 'AUTRE'],
  BOEING: ['BOEING B777', 'BOEING B737', 'BOEING B787', 'AUTRE']
};

const DEFAULT_RUBRIQUES = {
  CABINE: [
    {
      id: 'poste_pilotage',
      label: 'POSTE DE PILOTAGE',
      description: 'Inspection des panneaux latéraux, coffres de documentation, logements sous sièges pilotes et plafonniers.'
    },
    {
      id: 'cabine_avion',
      label: 'CABINE AVION',
      description: 'Contrôle des coffres à bagages (overhead bins), dessous de sièges, galleys et zones de repos équipage.'
    },
    {
      id: 'toilettes',
      label: 'TOILETTES',
      description: 'Vérification des trappes sous lavabo, distributeurs, miroirs basculants et bacs à déchets.'
    },
    {
      id: 'les_rangements',
      label: 'LES RANGEMENTS',
      description: 'Inspection des penderies, compartiments de service, tiroirs de galleys et coffres de sécurité.'
    },
    {
      id: 'videos_cabine',
      label: 'VIDÉOS',
      description: 'Supports vidéo de formation et procédures de fouille intérieure.'
    }
  ],
  EXTERIEUR: [
    {
      id: 'soute_bulk',
      label: 'SOUTE BULK',
      description: 'Contrôle du fond de soute, des filets, des panneaux d’accès latéraux et du plancher.'
    },
    {
      id: 'soute_avant',
      label: 'SOUTE AVANT',
      description: 'Inspection des rails de chargement, cloisons de séparation et trappes de maintenance.'
    },
    {
      id: 'soute_arriere',
      label: 'SOUTE ARRIÈRE',
      description: 'Vérification des zones derrière les cloisons mobiles et des recoins structurels.'
    },
    {
      id: 'avionique',
      label: 'AVIONIQUE',
      description: 'Inspection visuelle du compartiment électronique et des racks d’équipements (avec présence technique).'
    },
    {
      id: 'trappes_sous_avion',
      label: "TRAPPES SOUS L'AVION",
      description: 'Vérification des trappes de visite, logements de trains d’atterrissage et panneaux ventraux.'
    },
    {
      id: 'videos_exterieur',
      label: 'VIDÉOS',
      description: 'Supports vidéo de formation et procédures de fouille extérieure.'
    }
  ]
};

const DEFAULT_MEDIA = [
  {
    id: 'm1',
    type: 'photo',
    zone: 'CABINE',
    rubriqueId: 'poste_pilotage',
    aircraft: 'GLOBAL',
    title: 'Points de contrôle — Cockpit',
    description: 'Contrôler systématiquement les coffres latéraux, l’espace derrière les sièges et les plafonniers de secours.',
    url: createDemoSvgDataUrl('POSTE DE PILOTAGE', 'Zones clés : coffres latéraux, sièges, plafonniers')
  },
  {
    id: 'm2',
    type: 'pdf',
    zone: 'CABINE',
    rubriqueId: 'poste_pilotage',
    aircraft: 'GLOBAL',
    title: 'Fiche réflexe — Fouille Cockpit.pdf',
    description: 'Protocole complet d’inspection du poste de pilotage (précautions de sécurité et zones sensibles).',
    url: '#',
    fileName: 'fiche-reflexe-cockpit.pdf'
  },
  {
    id: 'm3',
    type: 'photo',
    zone: 'CABINE',
    rubriqueId: 'toilettes',
    aircraft: 'GLOBAL',
    title: 'Trappes de visite — Toilettes',
    description: 'Soulever le couvercle du bac à déchets et inspecter l’espace technique sous le lavabo.',
    url: createDemoSvgDataUrl('TOILETTES CABINE', 'Accès sous lavabo, miroir technique et bacs à déchets')
  },
  {
    id: 'm4',
    type: 'photo',
    zone: 'EXTERIEUR',
    rubriqueId: 'soute_bulk',
    aircraft: 'GLOBAL',
    title: 'Inspection visuelle — Soute Bulk',
    description: 'Vérifier derrière les panneaux latéraux, sous le tapis de sol et autour des fixations de filets.',
    url: createDemoSvgDataUrl('SOUTE BULK', 'Contrôle du plancher, filets et cloisons de fond')
  },
  {
    id: 'm5',
    type: 'pdf',
    zone: 'EXTERIEUR',
    rubriqueId: 'soute_avant',
    aircraft: 'GLOBAL',
    title: 'Guide d’inspection — Soutes Avion.pdf',
    description: 'Schémas types des soutes avant, arrière et bulk avec repérage des cavités exploitables.',
    url: '#',
    fileName: 'guide-inspection-soutes.pdf'
  },
  {
    id: 'm6',
    type: 'video',
    zone: 'CABINE',
    rubriqueId: 'videos_cabine',
    aircraft: 'GLOBAL',
    title: 'Procédure vidéo — Fouille Cabine Standard',
    description: 'Démonstration pas à pas de la progression méthodique en cabine (ajoutez vos fichiers MP4 ou liens dans l’Espace Administrateur).',
    url: ''
  },
  {
    id: 'm7',
    type: 'video',
    zone: 'EXTERIEUR',
    rubriqueId: 'videos_exterieur',
    aircraft: 'GLOBAL',
    title: 'Procédure vidéo — Tour d’avion & Soutes',
    description: 'Points de vigilance lors du contrôle extérieur, trappes ventrales et soutes.',
    url: ''
  }
];

const ZONES_FOUILLEES_LIST = [
  'Poste de pilotage',
  'Cabine avion',
  'Toilettes',
  'Rangements',
  'Soute bulk',
  'Soute avant',
  'Soute arrière',
  'Avionique',
  "Trappes sous l'avion"
];

const formatTodayFR = () => {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const formatNowTime = () => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${min}`;
};

const createEmptyReport = (defaultAircraft = '') => ({
  id: null,
  aircraft: defaultAircraft,
  provenance: '',
  flightNumber: '',
  date: formatTodayFR(),
  time: formatNowTime(),
  zones: {},
  observations: '',
  photos: [],
  documents: [],
  updatedAt: null
});

// ==========================================
// 2. COMPOSANTS RÉUTILISABLES
// ==========================================

// Logo officiel minimaliste : fond noir carré arrondi + icône avion blanche
const DouaneLogo = ({ size = 'md' }) => {
  const dim = size === 'lg' ? 'w-16 h-16 rounded-2xl' : 'w-11 h-11 rounded-xl';
  const svgDim = size === 'lg' ? 'w-9 h-9' : 'w-6 h-6';
  return (
    <div className={`${dim} bg-black flex items-center justify-center shrink-0 shadow-sm`}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${svgDim} text-white`}
        aria-label="Logo Douane Avion"
      >
        <path
          d="M21 16V14L13 9V3.5C13 2.67 12.33 2 11.5 2C10.67 2 10 2.67 10 3.5V9L2 14V16L10 13.5V19L8 20.5V22L11.5 21L15 22V20.5L13 19V13.5L21 16Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
};

// Barre de navigation inférieure/supérieure avec boutons Retour & Accueil
const NavControls = ({ onBack, onHome, showReportBtn, onOpenReport }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-200 mt-6 no-print">
    <div className="flex items-center gap-2">
      <button
        onClick={onBack}
        className="flex items-center gap-2 px-4 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold rounded-lg transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        RETOUR
      </button>
      <button
        onClick={onHome}
        className="flex items-center gap-2 px-4 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold rounded-lg transition-colors text-sm"
      >
        <Home className="w-4 h-4" />
        ACCUEIL
      </button>
    </div>
    {showReportBtn && (
      <button
        onClick={onOpenReport}
        className="flex items-center gap-2 px-4 py-2.5 bg-black hover:bg-gray-800 text-white font-semibold rounded-lg transition-colors text-sm shadow-sm"
      >
        <FileText className="w-4 h-4" />
        COMPTE RENDU DE FOUILLE
      </button>
    )}
  </div>
);

// ==========================================
// 3. APPLICATION PRINCIPALE
// ==========================================

export default function App() {
  // Persistance localStorage
  const [aircraftModels, setAircraftModels] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MODELS);
      return saved ? JSON.parse(saved) : DEFAULT_MODELS;
    } catch {
      return DEFAULT_MODELS;
    }
  });

  const [rubriques, setRubriques] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RUBRIQUES);
      return saved ? JSON.parse(saved) : DEFAULT_RUBRIQUES;
    } catch {
      return DEFAULT_RUBRIQUES;
    }
  });

  const [mediaLibrary, setMediaLibrary] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEDIA);
      return saved ? JSON.parse(saved) : DEFAULT_MEDIA;
    } catch {
      return DEFAULT_MEDIA;
    }
  });

  const [reports, setReports] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REPORTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentReport, setCurrentReport] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DRAFT);
      return saved ? JSON.parse(saved) : createEmptyReport();
    } catch {
      return createEmptyReport();
    }
  });

  // Navigation (stack pour bouton Retour fiable)
  const [navStack, setNavStack] = useState([{ view: 'HOME' }]);
  const currentNav = navStack[navStack.length - 1];

  // États UI
  const [toast, setToast] = useState(null);
  const [lightboxMedia, setLightboxMedia] = useState(null);
  const [reportTab, setReportTab] = useState('FORM'); // 'FORM' | 'HISTORY'
  const [printReport, setPrintReport] = useState(null);
  const [autoSaveText, setAutoSaveText] = useState('Brouillon synchronisé');

  // États Admin
  const [adminTab, setAdminTab] = useState('MEDIA'); // 'MEDIA' | 'MODELS' | 'RUBRIQUES' | 'SYNC'
  const [newModelMaker, setNewModelMaker] = useState('AIRBUS');
  const [newModelName, setNewModelName] = useState('');
  const [newRubriqueZone, setNewRubriqueZone] = useState('CABINE');
  const [newRubriqueLabel, setNewRubriqueLabel] = useState('');
  const [newRubriqueDesc, setNewRubriqueDesc] = useState('');

  // Formulaire Ajout/Édition Média Admin
  const [editingMediaId, setEditingMediaId] = useState(null);
  const [mediaForm, setMediaForm] = useState({
    type: 'photo',
    zone: 'CABINE',
    rubriqueId: 'poste_pilotage',
    aircraft: 'GLOBAL',
    title: '',
    description: '',
    url: '',
    fileName: ''
  });

  // Onglet actif dans la vue détail rubrique
  const [detailTab, setDetailTab] = useState('ALL'); // 'ALL' | 'photo' | 'video' | 'pdf'

  const fileInputImportRef = useRef(null);

  // Sauvegardes automatiques localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MODELS, JSON.stringify(aircraftModels));
    } catch {}
  }, [aircraftModels]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RUBRIQUES, JSON.stringify(rubriques));
    } catch {}
  }, [rubriques]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MEDIA, JSON.stringify(mediaLibrary));
    } catch {}
  }, [mediaLibrary]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
    } catch {}
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(currentReport));
      setAutoSaveText(`Brouillon enregistré à ${formatNowTime()}`);
    } catch {}
  }, [currentReport]);

  // Notification toast temporaire
  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Fonctions de navigation
  const navigateTo = (nextState) => {
    setNavStack((prev) => [...prev, nextState]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    if (navStack.length > 1) {
      setNavStack((prev) => prev.slice(0, -1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goHome = () => {
    setNavStack([{ view: 'HOME' }]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openReportPage = (prefillAircraft = '') => {
    if (prefillAircraft && !currentReport.aircraft) {
      setCurrentReport((prev) => ({ ...prev, aircraft: prefillAircraft }));
    }
    setReportTab('FORM');
    navigateTo({ view: 'REPORT' });
  };

  // Gestion upload fichier local en base64
  const handleFileReadAsDataUrl = (file, callback) => {
    const reader = new FileReader();
    reader.onload = (e) => callback(e.target.result);
    reader.onerror = () => notify('Erreur lors de la lecture du fichier.', 'error');
    reader.readAsDataURL(file);
  };

  // ==========================================
  // 4. LOGIQUE COMPTE RENDU DE FOUILLE
  // ==========================================

  const toggleZoneChecked = (zoneName) => {
    setCurrentReport((prev) => ({
      ...prev,
      zones: {
        ...prev.zones,
        [zoneName]: !prev.zones[zoneName]
      }
    }));
  };

  const checkedZonesCount = ZONES_FOUILLEES_LIST.filter((z) => currentReport.zones[z]).length;

  const handleReportPhotoUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      handleFileReadAsDataUrl(file, (dataUrl) => {
        setCurrentReport((prev) => ({
          ...prev,
          photos: [...prev.photos, { id: Date.now() + Math.random(), name: file.name, url: dataUrl }]
        }));
      });
    });
    e.target.value = '';
  };

  const handleReportDocUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      handleFileReadAsDataUrl(file, (dataUrl) => {
        setCurrentReport((prev) => ({
          ...prev,
          documents: [...prev.documents, { id: Date.now() + Math.random(), name: file.name, size: file.size, url: dataUrl }]
        }));
      });
    });
    e.target.value = '';
  };

  const handleSaveReport = () => {
    if (!currentReport.aircraft.trim()) {
      notify('Veuillez renseigner le constructeur et le type d’appareil.', 'error');
      return;
    }
    const nowIso = new Date().toLocaleString('fr-FR');
    const reportToSave = {
      ...currentReport,
      id: currentReport.id || `CR-${Date.now()}`,
      updatedAt: nowIso
    };

    setReports((prev) => {
      const exists = prev.some((r) => r.id === reportToSave.id);
      if (exists) {
        return prev.map((r) => (r.id === reportToSave.id ? reportToSave : r));
      }
      return [reportToSave, ...prev];
    });

    setCurrentReport(createEmptyReport(currentReport.aircraft));
    notify('Compte rendu enregistré dans l’historique.');
    setReportTab('HISTORY');
  };

  const handleEditReport = (report) => {
    setCurrentReport(report);
    setReportTab('FORM');
    notify('Compte rendu chargé pour modification.');
  };

  const handleDeleteReport = (id) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
    notify('Compte rendu supprimé.');
  };

  const handlePrintReport = (report) => {
    setPrintReport(report);
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const handleShareReport = async (report) => {
    const zonesStr = ZONES_FOUILLEES_LIST.filter((z) => report.zones[z]).join(', ') || 'Aucune';
    const text = `DOUANE FRANÇAISE — COMPTE RENDU DE FOUILLE\nAppareil : ${report.aircraft}\nVol : ${report.flightNumber || 'N/A'}\nProvenance : ${report.provenance || 'N/A'}\nDate/Heure : ${report.date} à ${report.time}\nZones fouillées : ${zonesStr}\nObservations : ${report.observations || 'RAS'}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Compte rendu ${report.aircraft}`,
          text
        });
        notify('Compte rendu partagé.');
        return;
      } catch {
        // Fallback clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      notify('Résumé copié dans le presse-papiers.');
    } catch {
      notify('Impossible de copier automatiquement.', 'error');
    }
  };

  // ==========================================
  // 5. LOGIQUE ESPACE ADMINISTRATEUR
  // ==========================================

  const handleAddAircraftModel = (e) => {
    e.preventDefault();
    const cleaned = newModelName.trim().toUpperCase();
    if (!cleaned) return;
    setAircraftModels((prev) => {
      if (prev[newModelMaker].includes(cleaned)) {
        notify('Ce modèle existe déjà.', 'error');
        return prev;
      }
      return {
        ...prev,
        [newModelMaker]: [...prev[newModelMaker], cleaned]
      };
    });
    setNewModelName('');
    notify(`Modèle ${cleaned} ajouté dans ${newModelMaker}.`);
  };

  const handleAddRubrique = (e) => {
    e.preventDefault();
    const label = newRubriqueLabel.trim().toUpperCase();
    if (!label) return;
    const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_' + Date.now();
    setRubriques((prev) => ({
      ...prev,
      [newRubriqueZone]: [
        ...prev[newRubriqueZone],
        { id, label, description: newRubriqueDesc.trim() || 'Rubrique personnalisée ajoutée depuis l’espace administrateur.' }
      ]
    }));
    setNewRubriqueLabel('');
    setNewRubriqueDesc('');
    notify(`Rubrique "${label}" ajoutée dans ${newRubriqueZone}.`);
  };

  const handleAdminMediaFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handleFileReadAsDataUrl(file, (dataUrl) => {
      setMediaForm((prev) => ({
        ...prev,
        url: dataUrl,
        fileName: file.name,
        title: prev.title || file.name.replace(/\.[^/.]+$/, '')
      }));
      notify('Fichier chargé localement.');
    });
  };

  const handleSaveMedia = (e) => {
    e.preventDefault();
    if (!mediaForm.title.trim()) {
      notify('Veuillez saisir un titre pour ce contenu.', 'error');
      return;
    }

    if (editingMediaId) {
      setMediaLibrary((prev) =>
        prev.map((m) => (m.id === editingMediaId ? { ...mediaForm, id: editingMediaId } : m))
      );
      setEditingMediaId(null);
      notify('Contenu modifié avec succès.');
    } else {
      setMediaLibrary((prev) => [{ ...mediaForm, id: `m_${Date.now()}` }, ...prev]);
      notify('Nouveau contenu ajouté à la documentation.');
    }

    setMediaForm({
      type: 'photo',
      zone: mediaForm.zone,
      rubriqueId: mediaForm.rubriqueId,
      aircraft: 'GLOBAL',
      title: '',
      description: '',
      url: '',
      fileName: ''
    });
  };

  const handleEditMediaStart = (item) => {
    setEditingMediaId(item.id);
    setMediaForm({ ...item });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteMedia = (id) => {
    setMediaLibrary((prev) => prev.filter((m) => m.id !== id));
    if (editingMediaId === id) setEditingMediaId(null);
    notify('Document / média supprimé.');
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      aircraftModels,
      rubriques,
      mediaLibrary,
      reports
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `douane-fouille-avion-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Sauvegarde JSON exportée.');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed.aircraftModels) setAircraftModels(parsed.aircraftModels);
        if (parsed.rubriques) setRubriques(parsed.rubriques);
        if (parsed.mediaLibrary) setMediaLibrary(parsed.mediaLibrary);
        if (parsed.reports) setReports(parsed.reports);
        notify('Données synchronisées / importées avec succès.');
      } catch {
        notify('Fichier JSON invalide.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Liste complète de tous les modèles d'avions pour les listes déroulantes
  const allAircraftList = [
    ...aircraftModels.AIRBUS,
    ...aircraftModels.BOEING
  ].filter((v, i, a) => a.indexOf(v) === i);

  // ==========================================
  // 6. RENDU DES VUES
  // ==========================================

  const renderHome = () => (
    <div className="space-y-8">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-5 shadow-sm text-center sm:text-left">
        <DouaneLogo size="lg" />
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
            DOUANE FRANÇAISE
          </h1>
          <p className="text-gray-600 text-base sm:text-lg font-medium">
            Formation et documentation Avion
          </p>
          <p className="text-xs text-gray-500 pt-1">
            Accès libre — Interface opérationnelle hors-ligne &amp; synchronisable
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        <button
          onClick={() => navigateTo({ view: 'AIRCRAFT_SELECT', manufacturer: 'AIRBUS' })}
          className="group bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-black rounded-2xl p-6 sm:p-8 text-left transition-all shadow-sm flex items-center justify-between"
        >
          <div>
            <span className="inline-block px-2.5 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded mb-3">
              CONSTRUCTEUR
            </span>
            <h2 className="text-2xl font-extrabold text-gray-900">AIRBUS</h2>
            <p className="text-sm text-gray-500 mt-1">
              {aircraftModels.AIRBUS.length} modèles disponibles
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white flex items-center justify-center transition-colors">
            <Plane className="w-6 h-6" />
          </div>
        </button>

        <button
          onClick={() => navigateTo({ view: 'AIRCRAFT_SELECT', manufacturer: 'BOEING' })}
          className="group bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-black rounded-2xl p-6 sm:p-8 text-left transition-all shadow-sm flex items-center justify-between"
        >
          <div>
            <span className="inline-block px-2.5 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded mb-3">
              CONSTRUCTEUR
            </span>
            <h2 className="text-2xl font-extrabold text-gray-900">BOEING</h2>
            <p className="text-sm text-gray-500 mt-1">
              {aircraftModels.BOEING.length} modèles disponibles
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white flex items-center justify-center transition-colors">
            <Plane className="w-6 h-6" />
          </div>
        </button>

        <button
          onClick={() => openReportPage()}
          className="group bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-black rounded-2xl p-6 sm:p-8 text-left transition-all shadow-sm flex items-center justify-between"
        >
          <div>
            <span className="inline-block px-2.5 py-1 bg-gray-900 text-white text-xs font-bold rounded mb-3">
              INTERVENTION
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">
              COMPTE RENDU DE FOUILLE
            </h2>
            <p className="text-sm text-gray-600 font-medium mt-1">
              Saisie → Enregistrement → PDF
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white flex items-center justify-center transition-colors">
            <FileText className="w-6 h-6" />
          </div>
        </button>

        <button
          onClick={() => navigateTo({ view: 'ADMIN' })}
          className="group bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-black rounded-2xl p-6 sm:p-8 text-left transition-all shadow-sm flex items-center justify-between"
        >
          <div>
            <span className="inline-block px-2.5 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded mb-3">
              PARAMÈTRES
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">
              ESPACE ADMINISTRATEUR
            </h2>
            <p className="text-sm text-gray-600 font-medium mt-1">
              Gestion des contenus et synchronisation
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white flex items-center justify-center transition-colors">
            <Settings className="w-6 h-6" />
          </div>
        </button>
      </div>
    </div>
  );

  const renderAircraftSelect = () => {
    const { manufacturer } = currentNav;
    const models = aircraftModels[manufacturer] || [];
    return (
      <div className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            {manufacturer}
          </p>
          <h1 className="text-2xl font-extrabold text-gray-900 mt-1">
            SÉLECTIONNER UN APPAREIL {manufacturer}
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {models.map((model) => (
            <button
              key={model}
              onClick={() =>
                navigateTo({ view: 'ZONE_SELECT', manufacturer, aircraft: model })
              }
              className="bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-black rounded-xl p-6 text-left transition-all shadow-sm flex items-center justify-between group"
            >
              <span className="text-lg font-extrabold text-gray-900">{model}</span>
              <Plane className="w-5 h-5 text-gray-400 group-hover:text-black transition-colors" />
            </button>
          ))}
        </div>

        <NavControls
          onBack={goBack}
          onHome={goHome}
          showReportBtn
          onOpenReport={() => openReportPage()}
        />
      </div>
    );
  };

  const renderZoneSelect = () => {
    const { manufacturer, aircraft } = currentNav;
    return (
      <div className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            {manufacturer} • APPAREIL SÉLECTIONNÉ
          </p>
          <h1 className="text-2xl font-extrabold text-gray-900 mt-1">{aircraft}</h1>
          <p className="text-sm text-gray-600 mt-1">
            Sélectionnez la zone d’inspection à consulter.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <button
            onClick={() =>
              navigateTo({
                view: 'RUBRIQUE_LIST',
                manufacturer,
                aircraft,
                zone: 'CABINE'
              })
            }
            className="group bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-black rounded-2xl p-8 text-left transition-all shadow-sm flex items-center justify-between"
          >
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase">
                INSPECTION INTÉRIEURE
              </span>
              <h2 className="text-2xl font-extrabold text-gray-900 mt-1">CABINE</h2>
              <p className="text-sm text-gray-500 mt-2">
                {rubriques.CABINE.length} rubriques disponibles
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
          </button>

          <button
            onClick={() =>
              navigateTo({
                view: 'RUBRIQUE_LIST',
                manufacturer,
                aircraft,
                zone: 'EXTERIEUR'
              })
            }
            className="group bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-black rounded-2xl p-8 text-left transition-all shadow-sm flex items-center justify-between"
          >
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase">
                INSPECTION PÉRIPHÉRIQUE
              </span>
              <h2 className="text-2xl font-extrabold text-gray-900 mt-1">EXTÉRIEUR</h2>
              <p className="text-sm text-gray-500 mt-2">
                {rubriques.EXTERIEUR.length} rubriques disponibles
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
          </button>
        </div>

        <NavControls
          onBack={goBack}
          onHome={goHome}
          showReportBtn
          onOpenReport={() => openReportPage(aircraft)}
        />
      </div>
    );
  };

  const renderRubriqueList = () => {
    const { manufacturer, aircraft, zone } = currentNav;
    const list = rubriques[zone] || [];
    return (
      <div className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            {aircraft}
          </p>
          <h1 className="text-2xl font-extrabold text-gray-900 mt-1">
            INSPECTION – {zone === 'CABINE' ? 'CABINE' : 'EXTÉRIEUR'}
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((rub) => {
            const count = mediaLibrary.filter(
              (m) =>
                m.zone === zone &&
                m.rubriqueId === rub.id &&
                (m.aircraft === 'GLOBAL' || m.aircraft === aircraft)
            ).length;
            return (
              <button
                key={rub.id}
                onClick={() => {
                  setDetailTab('ALL');
                  navigateTo({
                    view: 'RUBRIQUE_DETAIL',
                    manufacturer,
                    aircraft,
                    zone,
                    rubrique: rub
                  });
                }}
                className="bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-black rounded-xl p-5 text-left transition-all shadow-sm flex flex-col justify-between gap-3"
              >
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900">{rub.label}</h2>
                  <p className="text-xs text-gray-600 mt-1.5 line-clamp-2">
                    {rub.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs font-semibold text-gray-500">
                  <span>{count} média{count > 1 ? 's' : ''}</span>
                  <span className="text-black">Consulter →</span>
                </div>
              </button>
            );
          })}
        </div>

        <NavControls
          onBack={goBack}
          onHome={goHome}
          showReportBtn
          onOpenReport={() => openReportPage(aircraft)}
        />
      </div>
    );
  };

  const renderRubriqueDetail = () => {
    const { aircraft, zone, rubrique } = currentNav;
    const items = mediaLibrary.filter(
      (m) =>
        m.zone === zone &&
        m.rubriqueId === rubrique.id &&
        (m.aircraft === 'GLOBAL' || m.aircraft === aircraft)
    );
    const filtered =
      detailTab === 'ALL' ? items : items.filter((i) => i.type === detailTab);

    return (
      <div className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            {aircraft} • {zone === 'CABINE' ? 'CABINE' : 'EXTÉRIEUR'}
          </p>
          <h1 className="text-2xl font-extrabold text-gray-900 mt-1">
            {rubrique.label}
          </h1>
          <p className="text-sm text-gray-600 mt-2">{rubrique.description}</p>
        </div>

        {/* Filtres onglets */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'ALL', label: `Tout (${items.length})` },
            { id: 'photo', label: `Photos (${items.filter((i) => i.type === 'photo').length})` },
            { id: 'video', label: `Vidéos (${items.filter((i) => i.type === 'video').length})` },
            { id: 'pdf', label: `Documents PDF (${items.filter((i) => i.type === 'pdf').length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setDetailTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                detailTab === tab.id
                  ? 'bg-black text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-300 rounded-xl p-10 text-center">
            <FolderOpen className="w-10 h-10 text-gray-400 mx-auto mb-3" />
            <p className="font-bold text-gray-700">Aucun contenu dans cette catégorie</p>
            <p className="text-sm text-gray-500 mt-1">
              Ajoutez des photos, vidéos ou documents PDF depuis l’Espace Administrateur.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm flex flex-col"
              >
                {item.type === 'photo' && (
                  <div
                    className="relative bg-gray-100 h-52 cursor-pointer overflow-hidden group"
                    onClick={() => setLightboxMedia(item)}
                  >
                    <img
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2.5 py-1 rounded text-xs flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> Agrandir
                    </div>
                  </div>
                )}

                {item.type === 'video' && (
                  <div className="bg-gray-900 text-white h-52 flex flex-col items-center justify-center p-4 text-center">
                    {item.url ? (
                      <video
                        src={item.url}
                        controls
                        className="w-full h-full object-contain rounded"
                      />
                    ) : (
                      <>
                        <Video className="w-10 h-10 text-gray-400 mb-2" />
                        <p className="text-sm font-semibold">Vidéo de démonstration</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Aucun fichier/URL rattaché. Modifiable dans l’Espace Administrateur.
                        </p>
                      </>
                    )}
                  </div>
                )}

                {item.type === 'pdf' && (
                  <div className="bg-gray-100 p-6 flex items-center gap-4 border-b border-gray-200">
                    <div className="w-12 h-12 rounded-lg bg-white border border-gray-300 flex items-center justify-center shrink-0">
                      <File className="w-6 h-6 text-gray-900" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-500 uppercase">
                        DOCUMENT PDF
                      </p>
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {item.fileName || `${item.title}.pdf`}
                      </p>
                    </div>
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                        {item.type}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {item.aircraft === 'GLOBAL' ? 'Tous appareils' : item.aircraft}
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-900">{item.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                  </div>

                  {item.type === 'pdf' && (
                    <div className="pt-2">
                      {item.url && item.url !== '#' ? (
                        <a
                          href={item.url}
                          download={item.fileName || `${item.title}.pdf`}
                          className="inline-flex items-center gap-2 px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg text-xs font-bold"
                        >
                          <Download className="w-3.5 h-3.5" /> Télécharger le PDF
                        </a>
                      ) : (
                        <button
                          onClick={() =>
                            notify(
                              'Document PDF de démonstration (importez un vrai fichier depuis l’Espace Administrateur).'
                            )
                          }
                          className="inline-flex items-center gap-2 px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg text-xs font-bold"
                        >
                          <Download className="w-3.5 h-3.5" /> Aperçu / Télécharger
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <NavControls
          onBack={goBack}
          onHome={goHome}
          showReportBtn
          onOpenReport={() => openReportPage(aircraft)}
        />
      </div>
    );
  };

  const renderReportPage = () => (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            COMPTE RENDU DE FOUILLE
          </h1>
          <p className="text-sm font-semibold text-gray-600 mt-0.5">
            DOUANE FRANÇAISE – DOCUMENT D’INTERVENTION
          </p>
        </div>
        <div className="flex bg-gray-200 p-1 rounded-lg self-start">
          <button
            onClick={() => setReportTab('FORM')}
            className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${
              reportTab === 'FORM' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-700'
            }`}
          >
            Saisie
          </button>
          <button
            onClick={() => setReportTab('HISTORY')}
            className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${
              reportTab === 'HISTORY'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-700'
            }`}
          >
            Historique ({reports.length})
          </button>
        </div>
      </div>

      {reportTab === 'FORM' ? (
        <div className="space-y-6">
          {/* Identification */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-extrabold text-gray-900 uppercase">
                Identification de l’appareil
              </h2>
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-gray-600" /> {autoSaveText}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Constructeur et type d’appareil *
                </label>
                <input
                  list="aircraft-options"
                  value={currentReport.aircraft}
                  onChange={(e) =>
                    setCurrentReport((prev) => ({ ...prev, aircraft: e.target.value }))
                  }
                  placeholder="Ex: AIRBUS A320 / BOEING B777"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
                />
                <datalist id="aircraft-options">
                  {allAircraftList.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Provenance (Ville / Pays / Aéroport)
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={currentReport.provenance}
                    onChange={(e) =>
                      setCurrentReport((prev) => ({ ...prev, provenance: e.target.value }))
                    }
                    placeholder="Ex: Casablanca (CMN), Maroc"
                    className="w-full pl-9 pr-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Numéro de vol
                </label>
                <input
                  type="text"
                  value={currentReport.flightNumber}
                  onChange={(e) =>
                    setCurrentReport((prev) => ({
                      ...prev,
                      flightNumber: e.target.value.toUpperCase()
                    }))
                  }
                  placeholder="Ex: AF1234"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={currentReport.date}
                      onChange={(e) =>
                        setCurrentReport((prev) => ({ ...prev, date: e.target.value }))
                      }
                      placeholder="JJ/MM/AAAA"
                      className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Heure
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={currentReport.time}
                      onChange={(e) =>
                        setCurrentReport((prev) => ({ ...prev, time: e.target.value }))
                      }
                      placeholder="HH:MM"
                      className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Zones fouillées */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-extrabold text-gray-900 uppercase">
                Zones fouillées
              </h2>
              <span className="px-2.5 py-1 bg-gray-100 text-gray-900 text-xs font-bold rounded-full">
                {checkedZonesCount} / {ZONES_FOUILLEES_LIST.length} cochées
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {ZONES_FOUILLEES_LIST.map((zoneName) => {
                const checked = !!currentReport.zones[zoneName];
                return (
                  <button
                    key={zoneName}
                    type="button"
                    onClick={() => toggleZoneChecked(zoneName)}
                    className={`flex items-center gap-3 p-3.5 rounded-lg border text-left transition-colors ${
                      checked
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-gray-50 hover:bg-gray-100 text-gray-800 border-gray-200'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-5 h-5 shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 shrink-0 text-gray-400" />
                    )}
                    <span className="text-sm font-semibold">{zoneName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Observations & Pièces jointes */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
            <h2 className="text-base font-extrabold text-gray-900 uppercase border-b border-gray-100 pb-3">
              Observations / Compte rendu
            </h2>

            <textarea
              rows={5}
              value={currentReport.observations}
              onChange={(e) =>
                setCurrentReport((prev) => ({ ...prev, observations: e.target.value }))
              }
              placeholder="Espace libre pour rédiger le compte rendu de l’intervention..."
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg cursor-pointer text-sm font-bold text-gray-800 transition-colors">
                <Camera className="w-4 h-4" />
                Ajouter des photographies
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleReportPhotoUpload}
                  className="hidden"
                />
              </label>

              <label className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg cursor-pointer text-sm font-bold text-gray-800 transition-colors">
                <File className="w-4 h-4" />
                Joindre des documents
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,image/*"
                  multiple
                  onChange={handleReportDocUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Prévisualisation photos */}
            {currentReport.photos.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase mb-2">
                  Photographies jointes ({currentReport.photos.length})
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {currentReport.photos.map((p) => (
                    <div
                      key={p.id}
                      className="relative rounded-lg overflow-hidden border border-gray-200 h-24 bg-gray-100"
                    >
                      <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                      <button
                        onClick={() =>
                          setCurrentReport((prev) => ({
                            ...prev,
                            photos: prev.photos.filter((x) => x.id !== p.id)
                          }))
                        }
                        className="absolute top-1 right-1 bg-black/75 text-white p-1 rounded-full"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Liste documents joints */}
            {currentReport.documents.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase mb-2">
                  Documents joints ({currentReport.documents.length})
                </p>
                <div className="space-y-2">
                  {currentReport.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-3.5 py-2 text-sm"
                    >
                      <span className="truncate font-medium text-gray-800">{doc.name}</span>
                      <button
                        onClick={() =>
                          setCurrentReport((prev) => ({
                            ...prev,
                            documents: prev.documents.filter((x) => x.id !== doc.id)
                          }))
                        }
                        className="text-red-600 hover:text-red-800 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              onClick={() => setCurrentReport(createEmptyReport())}
              className="px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-900 font-bold rounded-lg text-sm"
            >
              Réinitialiser
            </button>
            <button
              onClick={handleSaveReport}
              className="flex items-center gap-2 px-6 py-3 bg-black hover:bg-gray-800 text-white font-bold rounded-lg text-sm shadow-sm"
            >
              <Save className="w-4 h-4" />
              ENREGISTRER LE COMPTE RENDU
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="bg-white border border-dashed border-gray-300 rounded-xl p-10 text-center">
              <FileText className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <p className="font-bold text-gray-700">Aucun compte rendu enregistré</p>
              <p className="text-sm text-gray-500 mt-1">
                Remplissez le formulaire de saisie pour créer votre premier rapport.
              </p>
            </div>
          ) : (
            reports.map((rep) => {
              const count = ZONES_FOUILLEES_LIST.filter((z) => rep.zones[z]).length;
              return (
                <div
                  key={rep.id}
                  className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-gray-900 text-lg">
                        {rep.aircraft}
                      </span>
                      {rep.flightNumber && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-800 text-xs font-bold rounded">
                          Vol {rep.flightNumber}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">
                      {rep.date} à {rep.time} • {rep.provenance || 'Provenance non renseignée'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {count} zone{count > 1 ? 's' : ''} fouillée{count > 1 ? 's' : ''} •{' '}
                      {rep.photos?.length || 0} photo(s) • {rep.documents?.length || 0} doc(s)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleEditReport(rep)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg text-xs font-bold"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Modifier
                    </button>
                    <button
                      onClick={() => handlePrintReport(rep)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-black hover:bg-gray-800 text-white rounded-lg text-xs font-bold"
                    >
                      <Printer className="w-3.5 h-3.5" /> PDF / Imprimer
                    </button>
                    <button
                      onClick={() => handleShareReport(rep)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg text-xs font-bold"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Partager
                    </button>
                    <button
                      onClick={() => handleDeleteReport(rep.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-xs font-bold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <NavControls onBack={goBack} onHome={goHome} />
    </div>
  );

  const renderAdminPage = () => (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h1 className="text-2xl font-extrabold text-gray-900">
          ESPACE ADMINISTRATEUR
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Enrichissez dynamiquement les avions, rubriques, photos, vidéos et PDF (persistés localement).
        </p>

        <div className="flex flex-wrap gap-2 mt-4">
          {[
            { id: 'MEDIA', label: 'Médias & PDF' },
            { id: 'MODELS', label: 'Modèles d’avions' },
            { id: 'RUBRIQUES', label: 'Rubriques' },
            { id: 'SYNC', label: 'Synchronisation JSON' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setAdminTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                adminTab === t.id
                  ? 'bg-black text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {adminTab === 'MEDIA' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveMedia}
            className="bg-white border border-gray-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-extrabold text-gray-900 uppercase">
              {editingMediaId ? 'Modifier le contenu' : 'Ajouter un média / document'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Type
                </label>
                <select
                  value={mediaForm.type}
                  onChange={(e) =>
                    setMediaForm((prev) => ({ ...prev, type: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  <option value="photo">Photo</option>
                  <option value="video">Vidéo</option>
                  <option value="pdf">Document PDF</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Zone
                </label>
                <select
                  value={mediaForm.zone}
                  onChange={(e) => {
                    const nextZone = e.target.value;
                    const firstRub = rubriques[nextZone]?.[0]?.id || '';
                    setMediaForm((prev) => ({
                      ...prev,
                      zone: nextZone,
                      rubriqueId: firstRub
                    }));
                  }}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  <option value="CABINE">CABINE</option>
                  <option value="EXTERIEUR">EXTÉRIEUR</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Rubrique
                </label>
                <select
                  value={mediaForm.rubriqueId}
                  onChange={(e) =>
                    setMediaForm((prev) => ({ ...prev, rubriqueId: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  {(rubriques[mediaForm.zone] || []).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Appareil concerné
                </label>
                <select
                  value={mediaForm.aircraft}
                  onChange={(e) =>
                    setMediaForm((prev) => ({ ...prev, aircraft: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  <option value="GLOBAL">Tous les appareils</option>
                  {allAircraftList.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Titre *
                </label>
                <input
                  type="text"
                  value={mediaForm.title}
                  onChange={(e) =>
                    setMediaForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Ex: Contrôle trappe sous lavabo"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Importer un fichier local ou coller une URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={mediaForm.url?.startsWith('data:') ? 'Fichier local chargé' : mediaForm.url}
                    onChange={(e) =>
                      setMediaForm((prev) => ({ ...prev, url: e.target.value }))
                    }
                    placeholder="https://... ou importer →"
                    className="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                  <label className="px-3.5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg cursor-pointer text-xs font-bold flex items-center gap-1.5 shrink-0">
                    <Upload className="w-4 h-4" /> Fichier
                    <input
                      type="file"
                      accept={
                        mediaForm.type === 'photo'
                          ? 'image/*'
                          : mediaForm.type === 'video'
                          ? 'video/*'
                          : '.pdf'
                      }
                      onChange={handleAdminMediaFile}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Description / Consignes de fouille
              </label>
              <textarea
                rows={2}
                value={mediaForm.description}
                onChange={(e) =>
                  setMediaForm((prev) => ({ ...prev, description: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
                placeholder="Instructions visibles par les agents..."
              />
            </div>

            <div className="flex gap-2 justify-end">
              {editingMediaId && (
                <button
                  type="button"
                  onClick={() => setEditingMediaId(null)}
                  className="px-4 py-2.5 bg-gray-200 text-gray-800 rounded-lg text-sm font-bold"
                >
                  Annuler
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-black hover:bg-gray-800 text-white rounded-lg text-sm font-bold"
              >
                <Plus className="w-4 h-4" />
                {editingMediaId ? 'Enregistrer la modification' : 'Ajouter à la bibliothèque'}
              </button>
            </div>
          </form>

          {/* Liste des médias existants */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-3">
            <h2 className="text-base font-extrabold text-gray-900 uppercase">
              Bibliothèque existante ({mediaLibrary.length})
            </h2>
            <div className="divide-y divide-gray-100">
              {mediaLibrary.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-800 text-[11px] font-bold uppercase rounded">
                        {item.type}
                      </span>
                      <span className="text-xs text-gray-500">
                        {item.zone} • {item.aircraft}
                      </span>
                    </div>
                    <p className="font-bold text-gray-900 text-sm mt-0.5">{item.title}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditMediaStart(item)}
                      className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded text-xs font-bold"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDeleteMedia(item.id)}
                      className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded text-xs font-bold"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {adminTab === 'MODELS' && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
          <form onSubmit={handleAddAircraftModel} className="flex flex-col sm:flex-row gap-3">
            <select
              value={newModelMaker}
              onChange={(e) => setNewModelMaker(e.target.value)}
              className="px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white font-semibold"
            >
              <option value="AIRBUS">AIRBUS</option>
              <option value="BOEING">BOEING</option>
            </select>
            <input
              type="text"
              value={newModelName}
              onChange={(e) => setNewModelName(e.target.value)}
              placeholder="Ex: AIRBUS A321NEO ou BOEING B747"
              className="flex-1 px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-black hover:bg-gray-800 text-white rounded-lg text-sm font-bold"
            >
              + Ajouter le modèle
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['AIRBUS', 'BOEING'].map((maker) => (
              <div key={maker} className="space-y-2">
                <h3 className="font-extrabold text-gray-900">{maker}</h3>
                <div className="flex flex-wrap gap-2">
                  {aircraftModels[maker].map((m) => (
                    <span
                      key={m}
                      className="px-3 py-1.5 bg-gray-100 border border-gray-200 rounded-lg text-xs font-bold text-gray-800"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {adminTab === 'RUBRIQUES' && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
          <form onSubmit={handleAddRubrique} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={newRubriqueZone}
                onChange={(e) => setNewRubriqueZone(e.target.value)}
                className="px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white font-semibold"
              >
                <option value="CABINE">CABINE</option>
                <option value="EXTERIEUR">EXTÉRIEUR</option>
              </select>
              <input
                type="text"
                value={newRubriqueLabel}
                onChange={(e) => setNewRubriqueLabel(e.target.value)}
                placeholder="Nom de la nouvelle rubrique"
                className="sm:col-span-2 px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={newRubriqueDesc}
                onChange={(e) => setNewRubriqueDesc(e.target.value)}
                placeholder="Description courte des points de contrôle"
                className="flex-1 px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-black hover:bg-gray-800 text-white rounded-lg text-sm font-bold"
              >
                + Créer la rubrique
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['CABINE', 'EXTERIEUR'].map((z) => (
              <div key={z} className="space-y-2">
                <h3 className="font-extrabold text-gray-900">
                  {z === 'CABINE' ? 'CABINE' : 'EXTÉRIEUR'}
                </h3>
                <ul className="space-y-2">
                  {rubriques[z].map((r) => (
                    <li
                      key={r.id}
                      className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm font-semibold text-gray-800"
                    >
                      {r.label}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {adminTab === 'SYNC' && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-extrabold text-gray-900 uppercase">
            Export / Import des données (Synchronisation)
          </h2>
          <p className="text-sm text-gray-600">
            Exportez l’intégralité de la documentation et des comptes rendus au format JSON pour sauvegarder ou transférer sur une autre tablette.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-5 py-3 bg-black hover:bg-gray-800 text-white rounded-lg text-sm font-bold"
            >
              <Download className="w-4 h-4" /> Exporter JSON
            </button>
            <button
              onClick={() => fileInputImportRef.current?.click()}
              className="inline-flex items-center gap-2 px-5 py-3 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg text-sm font-bold"
            >
              <RefreshCw className="w-4 h-4" /> Importer JSON
            </button>
            <input
              ref={fileInputImportRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </div>
      )}

      <NavControls onBack={goBack} onHome={goHome} />
    </div>
  );

  // Vue principale avec en-tête persistant sobre
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-gray-900 font-sans">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: #FFFFFF !important; }
        }
        .print-only { display: none; }
      `}</style>

      {/* En-tête fixe */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 no-print">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={goHome}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <DouaneLogo />
            <div>
              <span className="block text-base font-extrabold tracking-tight leading-none text-gray-900">
                DOUANE
              </span>
              <span className="block text-[11px] font-medium text-gray-500 leading-tight">
                Formation et documentation Avion
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openReportPage()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg text-xs font-bold"
            >
              <FileText className="w-3.5 h-3.5" /> Compte rendu
            </button>
            <button
              onClick={() => navigateTo({ view: 'ADMIN' })}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg text-xs font-bold"
            >
              <Settings className="w-3.5 h-3.5" /> Admin
            </button>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 no-print">
        {currentNav.view === 'HOME' && renderHome()}
        {currentNav.view === 'AIRCRAFT_SELECT' && renderAircraftSelect()}
        {currentNav.view === 'ZONE_SELECT' && renderZoneSelect()}
        {currentNav.view === 'RUBRIQUE_LIST' && renderRubriqueList()}
        {currentNav.view === 'RUBRIQUE_DETAIL' && renderRubriqueDetail()}
        {currentNav.view === 'REPORT' && renderReportPage()}
        {currentNav.view === 'ADMIN' && renderAdminPage()}
      </main>

      {/* Visionneuse photo (Lightbox) */}
      {lightboxMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 no-print"
          onClick={() => setLightboxMedia(null)}
        >
          <div
            className="bg-white rounded-xl max-w-4xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
              <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                {lightboxMedia.title}
              </h3>
              <button
                onClick={() => setLightboxMedia(null)}
                className="p-1.5 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightboxMedia.url}
              alt={lightboxMedia.title}
              className="w-full max-h-[70vh] object-contain bg-gray-100"
            />
            {lightboxMedia.description && (
              <p className="p-4 text-sm text-gray-700 border-t border-gray-200">
                {lightboxMedia.description}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 no-print">
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-bold ${
              toast.type === 'error'
                ? 'bg-red-600 text-white'
                : 'bg-gray-900 text-white'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            {toast.message}
          </div>
        </div>
      )}

      {/* Gabarit d'impression PDF propre */}
      {printReport && (
        <div className="print-only p-8 text-gray-900 bg-white max-w-3xl mx-auto">
          <div className="flex items-center gap-4 border-b-2 border-black pb-4 mb-6">
            <DouaneLogo size="lg" />
            <div>
              <h1 className="text-2xl font-extrabold">DOUANE FRANÇAISE</h1>
              <p className="text-sm font-bold text-gray-600">
                COMPTE RENDU DE FOUILLE – DOCUMENT D’INTERVENTION
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm mb-6 bg-gray-50 p-4 border border-gray-300 rounded">
            <div>
              <span className="font-bold uppercase text-xs text-gray-500 block">
                Appareil
              </span>
              <span className="font-bold text-base">{printReport.aircraft}</span>
            </div>
            <div>
              <span className="font-bold uppercase text-xs text-gray-500 block">
                Numéro de vol
              </span>
              <span>{printReport.flightNumber || 'Non renseigné'}</span>
            </div>
            <div>
              <span className="font-bold uppercase text-xs text-gray-500 block">
                Provenance
              </span>
              <span>{printReport.provenance || 'Non renseignée'}</span>
            </div>
            <div>
              <span className="font-bold uppercase text-xs text-gray-500 block">
                Date et heure
              </span>
              <span>
                {printReport.date} à {printReport.time}
              </span>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-sm font-extrabold uppercase border-b border-gray-300 pb-1 mb-2">
              Zones fouillées
            </h2>
            <ul className="grid grid-cols-3 gap-2 text-sm">
              {ZONES_FOUILLEES_LIST.map((z) => (
                <li key={z} className="flex items-center gap-2">
                  <span>{printReport.zones[z] ? '☑' : '☐'}</span>
                  <span className={printReport.zones[z] ? 'font-bold' : 'text-gray-500'}>
                    {z}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mb-6">
            <h2 className="text-sm font-extrabold uppercase border-b border-gray-300 pb-1 mb-2">
              Observations / Compte rendu
            </h2>
            <p className="text-sm whitespace-pre-wrap">
              {printReport.observations || 'Aucune observation particulière.'}
            </p>
          </div>

          <div className="text-xs text-gray-500 pt-6 border-t border-gray-200 flex justify-between">
            <span>Réf. {printReport.id}</span>
            <span>Généré le {new Date().toLocaleString('fr-FR')}</span>
          </div>
        </div>
      )}
    </div>
  );
}