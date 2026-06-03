import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const members = [
  {
    id: "me",
    name: "我",
    role: "管理者",
    joined: "2026-06-01",
    devices: "瓦斯安全、消防安全",
    recentTask: "完成瓦斯偵測器測試",
    taskCount: 18,
    notify: "接收通知"
  },
  {
    id: "mom",
    name: "媽媽",
    role: "成員",
    joined: "2026-06-02",
    devices: "急救箱、藥品",
    recentTask: "完成急救箱檢查",
    taskCount: 7,
    notify: "接收通知"
  },
  {
    id: "roommate-a",
    name: "室友 A",
    role: "成員",
    joined: "2026-06-03",
    devices: "延長線、租屋設備",
    recentTask: "整理陽台延長線",
    taskCount: 5,
    notify: "接收通知"
  }
];

export default function DrawerPage() {
  const navigate = useNavigate();
  const { section = "profile", memberId } = useParams();
  const [logoutOpen, setLogoutOpen] = useState(section === "logout");
  const member = members.find((item) => item.id === memberId);

  if (section === "member" && member) {
    return (
      <DrawerDetailShell title={member.name} subtitle="家庭成員詳情">
        <InfoCard rows={[
          ["姓名", member.name],
          ["身分", member.role],
          ["加入日期", member.joined],
          ["負責設備", member.devices],
          ["最近完成任務", member.recentTask],
          ["任務完成數", `${member.taskCount} 項`],
          ["通知狀態", member.notify]
        ]} />
        <ActionGrid actions={["編輯權限", "指派負責設備", "移除成員"]} routes={{ "指派負責設備": "/tasks" }} />
      </DrawerDetailShell>
    );
  }

  const pages = {
    profile: {
      title: "個人資訊",
      subtitle: "管理你的帳號與通知偏好",
      rows: [
        ["使用者名稱", "我"],
        ["電子信箱", "user@example.com"],
        ["手機號碼", "0912-345-678"],
        ["身分角色", "管理者"],
        ["所屬群組", "我家"],
        ["通知語言", "繁體中文"],
        ["建立帳號日期", "2026-06-01"]
      ],
      actions: ["編輯個人資料", "修改頭像", "修改密碼", "通知偏好設定", "查看我負責的項目"]
    },
    house: {
      title: "房子資訊",
      subtitle: "自宅 A 的安全管理摘要",
      rows: [
        ["房屋名稱", "我家"],
        ["房屋類型", "住宅"],
        ["居住型態", "自住"],
        ["地址", "台中市西屯區"],
        ["房屋坪數", "28 坪"],
        ["房間數", "3 房 2 廳 2 衛"],
        ["樓層", "5F"],
        ["建立日期", "2026-06-01"],
        ["管理狀態", "已啟用安全管理"],
        ["已建檔設備", "14 項"],
        ["高風險", "3 項"],
        ["即將到期", "2 項"],
        ["正常", "8 項"],
        ["待補資料", "1 項"]
      ],
      extra: ["廚房", "客廳", "浴室", "陽台", "臥室", "玄關／門口"],
      actions: ["編輯房子資訊", "查看場域平面圖", "管理房間區域", "匯出房屋安全摘要"],
      actionRoutes: { "查看場域平面圖": "/space", "匯出房屋安全摘要": "/summary" }
    },
    members: {
      title: "家庭成員",
      subtitle: "查看成員責任分工與任務狀態",
      custom: (
        <>
          <div className="check-list">
            {members.map((item) => (
              <button className="member-detail-row" key={item.id} onClick={() => navigate(`/drawer/member/${item.id}`)}>
                <span className="avatar">{item.name.slice(0, 1)}</span>
                <span>
                  <strong>{item.name}</strong>
                  <small>{item.role}，負責{item.devices}</small>
                </span>
              </button>
            ))}
          </div>
          <ActionGrid actions={["新增成員", "邀請加入", "編輯權限", "指派負責設備", "移除成員"]} routes={{ "指派負責設備": "/tasks" }} />
        </>
      )
    },
    group: {
      title: "群組管理",
      subtitle: "管理目前群組與權限",
      rows: [
        ["目前群組", "我家"],
        ["群組類型", "家庭"],
        ["成員數", "3 人"],
        ["管理者", "我"],
        ["群組建立時間", "2026-06-01"]
      ],
      extra: ["我家（目前使用中）", "宿舍 305（高風險 1 項）", "租屋處（待檢查 4 項）"],
      actions: ["切換群組", "新增群組", "加入群組", "邀請成員", "管理群組權限", "離開群組"]
    },
    notifications: {
      title: "通知中心",
      subtitle: "管理提醒與系統通知",
      custom: <NotificationCenter navigate={navigate} />
    },
    help: {
      title: "使用說明",
      subtitle: "快速了解換安居操作方式",
      extra: [
        "如何新增物品",
        "如何設定提醒",
        "如何查看場域位置",
        "如何完成檢查",
        "如何管理群組與成員",
        "狀態顏色說明：紅色高風險、橙色即將到期、綠色正常、灰色待補資料"
      ]
    },
    feedback: {
      title: "聯絡／回饋",
      subtitle: "回報問題或提出功能建議",
      custom: <FeedbackForm />
    },
    logout: {
      title: "登出",
      subtitle: "確認是否離開目前帳號",
      custom: (
        <section className="detail-card">
          <p>你可以隨時重新登入並查看原本的家庭安全紀錄。</p>
          <button className="primary-action save-item-action" onClick={() => setLogoutOpen(true)}>登出</button>
        </section>
      )
    }
  };

  const page = pages[section] || pages.profile;

  return (
    <DrawerDetailShell title={page.title} subtitle={page.subtitle}>
      {page.custom || (
        <>
          <InfoCard rows={page.rows || []} />
          {page.extra && <TagPanel title={section === "house" ? "房間區域" : "列表"} items={page.extra} />}
          {page.actions && <ActionGrid actions={page.actions} routes={page.actionRoutes} />}
        </>
      )}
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
    </DrawerDetailShell>
  );
}

