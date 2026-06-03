import React, { useEffect, useState } from "react";
import {
  Bell,
  Cross,
  Droplets,
  FlameKindling,
  Map,
  MapPin,
  Plug,
  Plus,
  ShieldCheck,
  Siren,
  Wrench
} from "lucide-react";
import { statusConfig } from "../data/items.js";

const rooms = [
  { key: "廚房", className: "kitchen" },
  { key: "客廳", className: "living" },
  { key: "浴室", className: "bath" },
  { key: "臥室", className: "bed" },
  { key: "陽台", className: "balcony" },
  { key: "門口", className: "entry" }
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

const statusClass = (status) => statusConfig[status]?.className || "unknown";
const statusLabel = (status) => statusConfig[status]?.label || "待補資料";

export default function SpacePage({ items, focusId, onAdd, onOpenItem, onFocusItem, onStartCheck, onOpenRecords }) {
  return (
    <div className="page space-page">
      <header className="page-title compact">
        <h1>場域安全管理</h1>
        <p>用空間位置管理安全設備與高風險物品。</p>
      </header>
      <section className="home-map-section">
        <div className="section-heading">
          <div>
            <h2>場域平面地圖</h2>
            <p>用空間位置管理安全設備與高風險物品</p>
          </div>
          <Map size={22} />
        </div>
        <FloorMap
          items={items}
          focusId={focusId}
          onOpenItem={onOpenItem}
          onStartCheck={onStartCheck}
          onOpenRecords={onOpenRecords}
        />
        <MapLegend />
      </section>
      <button className="primary-action map-add-action" onClick={onAdd}>
        <Plus size={20} />
        新增物品
      </button>
    </div>
  );
}

function FloorMap({ items, focusId, onOpenItem, onStartCheck, onOpenRecords }) {
  const [selectedId, setSelectedId] = useState(focusId || null);
  const [moveMode, setMoveMode] = useState(false);

  useEffect(() => {
    if (focusId) setSelectedId(focusId);
  }, [focusId]);

  useEffect(() => {
    if (!selectedId) return undefined;

    const handlePagePointerDown = (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest(".device-popup") || target.closest(".device-marker")) return;
      setSelectedId(null);
      setMoveMode(false);
    };

    document.addEventListener("pointerdown", handlePagePointerDown, true);
    return () => document.removeEventListener("pointerdown", handlePagePointerDown, true);
  }, [selectedId]);

  const selectedItem = items.find((item) => item.id === selectedId);
  const clearSelection = () => {
    setSelectedId(null);
    setMoveMode(false);
  };

  return (
    <div className={`floor-map ${moveMode ? "move-mode" : ""}`} onClick={clearSelection}>
      {rooms.map((room) => <span className={`room ${room.className}`} key={room.key}>{room.key}</span>)}
      {items.map((item) => (
        <DeviceMarker
          key={item.id}
          item={item}
          focused={item.id === focusId || item.id === selectedId}
          onClick={() => setSelectedId(item.id)}
        />
      ))}
      {selectedItem && (
        <DevicePopup
          item={selectedItem}
          moveMode={moveMode}
          onOpen={() => onOpenItem(selectedItem.id)}
          onStartCheck={() => onStartCheck(selectedItem.id)}
          onMove={() => setMoveMode((value) => !value)}
          onRecords={() => onOpenRecords(selectedItem.category)}
        />
      )}
    </div>
  );
}

function DeviceMarker({ item, focused, onClick }) {
  const Icon = deviceIcons[item.icon] || MapPin;
  const position = item.position || { x: item.x, y: item.y };

  return (
    <button
      className={`device-marker ${statusClass(item.status)} ${focused ? "focused" : ""}`}
      style={{ left: `${position.x}%`, top: `${position.y}%` }}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      aria-label={`${item.name}，${statusLabel(item.status)}`}
    >
      <Icon size={15} />
    </button>
  );
}

function DevicePopup({ item, moveMode, onOpen, onStartCheck, onMove, onRecords }) {
  return (
    <article className={`device-popup ${statusClass(item.status)}`} onClick={(event) => event.stopPropagation()}>
      <strong>{item.name}</strong>
      <p>{item.location}</p>
      <dl>
        <div>
          <dt>目前狀態</dt>
          <dd>{statusLabel(item.status)}</dd>
        </div>
        <div>
          <dt>風險原因</dt>
          <dd>{item.riskReason}</dd>
        </div>
        <div>
          <dt>下次檢查</dt>
          <dd>{item.nextCheckDate}</dd>
        </div>
      </dl>
      {moveMode && <p className="move-hint">位置編輯模式已開啟：Demo 版先以高亮提示呈現。</p>}
      <div className="popup-actions">
        <button onClick={onOpen}>查看詳情</button>
        <button onClick={onStartCheck}>開始檢查</button>
        <button onClick={onMove}>移動位置</button>
        <button onClick={onRecords}>查看紀錄</button>
      </div>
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

function RiskReminderSection({ items, onFocusItem, onOpenItem }) {
  const riskItems = items.filter((item) => ["danger", "warning", "missing", "unknown"].includes(item.status));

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
        {riskItems.map((item) => (
          <article className={`risk-card ${statusClass(item.status)}`} key={item.id}>
            <div>
              <strong>{item.name}</strong>
              <p>位置：{item.location}</p>
              <span>{statusLabel(item.status)}提醒：{item.riskReason}</span>
              <small>下次檢查：{item.nextCheckDate}</small>
            </div>
            <div className="risk-actions">
              <button onClick={() => onFocusItem(item.id)}>查看位置</button>
              <button onClick={() => onOpenItem(item.id)}>查看詳情</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
