export const tasks = [
  {
    id: "task-first-aid",
    title: "檢查急救箱",
    owner: "媽媽",
    status: "待處理",
    location: "臥室／櫃子旁",
    dueDate: "2026-06-10",
    itemId: "first-aid-001",
    focus: ["確認藥品效期", "補齊紗布與消毒用品", "拍照留存"],
    photo: "尚未上傳",
    note: "請確認小孩常用藥與退燒用品是否足夠。",
    completedAt: "尚未完成",
    managerConfirm: "尚未確認"
  },
  {
    id: "task-extension",
    title: "檢查延長線",
    owner: "室友 A",
    status: "逾期",
    location: "陽台／洗衣機旁插座",
    dueDate: "2026-06-04",
    itemId: "extension-cord-001",
    focus: ["檢查外皮是否破損", "確認是否過載發熱", "避開潮濕區域"],
    photo: "已上傳 1 張",
    note: "位置靠近洗衣區，建議改用防水插座或重新配置。",
    completedAt: "尚未完成",
    managerConfirm: "待補件"
  },
  {
    id: "task-heater",
    title: "確認熱水器管線",
    owner: "房東",
    status: "待確認",
    location: "陽台／熱水器旁",
    dueDate: "2026-06-08",
    itemId: "heater-pipe-001",
    focus: ["確認管線外觀", "檢查通風", "拍攝熱水器周邊"],
    photo: "已上傳 2 張",
    note: "房東已回報外觀正常，等待管理者確認。",
    completedAt: "2026-06-08",
    managerConfirm: "待確認"
  },
  {
    id: "task-gas-hose",
    title: "檢查瓦斯軟管",
    owner: "我",
    status: "已確認",
    location: "廚房／瓦斯爐下方",
    dueDate: "2026-06-05",
    itemId: "gas-hose-001",
    focus: ["檢查龜裂", "確認接頭", "更換老化軟管"],
    photo: "已上傳 3 張",
    note: "已確認無鬆脫，列入下次更換提醒。",
    completedAt: "2026-06-05",
    managerConfirm: "已確認"
  }
];

export const completenessByItem = {
  "gas-hose-001": {
    percent: 75,
    completed: ["位置", "上次檢查日期", "下次提醒日期", "照片", "負責人", "備註"],
    missing: ["收據", "型號"],
    fields: {
      位置: "已填寫",
      上次檢查日期: "已設定",
      下次提醒日期: "已設定",
      照片: "已上傳",
      負責人: "已填寫",
      收據: "未上傳",
      型號: "未填寫",
      備註: "已填寫"
    }
  },
  "pipe-data-001": {
    percent: 38,
    completed: ["位置", "物品名稱", "類別"],
    missing: ["上次檢查日期", "下次提醒日期", "照片", "負責人", "收據", "型號", "備註"],
    fields: {
      位置: "已填寫",
      上次檢查日期: "未填寫",
      下次提醒日期: "未設定",
      照片: "未上傳",
      負責人: "未填寫",
      收據: "未上傳",
      型號: "未填寫",
      備註: "未填寫"
    }
  }
};

export const futureFeatures = [
  {
    id: "barcode",
    title: "條碼／QR Code 掃描新增物品",
    status: "Coming Soon",
    desc: "掃描產品條碼、設備標籤或保固資訊，自動帶入物品名稱、型號、原廠資訊與建議檢查週期，快速建立提醒。",
    pointsTitle: "可實現內容",
    points: [
      "掃描產品條碼",
      "掃描 QR Code",
      "自動帶入物品名稱",
      "自動帶入型號",
      "自動查找建議檢查週期",
      "自動建立提醒",
      "自動連結原廠說明書或保固資訊"
    ],
    primaryButton: "查看功能說明",
    modalTitle: "條碼／QR Code 掃描新增物品",
    modalText: "此功能可降低使用者手動輸入資料的負擔，讓新增物品流程更快速，也能減少因資料不完整造成後續追蹤困難的問題。"
  },
  {
    id: "ai-photo",
    title: "AI 照片判斷",
    status: "Coming Soon",
    desc: "拍攝設備照片後，系統可輔助判斷物品外觀是否異常，協助使用者提高檢查效率與風險辨識能力。",
    pointsTitle: "可判斷項目",
    points: [
      "瓦斯軟管：龜裂、變色、老化",
      "延長線：外皮破損、焦黑、過度彎折",
      "插座：焦黑、鬆脫痕跡",
      "滅火器：壓力錶位置、外觀鏽蝕",
      "急救箱：缺品、效期標籤辨識"
    ],
    primaryButton: "查看可判斷項目",
    modalTitle: "物品／AI 可輔助判斷",
    modalText: "第一版仍以使用者檢查、照片紀錄與資料完整度為主。AI 判斷為未來輔助功能，目標不是取代專業檢查，而是協助一般使用者更容易發現異常，並在必要時提醒尋求專業協助。",
    table: [
      ["瓦斯軟管", "龜裂、變色、老化"],
      ["延長線", "外皮破損、焦黑、過度彎折"],
      ["插座", "焦黑、鬆脫痕跡"],
      ["滅火器", "壓力錶位置、外觀鏽蝕"],
      ["急救箱", "缺品、效期標籤辨識"]
    ]
  }
];
