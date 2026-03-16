/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search,
  Plus,
  Minus,
  ShoppingCart,
  Tag,
  TrendingUp, 
  TrendingDown, 
  RefreshCw, 
  User, 
  PieChart as PieChartIcon, 
  BarChart3, 
  Activity, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight,
  Info,
  ShieldCheck,
  AlertTriangle,
  Zap,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRightCircle,
  Briefcase,
  FileText,
  History,
  Bot,
  LineChart,
  Settings,
  Link as LinkIcon,
  X,
  Check,
  MoreHorizontal,
  MoreVertical,
  Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { MARKET, ACC } from './data';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Mock Data ---
const DATES = ['11/02', '14/02', '17/02', '20/02', '23/02', '26/02', '01/03', '04/03', '07/03', '10/03', '12/03'];

const STOCKS = [
  { symbol: 'VPB', name: 'VPBank', weight: 18.2, change: 2.4 },
  { symbol: 'HPG', name: 'Hòa Phát', weight: 15.6, change: -0.8 },
  { symbol: 'FPT', name: 'FPT Corp', weight: 13.9, change: 1.2 },
  { symbol: 'MBB', name: 'MBBank', weight: 12.4, change: 0.6 },
  { symbol: 'TCB', name: 'Techcombank', weight: 10.8, change: -1.5 },
  { symbol: 'VIC', name: 'Vingroup', weight: 8.7, change: 3.1 },
  { symbol: 'MSN', name: 'Masan Group', weight: 7.3, change: -0.3 },
  { symbol: 'GVR', name: 'Cao su VN', weight: 5.5, change: 0.9 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeSubTab, setActiveSubTab] = useState('performance');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [globalAccountId, setGlobalAccountId] = useState(ACC[0].id);
  const [accMenuOpen, setAccMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const currentAccount = ACC.find(a => a.id === globalAccountId) || ACC[0];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const navConfig = [
    {
      id: 'dashboard',
      label: 'Tài sản & Hiệu suất',
      subtabs: [
        { id: 'performance', label: 'Hiệu suất', desc: 'Phân tích hiệu quả đầu tư theo thời gian.', icon: LineChart },
        { id: 'assets_base', label: 'Tài sản Cơ sở', desc: 'Danh mục chứng khoán cơ sở đang nắm giữ.', icon: Briefcase },
        { id: 'assets_derivatives', label: 'Tài sản Phái sinh', desc: 'Vị thế phái sinh đang nắm giữ.', icon: Zap },
      ]
    },
    {
      id: 'base',
      label: 'Cơ sở',
      subtabs: [
        { id: 'order', label: 'Đặt lệnh', desc: 'Đặt lệnh mua bán chứng khoán trên thị trường cơ sở.', icon: ArrowRightCircle },
        { id: 'holding', label: 'Danh mục', desc: 'Theo dõi các mã chứng khoán đang nắm giữ.', icon: Briefcase },
        { id: 'orderbook', label: 'Sổ lệnh', desc: 'Theo dõi trạng thái lệnh đặt trong phiên.', icon: FileText },
        { id: 'history', label: 'Lịch sử lệnh', desc: 'Xem lại lịch sử các lệnh đã thực hiện.', icon: History },
        { id: 'createbot', label: 'Tạo Bot (AA/TWAP/VWAP)', desc: 'Thiết lập các chiến thuật giao dịch tự động.', icon: Bot },
        { id: 'botperf', label: 'Hiệu suất bot', desc: 'Theo dõi hiệu quả hoạt động của các bot giao dịch.', icon: LineChart },
      ]
    },
    {
      id: 'derivatives',
      label: 'Phái sinh',
      subtabs: [
        { id: 'order', label: 'Đặt lệnh', desc: 'Giao dịch hợp đồng tương lai chỉ số VN30.', icon: Zap },
        { id: 'holding', label: 'Danh mục', desc: 'Vị thế phái sinh đang nắm giữ.', icon: Briefcase },
        { id: 'orderbook', label: 'Sổ lệnh', desc: 'Trạng thái lệnh phái sinh trong phiên.', icon: FileText },
        { id: 'history', label: 'Lịch sử lệnh (Tạm ẩn)', desc: 'Lịch sử giao dịch phái sinh.', icon: History, disabled: true },
      ]
    },
    {
      id: 'connect',
      label: 'Kết nối',
      subtabs: [
        { id: 'manage', label: 'Quản lý tài khoản CTCK', desc: 'Kết nối và quản lý các tài khoản tại các công ty chứng khoán.', icon: Settings },
      ]
    }
  ];

  return (
    <div className="flex flex-col h-screen w-full bg-[#edf1f7] text-[#0f1923] font-sans overflow-hidden">
      {/* --- Topbar --- */}
      <header className="flex items-center justify-between h-12 px-4 bg-white border-b border-[#dde4ee] shrink-0 z-20 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-7 h-7 bg-[#0f1923] rounded-lg">
              <Zap size={16} className="text-[#0057ff] fill-[#0057ff]" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-[#0f1923] tracking-tighter leading-none">FIN ALPHA</span>
              <span className="text-[8px] font-mono font-bold text-[#7a92a8] uppercase tracking-[0.2em]">Intelligence</span>
            </div>
          </div>
          
          <nav className="flex h-full items-center">
            {navConfig.map((tab) => (
              <div 
                key={tab.id} 
                className="relative h-full flex items-center"
                onMouseEnter={() => setHoveredTab(tab.id)}
                onMouseLeave={() => setHoveredTab(null)}
              >
                <button
                  onClick={() => {
                    setActiveTab(tab.id);
                    setActiveSubTab(tab.subtabs[0].id);
                  }}
                  className={cn(
                    "px-4 h-12 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest transition-all border-b-2",
                    activeTab === tab.id 
                      ? "text-[#0057ff] border-[#0057ff]" 
                      : "text-[#7a92a8] border-transparent hover:text-[#0f1923]"
                  )}
                >
                  {tab.label}
                  <ChevronDown size={10} className={cn("transition-transform duration-300", hoveredTab === tab.id && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {hoveredTab === tab.id && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ type: "spring", damping: 20, stiffness: 300 }}
                      className="absolute top-12 left-0 bg-[#0f1923] shadow-2xl rounded-xl overflow-hidden z-50 min-w-[520px] p-3 border border-white/10"
                    >
                      <div className="grid grid-cols-2 gap-2">
                        {tab.subtabs.map((sub) => (
                          <button
                            key={sub.id}
                            onClick={() => {
                              if (sub.disabled) return;
                              setActiveTab(tab.id);
                              setActiveSubTab(sub.id);
                              setHoveredTab(null);
                            }}
                            className={cn(
                              "flex items-start gap-3.5 p-3.5 rounded-lg transition-all text-left group",
                              activeTab === tab.id && activeSubTab === sub.id 
                                ? "bg-white/10" 
                                : sub.disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-white/5"
                            )}
                          >
                            <div className={cn(
                              "mt-0.5 p-2 rounded-lg transition-colors",
                              activeTab === tab.id && activeSubTab === sub.id 
                                ? "bg-[#0057ff] text-white" 
                                : "bg-white/5 text-[#7a92a8] group-hover:text-white group-hover:bg-white/10"
                            )}>
                              <sub.icon size={16} />
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-white tracking-tight">{sub.label}</span>
                              <span className="text-[9px] text-[#7a92a8] leading-relaxed font-medium">{sub.desc}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {/* Global Account Selector */}
          <div className="relative">
            <button 
              onClick={() => setAccMenuOpen(!accMenuOpen)}
              className="flex items-center gap-2 px-3 py-1 bg-[#0057ff]/10 border border-[#0057ff]/20 rounded text-[10px] font-semibold text-[#0057ff] font-mono hover:bg-[#0057ff]/20 transition-all cursor-pointer"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-[#00b87a] animate-pulse" />
              {currentAccount.id} · {currentAccount.broker}
              <ChevronDown size={10} className={cn("transition-transform", accMenuOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
              {accMenuOpen && (
                <>
                  <div className="fixed inset-0 z-[30]" onClick={() => setAccMenuOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 5, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.98 }}
                    className="absolute top-full right-0 mt-1 w-[240px] bg-white border border-[#dde4ee] rounded-lg shadow-xl z-[40] py-1 overflow-hidden"
                  >
                    <div className="px-3 py-2 border-b border-[#f1f5f9] text-[9px] font-bold text-[#94a3b8] uppercase tracking-widest">Chọn tài khoản</div>
                    {ACC.map(acc => (
                      <button
                        key={acc.id}
                        onClick={() => {
                          setGlobalAccountId(acc.id);
                          setAccMenuOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-[#f8fafc] transition-colors border-0 bg-transparent cursor-pointer",
                          globalAccountId === acc.id && "bg-[#0057ff]/5"
                        )}
                      >
                        <img src={acc.logo} className="w-4 h-4 rounded-sm" referrerPolicy="no-referrer" />
                        <div className="flex flex-col">
                          <span className={cn("text-[11px] font-bold", globalAccountId === acc.id ? "text-[#0057ff]" : "text-[#0f1923]")}>{acc.id}</span>
                          <span className="text-[9px] text-[#7a92a8]">{acc.broker}</span>
                        </div>
                        {globalAccountId === acc.id && <Check size={12} className="ml-auto text-[#0057ff]" />}
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* User Menu */}
          <div className="relative">
            <button 
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center justify-center w-7 h-7 rounded-full border border-[#dde4ee] bg-[#f5f7fb] text-[#7a92a8] hover:text-[#0057ff] hover:border-[#0057ff] transition-all cursor-pointer overflow-hidden"
            >
              <User size={14} />
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-[30]" onClick={() => setUserMenuOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 5, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.98 }}
                    className="absolute top-full right-0 mt-1 w-[180px] bg-white border border-[#dde4ee] rounded-lg shadow-xl z-[40] py-1 overflow-hidden"
                  >
                    <div className="px-3 py-3 border-b border-[#f1f5f9] flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#0057ff]/10 flex items-center justify-center text-[#0057ff]">
                        <User size={16} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[11px] font-bold text-[#0f1923]">Giang Nguyen</span>
                        <span className="text-[9px] text-[#7a92a8]">Pro Member</span>
                      </div>
                    </div>
                    <button className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-medium text-[#475569] hover:bg-[#f8fafc] transition-colors border-0 bg-transparent cursor-pointer">
                      <Settings size={12} /> Hồ sơ cá nhân
                    </button>
                    <button className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-medium text-[#475569] hover:bg-[#f8fafc] transition-colors border-0 bg-transparent cursor-pointer">
                      <ShieldCheck size={12} /> Bảo mật
                    </button>
                    <div className="h-px bg-[#f1f5f9] my-1" />
                    <button className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold text-[#f03050] hover:bg-[#fff1f2] transition-colors border-0 bg-transparent cursor-pointer">
                      <ArrowDownRight size={12} className="rotate-45" /> Đăng xuất
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
          
          <button 
            onClick={handleRefresh}
            className={cn(
              "flex items-center justify-center w-7 h-7 rounded border border-[#dde4ee] bg-[#f5f7fb] text-[#7a92a8] hover:text-[#0057ff] hover:border-[#0057ff] hover:bg-[#0057ff]/10 transition-all",
              isRefreshing && "animate-spin text-[#0057ff]"
            )}
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="flex-1 overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && activeSubTab === 'assets_base' && (
            <BaseScreen accountId={globalAccountId} />
          )}

          {activeTab === 'dashboard' && activeSubTab === 'assets_derivatives' && (
            <DerivativesAssetsScreen accountId={globalAccountId} />
          )}

          {activeTab === 'dashboard' && activeSubTab === 'performance' && (
            <PerformanceScreen accountId={globalAccountId} />
          )}

          {activeTab === 'base' && activeSubTab === 'order' && (
            <BaseOrderScreen accountId={globalAccountId} setAccountId={setGlobalAccountId} />
          )}
          
          {activeTab === 'base' && activeSubTab === 'holding' && (
            <BaseScreen accountId={globalAccountId} />
          )}

          {activeTab === 'base' && activeSubTab === 'orderbook' && (
            <div className="flex-1 flex flex-col p-4 bg-[#f5f7fb] overflow-hidden">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-[#0f1923]">Sổ lệnh cơ sở</h2>
              </div>
              <OrderBook isHistory={false} accountId={globalAccountId} />
            </div>
          )}

          {activeTab === 'base' && activeSubTab === 'history' && (
            <div className="flex-1 flex flex-col p-4 bg-[#f5f7fb] overflow-hidden">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-[#0f1923]">Lịch sử lệnh cơ sở</h2>
              </div>
              <OrderBook isHistory={true} accountId={globalAccountId} />
            </div>
          )}

          {activeTab === 'base' && activeSubTab === 'createbot' && <PlaceholderScreen title="Tạo Bot (AA/TWAP/VWAP)" />}
          {activeTab === 'base' && activeSubTab === 'botperf' && <PlaceholderScreen title="Hiệu suất Bot" />}

          {activeTab === 'derivatives' && (
            <div key="derivatives" className="flex-1 flex flex-col items-center justify-center bg-white">
              <div className="flex flex-col items-center gap-4 max-w-md text-center">
                <div className="w-16 h-16 rounded-full bg-[#0057ff]/10 flex items-center justify-center text-[#0057ff]">
                  <Zap size={32} />
                </div>
                <h2 className="text-xl font-bold text-[#0f1923]">Thị trường Phái sinh</h2>
                <p className="text-sm text-[#7a92a8]">
                  Tính năng giao dịch phái sinh đang được nâng cấp. Vui lòng quay lại sau.
                </p>
                <div className="flex gap-2 mt-2">
                  <span className="px-3 py-1 bg-[#f1f5f9] rounded text-[10px] font-bold text-[#475569] uppercase tracking-wider">{activeSubTab}</span>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'connect' && (
            <div key="connect" className="flex-1 flex flex-col overflow-hidden">
              <ConnectScreen />
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function PlaceholderScreen({ title }: { title: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="flex-1 flex flex-col items-center justify-center gap-4 text-[#7a92a8]"
    >
      <Activity size={48} className="opacity-30" />
      <div className="font-mono text-xs uppercase tracking-[0.2em]">{title} — Coming soon</div>
    </motion.div>
  );
}

function ConnectScreen() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex-1 flex flex-col items-center justify-center gap-4 text-[#7a92a8]"
    >
      <LinkIcon size={48} className="opacity-30" />
      <div className="font-mono text-xs uppercase tracking-[0.2em]">Quản lý tài khoản CTCK — Coming soon</div>
    </motion.div>
  );
}

function PerformanceScreen({ accountId }: { accountId: string }) {
  const currentAccount = ACC.find(a => a.id === accountId) || ACC[0];
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex-1 flex flex-col overflow-hidden bg-[#f1f5f9]"
    >
      {/* Metric Row */}
      <div className="grid grid-cols-6 bg-white border-b border-[#dde4ee] shadow-sm shrink-0">
        <MetricCard label="Tổng tài sản" value={fmt(currentAccount.buyingPower * 3)} sub="↑ 42.60% hôm qua" trend="up" />
        <MetricCard label="Tài sản ròng" value={fmt(currentAccount.buyingPower)} sub="↑ 10.94%" trend="up" />
        <MetricCard label="Cổ phiếu" value={fmt(currentAccount.buyingPower * 2)} sub="68.76% tổng TS" trend="neutral" />
        <MetricCard label="Nợ margin" value={fmt(currentAccount.debt)} sub="Tỷ lệ 68.43%" trend="down" />
        <MetricCard label="LNST hôm nay" value="+139.63M" sub="+10.94%" trend="up" />
        <MetricCard label="vs VN-Index YTD" value="−4.03%" sub="Underperform" trend="down" />
      </div>

      {/* Body Grid */}
      <div className="flex-1 grid grid-cols-4 overflow-hidden gap-px bg-[#dde4ee]">
        {/* Col 1: Allocation & Debt */}
        <div className="flex flex-col bg-white overflow-y-auto custom-scrollbar">
          <SectionHeader title="Phân bổ tài sản" value="5,284.96M" />
          <div className="p-6 flex flex-col items-center bg-gradient-to-b from-[#f8fafc] to-white">
            <div className="relative w-36 h-36">
              <Doughnut 
                data={{
                  datasets: [{
                    data: [58.35, 26.51, 15.14],
                    backgroundColor: ['#0057ff', '#00b87a', '#f5a623'],
                    borderWidth: 0,
                    hoverOffset: 4
                  }]
                }}
                options={{ 
                  cutout: '80%',
                  plugins: { tooltip: { enabled: false }, legend: { display: false } } 
                }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[9px] font-mono font-bold text-[#94a3b8] uppercase tracking-widest">Net/Total</span>
                <span className="text-lg font-mono font-bold text-[#0057ff]">31.5%</span>
              </div>
            </div>
          </div>
          
          <div className="px-4 pb-4 space-y-0.5">
            <AllocationRow label="Cổ phiếu" percent={58.35} value="3,084.08M" color="#0057ff" />
            <AllocationRow label="Tiền mặt" percent={26.51} value="1,400.88M" color="#00b87a" />
            <AllocationRow label="Phái sinh" percent={15.14} value="800.00M" color="#f5a623" />
          </div>

          <SectionHeader title="Chi tiết tài sản" />
          <div className="divide-y divide-[#dde4ee]/40">
            <div className="p-4 bg-[#f8fafc]/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-[#0f1923] uppercase tracking-wider">Tiền mặt</span>
                <span className="text-xs font-mono font-bold text-[#00b87a]">{fmt(1400883975)}</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#64748b]">Tiền có thể rút</span>
                  <span className="font-mono text-[#0f1923]">1,200.0M</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#64748b]">Tiền chờ về</span>
                  <span className="font-mono text-[#0f1923]">200.8M</span>
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-[#f8fafc]/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-[#0f1923] uppercase tracking-wider">Phái sinh</span>
                <span className="text-xs font-mono font-bold text-[#f5a623]">{fmt(800000000)}</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#64748b]">Ký quỹ HĐTL</span>
                  <span className="font-mono text-[#0f1923]">650.0M</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#64748b]">Lãi/Lỗ vị thế</span>
                  <span className="font-mono text-[#00b87a]">+150.0M</span>
                </div>
              </div>
            </div>
          </div>

          <SectionHeader title="Nợ Margin" value="68.43%" color="red" />
          <div className="p-5 space-y-4">
            <div className="h-1.5 bg-[#f1f5f9] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#f03050] to-[#ff6070] rounded-full" style={{ width: '68.43%' }} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono font-bold text-[#f03050]">−3,069.0M</span>
              <span className="text-[9px] font-mono font-bold text-[#94a3b8] uppercase tracking-widest">Ròng: 1,415.9M</span>
            </div>
          </div>

          <SectionHeader title="Lãi / Lỗ theo kỳ" />
          <div className="grid grid-cols-2 gap-px bg-[#dde4ee]">
            <PLCard label="1 Ngày" value="+139.6M" percent="+10.94%" trend="up" />
            <PLCard label="1 Tháng" value="−89.1M" percent="−7.51%" trend="down" />
            <PLCard label="1 Năm" value="−91.5M" percent="−4.03%" trend="down" />
            <PLCard label="YTD" value="−91.5M" percent="−4.03%" trend="down" />
          </div>
        </div>

        {/* Col 2: Stocks & Sectors */}
        <div className="flex flex-col border-r border-[#dde4ee] bg-white overflow-y-auto custom-scrollbar">
          <SectionHeader title="Danh mục cổ phiếu" value="3,084.08M" />
          <div className="divide-y divide-[#d8e0ea]">
            {STOCKS.map(stock => (
              <StockRow 
                key={stock.symbol} 
                symbol={stock.symbol}
                name={stock.name}
                weight={stock.weight}
                change={stock.change}
              />
            ))}
          </div>

          <SectionHeader title="Tỷ trọng danh mục" />
          <div className="p-4 h-44">
            <Doughnut 
              data={{
                labels: STOCKS.map(s => s.symbol),
                datasets: [{
                  data: STOCKS.map(s => s.weight),
                  backgroundColor: ['#0057ff', '#1a78ff', '#00b87a', '#00dfa0', '#e07b00', '#f5a623', '#6366f1', '#a78bfa'],
                  borderWidth: 2,
                  borderColor: '#fff'
                }]
              }}
              options={{ 
                maintainAspectRatio: false,
                plugins: { 
                  legend: { 
                    position: 'right',
                    labels: { boxWidth: 8, font: { family: 'IBM Plex Mono', size: 9 } }
                  } 
                } 
              }}
            />
          </div>

          <SectionHeader title="Phân bổ ngành" />
          <div className="p-4 h-40">
            <Bar 
              data={{
                labels: ['Ngân hàng', 'Thép', 'Công nghệ', 'BĐS', 'Tiêu dùng'],
                datasets: [{
                  data: [41.2, 15.6, 13.9, 8.7, 7.3],
                  backgroundColor: ['#0057ff', '#f03050', '#6366f1', '#e07b00', '#00b87a'],
                  borderRadius: 3
                }]
              }}
              options={{
                indexAxis: 'y',
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { x: { display: false }, y: { grid: { display: false }, ticks: { font: { family: 'IBM Plex Mono', size: 9 } } } }
              }}
            />
          </div>
        </div>

        {/* Col 3: Charts */}
        <div className="flex flex-col border-r border-[#dde4ee] bg-white overflow-hidden">
          <div className="flex-1 flex flex-col border-b border-[#dde4ee]">
            <ChartHeader title="Tỷ suất lợi nhuận · So sánh" />
            <div className="flex-1 p-4">
              <Line 
                data={{
                  labels: DATES,
                  datasets: [
                    {
                      label: 'Danh mục',
                      data: [0, 6.24, 3.85, 5.23, 5.06, 3.2, -1.2, -4.5, -7.1, -9.23, -7.51],
                      borderColor: '#0057ff',
                      backgroundColor: 'rgba(0, 87, 255, 0.1)',
                      fill: true,
                      tension: 0.4
                    },
                    {
                      label: 'VN-Index',
                      data: [0, 1.2, 0.8, 2.1, 3.5, 2.8, 1.5, 0.2, -0.8, -1.2, -0.5],
                      borderColor: '#aab5c0',
                      borderDash: [5, 5],
                      tension: 0.4
                    }
                  ]
                }}
                options={chartOptions}
              />
            </div>
          </div>
          <div className="flex-1 flex flex-col">
            <ChartHeader title="Lịch sử NAV & Tỷ lệ nợ" />
            <div className="flex-1 p-4">
              <Bar 
                data={{
                  labels: DATES,
                  datasets: [
                    {
                      label: 'NAV',
                      data: [1050, 1380, 1220, 1320, 1435, 1310, 1180, 980, 820, 720, 1416],
                      backgroundColor: 'rgba(0, 87, 255, 0.6)',
                      borderRadius: 2
                    }
                  ]
                }}
                options={chartOptions}
              />
            </div>
          </div>
        </div>

        {/* Col 4: Charts */}
        <div className="flex flex-col bg-white overflow-hidden">
          <div className="flex-1 flex flex-col border-b border-[#dde4ee]">
            <ChartHeader title="Lãi / Lỗ từng ngày · 30 ngày" />
            <div className="flex-1 p-4">
              <Bar 
                data={{
                  labels: Array.from({ length: 30 }, (_, i) => `D${i+1}`),
                  datasets: [{
                    data: [12, -8, 23, 5, -15, 31, -4, 18, 9, -22, 14, 7, -19, 28, -3, 11, -7, 16, -11, 25, -9, 6, -14, 8, -26, 4, -18, 33, -5, 139],
                    backgroundColor: (ctx) => (ctx.raw as number) >= 0 ? '#00b87a' : '#f03050',
                    borderRadius: 2
                  }]
                }}
                options={{
                  ...chartOptions,
                  scales: { ...chartOptions.scales, x: { ...chartOptions.scales?.x, display: false } }
                }}
              />
            </div>
          </div>
          <div className="flex-1 flex flex-col">
            <ChartHeader title="Cơ cấu tài sản theo thời gian" />
            <div className="flex-1 p-4">
              <Line 
                data={{
                  labels: DATES,
                  datasets: [
                    {
                      label: 'Cổ phiếu',
                      data: [74, 72, 75, 73, 70, 72, 74, 76, 77, 78, 69],
                      borderColor: '#0057ff',
                      backgroundColor: 'rgba(0, 87, 255, 0.1)',
                      fill: true,
                      tension: 0.4
                    },
                    {
                      label: 'Tiền',
                      data: [26, 28, 25, 27, 30, 28, 26, 24, 23, 22, 31],
                      borderColor: '#00b87a',
                      backgroundColor: 'rgba(0, 184, 122, 0.1)',
                      fill: true,
                      tension: 0.4
                    }
                  ]
                }}
                options={{ ...chartOptions, scales: { ...chartOptions.scales, y: { ...chartOptions.scales?.y, min: 0, max: 100 } } }}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface Order {
  id: string;
  account: string;
  time: string;
  symbol: string;
  logo: string;
  exchange: string;
  type: string;
  status: string;
  qty: number;
  price: number;
  matchPrice: number | null;
  matchValue: number | null;
  remaining: number;
  cancellable: boolean;
  isBasket?: boolean;
  basketItems?: Order[];
}

const MOCK_ORDERS: Order[] = [
  { 
    id: '34fae022-3b6b-422e-b3cb-fb4...', 
    account: 'Nghia-Thuong', 
    time: '13/03/2026', 
    symbol: '2 mã', 
    logo: '', 
    exchange: '', 
    type: 'LO - Mua', 
    status: '', 
    qty: 200, 
    price: 0, 
    matchPrice: null, 
    matchValue: null, 
    remaining: 0, 
    cancellable: true,
    isBasket: true,
    basketItems: [
      { id: '26031300119949', account: 'Nghia-Thuong', time: '13/03/2026', symbol: 'SHB', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/SHB.png', exchange: 'HOSE', type: 'LO - Mua', status: 'Khớp toàn phần', qty: 100, price: 14800, matchPrice: 14800, matchValue: 1480000, remaining: 0, cancellable: false },
      { id: '26031300119948', account: 'Nghia-Thuong', time: '13/03/2026', symbol: 'SSB', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/SSB.png', exchange: 'HOSE', type: 'LO - Mua', status: 'Khớp toàn phần', qty: 100, price: 16450, matchPrice: 16450, matchValue: 1645000, remaining: 0, cancellable: false },
    ]
  },
  { id: '26031200119016', account: 'Nghia-Thuong', time: '12/03/2026', symbol: 'PVG', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/PVG.png', exchange: 'HNX', type: 'LO - Mua', status: 'Từ chối', qty: 100, price: 7300, matchPrice: null, matchValue: null, remaining: 100, cancellable: false },
  { id: '26031200119015', account: 'Nghia-Thuong', time: '12/03/2026', symbol: 'VIB', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/VIB.png', exchange: 'HOSE', type: 'LO - Mua', status: 'Từ chối', qty: 100, price: 16650, matchPrice: null, matchValue: null, remaining: 100, cancellable: false },
  { id: '26031200119014', account: 'Nghia-Thuong', time: '12/03/2026', symbol: 'SHS', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/SHS.png', exchange: 'HNX', type: 'LO - Mua', status: 'Từ chối', qty: 100, price: 16700, matchPrice: null, matchValue: null, remaining: 100, cancellable: false },
  { id: '26031200119009', account: 'Nghia-Thuong', time: '12/03/2026', symbol: 'SHS', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/SHS.png', exchange: 'HNX', type: 'LO - Mua', status: 'Từ chối', qty: 100, price: 16700, matchPrice: null, matchValue: null, remaining: 100, cancellable: false },
  { id: '26031200119008', account: 'Nghia-Thuong', time: '12/03/2026', symbol: 'PVG', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/PVG.png', exchange: 'HNX', type: 'LO - Mua', status: 'Từ chối', qty: 100, price: 7300, matchPrice: null, matchValue: null, remaining: 100, cancellable: false },
  { id: '26031200119007', account: 'Nghia-Thuong', time: '12/03/2026', symbol: 'VIB', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/VIB.png', exchange: 'HOSE', type: 'LO - Mua', status: 'Từ chối', qty: 100, price: 16650, matchPrice: null, matchValue: null, remaining: 100, cancellable: false },
  { 
    id: '7f4ee67a-bb38-4760-952b-c7d...', 
    account: 'Nghia-Thuong', 
    time: '12/03/2026', 
    symbol: '2 mã', 
    logo: '', 
    exchange: '', 
    type: 'LO - Mua', 
    status: '', 
    qty: 200, 
    price: 0, 
    matchPrice: null, 
    matchValue: null, 
    remaining: 0, 
    cancellable: true,
    isBasket: true,
    basketItems: [
      { id: '26031200119005', account: 'Nghia-Thuong', time: '12/03/2026', symbol: 'SHS', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/SHS.png', exchange: 'HNX', type: 'LO - Mua', status: 'Từ chối', qty: 100, price: 16700, matchPrice: null, matchValue: null, remaining: 100, cancellable: false },
      { id: '26031200119004', account: 'Nghia-Thuong', time: '12/03/2026', symbol: 'PVG', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/PVG.png', exchange: 'HNX', type: 'LO - Mua', status: 'Từ chối', qty: 100, price: 7300, matchPrice: null, matchValue: null, remaining: 100, cancellable: false },
    ]
  },
  { id: '26031200119002', account: 'Nghia-Thuong', time: '12/03/2026', symbol: 'SHS', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/SHS.png', exchange: 'HNX', type: 'LO - Mua', status: 'Từ chối', qty: 100, price: 16700, matchPrice: null, matchValue: null, remaining: 100, cancellable: false },
  { id: '26031200119001', account: 'Nghia-Thuong', time: '12/03/2026', symbol: 'VIB', logo: 'https://raw.githubusercontent.com/vunghia/stock-logos/main/logos/VIB.png', exchange: 'HOSE', type: 'LO - Mua', status: 'Từ chối', qty: 100, price: 16650, matchPrice: null, matchValue: null, remaining: 100, cancellable: false },
];

const fmt = (v: number) => new Intl.NumberFormat("vi-VN").format(Math.round(v || 0));

function OrderBook({ isHistory = false, accountId }: { isHistory?: boolean, accountId: string }) {
  const [orderBookType, setOrderBookType] = useState('all');
  const [obFilterOpen, setObFilterOpen] = useState(false);
  const [obFilterAccount, setObFilterAccount] = useState('all');
  const [obFilterSide, setObFilterSide] = useState('all');
  const [obFilterStatus, setObFilterStatus] = useState('all');
  const [obFilterStyle, setObFilterStyle] = useState('all');
  const [obActionMenuId, setObActionMenuId] = useState<string | null>(null);
  const [expandedBaskets, setExpandedBaskets] = useState<Record<string, boolean>>({});

  const toggleBasket = (id: string) => {
    setExpandedBaskets(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredOrders = MOCK_ORDERS.filter(order => {
    if (orderBookType === 'single' && order.isBasket) return false;
    if (orderBookType === 'basket' && !order.isBasket) return false;
    return true;
  });

  return (
    <div className="flex-1 min-h-0 border border-[#dfe3e8] rounded-lg bg-white flex flex-col overflow-hidden">
      <div className="p-2 flex items-center justify-between gap-2 border-b border-[#dfe3e8]">
        <div className="flex items-center gap-0.5 p-0.5 bg-[#eff3f7] rounded-[10px]">
          {[
            { id: 'all', label: 'Tất cả' },
            { id: 'single', label: 'Lệnh lẻ' },
            { id: 'basket', label: 'Lệnh theo rổ' }
          ].map(type => (
            <button 
              key={type.id}
              onClick={() => setOrderBookType(type.id)}
              className={cn("h-[30px] min-w-[84px] px-2.5 border-0 bg-transparent rounded-lg text-[12px] font-semibold cursor-pointer", orderBookType === type.id ? "bg-white text-[#334a5d] shadow-sm" : "text-[#5f7386]")}
            >
              {type.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <button className="w-[30px] h-[30px] border border-[#dfe3e8] bg-white rounded-lg text-[#587086] cursor-pointer font-semibold flex items-center justify-center hover:bg-[#f4f6f8]">
            <RefreshCw size={14} />
          </button>
          <button 
            onClick={() => setObFilterOpen(!obFilterOpen)}
            className={cn("h-[30px] px-2.5 border rounded-lg cursor-pointer font-semibold flex items-center gap-2", obFilterOpen ? "bg-[#eaf7f7] border-[#9acdcc] text-[#12928f]" : "bg-white border-[#dfe3e8] text-[#587086]")}
          >
            <Settings size={14} /> Bộ lọc
          </button>
        </div>
      </div>

      {obFilterOpen && (
        <div className={cn(
          "grid gap-2 p-2 border-b border-[#dfe3e8] bg-[#f8fafc]",
          isHistory ? "grid-cols-7" : "grid-cols-6"
        )}>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#7a8ea0] font-semibold">Tài khoản</label>
            <select 
              value={obFilterAccount}
              onChange={(e) => setObFilterAccount(e.target.value)}
              className="h-[30px] border border-[#dfe3e8] rounded-lg px-2 text-[#43586b] bg-white outline-none text-[12px]"
            >
              <option value="all">Tất cả</option>
              {ACC.map(acc => <option key={acc.id} value={acc.id}>{acc.label}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#7a8ea0] font-semibold">Loại lệnh</label>
            <select 
              value={obFilterSide}
              onChange={(e) => setObFilterSide(e.target.value)}
              className="h-[30px] border border-[#dfe3e8] rounded-lg px-2 text-[#43586b] bg-white outline-none text-[12px]"
            >
              <option value="all">Tất cả</option>
              <option value="buy">Mua</option>
              <option value="sell">Bán</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#7a8ea0] font-semibold">DM đầu tư</label>
            <select className="h-[30px] border border-[#dfe3e8] rounded-lg px-2 text-[#43586b] bg-white outline-none text-[12px]">
              <option>Tất cả</option>
              {ACC.find(a => a.id === accountId)?.portfolios.map(p => <option key={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#7a8ea0] font-semibold">Kiểu lệnh</label>
            <select 
              value={obFilterStyle}
              onChange={(e) => setObFilterStyle(e.target.value)}
              className="h-[30px] border border-[#dfe3e8] rounded-lg px-2 text-[#43586b] bg-white outline-none text-[12px]"
            >
              <option value="all">Tất cả</option>
              <option value="lo">LO</option>
              <option value="mp">MP</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#7a8ea0] font-semibold">Trạng thái</label>
            <select 
              value={obFilterStatus}
              onChange={(e) => setObFilterStatus(e.target.value)}
              className="h-[30px] border border-[#dfe3e8] rounded-lg px-2 text-[#43586b] bg-white outline-none text-[12px]"
            >
              <option value="all">Tất cả</option>
              <option value="pending">Chờ khớp</option>
              <option value="matched">Đã khớp</option>
              <option value="cancelled">Đã hủy</option>
              <option value="rejected">Từ chối</option>
            </select>
          </div>
          {isHistory && (
            <div className="flex flex-col gap-1">
              <label className="text-[11px] text-[#7a8ea0] font-semibold">Thời gian</label>
              <div className="h-[30px] border border-[#dfe3e8] rounded-lg px-2 bg-white flex items-center justify-between text-[#43586b] cursor-pointer">
                <span className="text-[12px]">08/03/2026 - 14/03/2026</span>
                <Calendar size={14} className="text-[#919eab]" />
              </div>
            </div>
          )}
          <div className="flex flex-col gap-1 justify-end">
            <button 
              onClick={() => {
                setObFilterAccount('all');
                setObFilterSide('all');
                setObFilterStatus('all');
                setObFilterStyle('all');
              }}
              className="h-[30px] border border-[#dfe3e8] rounded-lg px-2 text-[#637381] bg-white hover:bg-[#f4f6f8] font-semibold cursor-pointer text-[12px]"
            >
              Xóa bộ lọc
            </button>
          </div>
        </div>
      )}

      <div className="px-4 py-1.5 bg-[#f4f7fa] text-[11px] text-[#919eab] text-center border-b border-[#dfe3e8]">
        Đang tải 2/7 tài khoản...
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        <table className="w-full min-w-[1400px] border-collapse">
          <thead>
            <tr className="bg-[#f8fafc] border-b border-[#dfe3e8]">
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-left text-[11px] font-bold text-[#637381] w-[140px]">
                <div className="flex items-center gap-2">
                  <Search size={14} className="text-[#919eab]" />
                  ID lệnh
                </div>
              </th>
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-left text-[11px] font-bold text-[#637381]">Tài khoản</th>
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-left text-[11px] font-bold text-[#637381]">Thời gian</th>
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-left text-[11px] font-bold text-[#637381]">Mã CP</th>
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-left text-[11px] font-bold text-[#637381]">Sàn</th>
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-left text-[11px] font-bold text-[#637381]">Loại lệnh</th>
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-left text-[11px] font-bold text-[#637381]">Trạng thái</th>
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-right text-[11px] font-bold text-[#637381]">KL (CP)</th>
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-right text-[11px] font-bold text-[#637381]">Giá đặt</th>
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-right text-[11px] font-bold text-[#637381]">Giá khớp</th>
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-right text-[11px] font-bold text-[#637381]">Giá trị khớp</th>
              <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-right text-[11px] font-bold text-[#637381]">KL còn lại</th>
              {!isHistory && <th className="sticky top-0 z-[2] bg-[#f8fafc] p-2 text-center text-[11px] font-bold text-[#637381] w-[60px]">Action</th>}
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order, idx) => (
              <React.Fragment key={order.id}>
                <tr className="border-b border-[#f4f6f8] hover:bg-[#f8fafc] transition-colors group">
                  <td className="p-2 text-[12px] text-[#212b36]">
                    <div className="flex items-center gap-1">
                      {order.isBasket && (
                        <button 
                          onClick={() => toggleBasket(order.id)}
                          className="p-0.5 hover:bg-[#dfe3e8] rounded cursor-pointer border-0 bg-transparent"
                        >
                          {expandedBaskets[order.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </button>
                      )}
                      {order.id}
                    </div>
                  </td>
                  <td className="p-2 text-[12px] text-[#212b36]">{order.account}</td>
                  <td className="p-2 text-[12px] text-[#212b36]">{order.time}</td>
                  <td className="p-2 text-[12px] text-[#212b36]">
                    {order.isBasket ? (
                      <span className="text-[#637381]">{order.symbol}</span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <img src={order.logo} className="w-4 h-4 rounded-sm" referrerPolicy="no-referrer" />
                        <span className="font-bold">{order.symbol}</span>
                      </div>
                    )}
                  </td>
                  <td className="p-2 text-[12px] text-[#212b36]">{order.exchange}</td>
                  <td className={cn(
                    "p-2 text-[12px] font-bold",
                    order.type.includes('Mua') ? "text-[#07c55c]" : "text-[#ff4d4f]"
                  )}>
                    {order.type}
                  </td>
                  <td className={cn(
                    "p-2 text-[12px] font-medium",
                    order.status === 'Từ chối' || order.status === 'Đã hủy' || order.status === 'Hết hiệu lực' ? "text-[#ff4d4f]" : 
                    order.status === 'Đã khớp' ? "text-[#07c55c]" : 
                    order.status === 'Chờ khớp' ? "text-[#00b2a9]" : "text-[#212b36]"
                  )}>
                    {order.status}
                  </td>
                  <td className="p-2 text-[12px] text-[#212b36] text-right">{order.isBasket ? '' : fmt(order.qty)}</td>
                  <td className="p-2 text-[12px] text-[#212b36] text-right">{order.isBasket ? '' : fmt(order.price)}</td>
                  <td className="p-2 text-[12px] text-[#212b36] text-right">{order.matchPrice ? fmt(order.matchPrice) : (order.isBasket ? '' : '-')}</td>
                  <td className="p-2 text-[12px] text-[#212b36] text-right">{order.matchValue ? fmt(order.matchValue) : (order.isBasket ? '' : '-')}</td>
                  <td className="p-2 text-[12px] text-[#212b36] text-right">{order.isBasket ? '' : fmt(order.remaining)}</td>
                  {!isHistory && (
                    <td className="p-2 text-center relative">
                      {order.cancellable && (
                        <div className="relative inline-block">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setObActionMenuId(obActionMenuId === order.id ? null : order.id);
                            }}
                            className="p-1 hover:bg-[#dfe3e8] rounded-md transition-colors cursor-pointer border-0 bg-transparent"
                          >
                            <MoreVertical size={16} className="text-[#637381]" />
                          </button>
                          {obActionMenuId === order.id && (
                            <>
                              <div 
                                className="fixed inset-0 z-[25]" 
                                onClick={() => setObActionMenuId(null)}
                              ></div>
                              <div className="absolute right-0 top-full mt-1 w-32 bg-white border border-[#dfe3e8] rounded-lg shadow-xl z-[30] py-1">
                                <button 
                                  onClick={() => {
                                    alert(`Hủy lệnh ${order.id}`);
                                    setObActionMenuId(null);
                                  }}
                                  className="w-full text-left px-3 py-2 text-[12px] text-[#ff4d4f] hover:bg-[#fff1f0] transition-colors border-0 bg-transparent cursor-pointer font-semibold"
                                >
                                  Hủy lệnh
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  )}
                </tr>
                {order.isBasket && expandedBaskets[order.id] && order.basketItems?.map((item, bIdx) => (
                  <tr key={`${order.id}-${bIdx}`} className="bg-[#f8fafc] border-b border-[#f4f6f8]">
                    <td className="p-2 pl-8 text-[12px] text-[#637381]">{item.id}</td>
                    <td className="p-2 text-[12px] text-[#637381]">{item.account}</td>
                    <td className="p-2 text-[12px] text-[#637381]">{item.time}</td>
                    <td className="p-2 text-[12px] text-[#212b36]">
                      <div className="flex items-center gap-2">
                        <img src={item.logo} className="w-4 h-4 rounded-sm" referrerPolicy="no-referrer" />
                        <span className="font-bold">{item.symbol}</span>
                      </div>
                    </td>
                    <td className="p-2 text-[12px] text-[#637381]">{item.exchange}</td>
                    <td className="p-2 text-[12px] text-[#637381]">{item.type}</td>
                    <td className={cn(
                      "p-2 text-[12px] font-medium",
                      item.status === 'Từ chối' || item.status === 'Đã hủy' || item.status === 'Hết hiệu lực' ? "text-[#ff4d4f]" : 
                      item.status === 'Đã khớp' || item.status === 'Khớp toàn phần' ? "text-[#07c55c]" : 
                      item.status === 'Chờ khớp' ? "text-[#00b2a9]" : "text-[#212b36]"
                    )}>
                      {item.status}
                    </td>
                    <td className="p-2 text-[12px] text-[#212b36] text-right">{fmt(item.qty)}</td>
                    <td className="p-2 text-[12px] text-[#212b36] text-right">{fmt(item.price)}</td>
                    <td className="p-2 text-[12px] text-[#212b36] text-right">{item.matchPrice ? fmt(item.matchPrice) : '-'}</td>
                    <td className="p-2 text-[12px] text-[#212b36] text-right">{item.matchValue ? fmt(item.matchValue) : '-'}</td>
                    <td className="p-2 text-[12px] text-[#212b36] text-right">{fmt(item.remaining)}</td>
                    {!isHistory && <td className="p-2"></td>}
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-2.5 bg-[#f8fafc] border-t border-[#dfe3e8] flex items-center justify-between text-[12px] text-[#637381]">
        <div className="flex gap-4">
          <span>Tổng số lệnh <b className="text-[#212b36]">10,900</b></span>
          <span>Tổng giá trị dự kiến <b className="text-[#212b36]">132,039,427,000</b></span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span>Số hàng trên mỗi trang:</span>
            <select className="h-7 border border-[#dfe3e8] rounded-md px-1 bg-white outline-none">
              <option>10</option>
            </select>
          </div>
          <span>1-10 trong số 8,456</span>
          <div className="flex gap-2">
            <button className="p-1 border border-[#dfe3e8] rounded-md bg-white hover:bg-[#f4f6f8] cursor-pointer"><ChevronLeft size={16} /></button>
            <button className="p-1 border border-[#dfe3e8] rounded-md bg-white hover:bg-[#f4f6f8] cursor-pointer"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}

function BaseOrderScreen({ accountId, setAccountId }: { accountId: string, setAccountId: (id: string) => void }) {
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [mode, setMode] = useState<'portfolio' | 'symbol'>('portfolio');
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<'portfolio' | 'symbol' | null>('portfolio');
  const [selectedValue, setSelectedValue] = useState<string | null>(ACC[0].portfolios[0].id);
  const [rows, setRows] = useState<any[]>([]);
  const [alloc, setAlloc] = useState(0);
  const [activeTab, setActiveTab] = useState('allocation');
  const [mdSymbol, setMdSymbol] = useState<string | null>(null);
  const [capitalType, setCapitalType] = useState('buy');

  const [accMenuOpen, setAccMenuOpen] = useState(false);
  const [searchAccount, setSearchAccount] = useState('');
  const [symMenuOpen, setSymMenuOpen] = useState(false);

  const currentAccount = ACC.find(a => a.id === accountId) || ACC[0];

  useEffect(() => {
    if (selectedType === 'portfolio' && selectedValue) {
      const p = currentAccount.portfolios.find(x => x.id === selectedValue);
      if (p) {
        setRows(p.symbols.map(sym => createRow(sym)));
        setMdSymbol(p.symbols[0] || null);
      }
    } else if (selectedType === 'symbol' && selectedValue) {
      setRows([createRow(selectedValue)]);
      setMdSymbol(selectedValue);
    } else {
      setRows([]);
      setMdSymbol(null);
    }
  }, [selectedType, selectedValue, accountId]);

  function createRow(symbol: string) {
    const p = currentAccount.positions.find(x => x.symbol === symbol);
    const m = MARKET[symbol] || { ref: 0, market: 0, floor: 0, ceiling: 0 };
    return {
      symbol,
      ref: m.ref,
      market: m.market,
      change: m.market - m.ref,
      floor: m.floor || 0,
      ceiling: m.ceiling || 0,
      available: p ? p.qty : 0,
      pending: p ? p.pending : 0,
      orderQty: 0,
      orderPrice: m.market
    };
  }

  const totalOrderValue = rows.reduce((sum, r) => sum + ((r.orderQty || 0) * (r.orderPrice || 0)), 0);
  const basePower = capitalType === 'margin' ? currentAccount.marginPower : currentAccount.buyingPower;
  const remainingPower = side === 'BUY' ? Math.max(0, basePower - totalOrderValue) : basePower + totalOrderValue;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#f5f7fb] text-[#212b36] text-[13px]">
      <div className="flex-1 flex bg-white border border-[#e7ebef] rounded-lg overflow-hidden m-2.5">
        {/* Left Section */}
        <section className="flex-1 min-w-0 flex flex-col bg-white">
          <div className="p-[10px_12px] flex gap-3 items-center border-b border-[#dfe3e8]">
            <div className="flex items-center gap-2 min-w-0 relative">
              <label className="text-[#637381] font-medium whitespace-nowrap">TK:</label>
              <div className="relative w-[180px]">
                <button 
                  onClick={() => { setAccMenuOpen(!accMenuOpen); setSymMenuOpen(false); }}
                  className="w-full h-[34px] border border-[#dfe3e8] rounded-md bg-white px-2.5 flex items-center justify-between gap-2 cursor-pointer hover:border-[#00b2a9] transition-colors"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <img src={currentAccount.logo} alt={currentAccount.broker} className="w-4 h-4 rounded-sm" referrerPolicy="no-referrer" />
                    <span className="overflow-hidden text-ellipsis whitespace-nowrap text-[#212b36] font-bold">{currentAccount.id}</span>
                  </div>
                  <ChevronDown size={14} className={cn("text-[#637381] transition-transform", accMenuOpen && "rotate-180")} />
                </button>
                {accMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-[19]" onClick={() => setAccMenuOpen(false)} />
                    <div className="absolute top-[calc(100%+6px)] left-0 w-[320px] bg-white border border-[#dfe3e8] rounded-lg shadow-xl overflow-hidden z-[20]">
                      <div className="p-3 border-b border-[#dfe3e8]">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#919eab]" size={16} />
                          <input 
                            type="text" 
                            placeholder="Tìm kiếm tiểu khoản..." 
                            className="w-full pl-10 pr-4 py-2 border border-[#00b2a9] rounded-full text-[13px] focus:outline-none"
                            value={searchAccount}
                            onChange={(e) => setSearchAccount(e.target.value)}
                            autoFocus
                          />
                        </div>
                      </div>
                      <div className="max-h-[240px] overflow-auto">
                        {ACC.filter(a => a.id.includes(searchAccount) || a.label.toLowerCase().includes(searchAccount.toLowerCase())).map(a => (
                          <button 
                            key={a.id}
                            onClick={() => { setAccountId(a.id); setAccMenuOpen(false); }}
                            className={cn(
                              "w-full border-0 bg-transparent text-left p-3 cursor-pointer flex items-start gap-3 hover:bg-[#f4f6f8] transition-colors",
                              a.id === accountId && "bg-[#f4f6f8]"
                            )}
                          >
                            <div className="w-10 h-10 border border-[#dfe3e8] rounded flex items-center justify-center bg-white flex-shrink-0">
                              <img src={a.logo} alt={a.broker} className="w-6 h-6" referrerPolicy="no-referrer" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-[13px] font-bold text-[#212b36] truncate">{a.label} - Thường</div>
                              <div className="text-[11px] text-[#637381]">Sức mua: {fmt(a.buyingPower)}</div>
                            </div>
                            {a.id === accountId && <Check size={16} className="text-[#212b36] mt-1" />}
                          </button>
                        ))}
                      </div>
                      <div className="p-3 border-t border-[#dfe3e8]">
                        <button className="w-full py-2 bg-[#e0f5f5] text-[#00b2a9] rounded-lg text-[13px] font-bold flex items-center justify-center gap-2 hover:bg-[#cceeee] transition-colors border-0 cursor-pointer">
                          <Plus size={18} /> Kết nối CTCK
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <label className="text-[#637381] font-medium whitespace-nowrap">DM:</label>
              <div className="relative flex-1 max-w-[42vw]">
                <div 
                  className="flex items-center gap-2 px-3 py-1.5 border-b border-[#dfe3e8] w-full cursor-pointer hover:border-[#00b2a9] transition-colors"
                  onClick={() => { setSymMenuOpen(!symMenuOpen); setAccMenuOpen(false); }}
                >
                  <span className="text-[#212b36] text-[13px] font-bold overflow-hidden text-ellipsis whitespace-nowrap flex-1">
                    {selectedType === 'portfolio' ? (currentAccount.portfolios.find(p => p.id === selectedValue)?.name || "Chọn danh mục") : (selectedValue || "Chọn mã cổ phiếu")}
                  </span>
                  {selectedValue && (
                    <X 
                      size={14} 
                      className="text-[#637381] cursor-pointer hover:text-[#ff4d4f]" 
                      onClick={(e) => { e.stopPropagation(); setSelectedType(null); setSelectedValue(null); }} 
                    />
                  )}
                  <ChevronDown 
                    size={14} 
                    className={cn("text-[#637381] transition-transform", symMenuOpen && "rotate-180")} 
                  />
                </div>
                {symMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-[19]" onClick={() => setSymMenuOpen(false)} />
                    <div className="absolute top-[calc(100%+6px)] left-0 w-[420px] bg-white border border-[#dfe3e8] rounded-xl shadow-2xl overflow-hidden z-[20]">
                      <div className="p-3">
                        <div className="flex bg-[#f4f6f8] p-1 rounded-xl mb-3">
                          <button 
                            onClick={() => setMode('portfolio')}
                            className={cn(
                              "flex-1 h-9 border-0 rounded-lg text-[13px] font-bold cursor-pointer transition-all",
                              mode === 'portfolio' ? "bg-white text-[#212b36] shadow-md" : "bg-transparent text-[#637381]"
                            )}
                          >
                            Danh mục
                          </button>
                          <button 
                            onClick={() => setMode('symbol')}
                            className={cn(
                              "flex-1 h-9 border-0 rounded-lg text-[13px] font-bold cursor-pointer transition-all",
                              mode === 'symbol' ? "bg-white text-[#212b36] shadow-md" : "bg-transparent text-[#637381]"
                            )}
                          >
                            Cổ phiếu
                          </button>
                        </div>
                        
                        <div className="max-h-[320px] overflow-auto custom-scrollbar">
                          {mode === 'portfolio' ? (
                            <div className="flex flex-col gap-1">
                              {currentAccount.portfolios.map(p => (
                                <button 
                                  key={p.id}
                                  onClick={() => { setSelectedType('portfolio'); setSelectedValue(p.id); setSymMenuOpen(false); }}
                                  className={cn(
                                    "w-full border-0 bg-transparent text-left p-3 rounded-xl cursor-pointer flex items-center gap-3 hover:bg-[#f4f6f8] transition-colors",
                                    selectedValue === p.id && "bg-[#f4f6f8]"
                                  )}
                                >
                                  <div className="w-10 h-10 border border-[#dfe3e8] rounded-lg flex items-center justify-center bg-white flex-shrink-0">
                                    <img src={currentAccount.logo} alt={currentAccount.broker} className="w-6 h-6" referrerPolicy="no-referrer" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-[14px] font-bold text-[#212b36] truncate">{p.name}</div>
                                    <div className="text-[12px] text-[#637381]">{p.symbols.length} mã đang nắm giữ</div>
                                  </div>
                                  {selectedValue === p.id && <Check size={16} className="text-[#212b36]" />}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <div className="flex flex-col">
                              <div className="px-2 mb-2">
                                <div className="relative">
                                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#919eab]" size={14} />
                                  <input 
                                    className="w-full h-8 pl-9 pr-4 border border-[#dfe3e8] rounded-lg text-[12px] outline-none focus:border-[#00b2a9]"
                                    placeholder="Tìm mã cổ phiếu..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    autoFocus
                                  />
                                </div>
                              </div>
                              <div className="flex flex-col">
                                {Object.keys(MARKET).filter(s => s.toLowerCase().includes(search.toLowerCase())).map(sym => {
                                  const m = MARKET[sym];
                                  const change = m.market - m.ref;
                                  const pct = (change / m.ref) * 100;
                                  return (
                                    <button 
                                      key={sym}
                                      onClick={() => { setSelectedType('symbol'); setSelectedValue(sym); setSymMenuOpen(false); }}
                                      className={cn(
                                        "w-full border-0 bg-transparent text-left p-2.5 rounded-lg cursor-pointer flex items-center gap-3 hover:bg-[#f4f6f8] transition-colors",
                                        selectedValue === sym && "bg-[#f4f6f8]"
                                      )}
                                    >
                                      <div className="w-8 h-8 rounded-full bg-[#f4f6f8] flex items-center justify-center text-[10px] font-bold text-[#637381] flex-shrink-0">
                                        {sym.substring(0, 2)}
                                      </div>
                                      <div className="flex-1 font-bold text-[#212b36]">{sym}</div>
                                      <div className="text-right">
                                        <div className="font-bold text-[#212b36]">{fmt(m.market)}</div>
                                        <div className={cn("text-[11px] font-medium", change > 0 ? "text-[#00b2a9]" : change < 0 ? "text-[#ff4d4f]" : "text-[#ffab00]")}>
                                          {change > 0 ? '+' : ''}{fmt(change)} ({pct.toFixed(2)}%)
                                        </div>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="p-3 border-t border-[#dfe3e8]">
                        <button className="w-full py-2.5 bg-[#e0f5f5] text-[#00b2a9] rounded-xl text-[13px] font-bold flex items-center justify-center gap-2 hover:bg-[#cceeee] transition-colors border-0 cursor-pointer">
                          <Plus size={18} /> Tạo danh mục
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col bg-[#f5f7fb]">
            <div className="h-[46px] px-2.5 bg-white border-b border-[#dfe3e8] flex items-center justify-between gap-2">
              <div className="flex gap-0.5 overflow-auto">
                {[
                  { id: 'allocation', label: 'Bảng phân bổ' },
                  { id: 'market-depth', label: 'Độ sâu thị trường' },
                  { id: 'technical', label: 'Biểu đồ kỹ thuật' },
                  { id: 'order-book', label: 'Sổ lệnh' },
                  { id: 'account-status', label: 'Trạng thái tài khoản' }
                ].map(tab => (
                  <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "border-0 bg-transparent text-[#637381] p-[12px_8px_11px] border-b-2 font-semibold whitespace-nowrap cursor-pointer",
                      activeTab === tab.id ? "text-[#1dbcb9] border-b-[#1dbcb9]" : "border-b-transparent"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 text-[#637381] whitespace-nowrap">
                <span>Số mã:</span>
                <b className="text-[#212b36]">{rows.length}</b>
                <button className="w-7 h-7 border-0 rounded-lg bg-[#d9e1ea] text-[#6e7f91] text-xl leading-none cursor-pointer pb-0.5">+</button>
              </div>
            </div>

            <div className="flex-1 min-h-0 p-2 flex flex-col gap-2">
              {activeTab === 'allocation' && (
                <div className="flex-1 min-h-0 border border-[#dfe3e8] rounded-lg overflow-auto bg-white">
                  <table className="w-full border-collapse table-fixed">
                    <thead>
                      <tr>
                        <th className="bg-[#eff3f7] border-r border-b border-[#dfe3e8] p-[0_8px] h-8 font-semibold text-left sticky top-0 z-[2] w-[20%]">Mã CP</th>
                        <th className="bg-[#eff3f7] border-r border-b border-[#dfe3e8] p-[0_8px] h-8 font-semibold text-right sticky top-0 z-[2] w-[12%]">TC</th>
                        <th className="bg-[#eff3f7] border-r border-b border-[#dfe3e8] p-[0_8px] h-8 font-semibold text-right sticky top-0 z-[2] w-[12%]">Thị giá</th>
                        <th className="bg-[#eff3f7] border-r border-b border-[#dfe3e8] p-[0_8px] h-8 font-semibold text-right sticky top-0 z-[2] w-[16%]">Thay đổi</th>
                        <th className="bg-[#eff3f7] border-r border-b border-[#dfe3e8] p-[0_8px] h-8 font-semibold text-right sticky top-0 z-[2] w-[13%]">Khả dụng</th>
                        <th className="bg-[#eff3f7] border-r border-b border-[#dfe3e8] p-[0_8px] h-8 font-semibold text-right sticky top-0 z-[2] w-[13%]">Chờ về</th>
                        <th className="bg-[#eff3f7] border-r border-b border-[#dfe3e8] p-[0_8px] h-8 font-semibold text-right sticky top-0 z-[2] w-[14%]">KL đặt</th>
                        <th className="bg-[#eff3f7] border-b border-[#dfe3e8] p-[0_8px] h-8 font-semibold text-right sticky top-0 z-[2] w-[14%]">Giá đặt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, i) => {
                        const tone = r.ceiling && r.market >= r.ceiling ? "ceiling" : (r.floor && r.market <= r.floor ? "floor" : (r.market > r.ref ? "up" : (r.market < r.ref ? "down" : "flat")));
                        const toneCls = tone === "ceiling" ? "text-[#7b24eb]" : (tone === "floor" ? "text-[#0eb0c9]" : (tone === "up" ? "text-[#07c55c]" : (tone === "down" ? "text-[#ed163a]" : "text-[#f0b81f]")));
                        return (
                          <tr key={r.symbol}>
                            <td className="p-[0_8px] h-8 border-r border-b border-[#dfe3e8] whitespace-nowrap overflow-hidden text-ellipsis">{r.symbol}</td>
                            <td className={cn("p-[0_8px] h-8 border-r border-b border-[#dfe3e8] text-right text-[#f0b81f]", toneCls)}>{fmt(r.ref)}</td>
                            <td className={cn("p-[0_8px] h-8 border-r border-b border-[#dfe3e8] text-right", toneCls)}>{fmt(r.market)}</td>
                            <td className={cn("p-[0_8px] h-8 border-r border-b border-[#dfe3e8] text-right", toneCls)}>{r.change > 0 ? '+' : ''}{fmt(r.change)}</td>
                            <td className="p-[0_8px] h-8 border-r border-b border-[#dfe3e8] text-right">{r.available ? fmt(r.available) : "-"}</td>
                            <td className="p-[0_8px] h-8 border-r border-b border-[#dfe3e8] text-right">{r.pending ? fmt(r.pending) : "-"}</td>
                            <td className="p-[0_8px] h-8 border-r border-b border-[#dfe3e8]">
                              <div className="flex items-center w-full h-[26px] border border-[#dfe3e8] rounded-md overflow-hidden bg-white">
                                <button 
                                  onClick={() => { const newRows = [...rows]; newRows[i].orderQty = Math.max(0, newRows[i].orderQty - 100); setRows(newRows); }}
                                  className="w-[18px] h-full border-0 bg-white text-[#7e8a98] cursor-pointer hover:bg-[#f6f8fb]"
                                >-</button>
                                <input 
                                  className="w-full h-full border-0 p-[0_4px] text-right outline-none"
                                  value={r.orderQty ? fmt(r.orderQty) : ""}
                                  onChange={(e) => { const v = parseInt(e.target.value.replace(/\./g, '')) || 0; const newRows = [...rows]; newRows[i].orderQty = v; setRows(newRows); }}
                                />
                                <button 
                                  onClick={() => { const newRows = [...rows]; newRows[i].orderQty += 100; setRows(newRows); }}
                                  className="w-[18px] h-full border-0 bg-white text-[#7e8a98] cursor-pointer hover:bg-[#f6f8fb]"
                                >+</button>
                              </div>
                            </td>
                            <td className="p-[0_8px] h-8 border-b border-[#dfe3e8]">
                              <div className="flex items-center w-full h-[26px] border border-[#dfe3e8] rounded-md overflow-hidden bg-white">
                                <button 
                                  onClick={() => { const newRows = [...rows]; newRows[i].orderPrice = Math.max(0, newRows[i].orderPrice - 100); setRows(newRows); }}
                                  className="w-[18px] h-full border-0 bg-white text-[#7e8a98] cursor-pointer hover:bg-[#f6f8fb]"
                                >-</button>
                                <input 
                                  className="w-full h-full border-0 p-[0_4px] text-right outline-none"
                                  value={r.orderPrice ? fmt(r.orderPrice) : ""}
                                  onChange={(e) => { const v = parseInt(e.target.value.replace(/\./g, '')) || 0; const newRows = [...rows]; newRows[i].orderPrice = v; setRows(newRows); }}
                                />
                                <button 
                                  onClick={() => { const newRows = [...rows]; newRows[i].orderPrice += 100; setRows(newRows); }}
                                  className="w-[18px] h-full border-0 bg-white text-[#7e8a98] cursor-pointer hover:bg-[#f6f8fb]"
                                >+</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {rows.length === 0 && (
                    <div className="h-[130px] flex flex-col items-center justify-center gap-2 text-[#637381] font-semibold">
                      <div className="opacity-[.45]">▭ ▭ ▭</div>
                      <div>Không có dữ liệu</div>
                    </div>
                  )}
                </div>
              )}
              {activeTab === 'market-depth' && (
                <div className="flex-1 min-h-0 flex flex-col gap-2">
                  <div className="flex gap-1.5 overflow-x-auto overflow-y-hidden">
                    {rows.map(r => (
                      <button 
                        key={r.symbol}
                        onClick={() => setMdSymbol(r.symbol)}
                        className={cn("h-7 px-2.5 border rounded-lg font-semibold whitespace-nowrap", mdSymbol === r.symbol ? "border-[#8ccfcd] bg-[#ebf8f7] text-[#149692]" : "border-[#dfe3e8] bg-white text-[#607385]")}
                      >
                        {r.symbol}
                      </button>
                    ))}
                  </div>
                  {mdSymbol && (
                    <div className="border border-[#dfe3e8] rounded-lg bg-white p-2.5 flex flex-col gap-2">
                      <div className="flex justify-between items-center text-[#596d80] text-[13px] font-semibold">
                        <span>Bên mua <b className="text-[12px]">50%</b></span>
                        <span><b className="text-[12px]">50%</b> Bên bán</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden flex bg-[#f2f4f7]">
                        <div className="bg-[#07c55c] w-1/2"></div>
                        <div className="bg-[#ed163a] w-1/2"></div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col gap-1">
                          {[1, 2, 3].map(i => (
                            <div key={i} className="relative h-[30px] border border-[#edf1f5] rounded-md overflow-hidden flex items-center justify-between px-2 text-[12px]">
                              <div className="absolute top-0 bottom-0 right-0 bg-[#e6f9ef] z-0" style={{ width: '40%' }}></div>
                              <span className="relative z-[1]">{fmt(1000 * i)}</span>
                              <span className="relative z-[1] font-semibold text-[#07c55c]">{fmt(MARKET[mdSymbol].market - i * 100)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-col gap-1">
                          {[1, 2, 3].map(i => (
                            <div key={i} className="relative h-[30px] border border-[#edf1f5] rounded-md overflow-hidden flex items-center justify-between px-2 text-[12px]">
                              <div className="absolute top-0 bottom-0 left-0 bg-[#ffecef] z-0" style={{ width: '30%' }}></div>
                              <span className="relative z-[1] font-semibold text-[#ed163a]">{fmt(MARKET[mdSymbol].market + i * 100)}</span>
                              <span className="relative z-[1]">{fmt(800 * i)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="pt-0.5 text-[#748799] text-[12px]">
                        Mã: {mdSymbol} | Giá tham chiếu: {fmt(MARKET[mdSymbol].ref)} | Thị giá: {fmt(MARKET[mdSymbol].market)}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {activeTab === 'technical' && <div className="flex-1 min-h-0 border border-[#dfe3e8] rounded-lg bg-white"></div>}
              {activeTab === 'order-book' && <OrderBook accountId={accountId} />}
              {activeTab === 'account-status' && (
                <div className="flex-1 min-h-0 overflow-auto bg-white border border-[#dfe3e8] rounded-lg flex flex-col">
                  <div className="bg-[#e9ecef] p-[8px_12px] border-b border-[#dfe3e8] font-bold text-[12px] text-[#212b36]">
                    Tổng tài sản (VND)
                  </div>
                  <div className="grid grid-cols-[1.2fr_1.5fr_1.2fr_1.5fr] text-[12px]">
                    {/* Row 1 */}
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">Sức mua tối đa</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-right font-bold text-[#212b36]">{fmt(currentAccount.buyingPower)}</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">Chờ khớp Mua/Bán</div>
                    <div className="p-[8px_12px] border-b border-[#dfe3e8] text-right text-[#212b36]">-</div>
                    
                    {/* Row 2 */}
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">Số dư tiền</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-right font-bold text-[#212b36]">{fmt(currentAccount.buyingPower)}</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">T0 Mua/Bán</div>
                    <div className="p-[8px_12px] border-b border-[#dfe3e8] text-right text-[#212b36]">-</div>
                    
                    {/* Row 3 */}
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">Tiền có thể rút</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-right font-bold text-[#212b36]">{fmt(currentAccount.buyingPower)}</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">T1 Mua/Bán</div>
                    <div className="p-[8px_12px] border-b border-[#dfe3e8] text-right text-[#212b36]">-</div>
                    
                    {/* Row 4 */}
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">Giá trị CK niêm yết</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-right font-bold text-[#212b36]">0</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">Tiền bán đã ứng</div>
                    <div className="p-[8px_12px] border-b border-[#dfe3e8] text-right text-[#212b36]">-</div>
                    
                    {/* Row 5 */}
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">Giá trị TPDNRL</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-right font-bold text-[#212b36]">-</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">ĐK quyền mua</div>
                    <div className="p-[8px_12px] border-b border-[#dfe3e8] text-right text-[#212b36]">-</div>
                    
                    {/* Row 6 */}
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">Tổng tài sản TKCK</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-right font-bold text-[#212b36]">{fmt(1062548620180)}</div>
                    <div className="p-[8px_12px] border-b border-r border-[#dfe3e8] text-[#637381]">Tiền cổ tức chờ về</div>
                    <div className="p-[8px_12px] border-b border-[#dfe3e8] text-right text-[#212b36]">-</div>
                    
                    {/* Row 7 */}
                    <div className="p-[8px_12px] border-r border-[#dfe3e8] text-[#637381]">Tổng nợ</div>
                    <div className="p-[8px_12px] border-r border-[#dfe3e8] text-right font-bold text-[#212b36]">{fmt(currentAccount.debt)}</div>
                    <div className="p-[8px_12px] border-r border-[#dfe3e8] text-[#637381]"></div>
                    <div className="p-[8px_12px] text-right text-[#212b36]"></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right Section (Sidebar) */}
        <aside className="w-[330px] min-w-[330px] border-l border-[#dfe3e8] flex flex-col bg-white">
          <div className="flex h-7 m-[8px_8px_10px]">
            <button 
              onClick={() => setSide('BUY')}
              className={cn("flex-1 border border-[#dfe3e8] font-bold cursor-pointer uppercase rounded-l-md transition-all", side === 'BUY' ? "bg-[#07c55c] text-white border-[#07c55c] z-[2]" : "bg-[#eff3f7] text-[#4c5968]")}
              style={side === 'BUY' ? { clipPath: 'polygon(0 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 0 100%)', paddingRight: '16px' } : {}}
            >
              MUA
            </button>
            <button 
              onClick={() => setSide('SELL')}
              className={cn("flex-1 border border-[#dfe3e8] font-bold cursor-pointer uppercase rounded-r-md transition-all ml-[-10px] pl-[14px]", side === 'SELL' ? "bg-[#ed163a] text-white border-[#ed163a] z-[2]" : "bg-[#eff3f7] text-[#4c5968]")}
              style={side === 'SELL' ? { clipPath: 'polygon(0 50%, 16px 0, 100% 0, 100% 100%, 16px 100%)' } : {}}
            >
              BÁN
            </button>
          </div>

          <div className="p-[0_8px] flex flex-col gap-2 flex-1">
            <div className="flex items-center gap-2">
              <label className="w-[84px] text-[#637381] font-semibold flex-shrink-0">Loại lệnh</label>
              <select className="flex-1 h-[30px] border border-[#dfe3e8] rounded-lg px-2.5">
                <option>LO</option>
                <option>ATO</option>
                <option>ATC</option>
                <option>MTL</option>
              </select>
              <button className="w-[30px] h-[30px] border-0 rounded-lg bg-[#d3dbe5] text-[#4f5d6c] font-bold cursor-pointer">R</button>
            </div>
            <div className="flex items-center gap-2">
              <label className="w-[84px] text-[#637381] font-semibold flex-shrink-0">Phân bổ</label>
              <select className="flex-1 h-[30px] border border-[#dfe3e8] rounded-lg px-2.5" value={capitalType} onChange={(e) => setCapitalType(e.target.value)}>
                <option value="buy">Sức mua (không Margin)</option>
                <option value="margin">Sức mua (Margin)</option>
                <option value="custom">Nhập tay</option>
              </select>
            </div>
            <div className="flex items-center gap-2 text-[#9aa8b7]">
              <div className="flex-1 relative h-3">
                <div className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#d5dde6]"></div>
                {[0, 25, 50, 75, 100].map(p => (
                  <span key={p} className="absolute top-1/2 w-2 h-2 bg-[#d5dde6] rounded-full -translate-x-1/2 -translate-y-1/2" style={{ left: `${p}%` }}></span>
                ))}
              </div>
              <div className="flex items-center border border-[#dfe3e8] rounded-lg h-7 overflow-hidden">
                <button onClick={() => setAlloc(Math.max(0, alloc - 5))} className="w-5 h-full border-0 bg-white text-[#7e8a98] cursor-pointer">-</button>
                <input className="w-[46px] border-0 outline-none text-center font-semibold text-[#4f5d6c]" value={`${alloc}%`} onChange={(e) => setAlloc(parseInt(e.target.value) || 0)} />
                <button onClick={() => setAlloc(Math.min(100, alloc + 5))} className="w-5 h-full border-0 bg-white text-[#7e8a98] cursor-pointer">+</button>
              </div>
            </div>
          </div>

          <div className="mt-auto border-t border-[#dfe3e8] p-2">
            <div className="border border-[#e0e6ed] rounded-lg bg-[#f4f7fb] p-2 text-[#637381] leading-relaxed">
              <div className="flex justify-between gap-2"><span>Dư nợ:</span><b className="text-[#4a5969] font-bold">{fmt(currentAccount.debt)}</b></div>
              <div className="flex justify-between gap-2"><span>GT lệnh tạm tính:</span><b className="text-[#4a5969] font-bold">{fmt(totalOrderValue)}</b></div>
              <div className="flex justify-between gap-2"><span>{side === 'BUY' ? 'Tiền sau phân bổ:' : 'Tiền sau bán:'}</span><b className="text-[#4a5969] font-bold">{fmt(remainingPower)}</b></div>
            </div>
            <button 
              disabled={totalOrderValue <= 0}
              className={cn("mt-1.5 w-full h-[30px] border-0 rounded-lg font-bold cursor-pointer transition-all", totalOrderValue > 0 ? "bg-[#cfd7e1] text-[#5c6977]" : "bg-[#cfd7e1] text-[#5c6977] opacity-70")}
            >
              Tiếp tục
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function DerivativesAssetsScreen({ accountId }: { accountId: string }) {
  const currentAccount = ACC.find(a => a.id === accountId) || ACC[0];
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex-1 flex flex-col overflow-hidden bg-[#f1f5f9]"
    >
      <div className="flex-1 grid grid-cols-4 overflow-hidden gap-px bg-[#dde4ee]">
        {/* Col 1: Summary */}
        <div className="flex flex-col bg-white overflow-y-auto custom-scrollbar">
          <SectionHeader title="Tài sản phái sinh" value={currentAccount.id} />
          <div className="divide-y divide-[#dde4ee]/40">
            <DetailRow label="Tổng tài sản PS" value={fmt(800000000)} trend="up" />
            <DetailRow label="Ký quỹ ban đầu" value={fmt(650000000)} />
            <DetailRow label="Lãi/Lỗ vị thế" value={fmt(150000000)} trend="up" />
            <DetailRow label="Tỷ lệ sử dụng TS" value="81.25%" trend="neutral" />
          </div>
          
          <SectionHeader title="Trạng thái ký quỹ" />
          <div className="p-4 space-y-4">
            <div className="flex justify-between items-center text-[10px] font-bold text-[#0f1923] uppercase tracking-wider">
              <span>Mức an toàn</span>
              <span className="text-[#00b87a]">An toàn</span>
            </div>
            <div className="h-2 bg-[#f1f5f9] rounded-full overflow-hidden">
              <div className="h-full bg-[#00b87a] rounded-full" style={{ width: '85%' }} />
            </div>
          </div>
        </div>

        {/* Col 2: Positions */}
        <div className="col-span-3 flex flex-col bg-white overflow-y-auto custom-scrollbar">
          <SectionHeader title="Vị thế đang mở" value="2 vị thế" />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f8fafc] border-b border-[#dde4ee]">
                  <th className="px-4 py-2 text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Mã HĐ</th>
                  <th className="px-4 py-2 text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider text-right">Vị thế</th>
                  <th className="px-4 py-2 text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider text-right">Giá vốn</th>
                  <th className="px-4 py-2 text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider text-right">Giá hiện tại</th>
                  <th className="px-4 py-2 text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider text-right">Lãi/Lỗ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                <tr className="hover:bg-[#f8fafc] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-[#0f1923]">VN30F2404</span>
                      <span className="text-[9px] text-[#7a92a8]">Đáo hạn: 18/04/2024</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-xs font-mono font-bold text-[#00b87a]">LONG (5)</span>
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-mono">1,254.5</td>
                  <td className="px-4 py-3 text-right text-xs font-mono">1,268.2</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-col">
                      <span className="text-xs font-mono font-bold text-[#00b87a]">+68.5M</span>
                      <span className="text-[9px] font-mono text-[#00b87a]">+1.09%</span>
                    </div>
                  </td>
                </tr>
                <tr className="hover:bg-[#f8fafc] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-[#0f1923]">VN30F2405</span>
                      <span className="text-[9px] text-[#7a92a8]">Đáo hạn: 16/05/2024</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-xs font-mono font-bold text-[#f03050]">SHORT (2)</span>
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-mono">1,262.0</td>
                  <td className="px-4 py-3 text-right text-xs font-mono">1,258.5</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-col">
                      <span className="text-xs font-mono font-bold text-[#00b87a]">+7.0M</span>
                      <span className="text-[9px] font-mono text-[#00b87a]">+0.28%</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <SectionHeader title="Lịch sử lãi lỗ đóng" />
          <div className="p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-[#f1f5f9] flex items-center justify-center text-[#94a3b8] mx-auto mb-3">
              <History size={20} />
            </div>
            <p className="text-[11px] text-[#7a92a8]">Chưa có vị thế nào được đóng trong ngày hôm nay.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function BaseScreen({ accountId }: { accountId: string }) {
  const currentAccount = ACC.find(a => a.id === accountId) || ACC[0];
  
  const f = (val: any) => {
    if (val === undefined || val === null || val === '-') return '-';
    if (typeof val === 'string') return val;
    return val.toLocaleString();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex-1 flex flex-col overflow-hidden bg-[#0f1923]"
    >
      {/* Account Selector Bar (Simulated) */}
      <div className="px-4 py-2 border-b border-[#1c2c3e] flex items-center gap-2">
        <div className="px-3 py-1 bg-[#1c2c3e] rounded border border-[#2d3d4d] text-[11px] text-white flex items-center gap-2 cursor-pointer">
          {currentAccount.label}
          <ChevronDown size={12} />
        </div>
      </div>

      {/* Top Summary Bar */}
      <div className="grid grid-cols-4 gap-px bg-[#1c2c3e] border-b border-[#1c2c3e]">
        <SummaryCard label="Tổng tài sản ròng" value={f((currentAccount as any).totalNetAsset)} />
        <SummaryCard label="TS ròng TKCK" value={f((currentAccount as any).totalNetAsset)} />
        <SummaryCard label="TS ròng Sản phẩm đầu tư" value="-" />
        <SummaryCard label="Tài sản ròng CCQ mở" value="-" />
      </div>

      {/* Main Table Section */}
      <div className="p-4 overflow-y-auto custom-scrollbar flex-1">
        <div className="bg-[#1c2c3e] rounded-t px-4 py-2 border-x border-t border-[#2d3d4d]">
          <h3 className="text-[10px] font-bold text-[#7a92a8] uppercase tracking-wider">Tổng tài sản (VNĐ)</h3>
        </div>
        <div className="grid grid-cols-2 bg-[#1c2c3e] gap-px border border-[#2d3d4d]">
          {/* Left Column */}
          <div className="bg-[#0f1923] divide-y divide-[#1c2c3e]">
            <AssetRow label="Sức mua tối đa" value={f(currentAccount.buyingPower)} />
            <AssetRow label="Số dư tiền" value={f((currentAccount as any).cashBalance)} />
            <AssetRow label="Tiền có thể rút" value={f((currentAccount as any).withdrawable)} />
            <AssetRow label="Giá trị CK niêm yết" value={f((currentAccount as any).listedValue)} />
            <AssetRow label="Giá trị TPDNRL" value="-" />
            <AssetRow label="Tổng tài sản TKCK" value={f((currentAccount as any).totalAssetTKCK)} />
            <div className="h-10" /> {/* Empty spacer */}
          </div>
          {/* Right Column */}
          <div className="bg-[#0f1923] divide-y divide-[#1c2c3e]">
            <AssetRow label="Chờ khớp Mua/Bán" value="-" color="green" />
            <AssetRow label="T0 Mua/Bán" value="-" color="green" />
            <AssetRow label="T1 Mua/Bán" value="-" color="green" />
            <AssetRow label="Tiền bán đã ứng" value="-" />
            <AssetRow label="ĐK quyền mua" value="-" />
            <AssetRow label="Tiền cổ tức chờ về" value="-" />
            <AssetRow label="Tổng nợ" value={f(currentAccount.debt)} color="red" />
            <div className="h-10" /> {/* Empty spacer */}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SummaryCard({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-[#0f1923] p-3 flex flex-col gap-1">
      <div className="flex items-center gap-1">
        <span className="text-[9px] text-[#7a92a8] font-bold uppercase tracking-wider">{label}</span>
        <Info size={10} className="text-[#2d3d4d]" />
      </div>
      <div className="flex items-center justify-between bg-[#1c2c3e] px-3 py-2 rounded-sm border border-[#2d3d4d]">
        <span className="text-xs font-mono font-bold text-white ml-auto">{value}</span>
      </div>
    </div>
  );
}

function AssetRow({ label, value, color }: { label: string, value: string, color?: 'green' | 'red' }) {
  return (
    <div className="flex items-center justify-between px-4 py-2 h-10">
      <div className="flex items-center gap-1">
        <span className="text-[11px] text-[#7a92a8]">{label}</span>
        {label && <Info size={10} className="text-[#1c2c3e]" />}
      </div>
      <span className={cn(
        "text-[11px] font-mono font-bold",
        color === 'green' ? "text-[#00b87a]" : color === 'red' ? "text-[#f03050]" : "text-white"
      )}>
        {value}
      </span>
    </div>
  );
}
function DerivativesScreen() {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="flex-1 flex flex-col items-center justify-center gap-4 text-[#7a92a8]"
    >
      <Zap size={48} className="opacity-30" />
      <div className="font-mono text-xs uppercase tracking-[0.2em]">Phái sinh — Coming soon</div>
    </motion.div>
  );
}

// --- Sub-components ---

function MetricCard({ label, value, sub, trend }: { label: string, value: string, sub: string, trend: 'up' | 'down' | 'neutral' }) {
  return (
    <div className="p-3 border-r border-[#dde4ee] flex flex-col gap-1 hover:bg-[#0057ff]/[0.02] transition-colors cursor-default group relative overflow-hidden">
      <div className="text-[9px] font-mono font-medium text-[#7a92a8] uppercase tracking-widest opacity-80">{label}</div>
      <div className={cn(
        "text-lg font-mono font-semibold tracking-tight",
        trend === 'up' && "text-[#00b87a]",
        trend === 'down' && "text-[#f03050]",
        trend === 'neutral' && "text-[#0f1923]"
      )}>
        {value}
      </div>
      <div className={cn(
        "text-[10px] font-mono font-medium",
        trend === 'up' && "text-[#00b87a]/80",
        trend === 'down' && "text-[#f03050]/80",
        trend === 'neutral' && "text-[#7a92a8]"
      )}>
        {sub}
      </div>
      <div className="absolute top-0 right-0 w-8 h-8 bg-[#0057ff]/5 rounded-bl-full translate-x-4 -translate-y-4 group-hover:translate-x-0 group-hover:-translate-y-0 transition-transform duration-300" />
    </div>
  );
}

function SectionHeader({ title, value, color }: { title: string, value?: string, color?: 'blue' | 'red' }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-[#f8fafc] border-b border-[#dde4ee] shrink-0">
      <div className="flex items-center gap-2">
        <div className="w-1 h-3 bg-[#0057ff] rounded-full" />
        <span className="text-[10px] font-mono font-bold text-[#475569] uppercase tracking-widest">{title}</span>
      </div>
      {value && (
        <span className={cn(
          "text-[11px] font-mono font-bold",
          color === 'blue' ? "text-[#0057ff]" : color === 'red' ? "text-[#f03050]" : "text-[#0f1923]"
        )}>
          {value}
        </span>
      )}
    </div>
  );
}

function AllocationRow({ label, percent, value, color }: { label: string, percent: number, value: string, color: string }) {
  return (
    <div className="grid grid-cols-[70px_1fr_40px_1fr] items-center gap-2 px-4 py-2.5 hover:bg-[#0057ff]/5 transition-colors cursor-pointer group">
      <span className="text-[11px] font-semibold text-[#0f1923] tracking-tight">{label}</span>
      <div className="h-1 bg-[#d8e0ea] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${percent}%`, backgroundColor: color }} />
      </div>
      <span className="text-[10px] font-mono font-bold text-right" style={{ color }}>{percent.toFixed(1)}%</span>
      <span className="text-[10px] font-mono text-[#7a92a8] text-right">{value}</span>
    </div>
  );
}

function DetailRow({ label, value, trend }: { label: string, value: string, trend?: 'up' | 'down' | 'neutral' }) {
  return (
    <div className="flex justify-between items-center px-4 py-1.5 hover:bg-[#0057ff]/5 transition-colors cursor-default">
      <span className="text-[10px] text-[#7a92a8]">{label}</span>
      <span className={cn(
        "text-[10px] font-mono font-medium",
        trend === 'up' && "text-[#00b87a]",
        trend === 'down' && "text-[#f03050]",
        (trend === 'neutral' || !trend) && "text-[#0f1923]"
      )}>
        {value}
      </span>
    </div>
  );
}

function PLCard({ label, value, percent, trend }: { label: string, value: string, percent: string, trend: 'up' | 'down' | 'neutral' }) {
  return (
    <div className="bg-white p-3 flex flex-col gap-1 hover:bg-[#f8fafc] transition-colors cursor-default border-r border-b border-[#dde4ee] group">
      <div className="text-[8px] font-mono font-bold text-[#94a3b8] uppercase tracking-[0.15em] group-hover:text-[#0057ff] transition-colors">{label}</div>
      <div className={cn(
        "text-sm font-mono font-bold tracking-tight",
        trend === 'up' && "text-[#00b87a]",
        trend === 'down' && "text-[#f03050]",
        trend === 'neutral' && "text-[#0f1923]"
      )}>
        {value}
      </div>
      <div className={cn(
        "text-[9px] font-mono font-bold px-1.5 py-0.5 rounded w-fit",
        trend === 'up' && "text-[#00b87a] bg-[#00b87a]/10",
        trend === 'down' && "text-[#f03050] bg-[#f03050]/10",
        trend === 'neutral' && "text-[#7a92a8] bg-[#7a92a8]/10"
      )}>
        {percent}
      </div>
    </div>
  );
}

function StockRow({ symbol, name, weight, change }: { symbol: string, name: string, weight: number, change: number, key?: string }) {
  return (
    <div className="grid grid-cols-[48px_1fr_48px_60px] items-center gap-3 px-4 py-3 hover:bg-[#0057ff]/[0.02] transition-colors cursor-pointer group border-b border-[#dde4ee]/40 last:border-0">
      <div className="flex items-center justify-center w-10 h-10 bg-[#f8fafc] rounded-lg border border-[#dde4ee] group-hover:border-[#0057ff]/30 transition-colors">
        <span className="text-[10px] font-mono font-bold text-[#0057ff]">{symbol}</span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-[11px] font-bold text-[#0f1923] truncate tracking-tight">{name}</span>
        <div className="flex items-center gap-1.5">
          <span className="text-[8px] font-mono font-bold text-[#94a3b8] uppercase tracking-widest">Sàn HOSE</span>
          <div className="w-1 h-1 rounded-full bg-[#cbd5e1]" />
          <span className="text-[8px] font-mono font-bold text-[#94a3b8] uppercase tracking-widest">Tỷ trọng: {weight.toFixed(1)}%</span>
        </div>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-[10px] font-mono font-bold text-[#0f1923]">{weight.toFixed(1)}%</span>
        <div className="w-8 h-1 bg-[#f1f5f9] rounded-full mt-1 overflow-hidden">
          <div className="h-full bg-[#0057ff] rounded-full" style={{ width: `${weight * 2}%` }} />
        </div>
      </div>
      <div className={cn(
        "text-[10px] font-mono font-bold text-right px-2 py-1 rounded-md",
        change >= 0 ? "text-[#00b87a] bg-[#00b87a]/10" : "text-[#f03050] bg-[#f03050]/10"
      )}>
        {change >= 0 ? '+' : ''}{change.toFixed(1)}%
      </div>
    </div>
  );
}

function ChartHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-[#f8fafc] border-b border-[#dde4ee] shrink-0">
      <div className="flex items-center gap-2">
        <div className="w-1 h-3 bg-[#0057ff] rounded-full" />
        <span className="text-[10px] font-mono font-bold text-[#475569] uppercase tracking-widest">{title}</span>
      </div>
    </div>
  );
}

function DataSection({ title, badge, badgeColor }: { title: string, badge?: string, badgeColor?: 'blue' | 'red' }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-[#f8fafc] border-b border-[#dde4ee] shrink-0 mt-0.5 first:mt-0">
      <div className="flex items-center gap-2">
        <div className="w-1 h-3 bg-[#0057ff] rounded-full" />
        <span className="text-[10px] font-mono font-bold text-[#475569] uppercase tracking-widest">{title}</span>
      </div>
      {badge && (
        <span className={cn(
          "text-[11px] font-mono font-bold",
          badgeColor === 'blue' ? "text-[#0057ff]" : badgeColor === 'red' ? "text-[#f03050]" : "text-[#0f1923]"
        )}>
          {badge}
        </span>
      )}
    </div>
  );
}

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#fff',
      titleColor: '#0f1923',
      bodyColor: '#3d526a',
      borderColor: '#dde4ee',
      borderWidth: 1,
      titleFont: { family: 'IBM Plex Mono', size: 10, weight: 600 },
      bodyFont: { family: 'IBM Plex Mono', size: 9 },
      padding: 10,
      cornerRadius: 4,
    }
  },
  scales: {
    x: { grid: { display: false }, ticks: { font: { family: 'IBM Plex Mono', size: 9 }, color: '#7a92a8' } },
    y: { grid: { color: 'rgba(180, 192, 208, 0.2)' }, ticks: { font: { family: 'IBM Plex Mono', size: 9 }, color: '#7a92a8' }, position: 'right' as const }
  }
};
