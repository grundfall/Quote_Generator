import React, { useState, useEffect, useRef } from 'react';

declare global {
  interface Window {
    html2pdf: () => any;
    confetti: (options: any) => void;
  }
}

import {
  Plus,
  Trash2,
  Download,
  FileText,
  Users,
  Settings,
  Calculator,
  Layers,
  CheckCircle,
  Clock,
  AlertTriangle,
  Search,
  UserPlus,
  Sparkles,
  Briefcase,
  TrendingUp,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  RefreshCw,
  FileSpreadsheet,
  Info,
  DollarSign,
  Percent,
  PlusCircle,
  Scissors,
  Pencil
} from 'lucide-react';

// Dynamically inject external styling & scripts (html2pdf & canvas-confetti)
const loadExternalScripts = () => {
  if (!document.getElementById('html2pdf-cdn')) {
    const script1 = document.createElement('script');
    script1.id = 'html2pdf-cdn';
    script1.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    document.head.appendChild(script1);
  }
  if (!document.getElementById('confetti-cdn')) {
    const script2 = document.createElement('script');
    script2.id = 'confetti-cdn';
    script2.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js';
    document.head.appendChild(script2);
  }
};

// Standard catalogs for quick lookup
const TRADE_CATALOGS = {
  Electrician: [
    { id: 'e1', name: 'Twin & Earth Cable 2.5mm² (100m Drum)', unit: 'drum', cost: 75.00, category: 'Materials' },
    { id: 'e2', name: 'Twin & Earth Cable 1.5mm² (100m Drum)', unit: 'drum', cost: 52.00, category: 'Materials' },
    { id: 'e3', name: '10-Way Metal Consumer Unit (Fully Loaded)', unit: 'pcs', cost: 185.00, category: 'Materials' },
    { id: 'e4', name: '2-Gang 13A Double Switched Socket (Chrome)', unit: 'pcs', cost: 8.50, category: 'Materials' },
    { id: 'e5', name: 'LED Fire-Rated Downlight Dimmable (Warm White)', unit: 'pcs', cost: 12.50, category: 'Materials' },
    { id: 'e6', name: 'Smart Home Thermostat Control Pack', unit: 'pcs', cost: 140.00, category: 'Materials' },
    { id: 'e_labor', name: 'Qualified Electrician Labor Rate', unit: 'hour', cost: 45.00, category: 'Labor' },
    { id: 'e_apprentice', name: 'Apprentice Labor Rate', unit: 'hour', cost: 20.00, category: 'Labor' }
  ],
  Plumber: [
    { id: 'p1', name: 'Combi Gas Boiler 30kW & Flue Kit', unit: 'pcs', cost: 950.00, category: 'Materials' },
    { id: 'p2', name: 'Copper Pipe 15mm (3m Length)', unit: 'length', cost: 11.20, category: 'Materials' },
    { id: 'p3', name: 'Copper Pipe 22mm (3m Length)', unit: 'length', cost: 22.50, category: 'Materials' },
    { id: 'p4', name: 'Thermostatic Radiator Valve (TRV) 15mm Chrome', unit: 'pcs', cost: 14.00, category: 'Materials' },
    { id: 'p5', name: 'Double Panel Radiator 600mm x 1000mm', unit: 'pcs', cost: 68.00, category: 'Materials' },
    { id: 'p6', name: 'Solder Ring Elbow Joint 15mm (Pack of 10)', unit: 'pack', cost: 9.80, category: 'Materials' },
    { id: 'p_labor', name: 'Gas Safe Engineer Labor Rate', unit: 'hour', cost: 50.00, category: 'Labor' },
    { id: 'p_apprentice', name: 'Apprentice / Mate Labor Rate', unit: 'hour', cost: 18.00, category: 'Labor' }
  ],
  'Heating (Domestic)': [
    { id: 'hd1', name: 'Domestic Combi Boiler 35kW', unit: 'pcs', cost: 1100.00, category: 'Materials' },
    { id: 'hd2', name: 'Standard Flue & Plume Kit', unit: 'pcs', cost: 135.00, category: 'Materials' },
    { id: 'hd3', name: 'Smart Internet Thermostat (e.g. Nest)', unit: 'pcs', cost: 195.00, category: 'Materials' },
    { id: 'hd4', name: 'System Filter & Chemical Pack', unit: 'pcs', cost: 85.00, category: 'Materials' },
    { id: 'hd5', name: 'Domestic Gas Safety Certificate (CP12)', unit: 'pcs', cost: 75.00, category: 'Materials' },
    { id: 'hd_labor', name: 'Gas Safe Domestic Engineer Rate', unit: 'hour', cost: 55.00, category: 'Labor' }
  ],
  'Heating (Commercial)': [
    { id: 'hc1', name: 'Commercial Condensing Boiler 75kW', unit: 'pcs', cost: 3800.00, category: 'Materials' },
    { id: 'hc2', name: 'Gas Interlock Controller & Sensor Panel', unit: 'pcs', cost: 650.00, category: 'Materials' },
    { id: 'hc3', name: 'Commercial Flue Dilution System', unit: 'pcs', cost: 950.00, category: 'Materials' },
    { id: 'hc4', name: 'Plenums & Hydraulic Decoupler', unit: 'pcs', cost: 480.00, category: 'Materials' },
    { id: 'hc5', name: 'Commercial Gas Safety Inspection (CP15)', unit: 'pcs', cost: 350.00, category: 'Materials' },
    { id: 'hc_labor', name: 'Commercial Gas Safe Specialist Rate', unit: 'hour', cost: 75.00, category: 'Labor' }
  ],
  Builder: [
    { id: 'b1', name: 'Facing Bricks (Pack of 400)', unit: 'pack', cost: 320.00, category: 'Materials' },
    { id: 'b2', name: 'Cement Portland Mastercrete (25kg Bag)', unit: 'bag', cost: 7.20, category: 'Materials' },
    { id: 'b3', name: 'Building Sand Bulk Bag (~850kg)', unit: 'bulk-bag', cost: 65.00, category: 'Materials' },
    { id: 'b4', name: 'C16 Structural Timber 47mm x 100mm x 4.8m', unit: 'length', cost: 14.50, category: 'Materials' },
    { id: 'b5', name: 'Insulation Board PIR 100mm (2400 x 1200mm)', unit: 'sheet', cost: 38.00, category: 'Materials' },
    { id: 'b6', name: 'Plasterboard Tapered Edge 12.5mm (2400 x 1200mm)', unit: 'sheet', cost: 11.50, category: 'Materials' },
    { id: 'b_labor', name: 'Bricklayer / Carpenter Labor Rate', unit: 'hour', cost: 40.00, category: 'Labor' },
    { id: 'b_laborer', name: 'General Laborer Rate', unit: 'hour', cost: 18.00, category: 'Labor' }
  ],
  Landscaper: [
    { id: 'l1', name: 'Porcelain Paving Slabs 600x600mm (m² Pack)', unit: 'm²', cost: 42.00, category: 'Materials' },
    { id: 'l2', name: 'MOT Type 1 Sub-Base Bulk Bag (~850kg)', unit: 'bulk-bag', cost: 55.00, category: 'Materials' },
    { id: 'l3', name: 'Sharp Sand Bulk Bag (~850kg)', unit: 'bulk-bag', cost: 60.00, category: 'Materials' },
    { id: 'l4', name: 'Premium Cultivated Turf (m²)', unit: 'm²', cost: 6.50, category: 'Materials' },
    { id: 'l5', name: 'Feather Edge Fence Panel 6ft x 6ft', unit: 'panel', cost: 34.00, category: 'Materials' },
    { id: 'l6', name: 'Treated Fence Post 75mm x 75mm x 2.4m', unit: 'pcs', cost: 9.20, category: 'Materials' },
    { id: 'l_labor', name: 'Landscaper Specialist Labor Rate', unit: 'hour', cost: 38.00, category: 'Labor' },
    { id: 'l_laborer', name: 'Gardener / Assistant Labor Rate', unit: 'hour', cost: 18.00, category: 'Labor' }
  ]
};