function DrawerDetailShell({ title, subtitle, children }) {
  const navigate = useNavigate();
  return (
    <div className="page drawer-detail-page">
      <button className="back-button" onClick={() => navigate(-1)}>← 返回</button>
      <header className="page-title">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </header>
      {children}
    </div>
  );
}

function InfoCard({ rows }) {
  return (
    <section className="settings-card demo-detail-card">
      {rows.map(([label, value]) => <p key={label}><strong>{label}</strong><span>{value}</span></p>)}
    </section>
  );
}

function TagPanel({ title, items }) {
  return (
    <section className="detail-card">
      <h2>{title}</h2>
      <div className="drawer-tags">{items.map((item) => <span key={item}>{item}</span>)}</div>
    </section>
  );
}

function ActionGrid({ actions, routes = {} }) {
  const navigate = useNavigate();
  return (
    <div className="drawer-action-grid">
      {actions.map((action) => (
        <button key={action} onClick={() => routes[action] ? navigate(routes[action]) : undefined}>{action}</button>
      ))}
    </div>
  );
}

function NotificationCenter({ navigate }) {
  const notes = [
    ["高風險提醒", "瓦斯軟管已超過建議檢查週期", "gas-hose-001"],
    ["高風險提醒", "延長線位於潮濕區域，建議盡快檢查", "extension-cord-001"],
    ["即將到期提醒", "住宅用火災警報器即將到達檢查日期", "smoke-alarm-001"],
    ["群組任務提醒", "媽媽已完成急救箱檢查", "first-aid-001"]
  ];
  return (
    <>
      <div className="drawer-tags">
        {["高風險提醒", "即將到期提醒", "群組任務提醒", "系統通知"].map((item) => <span key={item}>{item}</span>)}
      </div>
      <div className="check-list">
        {notes.map(([type, text, id]) => (
          <article className="check-item" key={text}>
            <div className="check-copy">
              <strong>{type}</strong>
              <p>{text}</p>
            </div>
            <div className="check-actions">
              <button onClick={() => navigate(`/items/${id}`)}>查看詳情</button>
              <button>標示為已讀</button>
              <button onClick={() => navigate(`/space?focus=${id}`)}>前往設備</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function FeedbackForm() {
  return (
    <section className="detail-card">
      <h2>送出回饋</h2>
      <select className="text-field app-field"><option>問題回報</option><option>功能建議</option></select>
      <textarea className="note-field" placeholder="問題描述" />
      <button className="upload-box">＋ 上傳截圖</button>
      <input className="text-field app-field" placeholder="聯絡方式" />
      <button className="primary-action save-item-action">送出回饋</button>
      <p>聯絡信箱：support@example.com</p>
      <button className="outline-action">常見問題連結</button>
    </section>
  );
}
