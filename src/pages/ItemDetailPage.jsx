import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { statusConfig } from "../data/items.js";

function MiniLocationMap({ item }) {
  const x = item.position?.x ?? item.x ?? 50;
  const y = item.position?.y ?? item.y ?? 50;

  return (
    <div className="mini-location-map" aria-label={`${item.name} 所在位置`}>
      <span className="mini-room kitchen">廚房</span>
      <span className="mini-room living">客廳</span>
      <span className="mini-room bath">浴室</span>
      <span className="mini-room bed">臥室</span>
      <span className="mini-room balcony">陽台</span>
      <span className="mini-room entry">玄關</span>
      <i className={`mini-map-pin ${statusConfig[item.status]?.className || "unknown"}`} style={{ left: `${x}%`, top: `${y}%` }} />
    </div>
  );
}

function recordRows(item) {
  if (item.id === "gas-hose-001" || item.name === "瓦斯軟管") {
    return [
      { date: "2025-06-05", status: "完成檢查，狀態正常", owner: "我", photo: "已上傳", receipt: "無", note: "接頭穩固，表面無明顯龜裂。" },
      { date: "2025-01-12", status: "更換新軟管", owner: "我", photo: "已上傳", receipt: "已上傳", note: "更換後拍照建檔。" },
      { date: "2024-12-30", status: "拍照建檔", owner: "我", photo: "已上傳", receipt: "無", note: "初次建立瓦斯軟管資料。" }
    ];
  }

  return (item.history || ["尚未建立維護紀錄"]).map((entry, index) => ({
    date: entry.match(/\d{4}-\d{2}-\d{2}/)?.[0] || `2026-0${Math.min(index + 1, 9)}-01`,
    status: entry.replace(/^\d{4}-\d{2}-\d{2}\s*/, ""),
    owner: item.owner || "我",
    photo: index === 0 ? "已上傳" : "無",
    receipt: "無",
    note: item.riskReason || "例行檢查紀錄"
  }));
}

export function ItemHistoryPage({ items }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return (
      <div className="page">
        <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
        <header className="page-title">
          <h1>找不到紀錄</h1>
        </header>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>{item.name}紀錄</h1>
        <p>查看此物品過去的維護紀錄。</p>
      </header>
      <div className="check-list">
        {recordRows(item).map((record) => (
          <article className="detail-card history-record-card" key={`${record.date}-${record.status}`}>
            <strong>{record.date}：{record.status}</strong>
            <dl className="location-data stacked-data">
              <div><dt>負責人</dt><dd>{record.owner}</dd></div>
              <div><dt>照片</dt><dd>{record.photo}</dd></div>
              <div><dt>收據</dt><dd>{record.receipt}</dd></div>
              <div><dt>備註</dt><dd>{record.note}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function ItemDetailPage({ items }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return (
      <div className="page detail-page">
        <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
        <header className="page-title">
          <h1>找不到物品</h1>
          <p>這筆物品資料可能已被移除。</p>
        </header>
      </div>
    );
  }

  const config = statusConfig[item.status] || statusConfig.missing;

  return (
    <div className="page detail-page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="detail-header">
        <span className={`detail-status ${config.className}`}>{config.label}</span>
        <h1>{item.name}</h1>
        <p>{item.category}</p>
      </header>
      <section className="detail-card">
        <h2>地圖與位置</h2>
        <MiniLocationMap item={item} />
        <p>位置：{item.location}</p>
      </section>
      <section className="detail-card">
        <h2>狀態</h2>
        <dl className="location-data stacked-data">
          <div><dt>目前狀態</dt><dd>{config.label}</dd></div>
          <div><dt>下次檢查</dt><dd>{item.nextCheckDate}</dd></div>
        </dl>
      </section>
      <section className="detail-card">
        <h2>風險原因</h2>
        <p>{item.riskDescription || item.riskReason}</p>
      </section>
      <div className="detail-action-row">
        <button className="primary-action" onClick={() => navigate(`/check/${item.id}`)}>
          開始檢查
        </button>
        <button className="outline-action" onClick={() => navigate(`/items/${item.id}/records`)}>
          查看紀錄
        </button>
      </div>
    </div>
  );
}
