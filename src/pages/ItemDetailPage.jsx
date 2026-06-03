import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { statusConfig } from "../data/items.js";
import { AssignTaskPanel, DataCompletenessBlock } from "./PlatformDemoPages.jsx";

export default function ItemDetailPage({ items, onViewLocation }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return (
      <div className="page detail-page">
        <button className="back-button" onClick={() => navigate(-1)}>← 返回</button>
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
      <button className="back-button" onClick={() => navigate(-1)}>← 返回</button>
      <header className="detail-header">
        <span className={`detail-status ${config.className}`}>{config.label}</span>
        <h1>{item.name}</h1>
        <p>{item.category} ・ {item.location}</p>
      </header>
      <section className="detail-card">
        <h2>物品資料</h2>
        <dl className="location-data stacked-data">
          <div><dt>目前狀態</dt><dd>{config.label}</dd></div>
          <div><dt>所在位置</dt><dd>{item.location}</dd></div>
          <div><dt>所屬類別</dt><dd>{item.category}</dd></div>
          <div><dt>建議檢查週期</dt><dd>{item.cycle}</dd></div>
          <div><dt>上次檢查</dt><dd>{item.lastCheckDate}</dd></div>
          <div><dt>下次檢查</dt><dd>{item.nextCheckDate}</dd></div>
          <div><dt>負責人</dt><dd>{item.owner}</dd></div>
          <div><dt>資料完整度</dt><dd>{item.completeness}</dd></div>
        </dl>
      </section>
      <section className="detail-card">
        <h2>風險說明</h2>
        <p>{item.riskDescription}</p>
      </section>
      <section className="detail-card">
        <h2>檢查建議</h2>
        <ul className="plain-list">{item.suggestions.map((entry) => <li key={entry}>{entry}</li>)}</ul>
      </section>
      <section className="detail-card">
        <h2>歷史紀錄</h2>
        <ul className="plain-list">{item.history.map((entry) => <li key={entry}>{entry}</li>)}</ul>
      </section>
      <DataCompletenessBlock item={item} onComplete={() => navigate(`/complete/${item.id}`)} />
      <AssignTaskPanel onOpenTasks={() => navigate("/tasks")} />
      <div className="detail-actions">
        <button className="primary-action" onClick={() => navigate(`/check/${item.id}`)}>開始檢查</button>
        <button className="outline-action" onClick={() => navigate(`/settings/edit-${item.id}`)}>編輯資料</button>
        <button className="outline-action" onClick={() => onViewLocation(item.id)}>查看位置</button>
        <button className="outline-action" onClick={() => navigate(`/records/${encodeURIComponent(item.category)}`)}>新增紀錄</button>
        <button className="outline-action danger-outline" onClick={() => navigate("/settings/delete-item")}>刪除物品</button>
      </div>
    </div>
  );
}
