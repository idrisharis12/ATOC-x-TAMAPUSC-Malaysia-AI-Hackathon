import type { ActionIconType, LanguageCode } from "../types/repair";

export interface UiCopy {
  tagline: string;
  apuTestStart: string;
  apuTestStop: string;
  liveBackend: string;
  instantCache: string;
  scannerHeading: string;
  queryPlaceholder: string;
  codePlaceholder: string;
  uploadPhoto: string;
  removePhotoAria: string;
  analyzing: string;
  identifyCta: string;
  verifiedCasesHeading: string;
  stepsHeading: string;
  stepWord: string;
  explodeWord: string;
  completedWord: string;
  markStepDoneAria: string;
  prevStepAria: string;
  nextStepAria: string;
  keyboardHint: string;
  badgePartsOnDemand: string;
  savePrefix: string;
  printCostLabel: string;
  oemReplaceLabel: string;
  slicerSpecLabel: string;
  downloadStlCta: string;
  mobileQrCta: string;
  savingsModalCta: string;
  savingsModalTitle: string;
  savingsModalSubtitle: string;
  diyFilamentRow: string;
  makerspacePickupRow: string;
  oemAssemblyRow: string;
  netSavingsLabel: string;
  ewasteAvoidedLabel: string;
  turnaroundLabel: string;
  turnaroundValue: string;
  slicerProfileHeading: string;
  materialLabel: string;
  infillLabel: string;
  slicerCompatLabel: string;
  qrModalTitle: string;
  qrModalDescPrefix: string;
  qrModalDescSuffix: string;
  actionLabels: Record<ActionIconType, string>;
}

