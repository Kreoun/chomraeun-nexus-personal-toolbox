import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  Calculator,
  Download,
  Plus,
  Scale,
  Search,
  Trash2,
  Upload,
  Check,
  TrendingDown,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { storageService } from '../../../services/storage';

interface FixedAsset {
  id: string;
  code: string;
  name: string;
  category: 'Machinery' | 'IT Hardware' | 'QC Lab' | 'Facility' | 'Vehicle' | 'Tooling';
  location: string;
  purchaseDate: string;
  cost: number;
  salvageValue: number;
  usefulLifeYears: number;
  status: 'active' | 'maintenance' | 'disposed';
}

interface VendorRow {
  id: string;
  name: string;
  country: string;
  priceScore: number; // 1-10
  qualityScore: number;
  leadTimeScore: number;
  warrantyScore: number;
  supportScore: number;
  leadDays: number;
  unitQuote: number;
}

interface ProcurementState {
  assets: FixedAsset[];
  vendors: VendorRow[];
}

const STORAGE_KEY = 'cs_vault_procurement_v1';

const DEFAULT_DATA: ProcurementState = {
  assets: [
    {
      id: 'fa-1',
      code: 'FA-2024-001',
      name: 'Automated Stitching Line #4',
      category: 'Machinery',
      location: 'Building A - Floor 2',
      purchaseDate: '2023-03-15',
      cost: 48000,
      salvageValue: 4000,
      usefulLifeYears: 8,
      status: 'active',
    },
    {
      id: 'fa-2',
      code: 'FA-2024-014',
      name: 'Tensile Strength Tester (QC Lab)',
      category: 'QC Lab',
      location: 'Quality Lab B',
      purchaseDate: '2024-01-10',
      cost: 16500,
      salvageValue: 1500,
      usefulLifeYears: 6,
      status: 'active',
    },
    {
      id: 'fa-3',
      code: 'FA-2025-008',
      name: 'ERP Barcode Scanner Fleet (24 units)',
      category: 'IT Hardware',
      location: 'Main Warehouse',
      purchaseDate: '2025-02-01',
      cost: 8400,
      salvageValue: 600,
      usefulLifeYears: 4,
      status: 'active',
    },
    {
      id: 'fa-4',
      code: 'FA-2021-112',
      name: 'Hydraulic Sole Press #2',
      category: 'Machinery',
      location: 'Building C - Floor 1',
      purchaseDate: '2021-06-20',
      cost: 32000,
      salvageValue: 2500,
      usefulLifeYears: 7,
      status: 'maintenance',
    },
  ],
  vendors: [
    { id: 'v-1', name: 'GlobalTech Machinery Ltd.', country: 'Taiwan', priceScore: 8, qualityScore: 9, leadTimeScore: 7, warrantyScore: 9, supportScore: 8, leadDays: 28, unitQuote: 14200 },
    { id: 'v-2', name: 'Precision Lab Systems', country: 'Japan', priceScore: 6, qualityScore: 10, leadTimeScore: 6, warrantyScore: 10, supportScore: 9, leadDays: 35, unitQuote: 17500 },
    { id: 'v-3', name: 'Mekong Industrial Supply', country: 'Cambodia', priceScore: 9, qualityScore: 7, leadTimeScore: 10, warrantyScore: 7, supportScore: 9, leadDays: 5, unitQuote: 12900 },
  ],
};

function calcYearsElapsed(purchaseDate: string): number {
  const start = new Date(purchaseDate).getTime();
  if (Number.isNaN(start)) return 0;
  return Math.max(0, (Date.now() - start) / (365.25 * 24 * 60 * 60 * 1000));
}

function straightLineNBV(a: FixedAsset): { accDep: number; nbv: number } {
  const depreciable = Math.max(0, a.cost - a.salvageValue);
  const annual = a.usefulLifeYears > 0 ? depreciable / a.usefulLifeYears : 0;
  const elapsed = Math.min(a.usefulLifeYears, calcYearsElapsed(a.purchaseDate));
  const accDep = Math.min(depreciable, annual * elapsed);
  return { accDep, nbv: a.cost - accDep };
}

type TabId = 'assets' | 'depreciation' | 'eoq' | 'vendors';