const TRADE_TEMPLATES = [
  {
    id: 'temp-1',
    name: 'Standard EV Charger Installation',
    trade: 'Electrician',
    description: 'Installation of high-quality smart EV home charger with circuit modifications and cabling.',
    items: [
      { id: 'temp-i1', name: 'Smart Home Thermostat Control Pack', category: 'Materials', cost: 140.00, quantity: 1, unit: 'pcs', waste: 0, markup: 20 },
      { id: 'temp-i2', name: 'Twin & Earth Cable 6.0mm² (Special Sourced)', category: 'Materials', cost: 120.00, quantity: 1, unit: 'drum', waste: 0, markup: 15 },
      { id: 'temp-i3', name: '10-Way Metal Consumer Unit (Fully Loaded)', category: 'Materials', cost: 185.00, quantity: 1, unit: 'pcs', waste: 0, markup: 15 },
      { id: 'temp-i4', name: 'Qualified Electrician Labor Rate', category: 'Labor', cost: 45.00, quantity: 6, unit: 'hour', waste: 0, markup: 0 }
    ]
  },
  {
    id: 'temp-2',
    name: 'Combi Boiler Replacement Upgrade',
    trade: 'Plumber',
    description: 'Removal of old boiler unit and seamless install of A-rated 30kW high-efficiency combi boiler.',
    items: [
      { id: 'temp-i5', name: 'Combi Gas Boiler 30kW & Flue Kit', category: 'Materials', cost: 950.00, quantity: 1, unit: 'pcs', waste: 0, markup: 10 },
      { id: 'temp-i6', name: 'Copper Pipe 22mm (3m Length)', category: 'Materials', cost: 22.50, quantity: 3, unit: 'length', waste: 10, markup: 15 },
      { id: 'temp-i7', name: 'Thermostatic Radiator Valve (TRV) 15mm Chrome', category: 'Materials', cost: 14.00, quantity: 4, unit: 'pcs', waste: 0, markup: 15 },
      { id: 'temp-i8', name: 'Gas Safe Plumber Labor Rate', category: 'Labor', cost: 50.00, quantity: 12, unit: 'hour', waste: 0, markup: 0 }
    ]
  },
  {
    id: 'temp-3',
    name: 'Domestic Boiler Swap & Nest Install',
    trade: 'Heating (Domestic)',
    description: 'Decommission old system, fit new A-rated combi boiler, smart thermostat, filter and CP12 safety check.',
    items: [
      { id: 'temp-i9', name: 'Domestic Combi Boiler 35kW', category: 'Materials', cost: 1100.00, quantity: 1, unit: 'pcs', waste: 0, markup: 10 },
      { id: 'temp-i10', name: 'Smart Internet Thermostat (e.g. Nest)', category: 'Materials', cost: 195.00, quantity: 1, unit: 'pcs', waste: 0, markup: 10 },
      { id: 'temp-i11', name: 'Domestic Gas Safety Certificate (CP12)', category: 'Materials', cost: 75.00, quantity: 1, unit: 'pcs', waste: 0, markup: 0 },
      { id: 'temp-i12', name: 'Gas Safe Domestic Engineer Rate', category: 'Labor', cost: 55.00, quantity: 10, unit: 'hour', waste: 0, markup: 0 }
    ]
  },
  {
    id: 'temp-4',
    name: 'Commercial Kitchen Gas Safety Upgrade',
    trade: 'Heating (Commercial)',
    description: 'Install Gas Interlock System and complete commercial safety inspection & safety shutdown verification.',
    items: [
      { id: 'temp-i13', name: 'Gas Interlock Controller & Sensor Panel', category: 'Materials', cost: 650.00, quantity: 1, unit: 'pcs', waste: 0, markup: 12 },
      { id: 'temp-i14', name: 'Commercial Gas Safety Inspection (CP15)', category: 'Materials', cost: 350.00, quantity: 1, unit: 'pcs', waste: 0, markup: 10 },
      { id: 'temp-i15', name: 'Commercial Gas Safe Specialist Rate', category: 'Labor', cost: 75.00, quantity: 8, unit: 'hour', waste: 0, markup: 0 }
    ]
  }
];

const INITIAL_CLIENTS = [];

