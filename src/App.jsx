import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Copy,
  DoorOpen,
  FileText,
  FlameKindling,
  Heart,
  Home,
  LogIn,
  LogOut,
  Map,
  MapPin,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  TriangleAlert,
  UserRound,
  UserRoundPlus,
  Users,
  Zap,
  Droplets,
  Plug,
  Siren,
  Cross,
  Wrench
} from "lucide-react";
import "./styles.css";
import { guideCatalog, items as safetyItems, maintenancePendingSummary } from "./data/items.js";
import StatusItemListPage from "./pages/StatusItemListPage.jsx";
import ItemDetailRoutePage, { ItemHistoryPage } from "./pages/ItemDetailPage.jsx";
import SpacePage from "./pages/SpacePage.jsx";
import {
  CheckReportPage,
  GuideDetailPage,
  MaintenanceCategoryPage,
  RiskListPage,
  SettingsDetailPage
} from "./pages/DemoPages.jsx";
import DrawerPage from "./pages/DrawerPages.jsx";
import {
  CompleteDataPage,
  FutureFeaturesPage,
  SafetySummaryPage,
  TaskCenterPage,
  TaskDetailPage
} from "./pages/PlatformDemoPages.jsx";

const categories = [
  { title: "瓦斯安全", desc: "管理瓦斯軟管、瓦斯爐與熱水器管線", icon: FlameKindling },
  { title: "消防安全", desc: "管理滅火器、住警器與逃生設備", icon: ShieldCheck },
  { title: "用電安全", desc: "管理延長線、插座與電器安全", icon: Zap },
  { title: "急救健康", desc: "管理急救箱、藥品與健康用品", icon: Heart },
  { title: "生活耗材", desc: "管理濾芯、電池與日常替換品", icon: Droplets },
  { title: "租屋設備", desc: "管理房東提供的設備與附屬品", icon: Home }
];

const guideItems = [
  { title: "瓦斯軟管", tag: "瓦斯安全", desc: "老化龜裂可能造成瓦斯外洩", days: 365 },
  { title: "瓦斯爐", tag: "瓦斯安全", desc: "點火不良或漏氣可能引發危險", days: 180 },
  { title: "熱水器管線", tag: "瓦斯安全", desc: "管線老化可能導致漏氣", days: 365 },
  { title: "住宅用火災警報器", tag: "消防安全", desc: "電池耗盡或故障可能導致無法及時警報", days: 30 },
  { title: "急救箱", tag: "急救健康", desc: "確認藥品與包紮用品保存期限", days: 90 },
  { title: "延長線", tag: "用電安全", desc: "檢查是否發熱、破皮或鬆動", days: 60 }
];

const tabs = [
  { key: "overview", label: "總覽", icon: Shield },
  { key: "space", label: "場域", icon: Map },
  { key: "records", label: "維修紀錄", icon: FileText },
  { key: "members", label: "群組成員", icon: Users },
  { key: "guide", label: "維修提醒", icon: Bell },
  { key: "settings", label: "設定", icon: Settings }
];

const rooms = [
  { key: "廚房", className: "kitchen" },
  { key: "客廳", className: "living" },
  { key: "浴室", className: "bath" },
  { key: "臥室", className: "bed" },
  { key: "陽台", className: "balcony" },
  { key: "玄關", className: "entry" }
];

const deviceIcons = {
  gas: FlameKindling,
  alarm: Siren,
  extinguisher: ShieldCheck,
  water: Droplets,
  medical: Cross,
  electric: Plug,
  heater: Wrench
};

const statusMeta = {
  danger: { label: "高風險", tone: "紅色", className: "danger" },
  warning: { label: "即將到期", tone: "黃色", className: "warning" },
  safe: { label: "安全", tone: "綠色", className: "normal" },
  normal: { label: "正常", tone: "綠色", className: "normal" },
  missing: { label: "待補資料", tone: "灰色", className: "unknown" },
  unknown: { label: "待補資料", tone: "灰色", className: "unknown" }
};

function mapItemToDevice(item) {
  return {
    ...item,
    area: item.area,
    specific: item.specific,
    nextCheck: item.nextCheckDate,
    location: item.location || `${item.area}／${item.specific}`,
    x: item.position?.x ?? item.x,
    y: item.position?.y ?? item.y
  };
}