export const ProcurementModule: React.FC = () => {
  const [data, setData] = useState<ProcurementState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_DATA;
    } catch {
      return DEFAULT_DATA;
    }
  });
  const [tab, setTab] = useState<TabId>('assets');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Add Asset form
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [newAsset, setNewAsset] = useState<Omit<FixedAsset, 'id'>>({
    code: '',
    name: '',
    category: 'Machinery',
    location: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    cost: 10000,
    salvageValue: 1000,
    usefulLifeYears: 5,
    status: 'active',
  });

  // Depreciation calculator state
  const [depCost, setDepCost] = useState(50000);
  const [depSalvage, setDepSalvage] = useState(5000);
  const [depLife, setDepLife] = useState(8);

  // EOQ calculator state
  const [annualDemand, setAnnualDemand] = useState(12000);
  const [orderCost, setOrderCost] = useState(180);
  const [holdingCost, setHoldingCost] = useState(4.5);
  const [leadTimeDays, setLeadTimeDays] = useState(14);
  const [dailyStdDev, setDailyStdDev] = useState(12);
  const [zScore, setZScore] = useState(1.65);

  // Vendor matrix weights
  const [weights, setWeights] = useState({ price: 30, quality: 25, leadTime: 20, warranty: 15, support: 10 });
  const [vendorName, setVendorName] = useState('');
  const [vendorCountry, setVendorCountry] = useState('');
  const [vendorQuote, setVendorQuote] = useState(10000);
  const [vendorDays, setVendorDays] = useState(14);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota
    }
  }, [data]);

  useEffect(() => {
    const handleCloudUpdate = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setData(JSON.parse(raw));
      } catch {
        // ignore parse error
      }
    };
    window.addEventListener('cs-vault-procurement-updated', handleCloudUpdate);
    return () => window.removeEventListener('cs-vault-procurement-updated', handleCloudUpdate);
  }, []);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.assets
      .filter((a) => (catFilter === 'all' ? true : a.category === catFilter))
      .filter(
        (a) =>
          !q ||
          a.code.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q)
      );
  }, [data.assets, search, catFilter]);

  const totals = useMemo(() => {
    let gross = 0;
    let acc = 0;
    let nbv = 0;
    for (const a of data.assets) {
      gross += a.cost;
      const calc = straightLineNBV(a);
      acc += calc.accDep;
      nbv += calc.nbv;
    }
    return { count: data.assets.length, gross, acc, nbv };
  }, [data.assets]);

  const depSchedule = useMemo(() => {
    const years = Math.max(1, Math.min(30, depLife));
    const slAnnual = Math.max(0, depCost - depSalvage) / years;
    let ddbBook = depCost;
    const ddbRate = 2 / years;
    const rows = [];
    for (let y = 1; y <= years; y++) {
      const slBookEnd = Math.max(depSalvage, depCost - slAnnual * y);
      let ddbDep = ddbBook * ddbRate;
      if (ddbBook - ddbDep < depSalvage) ddbDep = Math.max(0, ddbBook - depSalvage);
      ddbBook -= ddbDep;
      rows.push({
        year: `Y${y}`,
        straightLineDep: Number(slAnnual.toFixed(0)),
        straightLineNBV: Number(slBookEnd.toFixed(0)),
        doubleDecliningDep: Number(ddbDep.toFixed(0)),
        doubleDecliningNBV: Number(ddbBook.toFixed(0)),
      });
    }
    return rows;
  }, [depCost, depSalvage, depLife]);

  const eoqResults = useMemo(() => {
    const D = Math.max(1, annualDemand);
    const S = Math.max(0, orderCost);
    const H = Math.max(0.01, holdingCost);
    const eoq = Math.sqrt((2 * D * S) / H);
    const ordersPerYear = D / eoq;
    const avgDaily = D / 365;
    const safetyStock = zScore * dailyStdDev * Math.sqrt(Math.max(0, leadTimeDays));
    const reorderPoint = avgDaily * leadTimeDays + safetyStock;
    const annualOrderingCost = ordersPerYear * S;
    const annualHoldingCost = (eoq / 2) * H;
    return {
      eoq: Math.round(eoq),
      ordersPerYear: Number(ordersPerYear.toFixed(1)),
      cycleDays: Math.round(365 / ordersPerYear),
      safetyStock: Math.round(safetyStock),
      reorderPoint: Math.round(reorderPoint),
      annualOrderingCost: Math.round(annualOrderingCost),
      annualHoldingCost: Math.round(annualHoldingCost),
      totalCost: Math.round(annualOrderingCost + annualHoldingCost),
    };
  }, [annualDemand, orderCost, holdingCost, leadTimeDays, dailyStdDev, zScore]);

  const rankedVendors = useMemo(() => {
    const wSum = weights.price + weights.quality + weights.leadTime + weights.warranty + weights.support || 1;
    return data.vendors
      .map((v) => {
        const weighted =
          ((v.priceScore * weights.price +
            v.qualityScore * weights.quality +
            v.leadTimeScore * weights.leadTime +
            v.warrantyScore * weights.warranty +
            v.supportScore * weights.support) /
            wSum) *
          10;
        return { ...v, totalScore: Number(weighted.toFixed(1)) };
      })
      .sort((a, b) => b.totalScore - a.totalScore);
  }, [data.vendors, weights]);

  const handleAddAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsset.code.trim() || !newAsset.name.trim()) return;
    setData((prev) => ({
      ...prev,
      assets: [{ ...newAsset, id: `fa-${Date.now()}` }, ...prev.assets],
    }));
    setNewAsset({ ...newAsset, code: '', name: '', location: '' });
    setShowAddAsset(false);
    flash('Asset registered.');
  };

  const handleExportAssetsCSV = () => {
    storageService.downloadCSV(
      ['Code', 'Name', 'Category', 'Location', 'PurchaseDate', 'Cost', 'SalvageValue', 'UsefulLifeYears', 'Status', 'NetBookValue'],
      data.assets.map((a) => [
        a.code,
        a.name,
        a.category,
        a.location,
        a.purchaseDate,
        a.cost,
        a.salvageValue,
        a.usefulLifeYears,
        a.status,
        straightLineNBV(a).nbv.toFixed(2),
      ]),
      `fixed_assets_${new Date().toISOString().split('T')[0]}.csv`
    );
  };

  const handleImportAssetsCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text.split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) {
        flash('CSV must include a header row and at least one asset row.');
        return;
      }
      const imported: FixedAsset[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        if (!cols[0] || !cols[1]) continue;
        imported.push({
          id: `fa-imp-${Date.now()}-${i}`,
          code: cols[0],
          name: cols[1],
          category: (cols[2] as FixedAsset['category']) || 'Machinery',
          location: cols[3] || 'Main Plant',
          purchaseDate: cols[4] || new Date().toISOString().split('T')[0],
          cost: Number(cols[5]) || 0,
          salvageValue: Number(cols[6]) || 0,
          usefulLifeYears: Number(cols[7]) || 5,
          status: (cols[8] as FixedAsset['status']) || 'active',
        });
      }
      if (imported.length > 0) {
        setData((prev) => ({ ...prev, assets: [...imported, ...prev.assets] }));
        flash(`Imported ${imported.length} fixed assets from CSV.`);
      } else {
        flash('No valid asset rows found.');
      }
    };
    reader.readAsText(file);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorName.trim()) return;
    setData((prev) => ({
      ...prev,
      vendors: [
        ...prev.vendors,
        {
          id: `v-${Date.now()}`,
          name: vendorName.trim(),
          country: vendorCountry.trim() || 'Global',
          priceScore: 7,
          qualityScore: 8,
          leadTimeScore: 7,
          warrantyScore: 8,
          supportScore: 8,
          leadDays: vendorDays,
          unitQuote: vendorQuote,
        },
      ],
    }));
    setVendorName('');
    setVendorCountry('');
    flash('Vendor added to scorecard.');
  };

  const updateVendorScore = (id: string, field: keyof VendorRow, val: number) => {
    const clamped = Math.max(1, Math.min(10, val));
    setData((prev) => ({
      ...prev,
      vendors: prev.vendors.map((v) => (v.id === id ? { ...v, [field]: clamped } : v)),
    }));
  };

  const exportVendorsCSV = () => {
    storageService.downloadCSV(
      ['Rank', 'Vendor', 'Country', 'LeadDays', 'UnitQuote', 'Price', 'Quality', 'LeadTime', 'Warranty', 'Support', 'WeightedScore'],
      rankedVendors.map((v, i) => [
        i + 1,
        v.name,
        v.country,
        v.leadDays,
        v.unitQuote,
        v.priceScore,
        v.qualityScore,
        v.leadTimeScore,
        v.warrantyScore,
        v.supportScore,
        v.totalScore,
      ]),
      `vendor_scorecard_${new Date().toISOString().split('T')[0]}.csv`
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-emerald-400" />
            <span>Asset & Procurement Toolkit</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Fixed asset register, depreciation schedules, EOQ & safety stock planning, and weighted vendor comparison matrix.
          </p>
        </div>

        <div className="tab-strip overflow-x-auto no-scrollbar">
          {[
            { id: 'assets' as TabId, label: 'Asset Register', icon: Briefcase },
            { id: 'depreciation' as TabId, label: 'Depreciation', icon: TrendingDown },
            { id: 'eoq' as TabId, label: 'EOQ & Stock', icon: Calculator },
            { id: 'vendors' as TabId, label: 'Vendor Matrix', icon: Scale },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                data-active={tab === t.id}
                className="tab-btn"
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-lg border border-emerald-400/40 bg-zinc-900 text-xs text-zinc-100 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* --- TAB 1: FIXED ASSET REGISTER --- */}
      {tab === 'assets' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl theme-surface border border-zinc-800">
              <div className="text-xs text-zinc-400">Tracked Assets</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-zinc-100 mt-1">{totals.count.toLocaleString()}</div>
            </div>
            <div className="p-4 rounded-xl theme-surface border border-zinc-800">
              <div className="text-xs text-zinc-400">Gross Acquisition Cost</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-zinc-100 mt-1">${Math.round(totals.gross).toLocaleString()}</div>
            </div>
            <div className="p-4 rounded-xl theme-surface border border-zinc-800">
              <div className="text-xs text-zinc-400">Accumulated Depreciation</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-amber-400 mt-1">${Math.round(totals.acc).toLocaleString()}</div>
            </div>
            <div className="p-4 rounded-xl theme-surface border border-zinc-800">
              <div className="text-xs text-zinc-400">Net Book Value</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">${Math.round(totals.nbv).toLocaleString()}</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search code, name, location..."
                  className="bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-100 w-56"
                />
              </div>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200"
              >
                <option value="all">All Categories</option>
                {['Machinery', 'IT Hardware', 'QC Lab', 'Facility', 'Vehicle', 'Tooling'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <input ref={fileRef} type="file" accept=".csv" onChange={handleImportAssetsCSV} className="hidden" />
              <button type="button" onClick={() => fileRef.current?.click()} className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs text-zinc-200 flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-emerald-400" /> Import CSV
              </button>
              <button type="button" onClick={handleExportAssetsCSV} className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs text-zinc-200 flex items-center gap-1.5 cursor-pointer">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
              <button type="button" onClick={() => setShowAddAsset(true)} className="px-3 py-1.5 rounded-lg btn-accent text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Register Asset
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-800 theme-surface">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-zinc-800 text-zinc-400 bg-zinc-950/60">
                <tr>
                  <th className="py-2.5 px-3 font-medium">Asset Code</th>
                  <th className="py-2.5 px-3 font-medium">Asset Name</th>
                  <th className="py-2.5 px-3 font-medium">Category</th>
                  <th className="py-2.5 px-3 font-medium">Location</th>
                  <th className="py-2.5 px-3 font-medium text-right">Cost</th>
                  <th className="py-2.5 px-3 font-medium text-right">Life</th>
                  <th className="py-2.5 px-3 font-medium text-right">Est. NBV</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-zinc-400">
                      No assets found. Click Register Asset or import a CSV ledger.
                    </td>
                  </tr>
                ) : (
                  filteredAssets.map((a) => {
                    const { nbv } = straightLineNBV(a);
                    return (
                      <tr key={a.id} className="hover:bg-zinc-900/50">
                        <td className="py-2.5 px-3 font-mono text-emerald-400 whitespace-nowrap">{a.code}</td>
                        <td className="py-2.5 px-3 font-medium text-zinc-100">{a.name}</td>
                        <td className="py-2.5 px-3 text-zinc-400">{a.category}</td>
                        <td className="py-2.5 px-3 text-zinc-400">{a.location}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-zinc-200">${a.cost.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-zinc-400">{a.usefulLifeYears}y</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-400">${Math.round(nbv).toLocaleString()}</td>
                        <td className="py-2.5 px-3 capitalize text-zinc-300">{a.status}</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setData((p) => ({ ...p, assets: p.assets.filter((x) => x.id !== a.id) }))}
                            className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
                            title="Remove asset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 2: DEPRECIATION SCHEDULE --- */}
      {tab === 'depreciation' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl theme-surface border border-zinc-800 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <label className="space-y-1">
              <span className="text-zinc-400">Asset Acquisition Cost ($)</span>
              <input type="number" value={depCost} onChange={(e) => setDepCost(Number(e.target.value))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono tabular-nums text-zinc-100" />
            </label>
            <label className="space-y-1">
              <span className="text-zinc-400">Salvage Value ($)</span>
              <input type="number" value={depSalvage} onChange={(e) => setDepSalvage(Number(e.target.value))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono tabular-nums text-zinc-100" />
            </label>
            <label className="space-y-1">
              <span className="text-zinc-400">Useful Life (Years)</span>
              <input type="number" min={1} max={30} value={depLife} onChange={(e) => setDepLife(Number(e.target.value))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono tabular-nums text-zinc-100" />
            </label>
          </div>

          <div className="p-5 rounded-xl theme-surface border border-zinc-800">
            <h3 className="text-sm font-semibold text-zinc-100 mb-3">Net Book Value: Straight-Line vs Double-Declining</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={depSchedule} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="year" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12, color: '#f8fafc' }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="straightLineNBV" name="Straight-Line NBV ($)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="doubleDecliningNBV" name="Double-Declining NBV ($)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-800 theme-surface">
            <table className="w-full text-xs text-right">
              <thead className="border-b border-zinc-800 text-zinc-400 bg-zinc-950/60">
                <tr>
                  <th className="py-2 px-3 text-left font-medium">Year</th>
                  <th className="py-2 px-3 font-medium">SL Expense</th>
                  <th className="py-2 px-3 font-medium">SL Ending NBV</th>
                  <th className="py-2 px-3 font-medium">DDB Expense</th>
                  <th className="py-2 px-3 font-medium">DDB Ending NBV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70 font-mono tabular-nums">
                {depSchedule.map((r) => (
                  <tr key={r.year}>
                    <td className="py-2 px-3 text-left text-zinc-200">{r.year}</td>
                    <td className="py-2 px-3 text-zinc-300">${r.straightLineDep.toLocaleString()}</td>
                    <td className="py-2 px-3 text-emerald-400">${r.straightLineNBV.toLocaleString()}</td>
                    <td className="py-2 px-3 text-zinc-300">${r.doubleDecliningDep.toLocaleString()}</td>
                    <td className="py-2 px-3 text-sky-400">${r.doubleDecliningNBV.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 3: EOQ & SAFETY STOCK --- */}
      {tab === 'eoq' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl theme-surface border border-zinc-800 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-zinc-100">Supply & Demand Inputs</h3>
            <label className="block space-y-1">
              <span className="text-zinc-400">Annual Demand (units/year)</span>
              <input type="number" value={annualDemand} onChange={(e) => setAnnualDemand(Number(e.target.value))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono tabular-nums text-zinc-100" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-zinc-400">Ordering Cost / PO ($)</span>
                <input type="number" value={orderCost} onChange={(e) => setOrderCost(Number(e.target.value))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono tabular-nums text-zinc-100" />
              </label>
              <label className="block space-y-1">
                <span className="text-zinc-400">Holding Cost / unit / yr ($)</span>
                <input type="number" step="0.1" value={holdingCost} onChange={(e) => setHoldingCost(Number(e.target.value))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono tabular-nums text-zinc-100" />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <label className="block space-y-1">
                <span className="text-zinc-400">Lead Time (days)</span>
                <input type="number" value={leadTimeDays} onChange={(e) => setLeadTimeDays(Number(e.target.value))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono tabular-nums text-zinc-100" />
              </label>
              <label className="block space-y-1">
                <span className="text-zinc-400">Daily Std Dev</span>
                <input type="number" value={dailyStdDev} onChange={(e) => setDailyStdDev(Number(e.target.value))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono tabular-nums text-zinc-100" />
              </label>
              <label className="block space-y-1">
                <span className="text-zinc-400">Service Level</span>
                <select value={zScore} onChange={(e) => setZScore(Number(e.target.value))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100">
                  <option value={1.28}>90% (z=1.28)</option>
                  <option value={1.65}>95% (z=1.65)</option>
                  <option value={2.05}>98% (z=2.05)</option>
                  <option value={2.33}>99% (z=2.33)</option>
                </select>
              </label>
            </div>
          </div>

          <div className="p-5 rounded-xl theme-surface border border-zinc-800 grid grid-cols-2 gap-4 content-start">
            <div>
              <div className="text-xs text-zinc-400">Economic Order Qty (EOQ)</div>
              <div className="text-3xl font-bold font-mono tabular-nums text-emerald-400 mt-1">{eoqResults.eoq.toLocaleString()}</div>
              <div className="text-[11px] text-zinc-500">units per purchase order</div>
            </div>
            <div>
              <div className="text-xs text-zinc-400">Reorder Point (ROP)</div>
              <div className="text-3xl font-bold font-mono tabular-nums text-sky-400 mt-1">{eoqResults.reorderPoint.toLocaleString()}</div>
              <div className="text-[11px] text-zinc-500">incl. {eoqResults.safetyStock} safety stock</div>
            </div>
            <div className="pt-3 border-t border-zinc-800">
              <div className="text-xs text-zinc-400">Orders / Year</div>
              <div className="text-xl font-semibold font-mono tabular-nums text-zinc-100 mt-0.5">{eoqResults.ordersPerYear}</div>
              <div className="text-[11px] text-zinc-500">every ~{eoqResults.cycleDays} days</div>
            </div>
            <div className="pt-3 border-t border-zinc-800">
              <div className="text-xs text-zinc-400">Annual Total Cost</div>
              <div className="text-xl font-semibold font-mono tabular-nums text-zinc-100 mt-0.5">${eoqResults.totalCost.toLocaleString()}</div>
              <div className="text-[11px] text-zinc-500">${eoqResults.annualOrderingCost.toLocaleString()} ord + ${eoqResults.annualHoldingCost.toLocaleString()} hold</div>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 4: VENDOR COMPARISON SCORECARD --- */}
      {tab === 'vendors' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl theme-surface border border-zinc-800 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              {(
                [
                  ['price', 'Price'],
                  ['quality', 'Quality'],
                  ['leadTime', 'Lead Time'],
                  ['warranty', 'Warranty'],
                  ['support', 'Support'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-1.5 text-zinc-300">
                  <span>{label}:</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={weights[key]}
                    onChange={(e) => setWeights((w) => ({ ...w, [key]: Number(e.target.value) }))}
                    className="w-12 bg-zinc-950 border border-zinc-800 rounded px-1.5 py-1 font-mono tabular-nums text-zinc-100"
                  />
                  <span className="text-zinc-500">%</span>
                </label>
              ))}
            </div>
            <button type="button" onClick={exportVendorsCSV} className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-200 flex items-center gap-1.5 cursor-pointer">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>

          <form onSubmit={handleAddVendor} className="flex flex-wrap items-center gap-2 text-xs">
            <input required value={vendorName} onChange={(e) => setVendorName(e.target.value)} placeholder="New supplier name..." className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-100 w-52" />
            <input value={vendorCountry} onChange={(e) => setVendorCountry(e.target.value)} placeholder="Country" className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-100 w-32" />
            <input type="number" value={vendorQuote} onChange={(e) => setVendorQuote(Number(e.target.value))} placeholder="Quote $" className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-100 w-28 font-mono" />
            <input type="number" value={vendorDays} onChange={(e) => setVendorDays(Number(e.target.value))} placeholder="Lead d" className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-100 w-20 font-mono" />
            <button type="submit" className="px-3 py-1.5 rounded-lg btn-accent font-semibold cursor-pointer flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add Vendor
            </button>
          </form>

          <div className="overflow-x-auto rounded-xl border border-zinc-800 theme-surface">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-zinc-800 text-zinc-400 bg-zinc-950/60">
                <tr>
                  <th className="py-2.5 px-3 font-medium">Rank</th>
                  <th className="py-2.5 px-3 font-medium">Vendor</th>
                  <th className="py-2.5 px-3 font-medium text-right">Quote</th>
                  <th className="py-2.5 px-3 font-medium text-right">Lead</th>
                  <th className="py-2.5 px-3 font-medium text-center">Price</th>
                  <th className="py-2.5 px-3 font-medium text-center">Quality</th>
                  <th className="py-2.5 px-3 font-medium text-center">Lead Time</th>
                  <th className="py-2.5 px-3 font-medium text-center">Warranty</th>
                  <th className="py-2.5 px-3 font-medium text-center">Support</th>
                  <th className="py-2.5 px-3 font-medium text-right">Score</th>
                  <th className="py-2.5 px-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {rankedVendors.map((v, idx) => (
                  <tr key={v.id}>
                    <td className="py-2 px-3 font-mono text-zinc-400">#{idx + 1}</td>
                    <td className="py-2 px-3">
                      <div className="font-semibold text-zinc-100">{v.name}</div>
                      <div className="text-[11px] text-zinc-500">{v.country}</div>
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-zinc-200">${v.unitQuote.toLocaleString()}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-zinc-400">{v.leadDays}d</td>
                    {(['priceScore', 'qualityScore', 'leadTimeScore', 'warrantyScore', 'supportScore'] as const).map((field) => (
                      <td key={field} className="py-2 px-2 text-center">
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={v[field]}
                          onChange={(e) => updateVendorScore(v.id, field, Number(e.target.value))}
                          className="w-12 bg-zinc-950 border border-zinc-800 rounded px-1.5 py-1 text-center font-mono tabular-nums text-zinc-100"
                        />
                      </td>
                    ))}
                    <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-emerald-400">{v.totalScore}</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setData((p) => ({ ...p, vendors: p.vendors.filter((x) => x.id !== v.id) }))}
                        className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Asset Modal */}
      {showAddAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={() => setShowAddAsset(false)}>
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-semibold text-zinc-100 mb-4">Register Fixed Asset</h3>
            <form onSubmit={handleAddAsset} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Asset Code (FA-2026-001)" value={newAsset.code} onChange={(e) => setNewAsset({ ...newAsset, code: e.target.value })} className="bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100 font-mono" />
                <select value={newAsset.category} onChange={(e) => setNewAsset({ ...newAsset, category: e.target.value as FixedAsset['category'] })} className="bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100">
                  {['Machinery', 'IT Hardware', 'QC Lab', 'Facility', 'Vehicle', 'Tooling'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <input required placeholder="Asset Name" value={newAsset.name} onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Location" value={newAsset.location} onChange={(e) => setNewAsset({ ...newAsset, location: e.target.value })} className="bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
                <input type="date" value={newAsset.purchaseDate} onChange={(e) => setNewAsset({ ...newAsset, purchaseDate: e.target.value })} className="bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="text-zinc-400">Cost ($)</span>
                  <input type="number" value={newAsset.cost} onChange={(e) => setNewAsset({ ...newAsset, cost: Number(e.target.value) })} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono text-zinc-100" />
                </label>
                <label className="space-y-1">
                  <span className="text-zinc-400">Salvage ($)</span>
                  <input type="number" value={newAsset.salvageValue} onChange={(e) => setNewAsset({ ...newAsset, salvageValue: Number(e.target.value) })} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono text-zinc-100" />
                </label>
                <label className="space-y-1">
                  <span className="text-zinc-400">Life (yrs)</span>
                  <input type="number" min={1} value={newAsset.usefulLifeYears} onChange={(e) => setNewAsset({ ...newAsset, usefulLifeYears: Number(e.target.value) })} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono text-zinc-100" />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddAsset(false)} className="px-3 py-1.5 text-zinc-400 hover:text-zinc-100 cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg btn-accent font-semibold cursor-pointer">Save Asset</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