export const UI_COPY: Record<LanguageCode, UiCopy> = {
  en: {
    tagline: "Hi3D Model Splitting Exploded Guide & Printable Replacement Parts (MY)",
    apuTestStart: "APU Test",
    apuTestStop: "Stop",
    liveBackend: "Live Backend API",
    instantCache: "Instant Verified Cache",
    scannerHeading: "Scan Appliance / Error Code",
    queryPlaceholder: "e.g. Panasonic fridge clip, Khind fan...",
    codePlaceholder: "Code (E-CLIP / SF-TILT)",
    uploadPhoto: "Upload broken part photo",
    removePhotoAria: "Remove uploaded photo",
    analyzing: "Analyzing...",
    identifyCta: "Identify & Explode 3D",
    verifiedCasesHeading: "Verified Malaysian Demo Cases (Instant Cache)",
    stepsHeading: "Zero-Language-Barrier Repair Steps",
    stepWord: "Step",
    explodeWord: "Explode",
    completedWord: "done",
    markStepDoneAria: "Toggle step completed",
    prevStepAria: "Previous step",
    nextStepAria: "Next step",
    keyboardHint: "Tip: Use ← / → keys or click any 3D part",
    badgePartsOnDemand: "Repair3D Parts-on-Demand",
    savePrefix: "Save",
    printCostLabel: "3D Print Cost",
    oemReplaceLabel: "OEM Replace",
    slicerSpecLabel: "Slicer Spec",
    downloadStlCta: "Download Watertight .STL",
    mobileQrCta: "Mobile QR",
    savingsModalCta: "RM Savings & Print Breakdown",
    savingsModalTitle: "RM Savings & Circular Print Breakdown",
    savingsModalSubtitle: "Right-to-Repair economics for Malaysian households (Klang Valley benchmark)",
    diyFilamentRow: "DIY Filament Cost (PLA+ / PETG)",
    makerspacePickupRow: "Local MY Makerspace / Print Farm Pickup",
    oemAssemblyRow: "OEM Full Assembly Replacement (Shopee / Service Center)",
    netSavingsLabel: "Net Household Savings",
    ewasteAvoidedLabel: "E-Waste & Plastic Diverted",
    turnaroundLabel: "Fix Turnaround",
    turnaroundValue: "Same day vs 7–14 days OEM",
    slicerProfileHeading: "Verified Slicer Profile (Watertight Binary STL)",
    materialLabel: "Material",
    infillLabel: "Recommended",
    slicerCompatLabel: "Slicers",
    qrModalTitle: "Inspect Part on Mobile",
    qrModalDescPrefix: "Scan to open",
    qrModalDescSuffix: "on phone for table inspection or slicer handoff.",
    actionLabels: {
      unscrew: "UNSCREW",
      pull: "PULL",
      align: "ALIGN",
      "snap-in": "SNAP IN",
      "print-part": "PRINT PART",
    },
  },
  ms: {
    tagline: "Panduan Letupan 3D Hi3D & Alat Ganti Bercetak 3D (Malaysia)",
    apuTestStart: "Ujian APU",
    apuTestStop: "Henti",
    liveBackend: "API Pelayan Langsung",
    instantCache: "Cache Disahkan Segera",
    scannerHeading: "Imbas Perkakas / Kod Ralat",
    queryPlaceholder: "cth. Klip peti sejuk Panasonic, kipas Khind...",
    codePlaceholder: "Kod (E-CLIP / SF-TILT)",
    uploadPhoto: "Muat naik foto bahagian rosak",
    removePhotoAria: "Buang foto dimuat naik",
    analyzing: "Menganalisis...",
    identifyCta: "Kenal Pasti & Letupkan 3D",
    verifiedCasesHeading: "Kes Demo Malaysia Disahkan (Cache Segera)",
    stepsHeading: "Langkah Baiki Tanpa Halangan Bahasa",
    stepWord: "Langkah",
    explodeWord: "Letup",
    completedWord: "selesai",
    markStepDoneAria: "Tanda langkah selesai",
    prevStepAria: "Langkah sebelumnya",
    nextStepAria: "Langkah seterusnya",
    keyboardHint: "Tip: Guna kekunci ← / → atau klik bahagian 3D",
    badgePartsOnDemand: "Alat Ganti 3D Atas Permintaan",
    savePrefix: "Jimat",
    printCostLabel: "Kos Cetak 3D",
    oemReplaceLabel: "Ganti OEM",
    slicerSpecLabel: "Spek Slicer",
    downloadStlCta: "Muat Turun .STL Kedap Air",
    mobileQrCta: "QR Telefon",
    savingsModalCta: "Pecahan Penjimatan RM & Cetak",
    savingsModalTitle: "Pecahan Penjimatan RM & Impak Kitar Semula",
    savingsModalSubtitle: "Ekonomi Hak Membaiki untuk isi rumah Malaysia (andaian Lembah Klang)",
    diyFilamentRow: "Kos Filamen DIY (PLA+ / PETG)",
    makerspacePickupRow: "Cetak & Ambil di Makerspace Tempatan MY",
    oemAssemblyRow: "Gantian Penuh OEM (Shopee / Pusat Servis)",
    netSavingsLabel: "Penjimatan Bersih Isi Rumah",
    ewasteAvoidedLabel: "E-Sisa & Plastik Dielakkan",
    turnaroundLabel: "Masa Baik Pulih",
    turnaroundValue: "Hari sama vs 7–14 hari OEM",
    slicerProfileHeading: "Profil Slicer Disahkan (Binary STL Kedap Air)",
    materialLabel: "Bahan",
    infillLabel: "Disyorkan",
    slicerCompatLabel: "Perisian",
    qrModalTitle: "Semak Bahagian di Telefon",
    qrModalDescPrefix: "Imbas untuk buka",
    qrModalDescSuffix: "di telefon untuk semakan meja atau hantar ke slicer.",
    actionLabels: {
      unscrew: "BUKA SKRU",
      pull: "TARIK",
      align: "JAJARKAN",
      "snap-in": "KLIP MASUK",
      "print-part": "CETAK 3D",
    },
  },
  zh: {
    tagline: "Hi3D 智能拆件 3D 爆炸图维修指南与可打印替换件（马来西亚）",
    apuTestStart: "APU 测试",
    apuTestStop: "停止",
    liveBackend: "实时后端 API",
    instantCache: "已验证即时缓存",
    scannerHeading: "扫描家电 / 故障代码",
    queryPlaceholder: "例如：Panasonic 冰箱卡扣、Khind 风扇...",
    codePlaceholder: "代码 (E-CLIP / SF-TILT)",
    uploadPhoto: "上传损坏部件照片",
    removePhotoAria: "移除已上传照片",
    analyzing: "分析中...",
    identifyCta: "识别并生成 3D 爆炸图",
    verifiedCasesHeading: "已验证马来西亚常见案例（即时缓存）",
    stepsHeading: "无语言障碍 3D 维修步骤",
    stepWord: "步骤",
    explodeWord: "展开",
    completedWord: "已完成",
    markStepDoneAria: "切换步骤完成状态",
    prevStepAria: "上一步",
    nextStepAria: "下一步",
    keyboardHint: "提示：使用 ← / → 方向键或点击任意 3D 部件",
    badgePartsOnDemand: "按需 3D 打印替换件",
    savePrefix: "节省",
    printCostLabel: "3D 打印成本",
    oemReplaceLabel: "原厂整件替换",
    slicerSpecLabel: "切片参数",
    downloadStlCta: "下载水密 .STL 文件",
    mobileQrCta: "手机二维码",
    savingsModalCta: "RM 成本节省与打印详情",
    savingsModalTitle: "RM 节省明细与循环打印对比",
    savingsModalSubtitle: "马来西亚家庭自主维修成本对比（巴生谷参考价）",
    diyFilamentRow: "DIY 耗材成本 (PLA+ / PETG)",
    makerspacePickupRow: "本地创客空间 / 3D 打印农场代打自取",
    oemAssemblyRow: "原厂整套组件替换（Shopee / 维修中心）",
    netSavingsLabel: "家庭净节省金额",
    ewasteAvoidedLabel: "减少电子垃圾与废弃塑料",
    turnaroundLabel: "修复周期",
    turnaroundValue: "当天修复 vs 原厂 7–14 天",
    slicerProfileHeading: "已验证切片配置（水密二进制 STL）",
    materialLabel: "材料",
    infillLabel: "建议参数",
    slicerCompatLabel: "兼容切片",
    qrModalTitle: "手机端查看 3D 部件",
    qrModalDescPrefix: "扫码在手机打开",
    qrModalDescSuffix: "进行桌面查验或发送至切片软件。",
    actionLabels: {
      unscrew: "拧下螺丝",
      pull: "拔出拆下",
      align: "对齐定位",
      "snap-in": "卡扣安装",
      "print-part": "3D 打印",
    },
  },
};