const initialDevices = [
  {
    id: "gas-hose",
    name: "瓦斯軟管",
    category: "瓦斯安全",
    area: "廚房",
    specific: "瓦斯爐下方",
    status: "danger",
    nextCheck: "2026-06-05",
    x: 23,
    y: 30,
    icon: "gas"
  },
  {
    id: "water-filter",
    name: "濾水器濾芯",
    category: "生活耗材",
    area: "廚房",
    specific: "水槽下方",
    status: "warning",
    nextCheck: "2026-06-18",
    x: 35,
    y: 36,
    icon: "water"
  },
  {
    id: "stove",
    name: "瓦斯爐",
    category: "瓦斯安全",
    area: "廚房",
    specific: "流理台旁",
    status: "normal",
    nextCheck: "2026-07-12",
    x: 17,
    y: 42,
    icon: "gas"
  },
  {
    id: "alarm",
    name: "住宅用火災警報器",
    category: "消防安全",
    area: "客廳",
    specific: "客廳天花板中央",
    status: "warning",
    nextCheck: "2026-06-20",
    x: 64,
    y: 37,
    icon: "alarm"
  },
  {
    id: "extinguisher",
    name: "滅火器",
    category: "消防安全",
    area: "客廳",
    specific: "電視櫃左側",
    status: "normal",
    nextCheck: "2026-08-01",
    x: 78,
    y: 55,
    icon: "extinguisher"
  },
  {
    id: "heater-vent",
    name: "熱水器通風檢查",
    category: "瓦斯安全",
    area: "浴室",
    specific: "浴室外窗旁",
    status: "unknown",
    nextCheck: "尚未設定",
    x: 25,
    y: 71,
    icon: "heater"
  },
  {
    id: "first-aid",
    name: "急救箱",
    category: "急救健康",
    area: "臥室",
    specific: "衣櫃上層",
    status: "normal",
    nextCheck: "2026-07-30",
    x: 60,
    y: 75,
    icon: "medical"
  },
  {
    id: "extension-cord",
    name: "延長線",
    category: "用電安全",
    area: "陽台",
    specific: "洗衣機旁插座",
    status: "danger",
    nextCheck: "2026-06-04",
    x: 88,
    y: 21,
    icon: "electric"
  }
];

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [onboardingStep, setOnboardingStep] = useState(() => localStorage.getItem("huanAnJuOnboardingDone") === "true" ? "done" : "start");
  const [active, setActive] = useState("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [view, setView] = useState({ name: "main", selectedId: null, focusId: null, status: null });
  const [devices, setDevices] = useState(() => safetyItems.map(mapItemToDevice));

  const selectedDevice = devices.find((device) => device.id === view.selectedId);

  const openMain = (tab = "overview", focusId = null) => {
    setActive(tab);
    setView({ name: "main", selectedId: null, focusId, status: null });
    navigate(routeForTab(tab));
  };

  const openDetail = (id) => {
    setView({ name: "main", selectedId: null, focusId: id, status: null });
    navigate(`/items/${id}`);
  };

  const openStatus = (status) => {
    setView({ name: "main", selectedId: null, focusId: null, status });
    navigate(`/status/${status}`);
  };

  const openCheck = (id) => {
    navigate(`/check/${id}`);
  };

  const completeOnboarding = () => {
    localStorage.setItem("huanAnJuOnboardingDone", "true");
    setOnboardingStep("done");
  };

  const addDevice = (device) => {
    const nextDevice = {
      ...device,
      id: `${Date.now()}`,
      status: "unknown",
      nextCheck: "尚未設定",
      nextCheckDate: "尚未設定",
      location: `${device.area}／${device.specific || "未填寫"}`,
      position: { x: device.x, y: device.y },
      icon: pickDeviceIcon(device.category)
    };
    setDevices((current) => [...current, nextDevice]);
    setView({ name: "main", selectedId: null, focusId: nextDevice.id, status: null });
    setActive("overview");
    navigate("/");
  };

  const page = useMemo(() => {
    if (view.name === "add") return <AddItemPage onBack={() => openMain("overview")} onSave={addDevice} />;
    if (view.name === "detail" && selectedDevice) {
      return (
        <DeviceDetailPage
          device={selectedDevice}
          devices={devices}
          onBack={() => openMain("overview", selectedDevice.id)}
          onMap={() => openMain("overview", selectedDevice.id)}
        />
      );
    }
    return (
      <Routes>
        <Route
          path="/"
          element={
            <OverviewPage
              devices={devices}
              focusId={view.focusId}
              onAdd={() => navigate("/add-item")}
              onOpenDevice={openDetail}
              onFocusDevice={(id) => openMain("space", id)}
              onOpenStatus={openStatus}
              onOpenRisks={() => navigate("/pending-tasks")}
              onOpenSummary={() => navigate("/summary")}
              onStartCheck={openCheck}
            />
          }
        />
        <Route
          path="/pending-tasks"
          element={<RiskListPage items={devices} onViewLocation={(id) => openMain("space", id)} onOpenItem={openDetail} onStartCheck={openCheck} />}
        />
        <Route path="/risks" element={<Navigate to="/pending-tasks" replace />} />
        <Route path="/check/:id" element={<CheckReportPage items={devices} />} />
        <Route path="/summary" element={<SafetySummaryPage items={devices} />} />
        <Route path="/complete/:id" element={<CompleteDataPage items={devices} />} />
        <Route path="/tasks" element={<TaskCenterPage />} />
        <Route path="/tasks/:id" element={<TaskDetailPage />} />
        <Route path="/future" element={<FutureFeaturesPage />} />
        <Route
          path="/status/:status"
          element={
            <StatusItemListPage
              items={devices}
              onViewLocation={(id) => openMain("space", id)}
            />
          }
        />
        <Route
          path="/items/:id"
          element={
            <ItemDetailRoutePage
              items={devices}
            />
          }
        />
        <Route path="/items/:id/records" element={<ItemHistoryPage items={devices} />} />
        <Route
          path="/space"
          element={
            <SpacePage
              items={devices}
              focusId={view.focusId}
              onAdd={() => navigate("/add-item")}
              onOpenItem={openDetail}
              onFocusItem={(id) => openMain("space", id)}
              onStartCheck={openCheck}
              onOpenRecords={(category) => navigate(`/records/${encodeURIComponent(category)}`)}
            />
          }
        />
        <Route path="/add-item" element={<AddItemPage onBack={() => openMain("space")} onSave={addDevice} />} />
        <Route path="/records" element={<RecordsPage />} />
        <Route
          path="/records/:category"
          element={<MaintenanceCategoryPage items={devices} onOpenItem={openDetail} onViewLocation={(id) => openMain("space", id)} />}
        />
        <Route path="/members" element={<MembersPage />} />
        <Route path="/guide" element={<GuidePage />} />
        <Route
          path="/guide/category/:category"
          element={<MaintenanceCategoryPage items={devices} onOpenItem={openDetail} onViewLocation={(id) => openMain("space", id)} />}
        />
        <Route path="/guide/:id" element={<GuideDetailPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/settings/:section" element={<SettingsDetailPage />} />
        <Route path="/drawer/:section" element={<DrawerPage />} />
        <Route path="/drawer/member/:memberId" element={<DrawerPage />} />
      </Routes>
    );
  }, [devices, selectedDevice, view, location.pathname]);

  if (onboardingStep !== "done") {
    return (
      <main className="phone-shell desktop-shell">
        <section className="screen onboarding-screen">
          {onboardingStep === "start" && (
            <OnboardingStart
              onCreate={() => setOnboardingStep("create")}
              onJoin={() => setOnboardingStep("join")}
            />
          )}
          {onboardingStep === "create" && (
            <CreateGroupPage
              onBack={() => setOnboardingStep("start")}
              onComplete={() => setOnboardingStep("success")}
            />
          )}
          {onboardingStep === "join" && (
            <JoinGroupPage
              onBack={() => setOnboardingStep("start")}
              onComplete={completeOnboarding}
            />
          )}
          {onboardingStep === "success" && (
            <GroupSuccessPage
              onBack={() => setOnboardingStep("create")}
              onEnter={completeOnboarding}
            />
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="phone-shell app-shell">
      <button className="drawer-toggle" onClick={() => setDrawerOpen(true)} aria-label="開啟選單">
        <Menu size={22} />
      </button>
      <NavigationDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <section className="screen">{page}</section>
      {view.name === "main" && <BottomNav active={tabFromPath(location.pathname, active)} onChange={(key) => openMain(key)} />}
    </main>
  );
}

function NavigationDrawer({ open, onClose }) {
  const navigate = useNavigate();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const links = [
    ["房屋安全摘要", "/summary"],
    ["未來功能", "/future"],
    ["個人資訊", "/drawer/profile"],
    ["房子資訊", "/drawer/house"],
    ["家庭成員", "/drawer/members"],
    ["群組管理", "/drawer/group"],
    ["通知中心", "/drawer/notifications"],
    ["使用說明", "/drawer/help"],
    ["聯絡／回饋", "/drawer/feedback"]
  ];

  const go = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <>
      <div className={`drawer-backdrop ${open ? "open" : ""}`} onClick={onClose} />
      <aside className={`side-drawer ${open ? "open" : ""}`}>
        <header className="drawer-header">
          <span className="drawer-avatar">我</span>
          <div>
            <strong>我</strong>
            <p>管理者 ・ 目前群組：我家</p>
            <small>房屋名稱：自宅 A</small>
          </div>
        </header>
        <nav className="drawer-menu">
          {links.map(([label, path]) => <button key={label} onClick={() => go(path)}>{label}</button>)}
          <button className="danger-text" onClick={() => setLogoutOpen(true)}>登出</button>
        </nav>
      </aside>
      {logoutOpen && (
        <div className="modal-backdrop">
          <article className="modal-card">
            <h2>確定要登出嗎？</h2>
            <p>登出後仍可重新登入並查看原本的家庭安全紀錄。</p>
            <div className="modal-actions">
              <button className="outline-action" onClick={() => setLogoutOpen(false)}>取消</button>
              <button className="primary-action" onClick={() => setLogoutOpen(false)}>確認登出</button>
            </div>
          </article>
        </div>
      )}
    </>
  );
}

function routeForTab(tab) {
  if (tab === "overview") return "/";
  return `/${tab}`;
}

function tabFromPath(pathname, fallback) {
  const tab = pathname.split("/")[1];
  if (["space", "records", "members", "guide", "settings"].includes(tab)) return tab;
  if (pathname === "/" || pathname.startsWith("/status") || pathname.startsWith("/items") || pathname.startsWith("/pending-tasks") || pathname.startsWith("/risks")) return "overview";
  return fallback;
}

function pickDeviceIcon(category) {
  if (category === "瓦斯安全") return "gas";
  if (category === "消防安全") return "alarm";
  if (category === "急救健康") return "medical";
  if (category === "生活耗材") return "water";
  if (category === "用電安全") return "electric";
  return "heater";
}

function OnboardingStart({ onCreate, onJoin }) {
  return (
    <div className="onboarding-page onboarding-start">
      <div className="hero-icon">
        <Shield size={54} strokeWidth={1.8} />
      </div>
      <header className="onboarding-title">
        <h1>開始建立你的安全空間</h1>
        <p>請先建立或加入一個家庭、租屋、宿舍或照護群組，之後所有物品與維護紀錄都會儲存在這個群組中。</p>
      </header>
      <div className="choice-stack">
        <article className="choice-card featured">
          <span className="choice-icon"><Plus size={28} /></span>
          <div>
            <h2>新增群組</h2>
            <p>建立新的家庭、租屋或宿舍管理空間</p>
          </div>
          <button onClick={onCreate}>建立新群組</button>
        </article>
        <article className="choice-card">
          <span className="choice-icon"><LogIn size={28} /></span>
          <div>
            <h2>加入群組</h2>
            <p>輸入房號或群組代碼，加入既有管理空間</p>
          </div>
          <button className="secondary" onClick={onJoin}>輸入群組代碼</button>
        </article>
      </div>
    </div>
  );
}

function CreateGroupPage({ onBack, onComplete }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const groupTypes = ["家庭", "租屋", "合租", "宿舍", "高齡照護", "其他"];
  const canCreate = name.trim().length > 0 && type;

  return (
    <div className="onboarding-page form-page">
      <BackButton onClick={onBack} />
      <h1>新增群組</h1>
      <label className="field-label" htmlFor="group-name">群組名稱</label>
      <input
        id="group-name"
        className="text-field"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="例如：我家、宿舍 301、租屋處"
      />
      <fieldset className="type-field">
        <legend>群組類型</legend>
        <div>
          {groupTypes.map((item) => (
            <button
              type="button"
              className={`type-button ${type === item ? "selected" : ""}`}
              key={item}
              onClick={() => setType(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </fieldset>
      <button className="wide-action create-button" disabled={!canCreate} onClick={onComplete}>完成建立</button>
    </div>
  );
}

function JoinGroupPage({ onBack, onComplete }) {
  return (
    <div className="onboarding-page form-page">
      <BackButton onClick={onBack} />
      <h1>加入群組</h1>
      <label className="field-label" htmlFor="join-code">群組代碼</label>
      <input id="join-code" className="text-field code-input" placeholder="例如：BUCTTG" />
      <button className="wide-action" onClick={onComplete}>加入群組</button>
    </div>
  );
}

function GroupSuccessPage({ onBack, onEnter }) {
  return (
    <div className="onboarding-page success-page">
      <BackButton onClick={onBack} />
      <div className="success-icon"><Check size={39} /></div>
      <h1>群組建立成功</h1>
      <article className="success-card">
        <p>群組代碼</p>
        <div>
          <strong>BUCTTG</strong>
          <Copy size={22} />
        </div>
        <span>你可以將這組代碼分享給家人、室友、房東或照顧者。</span>
      </article>
      <button className="wide-action enter-action" onClick={onEnter}>
        進入總覽
        <ChevronRight size={24} />
      </button>
    </div>
  );
}

function BackButton({ onClick }) {
  return (
    <button className="back-button" onClick={onClick}>
      <ArrowLeft size={20} />
      返回
    </button>
  );
}

function BottomNav({ active, onChange }) {
  return (
    <nav className="bottom-nav" aria-label="主要導覽">
      {tabs.map(({ key, label, icon: Icon }) => (
        <button className={`tab ${active === key ? "active" : ""}`} key={key} onClick={() => onChange(key)}>
          <Icon size={21} strokeWidth={1.8} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

function OverviewPage({ devices, onOpenStatus, onOpenRisks, onOpenSummary, onFocusDevice, onOpenDevice, onStartCheck, onAdd }) {
  const counts = countStatuses(devices);
  const taskItems = devices.filter((device) => ["danger", "warning", "missing", "unknown"].includes(device.status)).slice(0, 4);

  return (
    <div className="page overview-page">
      <header className="page-title compact">
        <h1>總覽</h1>
        <p>目前群組：我</p>
      </header>
      <section className="today-section">
        <h2>今日家庭安全狀態</h2>
        <article className="score-card">
          <div>
            <span>安全分數</span>
            <strong>72</strong>
            <p>仍有高風險設備需要處理</p>
          </div>
          <div className="score-actions">
            <button onClick={onOpenRisks}>查看待處理任務</button>
            <button onClick={onOpenSummary}>查看安全摘要</button>
          </div>
        </article>
        <div className="status-list compact-status">
          <StatusCard count={counts.danger} title="個物品超級危險" desc="點擊查看待處理任務" icon={TriangleAlert} tone="danger" onClick={onOpenRisks} />
          <StatusCard count={counts.warning} title="個物品需要注意" desc="點擊查看待處理任務" icon={Clock} tone="warn" onClick={onOpenRisks} />
          <StatusCard count={counts.safe} title="個物品相當安全" desc="點擊查看待處理任務" icon={ShieldCheck} tone="safe" onClick={onOpenRisks} />
        </div>
      </section>
      <section className="task-section">
        <div className="section-heading">
          <div>
            <h2>今日待處理任務</h2>
            <p>先完成高風險與資料待補項目</p>
          </div>
          <button className="text-action" onClick={onOpenRisks}>查看全部</button>
        </div>
        <div className="check-list">
          {taskItems.map((item) => (
            <article className={`check-item ${statusMeta[item.status]?.className || "unknown"}`} key={item.id}>
              <div className="check-copy">
                <strong>{item.name}</strong>
                <p>{item.location}</p>
                <small>{item.riskReason}；下次檢查：{item.nextCheckDate}</small>
              </div>
              <div className="check-actions">
                <button onClick={() => onFocusDevice(item.id)}>查看位置</button>
                <button onClick={() => onOpenDevice(item.id)}>查看詳情</button>
                <button onClick={() => onStartCheck(item.id)}>完成檢查</button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <button className="primary-action save-item-action" onClick={onAdd}>
        新增物品
      </button>
    </div>
  );
}

function countStatuses(devices) {
  return devices.reduce(
    (result, device) => {
      result[device.status] += 1;
      return result;
    },
    { danger: 0, warning: 0, safe: 0, normal: 0, missing: 0, unknown: 0 }
  );
}

function StatusCard({ count, title, desc, icon: Icon, tone, onClick }) {
  return (
    <button className={`status-card ${tone}`} onClick={onClick}>
      <div>
        <strong>{count}</strong>
        <h2>{title}</h2>
        <p>{desc}</p>
      </div>
      <Icon size={23} />
    </button>
  );
}

function StatusDetailPage({ status, devices, onBack, onOpenDevice, onFocusDevice }) {
  const meta = statusMeta[status] || statusMeta.danger;
  const toneTitle = {
    danger: "紅色高風險待檢查",
    warning: "橙色即將到期待確認",
    normal: "綠色安全物品",
    unknown: "黃色資料待補"
  };
  const filteredDevices = devices.filter((device) => device.status === status);

  return (
    <div className="page status-detail-page">
      <BackButton onClick={onBack} />
      <header className="page-title">
        <h1>{toneTitle[status]}</h1>
        <p>點選物品可以查看所在位置、檢查日期與詳細資料。</p>
      </header>
      <div className="status-detail-summary">
        <span className={`detail-status ${meta.className}`}>{meta.label}</span>
        <strong>{filteredDevices.length}</strong>
        <p>個物品</p>
      </div>
      <div className="check-list">
        {filteredDevices.map((device) => (
          <article className={`check-item ${meta.className}`} key={device.id}>
            <div className="check-copy">
              <strong>{device.name}</strong>
              <p>{device.area}／{device.specific}</p>
              <small>下次檢查：{device.nextCheck}</small>
            </div>
            <div className="check-actions">
              <button onClick={() => onFocusDevice(device.id)}>查看位置</button>
              <button onClick={() => onOpenDevice(device.id)}>查看詳情</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function FloorMap({ devices, focusId, onOpenDevice, onPickPosition, pickedPosition, showPopup = false, mini = false }) {
  const [selectedId, setSelectedId] = useState(focusId || null);
  const focusedDevice = devices.find((device) => device.id === (focusId || selectedId));
  const selectedDevice = devices.find((device) => device.id === selectedId) || focusedDevice;

  const handleMapClick = (event) => {
    if (!onPickPosition) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.round(((event.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((event.clientY - rect.top) / rect.height) * 100);
    onPickPosition({ x: clamp(x, 6, 94), y: clamp(y, 8, 92) });
  };

  return (
    <div className={`floor-map ${mini ? "mini" : ""}`} onClick={handleMapClick}>
      {rooms.map((room) => <span className={`room ${room.className}`} key={room.key}>{room.key}</span>)}
      {devices.map((device) => (
        <DeviceMarker
          key={device.id}
          device={device}
          focused={device.id === focusId || device.id === selectedId}
          onClick={(event) => {
            event.stopPropagation();
            setSelectedId(device.id);
          }}
        />
      ))}
      {pickedPosition && (
        <span
          className="device-marker picked-marker unknown"
          style={{ left: `${pickedPosition.x}%`, top: `${pickedPosition.y}%` }}
        >
          <MapPin size={16} />
        </span>
      )}
      {showPopup && selectedDevice && (
        <DevicePopup device={selectedDevice} onOpen={() => onOpenDevice(selectedDevice.id)} />
      )}
    </div>
  );
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function DeviceMarker({ device, focused, onClick }) {
  const Icon = deviceIcons[device.icon] || MapPin;
  const status = statusMeta[device.status];

  return (
    <button
      className={`device-marker ${status.className} ${focused ? "focused" : ""}`}
      style={{ left: `${device.x}%`, top: `${device.y}%` }}
      onClick={onClick}
      aria-label={`${device.name}，${status.label}`}
    >
      <Icon size={15} />
    </button>
  );
}

function DevicePopup({ device, onOpen }) {
  const status = statusMeta[device.status];

  return (
    <article className={`device-popup ${status.className}`}>
      <strong>{device.name}</strong>
      <p>{device.area}／{device.specific}</p>
      <dl>
        <div>
          <dt>目前狀態</dt>
          <dd>{status.label}</dd>
        </div>
        <div>
          <dt>下次檢查</dt>
          <dd>{device.nextCheck}</dd>
        </div>
      </dl>
      <button onClick={onOpen}>查看詳情</button>
    </article>
  );
}

function MapLegend() {
  return (
    <div className="map-legend">
      <span><i className="danger" />高風險</span>
      <span><i className="warning" />即將到期</span>
      <span><i className="normal" />正常</span>
      <span><i className="unknown" />待補資料</span>
    </div>
  );
}

function RiskReminderSection({ devices, onFocusDevice, onOpenDevice }) {
  const riskDevices = devices.filter((device) => device.status === "danger" || device.status === "warning");

  return (
    <section className="risk-section">
      <div className="section-heading">
        <div>
          <h2>風險提醒</h2>
          <p>可直接從提醒定位到設備所在位置</p>
        </div>
        <Bell size={21} />
      </div>
      <div className="risk-list">
        {riskDevices.slice(0, 3).map((device) => (
          <article className={`risk-card ${statusMeta[device.status].className}`} key={device.id}>
            <div>
              <strong>{device.name}</strong>
              <p>位置：{device.area}／{device.specific}</p>
              <span>狀態：{statusMeta[device.status].label}</span>
            </div>
            <div className="risk-actions">
              <button>一鍵完成</button>
              <button>延後提醒</button>
              <button onClick={() => onFocusDevice(device.id)}>查看位置</button>
              <button onClick={() => onOpenDevice(device.id)}>查看紀錄</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function AddItemPage({ onBack, onSave }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("瓦斯安全");
  const [area, setArea] = useState("廚房");
  const [specific, setSpecific] = useState("");
  const [position, setPosition] = useState({ x: 24, y: 34 });

  const draftDevice = {
    id: "draft",
    name: name || "新設備",
    category,
    area,
    specific: specific || "尚未填寫具體位置",
    status: "unknown",
    nextCheck: "尚未設定",
    x: position.x,
    y: position.y,
    icon: pickDeviceIcon(category)
  };

  return (
    <div className="page add-page">
      <BackButton onClick={onBack} />
      <header className="page-title">
        <h1>新增居家安全物品</h1>
        <p>建立後會同步標示在首頁平面場域地圖</p>
      </header>
      <label className="field-label compact-label" htmlFor="item-name">物品名稱</label>
      <input
        id="item-name"
        className="text-field app-field"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="例如：瓦斯軟管、急救箱"
      />
      <label className="field-label compact-label" htmlFor="specific-location">具體位置</label>
      <input
        id="specific-location"
        className="text-field app-field"
        value={specific}
        onChange={(event) => setSpecific(event.target.value)}
        placeholder="例如：瓦斯爐下方、衣櫃上層"
      />
      <OptionGroup title="物品類別" options={categories.map((item) => item.title)} value={category} onChange={setCategory} />
      <OptionGroup title="所在區域" options={rooms.map((room) => room.key)} value={area} onChange={setArea} />
      <section className="location-picker">
        <div className="section-heading">
          <div>
            <h2>標示設備位置</h2>
            <p>在小型平面圖點選設備位置，可再次點擊調整 Pin</p>
          </div>
          <MapPin size={21} />
        </div>
        <FloorMap
          devices={[draftDevice]}
          pickedPosition={position}
          onPickPosition={setPosition}
          mini
        />
        <p className="picker-note">目前定位：{area}，座標 {position.x}% / {position.y}%</p>
      </section>
      <button
        className="primary-action save-item-action"
        onClick={() => onSave({ name: name || "新設備", category, area, specific: specific || "未填寫", x: position.x, y: position.y })}
      >
        儲存並加入地圖
      </button>
    </div>
  );
}

function OptionGroup({ title, options, value, onChange }) {
  return (
    <fieldset className="type-field app-options">
      <legend>{title}</legend>
      <div>
        {options.map((option) => (
          <button type="button" className={value === option ? "selected" : ""} key={option} onClick={() => onChange(option)}>
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function DeviceDetailPage({ device, devices, onBack, onMap }) {
  const status = statusMeta[device.status];

  return (
    <div className="page detail-page">
      <BackButton onClick={onBack} />
      <header className="detail-header">
        <span className={`detail-status ${status.className}`}>{status.label}</span>
        <h1>{device.name}</h1>
        <p>{device.category} ・ 下次檢查 {device.nextCheck}</p>
      </header>
      <section className="detail-card">
        <h2>所在位置</h2>
        <dl className="location-data">
          <div>
            <dt>所在區域</dt>
            <dd>{device.area}</dd>
          </div>
          <div>
            <dt>具體位置</dt>
            <dd>{device.specific}</dd>
          </div>
        </dl>
        <FloorMap devices={devices} focusId={device.id} onOpenDevice={() => {}} mini />
        <button className="outline-action" onClick={onMap}>
          <Map size={18} />
          返回地圖
        </button>
      </section>
      <section className="detail-card">
        <h2>維護狀態</h2>
        <p>此設備已連動平面場域地圖，檢查與維修時可從地圖快速定位設備資料。</p>
      </section>
    </div>
  );
}

function RecordsPage() {
  const navigate = useNavigate();
  const formatBadge = (count) => count > 99 ? "99+" : count;
  return (
    <div className="page">
      <header className="page-title">
        <h1>維修紀錄</h1>
      </header>
      <div className="record-list">
        {categories.map(({ title, desc, icon: Icon }) => {
          const pendingCount = maintenancePendingSummary[title]?.total || 0;
          return (
            <button className={`list-row ${pendingCount ? "has-pending" : ""}`} key={title} onClick={() => navigate(`/records/${encodeURIComponent(title)}`)}>
              <span className="row-icon"><Icon size={21} /></span>
              <span className="row-copy">
                <strong>{title}</strong>
                <small>{desc}</small>
              </span>
              {pendingCount > 0 && <span className="pending-badge" aria-label={`${pendingCount} 件未辦事件`}>{formatBadge(pendingCount)}</span>}
              <ChevronRight size={20} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MembersPage() {
  return (
    <div className="page">
      <header className="page-title">
        <h1>群組成員</h1>
      </header>
      <article className="family-card">
        <div className="family-head">
          <span className="family-icon"><Users size={23} /></span>
          <div>
            <h2>我家</h2>
            <p>群組類型：家庭 ・ 1 人</p>
          </div>
        </div>
        <div className="code-box">
          <span>群組代碼</span>
          <strong>AY46PU</strong>
          <Copy size={16} />
        </div>
        <button className="invite-button"><UserRoundPlus size={18} />邀請成員</button>
      </article>
      <button className="member-row">
        <span className="avatar">李</span>
        <span className="member-copy">
          <strong>李維璇 <em>管理者</em></strong>
          <small>負責 0 個</small>
        </span>
        <ChevronRight size={20} />
      </button>
    </div>
  );
}

function GuidePage() {
  const navigate = useNavigate();
  const reminderCategories = [
    { title: "瓦斯安全", desc: "瓦斯軟管、瓦斯爐、熱水器管線提醒", icon: FlameKindling, routeCategory: "瓦斯安全" },
    { title: "消防安全", desc: "滅火器、住警器、緊急照明提醒", icon: ShieldCheck, routeCategory: "消防安全" },
    { title: "用電安全", desc: "延長線、插座與大型電器提醒", icon: Zap, routeCategory: "用電安全" },
    { title: "急救與藥品", desc: "急救箱、常備藥品與消毒用品提醒", icon: Heart, routeCategory: "急救健康" },
    { title: "其他居家設備", desc: "濾芯、電池、租屋設備與生活耗材提醒", icon: Home, routeCategory: "生活耗材" }
  ];

  return (
    <div className="page">
      <header className="page-title">
        <h1>維修提醒</h1>
        <p>依照安全類別查看提醒內容。</p>
      </header>
      <section className="detail-card reminder-logic-card">
        <h2>頁面定位</h2>
        <p>維修提醒是分類入口頁；若要集中查看所有未辦項目，請從總覽進入待處理任務。</p>
        <button className="outline-action" onClick={() => navigate("/pending-tasks")}>查看待處理任務</button>
      </section>
      <div className="record-list">
        {reminderCategories.map(({ title, desc, icon: Icon, routeCategory }) => {
          const pendingCount = maintenancePendingSummary[routeCategory]?.total || 0;
          return (
            <button className={`list-row ${pendingCount ? "has-pending" : ""}`} key={title} onClick={() => navigate(`/guide/category/${encodeURIComponent(routeCategory)}`)}>
              <span className="row-icon"><Icon size={21} /></span>
              <span className="row-copy">
                <strong>{title}</strong>
                <small>{desc}</small>
              </span>
              {pendingCount > 0 && <span className="pending-badge">{pendingCount > 99 ? "99+" : pendingCount}</span>}
              <ChevronRight size={20} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SettingsPage() {
  const navigate = useNavigate();
  return (
    <div className="page settings-page">
      <header className="page-title">
        <h1>設定</h1>
      </header>
      <SettingsGroup title="帳號設定">
        <SettingRow icon={UserRound} label="個人資料" onClick={() => navigate("/settings/profile")} />
        <SettingRow icon={LogOut} label="登出" danger onClick={() => navigate("/settings/logout")} />
      </SettingsGroup>
      <SettingsGroup title="通知設定">
        {["紅色高風險提醒", "橙色即將到期提醒", "檢查提醒", "群組任務提醒"].map((label) => (
          <SettingRow icon={Bell} label={label} toggle key={label} onClick={() => navigate("/settings/notifications")} />
        ))}
      </SettingsGroup>
      <SettingsGroup title="群組設定">
        <SettingRow icon={Users} label="目前群組　我" onClick={() => navigate("/settings/group")} />
        <SettingRow icon={Plus} label="新增群組" onClick={() => navigate("/settings/new-group")} />
        <SettingRow icon={LogIn} label="加入群組" onClick={() => navigate("/settings/join-group")} />
        <SettingRow icon={RefreshCw} label="切換群組" onClick={() => navigate("/settings/switch-group")} />
        <SettingRow icon={DoorOpen} label="離開群組" danger onClick={() => navigate("/settings/leave-group")} />
      </SettingsGroup>
      <SettingsGroup title="未來功能">
        <SettingRow icon={Search} label="條碼／QR Code 掃描新增物品　Coming Soon" onClick={() => navigate("/future")} />
        <SettingRow icon={ShieldCheck} label="AI 照片判斷　Coming Soon" onClick={() => navigate("/future")} />
      </SettingsGroup>
    </div>
  );
}

function SettingsGroup({ title, children }) {
  return (
    <section className="settings-group">
      <h2>{title}</h2>
      <div className="settings-card">{children}</div>
    </section>
  );
}

function SettingRow({ icon: Icon, label, danger = false, toggle = false, onClick }) {
  return (
    <button className={`setting-row ${danger ? "danger-text" : ""}`} onClick={onClick}>
      <Icon size={18} />
      <span>{label}</span>
      {toggle ? <i className="toggle" /> : <ChevronRight size={19} />}
    </button>
  );
}

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