const INITIAL_QUOTES = [];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [clients, setClients] = useState(INITIAL_CLIENTS);
  const [quotes, setQuotes] = useState(INITIAL_QUOTES);

  // Dynamic editable trade catalogs initialized with static defaults
  const [catalogs, setCatalogs] = useState(TRADE_CATALOGS);

  // Real-time Business/Company profile settings
  const [profile, setProfile] = useState({
    businessName: 'Elite Trade Services Ltd',
    ownerName: 'Alex Mercer',
    email: 'info@elitetradeservices.co.uk',
    phone: '020 7946 0958',
    address: 'Suite 15, Techway Hub, East London, EC1A 4HD',
    vatNumber: 'GB 123 4567 89',
    logoUrl: '',
    paymentTerms: 'Payment due within 14 days of invoice.'
  });

  // Search/Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Customer Creator State
  const [newClient, setNewClient] = useState({ name: '', company: '', email: '', phone: '', address: '', notes: '' });
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClientId, setEditingClientId] = useState(null);

  const resetClientForm = () => {
    setNewClient({ name: '', company: '', email: '', phone: '', address: '', notes: '' });
    setEditingClientId(null);
  };

  const openClientModal = (client = null) => {
    if (client) {
      setNewClient({
        name: client.name || '',
        company: client.company || '',
        email: client.email || '',
        phone: client.phone || '',
        address: client.address || '',
        notes: client.notes || ''
      });
      setEditingClientId(client.id);
    } else {
      resetClientForm();
    }
    setIsClientModalOpen(true);
  };

  const closeClientModal = () => {
    setIsClientModalOpen(false);
    resetClientForm();
  };

  // Quote Builder Sandbox state - strictly starts empty as requested
  const [quoteTitle, setQuoteTitle] = useState('');
  const [quoteTrade, setQuoteTrade] = useState('Electrician');
  const [selectedClient, setSelectedClient] = useState(INITIAL_CLIENTS[0]);
  const [quoteItems, setQuoteItems] = useState([]); // Empty state by default
  const [taxRate, setTaxRate] = useState(20);
  const [discountValue, setDiscountValue] = useState(0);
  const [quoteNotes, setQuoteNotes] = useState('Thank you for requesting this quotation. All works are fully insured.');
  const [savingQuote, setSavingQuote] = useState(false);
  const [showSizingTool, setShowSizingTool] = useState(false);

  const updateCatalogItem = (trade, itemId, field, val) => {
    setCatalogs(prev => {
      const updatedList = prev[trade].map(item => {
        if (item.id === itemId) {
          let parsed = val;
          if (field === 'cost') {
            parsed = parseFloat(val) || 0;
          }
          return { ...item, [field]: parsed };
        }
        return item;
      });
      return { ...prev, [trade]: updatedList };
    });
  };

  const addCatalogItem = (trade) => {
    const newItem = {
      id: 'cat-' + Math.random().toString(36).substr(2, 9),
      name: 'Custom Sourced Material/Service',
      category: 'Materials',
      cost: 15.00,
      unit: 'pcs'
    };
    setCatalogs(prev => ({
      ...prev,
      [trade]: [...prev[trade], newItem]
    }));
  };

  const deleteCatalogItem = (trade, itemId) => {
    setCatalogs(prev => ({
      ...prev,
      [trade]: prev[trade].filter(item => item.id !== itemId)
    }));
  };

  // Live Calculator Wizards
  const [calcType, setCalcType] = useState('Electrician');
  const [builderCalc, setBuilderCalc] = useState({ length: 10, height: 2, skin: 'single', waste: 10 });
  const [pavingCalc, setPavingCalc] = useState({ length: 6, width: 4, depth: 100, slabSize: '600x600', waste: 10 });
  const [plumberCalc, setPlumberCalc] = useState({ length: 5, width: 4, height: 2.5, type: 'living', waste: 0 });
  const [elecCalc, setElecCalc] = useState({ amps: 32, length: 25, csa: '4.0', type: 'lighting' });
  const [domesticHeatingCalc, setDomesticHeatingCalc] = useState({ propertyArea: 100, insulation: 'medium', baths: 1 });
  const [commercialHeatingCalc, setCommercialHeatingCalc] = useState({ heatLoad: 80, pipeSize: '35', gasRunLength: 20 });

  useEffect(() => {
    loadExternalScripts();
  }, []);

  // Set selected trade but do not automatically pre-fill the items list
  const handleTradeChange = (newTrade) => {
    setQuoteTrade(newTrade);
    setCalcType(newTrade);
  };

  const addQuoteItem = (rawItem = null) => {
    const newItem = rawItem ? {
      id: Math.random().toString(36).substr(2, 9),
      name: rawItem.name,
      category: rawItem.category,
      cost: rawItem.cost,
      quantity: 1,
      unit: rawItem.unit,
      waste: 0,
      markup: 10
    } : {
      id: Math.random().toString(36).substr(2, 9),
      name: 'Custom Trade Item / Service',
      category: 'Materials',
      cost: 50.00,
      quantity: 1,
      unit: 'pcs',
      waste: 0,
      markup: 10
    };
    setQuoteItems([...quoteItems, newItem]);
  };

  const updateQuoteItem = (id, field, val) => {
    setQuoteItems(quoteItems.map(item => {
      if (item.id === id) {
        let parsed = val;
        if (field === 'cost' || field === 'quantity' || field === 'waste' || field === 'markup') {
          parsed = parseFloat(val) || 0;
        }
        return { ...item, [field]: parsed };
      }
      return item;
    }));
  };

  const removeQuoteItem = (id) => {
    setQuoteItems(quoteItems.filter(item => item.id !== id));
  };

  const calculateLineTotal = (item) => {
    const baseAmount = item.cost * item.quantity;
    const withWaste = baseAmount * (1 + (item.waste || 0) / 100);
    const withMarkup = withWaste * (1 + (item.markup || 0) / 100);
    return Math.round(withMarkup * 100) / 100;
  };

  const getSummary = (itemsList = quoteItems) => {
    let subtotal = 0;
    itemsList.forEach(item => {
      subtotal += calculateLineTotal(item);
    });
    const discounted = Math.max(0, subtotal - discountValue);
    const taxValue = discounted * (taxRate / 100);
    const grandTotal = discounted + taxValue;
    return {
      subtotal: Math.round(subtotal * 100) / 100,
      discounted: Math.round(discounted * 100) / 100,
      taxValue: Math.round(taxValue * 100) / 100,
      grandTotal: Math.round(grandTotal * 100) / 100
    };
  };

  // Quick Apply Template Action
  const applyTemplate = (template) => {
    setQuoteTrade(template.trade);
    setQuoteTitle(template.name);
    setQuoteItems(template.items.map(i => ({ ...i, id: Math.random().toString(36).substr(2, 9) })));
    setCalcType(template.trade);
    setActiveTab('builder');
  };

  const calculateBuilderBricks = () => {
    const { length, height, skin, waste } = builderCalc;
    const bricksPerM2 = skin === 'single' ? 60 : 120;
    const totalArea = length * height;
    const rawBricks = totalArea * bricksPerM2;
    const withWaste = rawBricks * (1 + waste / 100);

    const cementBagsNeeded = Math.ceil((withWaste / 100) * 1);
    const sandBulkBagsNeeded = Math.ceil((withWaste / 100) * 0.125);

    return {
      bricks: Math.ceil(withWaste),
      cement: cementBagsNeeded,
      sand: sandBulkBagsNeeded,
      totalArea: totalArea.toFixed(1)
    };
  };

  const calculatePaving = () => {
    const { length, width, slabSize, waste, depth } = pavingCalc;
    const area = length * width;

    let slabArea = 0.36;
    if (slabSize === '450x450') slabArea = 0.2025;
    if (slabSize === '300x600') slabArea = 0.18;

    const rawSlabs = area / slabArea;
    const totalSlabs = Math.ceil(rawSlabs * (1 + waste / 100));

    const subbaseVolume = area * (depth / 1000);
    const subbaseTons = Math.ceil(subbaseVolume * 2.2);
    const sandTons = Math.ceil((area * 0.04) * 1.6);

    return {
      area: area.toFixed(1),
      slabs: totalSlabs,
      subbase: subbaseTons,
      sand: sandTons
    };
  };

  const calculatePlumbingBtu = () => {
    const { length, width, height, type } = plumberCalc;
    const volume = length * width * height;

    let multiplier = 50;
    if (type === 'bedroom') multiplier = 40;
    if (type === 'hallway') multiplier = 30;
    if (type === 'bathroom') multiplier = 60;

    const btuRequired = volume * multiplier * 3.412;
    const wattsRequired = volume * multiplier;

    return {
      volume: volume.toFixed(1),
      watts: Math.ceil(wattsRequired),
      btu: Math.ceil(btuRequired)
    };
  };

  const calculateElectricalCable = () => {
    const { amps, length, csa, type } = elecCalc;

    let mvDropPerAmpMeter = 11;
    if (csa === '1.5') mvDropPerAmpMeter = 29;
    if (csa === '2.5') mvDropPerAmpMeter = 18;
    if (csa === '6.0') mvDropPerAmpMeter = 7.3;

    const voltageDrop = (mvDropPerAmpMeter * amps * length) / 1000;
    const dropPercentage = (voltageDrop / 230) * 100;
    const safeLimit = type === 'lighting' ? 3.0 : 5.0;
    const isSafe = dropPercentage <= safeLimit;

    return {
      voltageDrop: voltageDrop.toFixed(2),
      dropPercentage: dropPercentage.toFixed(1),
      isSafe,
      safeLimit
    };
  };

  const calculateDomesticHeating = () => {
    const { propertyArea, insulation, baths } = domesticHeatingCalc;

    let multiplier = 0.11; // 110W per m² for average modern systems
    if (insulation === 'poor') multiplier = 0.15;
    if (insulation === 'excellent') multiplier = 0.075;

    const designHeatLoss = propertyArea * multiplier; // estimated room heating demand in kW
    // Average combi hot water sizing requires significant instantaneous power
    const recommendedCombiBoilerKw = baths > 1 ? 35 : 28;

    return {
      heatingLoad: designHeatLoss.toFixed(1),
      recommendedBoilerSize: recommendedCombiBoilerKw,
      btuEquivalent: Math.ceil(designHeatLoss * 3412.14)
    };
  };

  const calculateCommercialHeating = () => {
    const { heatLoad, pipeSize, gasRunLength } = commercialHeatingCalc;

    // Roughly 1 kW load demands 0.105 m³/h of natural gas
    const gasVolumeFlow = heatLoad * 0.105;

    let lossCoefficient = 0.08; // default 35mm copper resistance
    if (pipeSize === '22') lossCoefficient = 0.52;
    if (pipeSize === '28') lossCoefficient = 0.22;
    if (pipeSize === '54') lossCoefficient = 0.015;

    // Simple quadratic pressure loss estimate across given run length
    const totalMbarDrop = lossCoefficient * (gasVolumeFlow / 10) * gasRunLength;
    const isSafe = totalMbarDrop <= 1.0; // Gas regulations target <= 1 mbar installation drop

    // Ventilation free area: standard guidelines suggest ~4.5 cm² free area per kW of rated plant output
    const ventilationRequiredArea = heatLoad * 4.5;

    return {
      estimatedGasFlow: gasVolumeFlow.toFixed(2),
      estimatedPressureDrop: totalMbarDrop.toFixed(2),
      isSafe,
      ventilationRequired: Math.ceil(ventilationRequiredArea)
    };
  };

  const applyCalcToQuote = () => {
    if (calcType === 'Builder') {
      const res = calculateBuilderBricks();
      const brickCatalog = catalogs.Builder.find(x => x.id === 'b1') || { name: 'Facing Bricks (Pack of 400)', cost: 320.0 };
      const cementCatalog = catalogs.Builder.find(x => x.id === 'b2') || { name: 'Cement Portland (25kg Bag)', cost: 7.2 };
      const sandCatalog = catalogs.Builder.find(x => x.id === 'b3') || { name: 'Building Sand Bulk Bag', cost: 65.0 };

      const newItems = [
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${brickCatalog.name} (Qty for ${res.totalArea}m²)`,
          category: 'Materials',
          cost: brickCatalog.cost,
          quantity: Math.ceil(res.bricks / 400) || 1,
          unit: 'pack',
          waste: 0,
          markup: 15
        },
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${cementCatalog.name}`,
          category: 'Materials',
          cost: cementCatalog.cost,
          quantity: res.cement || 1,
          unit: 'bag',
          waste: 0,
          markup: 10
        },
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${sandCatalog.name}`,
          category: 'Materials',
          cost: sandCatalog.cost,
          quantity: res.sand || 1,
          unit: 'bulk-bag',
          waste: 0,
          markup: 10
        }
      ];
      setQuoteItems([...quoteItems, ...newItems]);
    } else if (calcType === 'Landscaper') {
      const res = calculatePaving();
      const slabCatalog = catalogs.Landscaper.find(x => x.id === 'l1') || { name: 'Porcelain Slabs', cost: 42.0 };
      const subbaseCatalog = catalogs.Landscaper.find(x => x.id === 'l2') || { name: 'MOT Type 1 Sub-Base', cost: 55.0 };
      const sandCatalog = catalogs.Landscaper.find(x => x.id === 'l3') || { name: 'Sharp Sand', cost: 60.0 };

      const newItems = [
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${slabCatalog.name} (Calculated ${res.area}m²)`,
          category: 'Materials',
          cost: slabCatalog.cost,
          quantity: Math.ceil(res.slabs) || 1,
          unit: 'm²',
          waste: 0,
          markup: 15
        },
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${subbaseCatalog.name}`,
          category: 'Materials',
          cost: subbaseCatalog.cost,
          quantity: res.subbase || 1,
          unit: 'bulk-bag',
          waste: 0,
          markup: 10
        },
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${sandCatalog.name}`,
          category: 'Materials',
          cost: sandCatalog.cost,
          quantity: res.sand || 1,
          unit: 'bulk-bag',
          waste: 0,
          markup: 10
        }
      ];
      setQuoteItems([...quoteItems, ...newItems]);
    } else if (calcType === 'Plumber') {
      const res = calculatePlumbingBtu();
      const radCatalog = catalogs.Plumber.find(x => x.id === 'p5') || { name: 'Double Panel Radiator', cost: 68.0 };
      const valCatalog = catalogs.Plumber.find(x => x.id === 'p4') || { name: 'Thermostatic Radiator Valve', cost: 14.0 };

      const newItems = [
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${radCatalog.name} (${res.btu} BTU heating estimation)`,
          category: 'Materials',
          cost: radCatalog.cost,
          quantity: Math.ceil(res.watts / 1200) || 1,
          unit: 'pcs',
          waste: 0,
          markup: 15
        },
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${valCatalog.name}`,
          category: 'Materials',
          cost: valCatalog.cost,
          quantity: (Math.ceil(res.watts / 1200) || 1) * 2,
          unit: 'pcs',
          waste: 0,
          markup: 10
        }
      ];
      setQuoteItems([...quoteItems, ...newItems]);
    } else if (calcType === 'Electrician') {
      const res = calculateElectricalCable();
      const cableChoice = elecCalc.csa === '1.5' ? 'e2' : 'e1';
      const cableCatalog = catalogs.Electrician.find(x => x.id === cableChoice) || { name: 'Twin & Earth Cable', cost: 75.0 };

      const newItems = [
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${cableCatalog.name} (${res.voltageDrop}V drop calculated)`,
          category: 'Materials',
          cost: cableCatalog.cost,
          quantity: Math.ceil(elecCalc.length / 100) || 1,
          unit: 'drum',
          waste: 0,
          markup: 15
        }
      ];
      setQuoteItems([...quoteItems, ...newItems]);
    } else if (calcType === 'Heating (Domestic)') {
      const res = calculateDomesticHeating();
      const domesticCatalog = catalogs['Heating (Domestic)'].find(x => x.id === 'hd1') || { name: 'Domestic Combi Boiler 35kW', cost: 1100.0 };
      const filterCatalog = catalogs['Heating (Domestic)'].find(x => x.id === 'hd4') || { name: 'System Filter & Chemical Pack', cost: 85.0 };
      const certCatalog = catalogs['Heating (Domestic)'].find(x => x.id === 'hd5') || { name: 'Domestic Gas Safety Certificate (CP12)', cost: 75.0 };

      const newItems = [
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${domesticCatalog.name} (Calculated capacity suitable for up to ${res.heatingLoad}kW Peak)`,
          category: 'Materials',
          cost: domesticCatalog.cost,
          quantity: 1,
          unit: 'pcs',
          waste: 0,
          markup: 10
        },
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${filterCatalog.name}`,
          category: 'Materials',
          cost: filterCatalog.cost,
          quantity: 1,
          unit: 'pcs',
          waste: 0,
          markup: 10
        },
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${certCatalog.name}`,
          category: 'Materials',
          cost: certCatalog.cost,
          quantity: 1,
          unit: 'pcs',
          waste: 0,
          markup: 0
        }
      ];
      setQuoteItems([...quoteItems, ...newItems]);
    } else if (calcType === 'Heating (Commercial)') {
      const res = calculateCommercialHeating();
      const boilerCatalog = catalogs['Heating (Commercial)'].find(x => x.id === 'hc1') || { name: 'Commercial Condensing Boiler 75kW', cost: 3800.0 };
      const interlockCatalog = catalogs['Heating (Commercial)'].find(x => x.id === 'hc2') || { name: 'Gas Interlock Controller & Sensor Panel', cost: 650.0 };
      const cp15Catalog = catalogs['Heating (Commercial)'].find(x => x.id === 'hc5') || { name: 'Commercial Gas Safety Inspection (CP15)', cost: 350.0 };

      // Determine required number of boilers based on commercial heat load
      const boilersNeeded = Math.ceil(commercialHeatingCalc.heatLoad / 75) || 1;

      const newItems = [
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${boilerCatalog.name} (Cascade layout total boiler demand for ${commercialHeatingCalc.heatLoad}kW)`,
          category: 'Materials',
          cost: boilerCatalog.cost,
          quantity: boilersNeeded,
          unit: 'pcs',
          waste: 0,
          markup: 12
        },
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${interlockCatalog.name} (Requires ventilation free area of ${res.ventilationRequired}cm²)`,
          category: 'Materials',
          cost: interlockCatalog.cost,
          quantity: 1,
          unit: 'pcs',
          waste: 0,
          markup: 15
        },
        {
          id: Math.random().toString(36).substr(2, 9),
          name: `${cp15Catalog.name}`,
          category: 'Materials',
          cost: cp15Catalog.cost,
          quantity: 1,
          unit: 'pcs',
          waste: 0,
          markup: 0
        }
      ];
      setQuoteItems([...quoteItems, ...newItems]);
    }

    if (window.confetti) {
      window.confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
    }
  };

  const submitClient = (e) => {
    e.preventDefault();
    if (!newClient.name) return;

    if (editingClientId) {
      const updatedClients = clients.map(client =>
        client.id === editingClientId
          ? { ...client, ...newClient }
          : client
      );

      setClients(updatedClients);
      const updatedSelected = updatedClients.find(client => client.id === editingClientId);
      if (updatedSelected) {
        setSelectedClient(updatedSelected);
      }
      closeClientModal();
      return;
    }

    const id = 'c' + (clients.length + 1);
    const added = { ...newClient, id };
    setClients([...clients, added]);
    setSelectedClient(added);
    closeClientModal();
  };

  const removeClient = (clientId) => {
    const clientToRemove = clients.find(client => client.id === clientId);
    if (!clientToRemove) return;

    const confirmed = window.confirm(`Remove ${clientToRemove.name} from the client directory?`);
    if (!confirmed) return;

    const remainingClients = clients.filter(client => client.id !== clientId);
    setClients(remainingClients);

    if (selectedClient?.id === clientId) {
      setSelectedClient(remainingClients[0] || null);
    }

    if (editingClientId === clientId) {
      closeClientModal();
    }
  };

  const saveCurrentQuote = () => {
    setSavingQuote(true);
    setTimeout(() => {
      const generatedId = 'QT-' + (1000 + quotes.length + 1);

      const newQuoteObj = {
        id: generatedId,
        client: selectedClient,
        title: quoteTitle || 'General Estimate',
        trade: quoteTrade,
        date: new Date().toISOString().split('T')[0],
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        items: quoteItems,
        taxRate: taxRate,
        discount: discountValue,
        status: 'Pending',
        notes: quoteNotes
      };

      setQuotes([newQuoteObj, ...quotes]);
      setSavingQuote(false);
      setActiveTab('dashboard');

      if (window.confetti) {
        window.confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      }
    }, 800);
  };

  // Stat calculations
  const totalQuotedValue = quotes.reduce((acc, q) => acc + getSummary(q.items).grandTotal, 0);
  const totalApprovedValue = quotes
    .filter(q => q.status === 'Approved')
    .reduce((acc, q) => acc + getSummary(q.items).grandTotal, 0);
  const pendingCount = quotes.filter(q => q.status === 'Pending').length;
  const acceptedCount = quotes.filter(q => q.status === 'Approved').length;

  const filteredQuotes = quotes.filter(q => {
    const matchSearch = q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.client.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'All' || q.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const renderDashboard = () => (
    <div className="space-y-6 animate-fadeIn">
      {/* Welcome Board */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-8">
          <Briefcase size={320} />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="bg-amber-500/20 text-amber-300 text-xs font-semibold tracking-wider px-3 py-1 rounded-full uppercase border border-amber-500/30">
              {profile.businessName}
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight mt-2 text-white">Welcome Back, {profile.ownerName}</h1>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              Quickly draft dynamic estimates, utilize integrated calculators (including multi-capacity heating sizing), customize company information in real time, and download formal print PDFs.
            </p>
          </div>

          <button
            onClick={() => {
              setQuoteItems([]);
              setQuoteTitle('');
              setDiscountValue(0);
              setActiveTab('builder');
            }}
            className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-5 py-3 rounded-xl transition duration-250 flex items-center shadow-lg hover:shadow-amber-500/20"
          >
            <Plus className="mr-2" size={20} /> Start Empty Quote
          </button>
        </div>
      </div>

      {/* Grid Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Total Value Quoted</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">£{totalQuotedValue.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <span className="text-xs text-indigo-600 font-semibold mt-1 inline-block flex items-center gap-1">
              <TrendingUp size={12} /> {quotes.length} Pipelines
            </span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <FileSpreadsheet size={24} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Approved Pipeline</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">£{totalApprovedValue.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block flex items-center gap-1">
              <CheckCircle size={12} /> {acceptedCount} Win conversions
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle size={24} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Awaiting Decision</p>
            <h3 className="text-2xl font-black text-amber-600 mt-1">{pendingCount} Pending</h3>
            <span className="text-xs text-amber-600 font-semibold mt-1 inline-block flex items-center gap-1">
              <Clock size={12} /> Live tracking status
            </span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock size={24} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Active Customers</p>
            <h3 className="text-2xl font-black text-slate-800 mt-1">{clients.length} Clients</h3>
            <span className="text-xs text-indigo-500 font-semibold mt-1 inline-block flex items-center gap-1">
              <Users size={12} /> Direct directories
            </span>
          </div>
          <div className="p-3 bg-slate-50 text-slate-600 rounded-xl">
            <Users size={24} />
          </div>
        </div>
      </div>

      {/* Main Hub Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Stored Estimations</h2>
              <p className="text-slate-500 text-xs">Search, filter, check statuses and download PDF layouts.</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-grow sm:flex-grow-0">
                <input
                  type="text"
                  placeholder="Search clients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 w-full text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs border border-slate-200 py-1.5 px-2 rounded-lg focus:ring-1 focus:ring-indigo-500"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-2">ID</th>
                  <th className="py-3 px-2">Client Details</th>
                  <th className="py-3 px-2">Scope of Works</th>
                  <th className="py-3 px-2">Value</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredQuotes.length > 0 ? (
                  filteredQuotes.map((q) => {
                    const sum = getSummary(q.items);
                    return (
                      <tr key={q.id} className="hover:bg-slate-50/50 transition">
                        <td className="py-3 px-2 font-mono text-indigo-600 font-bold">{q.id}</td>
                        <td className="py-3 px-2">
                          <div className="font-semibold text-slate-900">{q.client.name}</div>
                          <div className="text-[10px] text-slate-400">{q.client.company || 'Private Address'}</div>
                        </td>
                        <td className="py-3 px-2">
                          <div className="font-medium text-slate-700">{q.title}</div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span> {q.trade}
                          </div>
                        </td>
                        <td className="py-3 px-2 font-bold text-slate-900">
                          £{sum.grandTotal.toFixed(2)}
                        </td>
                        <td className="py-3 px-2">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${q.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                            }`}>
                            {q.status}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => {
                                setQuoteTitle(q.title);
                                setQuoteTrade(q.trade);
                                setSelectedClient(q.client);
                                setQuoteItems(q.items);
                                setTaxRate(q.taxRate);
                                setDiscountValue(q.discount);
                                setQuoteNotes(q.notes);
                                setActiveTab('builder');
                              }}
                              className="p-1 hover:bg-slate-100 rounded text-slate-600 transition"
                              title="Edit Quote"
                            >
                              <FileText size={14} />
                            </button>
                            <button
                              onClick={() => {
                                setQuotes(quotes.filter(item => item.id !== q.id));
                              }}
                              className="p-1 hover:bg-red-50 rounded text-red-500 transition"
                              title="Delete Quote"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No matching estimates found. Use "Start Empty Quote" to create one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Blueprint Presets Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 mb-1">Trade Blueprints</h3>
            <p className="text-slate-500 text-xs mb-4">Click any template blueprint to load structured configurations into your builder workspace.</p>

            <div className="space-y-3">
              {TRADE_TEMPLATES.map((temp) => (
                <div
                  key={temp.id}
                  onClick={() => applyTemplate(temp)}
                  className="p-3 border border-slate-100 hover:border-indigo-100 rounded-xl hover:bg-indigo-50/25 cursor-pointer transition flex items-start gap-3"
                >
                  <div className={`p-2 rounded-lg ${temp.trade.includes('Heating') ? 'bg-red-50 text-red-700' :
                    temp.trade === 'Electrician' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'
                    }`}>
                    <Layers size={16} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-slate-800">{temp.name}</h4>
                      <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{temp.trade}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{temp.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCalculatorPanel = () => {
    return (
      <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-2xl p-5 shadow-inner mb-6">
        <div className="flex flex-col xl:flex-row justify-between xl:items-center border-b border-indigo-800/60 pb-3 mb-4 gap-3">
          <div className="flex items-center gap-2">
            <Calculator className="text-amber-400" size={20} />
            <div>
              <h4 className="text-sm font-bold">Materials Specs & Sizing Tool</h4>
              <p className="text-[10px] text-indigo-200">Select standard parameters below to size and inject hardware into items lists.</p>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-indigo-950/80 rounded-lg p-0.5 border border-indigo-800 flex-wrap">
            {['Electrician', 'Plumber', 'Builder', 'Landscaper', 'Heating (Domestic)', 'Heating (Commercial)'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setCalcType(t)}
                className={`text-[10px] px-2 py-1 rounded-md font-semibold transition ${calcType === t ? 'bg-indigo-600 text-white shadow' : 'text-indigo-300 hover:text-white'
                  }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {calcType === 'Builder' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Wall Length (m)</label>
              <input
                type="number"
                value={builderCalc.length}
                onChange={(e) => setBuilderCalc({ ...builderCalc, length: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Wall Height (m)</label>
              <input
                type="number"
                value={builderCalc.height}
                onChange={(e) => setBuilderCalc({ ...builderCalc, height: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Skins Layout</label>
              <select
                value={builderCalc.skin}
                onChange={(e) => setBuilderCalc({ ...builderCalc, skin: e.target.value })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white animate-fadeIn"
              >
                <option value="single">Single Skin (4.5")</option>
                <option value="double">Double Skin (9" Solid)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Waste Factor %</label>
              <input
                type="number"
                value={builderCalc.waste}
                onChange={(e) => setBuilderCalc({ ...builderCalc, waste: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>

            <div className="md:col-span-4 bg-indigo-950/60 p-3 rounded-xl border border-indigo-800/40 flex flex-wrap justify-between items-center mt-2 gap-3">
              <div className="flex gap-4">
                <div>
                  <div className="text-[10px] text-indigo-300">Bricks Needed</div>
                  <div className="text-sm font-bold text-amber-300">{calculateBuilderBricks().bricks} units</div>
                </div>
                <div>
                  <div className="text-[10px] text-indigo-300">Cement Bags</div>
                  <div className="text-sm font-bold text-amber-300">{calculateBuilderBricks().cement} bags</div>
                </div>
                <div>
                  <div className="text-[10px] text-indigo-300">Building Sand</div>
                  <div className="text-sm font-bold text-amber-300">{calculateBuilderBricks().sand} bulk bag</div>
                </div>
              </div>
              <button
                type="button"
                onClick={applyCalcToQuote}
                className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-3 py-1.5 rounded-lg text-xs transition"
              >
                Apply to Quote
              </button>
            </div>
          </div>
        )}

        {calcType === 'Landscaper' && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Patio Length (m)</label>
              <input
                type="number"
                value={pavingCalc.length}
                onChange={(e) => setPavingCalc({ ...pavingCalc, length: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Patio Width (m)</label>
              <input
                type="number"
                value={pavingCalc.width}
                onChange={(e) => setPavingCalc({ ...pavingCalc, width: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Sub-base (mm)</label>
              <input
                type="number"
                value={pavingCalc.depth}
                onChange={(e) => setPavingCalc({ ...pavingCalc, depth: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Slab Size</label>
              <select
                value={pavingCalc.slabSize}
                onChange={(e) => setPavingCalc({ ...pavingCalc, slabSize: e.target.value })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white animate-fadeIn"
              >
                <option value="600x600">600x600 mm</option>
                <option value="450x450">450x450 mm</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Waste %</label>
              <input
                type="number"
                value={pavingCalc.waste}
                onChange={(e) => setPavingCalc({ ...pavingCalc, waste: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>

            <div className="md:col-span-5 bg-indigo-950/60 p-3 rounded-xl border border-indigo-800/40 flex flex-wrap justify-between items-center mt-2 gap-3">
              <div className="flex gap-4">
                <div>
                  <div className="text-[10px] text-indigo-300">Slabs needed</div>
                  <div className="text-sm font-bold text-amber-300">{calculatePaving().slabs} units</div>
                </div>
                <div>
                  <div className="text-[10px] text-indigo-300">Subbase Tonnage</div>
                  <div className="text-sm font-bold text-amber-300">{calculatePaving().subbase} Bags</div>
                </div>
                <div>
                  <div className="text-[10px] text-indigo-300">Sharp Sand</div>
                  <div className="text-sm font-bold text-amber-300">{calculatePaving().sand} Bags</div>
                </div>
              </div>
              <button
                type="button"
                onClick={applyCalcToQuote}
                className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-3 py-1.5 rounded-lg text-xs transition"
              >
                Apply to Quote
              </button>
            </div>
          </div>
        )}

        {calcType === 'Plumber' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Room Length (m)</label>
              <input
                type="number"
                value={plumberCalc.length}
                onChange={(e) => setPlumberCalc({ ...plumberCalc, length: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Room Width (m)</label>
              <input
                type="number"
                value={plumberCalc.width}
                onChange={(e) => setPlumberCalc({ ...plumberCalc, width: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Ceiling Height (m)</label>
              <input
                type="number"
                value={plumberCalc.height}
                onChange={(e) => setPlumberCalc({ ...plumberCalc, height: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Room Type</label>
              <select
                value={plumberCalc.type}
                onChange={(e) => setPlumberCalc({ ...plumberCalc, type: e.target.value })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white animate-fadeIn"
              >
                <option value="living">Living Room (Comfort)</option>
                <option value="bedroom">Bedroom</option>
                <option value="bathroom">Bathroom</option>
              </select>
            </div>

            <div className="md:col-span-4 bg-indigo-950/60 p-3 rounded-xl border border-indigo-800/40 flex flex-wrap justify-between items-center mt-2 gap-3">
              <div className="flex gap-4">
                <div>
                  <div className="text-[10px] text-indigo-300">Required Load</div>
                  <div className="text-sm font-bold text-amber-300">{calculatePlumbingBtu().watts} Watts</div>
                </div>
                <div>
                  <div className="text-[10px] text-indigo-300">BTU Value</div>
                  <div className="text-sm font-bold text-amber-300">{calculatePlumbingBtu().btu} BTU/hr</div>
                </div>
              </div>
              <button
                type="button"
                onClick={applyCalcToQuote}
                className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-3 py-1.5 rounded-lg text-xs transition"
              >
                Apply to Quote
              </button>
            </div>
          </div>
        )}

        {calcType === 'Electrician' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Design Amps</label>
              <input
                type="number"
                value={elecCalc.amps}
                onChange={(e) => setElecCalc({ ...elecCalc, amps: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Run Length (m)</label>
              <input
                type="number"
                value={elecCalc.length}
                onChange={(e) => setElecCalc({ ...elecCalc, length: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Cable Size (CSA)</label>
              <select
                value={elecCalc.csa}
                onChange={(e) => setElecCalc({ ...elecCalc, csa: e.target.value })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white animate-fadeIn"
              >
                <option value="1.5">1.5 mm²</option>
                <option value="2.5">2.5 mm²</option>
                <option value="6.0">6.0 mm²</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Regulation Limit</label>
              <select
                value={elecCalc.type}
                onChange={(e) => setElecCalc({ ...elecCalc, type: e.target.value })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white animate-fadeIn"
              >
                <option value="lighting">Lighting Circuits (3%)</option>
                <option value="power">Power Circuits (5%)</option>
              </select>
            </div>

            <div className="md:col-span-4 bg-indigo-950/60 p-3 rounded-xl border border-indigo-800/40 flex flex-wrap justify-between items-center mt-2 gap-3">
              <div className="flex gap-4">
                <div>
                  <div className="text-[10px] text-indigo-300">Voltage Drop</div>
                  <div className="text-sm font-bold text-amber-300">{calculateElectricalCable().voltageDrop} V</div>
                </div>
                <div>
                  <div className="text-[10px] text-indigo-300">Regs Check</div>
                  <div className={`text-xs font-bold px-2 py-0.5 rounded ${calculateElectricalCable().isSafe ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                    }`}>
                    {calculateElectricalCable().isSafe ? 'Compliant ✓' : 'Fails Limit ✗'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={applyCalcToQuote}
                className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-3 py-1.5 rounded-lg text-xs transition"
              >
                Apply to Quote
              </button>
            </div>
          </div>
        )}

        {calcType === 'Heating (Domestic)' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Total Property Floor Area (m²)</label>
              <input
                type="number"
                value={domesticHeatingCalc.propertyArea}
                onChange={(e) => setDomesticHeatingCalc({ ...domesticHeatingCalc, propertyArea: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Property Insulation Quality</label>
              <select
                value={domesticHeatingCalc.insulation}
                onChange={(e) => setDomesticHeatingCalc({ ...domesticHeatingCalc, insulation: e.target.value })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              >
                <option value="poor">Poor (Single Glazing, No Cavity Fill)</option>
                <option value="medium">Medium (Standard Double Glazed, Lofts)</option>
                <option value="excellent">Excellent (Passive / New-Build Standard)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Active Bathrooms (Peak HW Sizing)</label>
              <input
                type="number"
                value={domesticHeatingCalc.baths}
                onChange={(e) => setDomesticHeatingCalc({ ...domesticHeatingCalc, baths: parseInt(e.target.value) || 1 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>

            <div className="md:col-span-3 bg-indigo-950/60 p-3 rounded-xl border border-indigo-800/40 flex flex-wrap justify-between items-center mt-2 gap-3">
              <div className="flex gap-4">
                <div>
                  <div className="text-[10px] text-indigo-300">Calculated Heat Loss</div>
                  <div className="text-sm font-bold text-amber-300">{calculateDomesticHeating().heatingLoad} kW ({calculateDomesticHeating().btuEquivalent} BTU)</div>
                </div>
                <div>
                  <div className="text-[10px] text-indigo-300">Recommended Combi</div>
                  <div className="text-sm font-bold text-amber-300">{calculateDomesticHeating().recommendedBoilerSize} kW Peak</div>
                </div>
              </div>
              <button
                type="button"
                onClick={applyCalcToQuote}
                className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-3 py-1.5 rounded-lg text-xs transition"
              >
                Apply to Quote
              </button>
            </div>
          </div>
        )}

        {calcType === 'Heating (Commercial)' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Total System Plant Heat Load (kW)</label>
              <input
                type="number"
                value={commercialHeatingCalc.heatLoad}
                onChange={(e) => setCommercialHeatingCalc({ ...commercialHeatingCalc, heatLoad: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Primary Gas Pipe Gauge (mm)</label>
              <select
                value={commercialHeatingCalc.pipeSize}
                onChange={(e) => setCommercialHeatingCalc({ ...commercialHeatingCalc, pipeSize: e.target.value })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              >
                <option value="22">22mm Copper Line</option>
                <option value="28">28mm Copper Line</option>
                <option value="35">35mm Copper Line</option>
                <option value="54">54mm Copper Line</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-indigo-300">Gas Pipe run length (m)</label>
              <input
                type="number"
                value={commercialHeatingCalc.gasRunLength}
                onChange={(e) => setCommercialHeatingCalc({ ...commercialHeatingCalc, gasRunLength: parseFloat(e.target.value) || 0 })}
                className="w-full bg-indigo-950/50 border border-indigo-700 rounded-lg px-2 py-1 text-xs text-white"
              />
            </div>

            <div className="md:col-span-3 bg-indigo-950/60 p-3 rounded-xl border border-indigo-800/40 flex flex-wrap justify-between items-center mt-2 gap-3">
              <div className="flex gap-4">
                <div>
                  <div className="text-[10px] text-indigo-300">Est. Gas flow</div>
                  <div className="text-sm font-bold text-amber-300">{calculateCommercialHeating().estimatedGasFlow} m³/h</div>
                </div>
                <div>
                  <div className="text-[10px] text-indigo-300">Est. mbar drop</div>
                  <div className={`text-xs font-bold px-2 py-0.5 rounded ${calculateCommercialHeating().isSafe ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                    }`}>
                    {calculateCommercialHeating().estimatedPressureDrop} mbar ({calculateCommercialHeating().isSafe ? 'Pass' : 'Limit fail'})
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-indigo-300">Min Ventilation</div>
                  <div className="text-sm font-bold text-amber-300">{calculateCommercialHeating().ventilationRequired} cm² free area</div>
                </div>
              </div>
              <button
                type="button"
                onClick={applyCalcToQuote}
                className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-3 py-1.5 rounded-lg text-xs transition"
              >
                Apply to Quote
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const triggerPdfDownload = () => {
    const element = document.getElementById('quote-pdf-template');
    if (!element) return;

    const opt = {
      margin: [10, 10, 10, 10],
      filename: `Estimate_${quoteTitle.toUpperCase().replace(/\s+/g, '_') || 'TRADE'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    window.html2pdf().from(element).set(opt).save();
  };

  const renderQuoteBuilder = () => {
    const summary = getSummary();
    const tradeDefaultCatalog = catalogs[quoteTrade] || [];

    return (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fadeIn">

        <div className="xl:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-black text-slate-900">Configure General Parameters</h2>
              <button
                type="button"
                onClick={() => {
                  setQuoteTitle('');
                  setQuoteItems([]);
                  setDiscountValue(0);
                }}
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-lg flex items-center gap-1 transition font-bold"
              >
                <RefreshCw size={12} /> Clear Current List
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Sector Industry</label>
                <select
                  value={quoteTrade}
                  onChange={(e) => handleTradeChange(e.target.value)}
                  className="w-full border border-slate-200 p-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50 font-semibold text-slate-800"
                >
                  <option value="Electrician">⚡ Electrician</option>
                  <option value="Plumber">💧 Plumber</option>
                  <option value="Builder">🏗️ Builder</option>
                  <option value="Landscaper">🌳 Landscaper</option>
                  <option value="Heating (Domestic)">🔥 Heating (Domestic)</option>
                  <option value="Heating (Commercial)">🏭 Heating (Commercial)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Estimate Title / Scope</label>
                <input
                  type="text"
                  value={quoteTitle}
                  onChange={(e) => setQuoteTitle(e.target.value)}
                  className="w-full border border-slate-200 p-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="e.g., Installation of Boiler & Pipework"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-bold text-slate-700">Client Profile</label>
                  <button
                    type="button"
                    onClick={() => setIsClientModalOpen(true)}
                    className="text-indigo-600 hover:text-indigo-800 text-[10px] font-bold flex items-center gap-0.5"
                  >
                    <UserPlus size={10} /> Add Client
                  </button>
                </div>
                <select
                  value={selectedClient ? selectedClient.id : ''}
                  onChange={(e) => {
                    const cl = clients.find(c => c.id === e.target.value);
                    if (cl) setSelectedClient(cl);
                  }}
                  className="w-full border border-slate-200 p-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50"
                >
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Standard VAT Rate %</label>
                <input
                  type="number"
                  value={taxRate}
                  onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                  className="w-full border border-slate-200 p-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="mb-4">
            <button
              type="button"
              onClick={() => setShowSizingTool(prev => !prev)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold px-3 py-2 rounded-xl transition"
            >
              {showSizingTool ? 'Hide' : 'Show'} Materials Specs & Sizing Tool
            </button>
          </div>

          {/* Sizing Calc Widget */}
          {showSizingTool && renderCalculatorPanel()}

          {/* Items Container */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Line Items & Materials</h3>
                <p className="text-slate-500 text-[10px]">Add specific products or labor elements directly to the workspace.</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => addQuoteItem()}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-[10px] font-bold py-1.5 px-3 rounded-lg flex items-center gap-1 transition"
                >
                  <Plus size={12} /> Add Custom Item
                </button>
              </div>
            </div>

            {/* Catalog Adders */}
            <div className="mb-4 bg-slate-50 p-2 rounded-xl">
              <label className="block text-[10px] font-bold text-slate-500 uppercase px-2 mb-2">Quick Catalog Add:</label>
              <select
                value=""
                onChange={(e) => {
                  const selected = tradeDefaultCatalog.find((item) => item.id === e.target.value);
                  if (selected) {
                    addQuoteItem(selected);
                  }
                  e.target.value = '';
                }}
                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-xs text-slate-700"
              >
                <option value="">Select an item to add...</option>
                {tradeDefaultCatalog.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} (£{item.cost})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              {quoteItems.length > 0 ? (
                quoteItems.map((item) => (
                  <div key={item.id} className="p-4 border border-slate-100 rounded-xl hover:shadow-sm transition bg-slate-50/50 space-y-3 relative animate-fadeIn">
                    <button
                      type="button"
                      onClick={() => removeQuoteItem(item.id)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-red-500 transition"
                    >
                      <Trash2 size={14} />
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                      <div className="md:col-span-5">
                        <label className="block text-[9px] uppercase font-bold text-slate-400">Description</label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => updateQuoteItem(item.id, 'name', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs text-slate-800"
                        />
                      </div>

                      <div className="md:col-span-3">
                        <label className="block text-[9px] uppercase font-bold text-slate-400">Category</label>
                        <select
                          value={item.category}
                          onChange={(e) => updateQuoteItem(item.id, 'category', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs text-slate-800"
                        >
                          <option value="Materials">Materials</option>
                          <option value="Labor">Labor Service</option>
                          <option value="Subcontract">Subcontract</option>
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[9px] uppercase font-bold text-slate-400">Price (£)</label>
                        <input
                          type="number"
                          value={item.cost}
                          onChange={(e) => updateQuoteItem(item.id, 'cost', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs text-slate-800"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[9px] uppercase font-bold text-slate-400">Qty / Unit</label>
                        <div className="flex gap-1">
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateQuoteItem(item.id, 'quantity', e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs text-slate-800 text-center"
                          />
                          <input
                            type="text"
                            value={item.unit || 'pcs'}
                            onChange={(e) => updateQuoteItem(item.id, 'unit', e.target.value)}
                            className="w-12 bg-white border border-slate-200 rounded-lg p-1.5 text-xs text-slate-500 text-center"
                            placeholder="pcs"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 border-t border-slate-100/60 pt-2">
                      <div>
                        <label className="block text-[9px] text-slate-400 font-semibold flex items-center gap-1">
                          <Scissors size={10} /> Waste Allowance %
                        </label>
                        <input
                          type="number"
                          value={item.waste}
                          onChange={(e) => updateQuoteItem(item.id, 'waste', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1 text-xs text-slate-700 mt-0.5"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-400 font-semibold flex items-center gap-1">
                          <Percent size={10} /> Margin Markup %
                        </label>
                        <input
                          type="number"
                          value={item.markup}
                          onChange={(e) => updateQuoteItem(item.id, 'markup', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1 text-xs text-slate-700 mt-0.5"
                        />
                      </div>

                      <div className="col-span-2 flex justify-end items-end text-right">
                        <div>
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">Gross Total:</span>
                          <div className="text-sm font-extrabold text-slate-900 mt-0.5">£{calculateLineTotal(item).toFixed(2)}</div>
                        </div>
                      </div>
                    </div>

                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                  Estimate workspace is empty. Click "+ Add Custom Item" or import preset materials to begin.
                </div>
              )}
            </div>
          </div>

          {/* Adjustments */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Taxes & Discounts Adjustments</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Fixed Discount (£)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                    className="w-full border border-slate-200 pl-7 pr-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="0.00"
                  />
                  <span className="absolute left-3 top-2.5 text-xs text-slate-400">£</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Custom Conditions & Notes</label>
                <textarea
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  className="w-full border border-slate-200 p-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 h-10"
                ></textarea>
              </div>
            </div>
          </div>

        </div>

        {/* Right Preview Panel */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-slate-900 text-white rounded-t-2xl p-4 flex justify-between items-center sticky top-4 z-10">
            <div>
              <h3 className="text-xs font-bold tracking-wider uppercase text-slate-400">Formal Preview Letterhead</h3>
              <p className="text-[10px] text-indigo-200">Changes update standard fields instantly</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={triggerPdfDownload}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
              >
                <Download size={12} /> Save PDF
              </button>
              <button
                type="button"
                onClick={saveCurrentQuote}
                disabled={savingQuote}
                className="bg-amber-500 hover:bg-amber-600 disabled:bg-slate-700 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition"
              >
                {savingQuote ? <RefreshCw className="animate-spin" size={12} /> : <CheckCircle size={12} />}
                {savingQuote ? 'Saving...' : 'Register'}
              </button>
            </div>
          </div>

          <div className="border border-slate-200 rounded-b-2xl shadow-lg bg-white overflow-hidden p-6 max-h-[85vh] overflow-y-auto">
            <div id="quote-pdf-template" className="bg-white p-2 font-sans text-xs text-slate-800 leading-normal">

              {/* Header Letterhead referencing updated Real-time Business details */}
              <div className="flex justify-between items-start border-b-2 border-indigo-600 pb-4">
                <div>
                  <h1 className="text-xl font-black text-indigo-900 tracking-tight">{profile.businessName}</h1>
                  <p className="text-[10px] text-slate-500 font-semibold mt-0.5">{profile.address}</p>
                  <p className="text-[10px] text-slate-400">Owner: {profile.ownerName} | Email: {profile.email}</p>
                  <p className="text-[10px] text-slate-400">Tel: {profile.phone}</p>
                </div>
                <div className="text-right">
                  <div className="inline-block bg-indigo-50 text-indigo-700 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider mb-2">
                    Commercial Estimate
                  </div>
                  <div className="text-[10px] text-slate-500">
                    <span className="font-bold">Date:</span> {new Date().toLocaleDateString('en-GB')}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    <span className="font-bold">Validity:</span> 30 Days
                  </div>
                </div>
              </div>

              {/* Addressed To */}
              <div className="grid grid-cols-2 gap-4 my-4 bg-slate-50 p-3 rounded-lg">
                <div>
                  <h4 className="font-bold text-slate-400 uppercase text-[9px]">Quotation For</h4>
                  <div className="font-bold text-slate-800 text-xs mt-1">{selectedClient?.name || 'Customer Name'}</div>
                  {selectedClient?.company && <div className="text-[10px] text-slate-600 font-medium">{selectedClient.company}</div>}
                  <div className="text-[10px] text-slate-500 mt-1">{selectedClient?.address || 'Billing address'}</div>
                  <div className="text-[10px] text-slate-500">{selectedClient?.phone || 'Phone'}</div>
                </div>
                <div>
                  <h4 className="font-bold text-slate-400 uppercase text-[9px]">Scope of Services</h4>
                  <div className="text-slate-800 font-semibold text-[11px] mt-1">{quoteTitle || 'Installation Works'}</div>
                  <div className="text-[10px] text-slate-500 mt-1 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span> Primary Trade: {quoteTrade}
                  </div>
                  <div className="text-[9px] text-indigo-600 font-semibold mt-2">VAT Number: {profile.vatNumber}</div>
                </div>
              </div>

              {/* Items list table */}
              <table className="w-full text-left border-collapse my-4">
                <thead>
                  <tr className="bg-indigo-900 text-white text-[10px] font-bold uppercase tracking-wider">
                    <th className="p-2 rounded-l">Item & Details</th>
                    <th className="p-2">Type</th>
                    <th className="p-2 text-right">Unit Price</th>
                    <th className="p-2 text-center">Qty</th>
                    <th className="p-2 text-right rounded-r">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  {quoteItems.length > 0 ? (
                    quoteItems.map((item, index) => (
                      <tr key={index} className="hover:bg-slate-50">
                        <td className="p-2">
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          {item.waste > 0 && <span className="text-[9px] text-amber-600 bg-amber-50 px-1 py-0.25 rounded font-medium">Incl. {item.waste}% Waste allowance</span>}
                        </td>
                        <td className="p-2 text-slate-500 font-medium">{item.category}</td>
                        <td className="p-2 text-right text-slate-600">£{item.cost.toFixed(2)}</td>
                        <td className="p-2 text-center font-semibold text-slate-700">{item.quantity} {item.unit || 'pcs'}</td>
                        <td className="p-2 text-right font-bold text-slate-900">£{calculateLineTotal(item).toFixed(2)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-slate-400 italic">No products added.</td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Totals */}
              <div className="grid grid-cols-12 gap-4 mt-6 pt-4 border-t border-slate-100">
                <div className="col-span-7">
                  <h4 className="font-bold text-slate-400 uppercase text-[9px]">Additional notes & conditions</h4>
                  <p className="text-[10px] text-slate-500 mt-1 leading-relaxed italic">"{quoteNotes}"</p>
                  <p className="text-[9px] text-slate-400 mt-2 font-bold uppercase">Terms: {profile.paymentTerms}</p>
                </div>

                <div className="col-span-5 space-y-1 bg-slate-50 p-3 rounded-lg">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Subtotal:</span>
                    <span className="font-semibold">£{summary.subtotal.toFixed(2)}</span>
                  </div>
                  {discountValue > 0 && (
                    <div className="flex justify-between text-[11px] text-rose-600 font-semibold">
                      <span>Discount:</span>
                      <span>- £{discountValue.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>VAT Standard ({taxRate}%):</span>
                    <span className="font-semibold">£{summary.taxValue.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-black text-slate-900 border-t border-slate-200/60 pt-2 text-[13px]">
                    <span className="text-indigo-900">Grand Total:</span>
                    <span className="text-indigo-950">£{summary.grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    );
  };

  const renderClients = () => {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="flex justify-between items-center bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-950">Clients Directory</h2>
            <p className="text-slate-500 text-xs">Direct customer records database linked to commercial estimates.</p>
          </div>
          <button
            type="button"
            onClick={() => openClientModal()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center transition shadow-md"
          >
            <Plus size={16} className="mr-1" /> Add New Profile
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clients.map(client => {
            const clientQuotes = quotes.filter(q => q.client.id === client.id);
            const clientTotalVal = clientQuotes.reduce((acc, q) => acc + getSummary(q.items).grandTotal, 0);

            return (
              <div key={client.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <div className="bg-indigo-50 text-indigo-700 p-3 rounded-xl">
                      <Users size={20} />
                    </div>
                    <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded">ID: {client.id}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 mt-4">{client.name}</h3>
                  {client.company && <p className="text-slate-500 text-xs font-semibold">{client.company}</p>}

                  <div className="space-y-2 mt-4 text-[11px] text-slate-600 border-t border-slate-50 pt-3">
                    <p className="flex items-center gap-1.5"><Mail size={12} className="text-slate-400" /> {client.email}</p>
                    <p className="flex items-center gap-1.5"><Phone size={12} className="text-slate-400" /> {client.phone}</p>
                    <p className="flex items-center gap-1.5"><MapPin size={12} className="text-slate-400" /> <span className="line-clamp-1">{client.address}</span></p>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-50 pt-4 flex justify-between items-center gap-2">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Estimates pipeline:</span>
                    <div className="text-sm font-black text-slate-800">£{clientTotalVal.toFixed(2)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openClientModal(client)}
                      className="text-xs font-semibold text-slate-600 hover:text-indigo-700"
                      title="Edit client"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeClient(client.id)}
                      className="text-xs font-semibold text-slate-400 hover:text-red-600"
                      title="Remove client"
                    >
                      <Trash2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedClient(client);
                        setQuoteItems([]);
                        setQuoteTitle('');
                        setActiveTab('builder');
                      }}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center"
                    >
                      Draft Quote <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderMaterialsCatalog = () => {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-950">Standard Sourcing Catalog</h2>
          <p className="text-slate-500 text-xs">Manage trade inventories and price sheets dynamically. Edit details below, or add custom materials referenced during estimation setup.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Object.entries(catalogs).map(([tradeName, list]) => (
            <div key={tradeName} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 animate-fadeIn">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-indigo-950 uppercase tracking-wider">{tradeName} Standards</h3>
                  <p className="text-[10px] text-slate-400">Values auto-fill when calculating items</p>
                </div>
                <button
                  type="button"
                  onClick={() => addCatalogItem(tradeName)}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-[10px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition"
                >
                  <PlusCircle size={12} /> Add Item
                </button>
              </div>

              <div className="space-y-3">
                {list.map((item) => (
                  <div key={item.id} className="p-3 bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-xl transition space-y-2 relative">
                    <button
                      type="button"
                      onClick={() => deleteCatalogItem(tradeName, item.id)}
                      className="absolute right-3 top-3 text-slate-300 hover:text-red-500 transition"
                      title="Remove from Catalog"
                    >
                      <Trash2 size={13} />
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2 pr-6">
                      <div className="md:col-span-7">
                        <label className="text-[8px] uppercase tracking-wider font-bold text-slate-400 block">Item Name</label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => updateCatalogItem(tradeName, item.id, 'name', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded px-1.5 py-0.5 text-xs text-slate-800"
                        />
                      </div>
                      <div className="md:col-span-5">
                        <label className="text-[8px] uppercase tracking-wider font-bold text-slate-400 block">Category</label>
                        <select
                          value={item.category}
                          onChange={(e) => updateCatalogItem(tradeName, item.id, 'category', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded px-1.5 py-0.5 text-xs text-slate-800"
                        >
                          <option value="Materials">Materials</option>
                          <option value="Labor">Labor</option>
                          <option value="Subcontract">Subcontract</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[8px] uppercase tracking-wider font-bold text-slate-400 block">Base Cost (£)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={item.cost}
                          onChange={(e) => updateCatalogItem(tradeName, item.id, 'cost', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded px-1.5 py-0.5 text-xs font-semibold text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="text-[8px] uppercase tracking-wider font-bold text-slate-400 block">Unit Type</label>
                        <input
                          type="text"
                          value={item.unit}
                          onChange={(e) => updateCatalogItem(tradeName, item.id, 'unit', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded px-1.5 py-0.5 text-xs text-slate-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                {list.length === 0 && (
                  <div className="text-center py-6 text-xs text-slate-400 italic">
                    Catalog is empty. Click "Add Item" to add resources.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSettings = () => {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-950">Company Profile Settings</h2>
          <p className="text-slate-500 text-xs">Customize your business credentials. Updates are dynamically compiled onto your PDF letterheads instantly.</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 max-w-2xl">
          <h3 className="text-sm font-bold text-slate-900 mb-4 pb-2 border-b border-slate-50">Business Identity & Contact Info</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="block text-slate-700 font-bold">Business / Trading Name</label>
              <input
                type="text"
                value={profile.businessName}
                onChange={(e) => setProfile({ ...profile, businessName: e.target.value })}
                className="w-full border border-slate-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-slate-700 font-bold">Primary Owner Name</label>
              <input
                type="text"
                value={profile.ownerName}
                onChange={(e) => setProfile({ ...profile, ownerName: e.target.value })}
                className="w-full border border-slate-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-slate-700 font-bold">Contact Email</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full border border-slate-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-slate-700 font-bold">Phone Number</label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full border border-slate-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="block text-slate-700 font-bold">Business Address</label>
              <input
                type="text"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                className="w-full border border-slate-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-slate-700 font-bold">VAT Registration Number</label>
              <input
                type="text"
                value={profile.vatNumber}
                onChange={(e) => setProfile({ ...profile, vatNumber: e.target.value })}
                className="w-full border border-slate-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="e.g. GB 123 4567 89"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-slate-700 font-bold">Standard Payment Terms</label>
              <input
                type="text"
                value={profile.paymentTerms}
                onChange={(e) => setProfile({ ...profile, paymentTerms: e.target.value })}
                className="w-full border border-slate-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setActiveTab('dashboard');
                if (window.confetti) {
                  window.confetti({ particleCount: 30, spread: 40 });
                }
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-md"
            >
              Save Profile
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row antialiased font-sans">

      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-950 text-slate-100 flex flex-col justify-between p-5 border-r border-slate-900 md:min-h-screen">
        <div>
          <div className="flex items-center gap-2 mb-8">
            <div className="bg-indigo-600 text-white p-2 rounded-xl">
              <Sparkles size={20} />
            </div>
            <div>
              <span className="text-xs font-bold tracking-widest text-indigo-400 uppercase">TradeFlow</span>
              <h2 className="text-sm font-black text-white leading-tight">Quote Suite PRO</h2>
            </div>
          </div>

          <nav className="space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
            >
              <Briefcase size={16} /> Dashboard Stats
            </button>

            <button
              type="button"
              onClick={() => {
                setQuoteItems([]);
                setQuoteTitle('');
                setDiscountValue(0);
                setActiveTab('builder');
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition ${activeTab === 'builder' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
            >
              <Calculator size={16} /> Create Empty Quote
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('clients')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition ${activeTab === 'clients' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
            >
              <Users size={16} /> Clients Ledger
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('materials')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition ${activeTab === 'materials' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
            >
              <Layers size={16} /> Price-Book Catalog
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition ${activeTab === 'settings' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
            >
              <Settings size={16} /> Company Details
            </button>
          </nav>
        </div>

        {/* Profiles preview footer */}
        <div className="mt-8 pt-4 border-t border-slate-900 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-black flex items-center justify-center text-xs">
              {profile.ownerName ? profile.ownerName.split(' ').map(n => n[0]).join('') : 'AM'}
            </div>
            <div>
              <div className="font-bold text-white truncate max-w-[120px]">{profile.ownerName}</div>
              <div className="text-[10px] text-slate-500">{profile.businessName}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Sandbox Canvas */}
      <main className="flex-1 p-6 md:p-8 max-h-screen overflow-y-auto">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'builder' && renderQuoteBuilder()}
        {activeTab === 'clients' && renderClients()}
        {activeTab === 'materials' && renderMaterialsCatalog()}
        {activeTab === 'settings' && renderSettings()}
      </main>

      {/* Modal Overlay: Add Client */}
      {isClientModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl p-6 shadow-2xl max-w-md w-full mx-4 relative">
            <h3 className="text-base font-bold text-slate-950 mb-1">{editingClientId ? 'Edit Client' : 'Add New Client'}</h3>
            <p className="text-slate-500 text-xs mb-4">{editingClientId ? 'Update the client profile details below.' : 'Complete detail fields to bind to PDF quotations.'}</p>

            <form onSubmit={submitClient} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Client Full Name *</label>
                <input
                  type="text"
                  required
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                  className="w-full border border-slate-200 p-2 rounded-lg"
                  placeholder="James Smith"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Company Name</label>
                <input
                  type="text"
                  value={newClient.company}
                  onChange={(e) => setNewClient({ ...newClient, company: e.target.value })}
                  className="w-full border border-slate-200 p-2 rounded-lg"
                  placeholder="Smith Estates Ltd"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email Address</label>
                  <input
                    type="email"
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    className="w-full border border-slate-200 p-2 rounded-lg"
                    placeholder="jsmith@gmail.com"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newClient.phone}
                    onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                    className="w-full border border-slate-200 p-2 rounded-lg"
                    placeholder="07700 900000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Property Address</label>
                <input
                  type="text"
                  value={newClient.address}
                  onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                  className="w-full border border-slate-200 p-2 rounded-lg"
                  placeholder="14 Primrose Way, London"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Job/Customer Notes</label>
                <textarea
                  value={newClient.notes}
                  onChange={(e) => setNewClient({ ...newClient, notes: e.target.value })}
                  className="w-full border border-slate-200 p-2 rounded-lg h-12"
                  placeholder="Prefers standard fittings..."
                ></textarea>
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={closeClientModal}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold"
                >
                  {editingClientId ? 'Save Changes' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}