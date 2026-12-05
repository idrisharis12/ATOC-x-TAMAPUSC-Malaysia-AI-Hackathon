import type { ActionIconType, LanguageCode } from "../types/repair";

export interface UiCopy {
  tagline: string;
  billyQuickLaunch: string;
  manualFlowTab: string;
  repairFlowTab: string;
  uploadManualLabel: string;
  uploadManualHint: string;
  manualExtracting: string;
  manualReady: string;
  manualProductLabel: string;
  manualArticleLabel: string;
  manualHardwareLabel: string;
  manualStepPagesLabel: string;
  manualUseInViewer: string;
  playManualCta: string;
  pauseManualCta: string;
  recordStart: string;
  recordStop: string;
  recordingBadge: string;
  videoExported: string;
  videoUnsupported: string;
  scanPagesLabel: string;
  scanPagesHint: string;
  scanPagesCta: string;
  scanPagesClear: string;
  scanAnalyzing: string;
  qrScanHint: string;
  welcomeManualBtn: string;
  welcomeManualSub: string;
  welcomeRepairBtn: string;
  welcomeRepairSub: string;
  cameraDeniedHint: string;
  cameraStartingHint: string;
  cameraTurnOff: string;
  cameraTurnOn: string;
  appTitle: string;
  bigNextStep: string;
  bigPrevStep: string;
  bigStepOf: string;
  bigPlayGuide: string;
  bigSaveVideo: string;
  bigPrintPart: string;
  bigSavings: string;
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
  stepManualStripLabel: string;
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
  viewerGhostOthers: string;
  viewerIsolate: string;
  viewerSpin: string;
  viewerReset: string;
  viewerBuildMode: string;
  viewerFullMode: string;
  viewerLayersBtn: string;
  viewerLayersTitle: string;
  viewerLayersHint: string;
  viewerShowAllLayers: string;
  viewerExpandLabel: string;
  camIso: string;
  camFront: string;
  camBack: string;
  camSide: string;
  camTop: string;
  actionLabels: Record<ActionIconType, string>;
}

export const UI_COPY: Record<LanguageCode, UiCopy> = {
  en: {
    qrScanHint: "Point at a Baiki3D QR code to open a shared part",
    welcomeManualBtn: "How do I BUILD it?",
    welcomeManualSub: "Scan the paper manual → watch it build in 3D",
    welcomeRepairBtn: "Something is BROKEN",
    welcomeRepairSub: "Scan the broken part → print the fix",
    cameraDeniedHint: "Camera blocked. You can still use both buttons below.",
    cameraStartingHint: "Starting camera…",
    cameraTurnOff: "Turn camera off",
    cameraTurnOn: "Turn camera on",
    appTitle: "Baiki3D · Fix it in 3D",
    bigNextStep: "Next",
    bigPrevStep: "Back",
    bigStepOf: "Step {n} of {total}",
    bigPlayGuide: "Watch it build",
    bigSaveVideo: "Save video",
    bigPrintPart: "Print this part",
    bigSavings: "Save {amount}",
    scanPagesLabel: "Or scan the paper manual with your camera",
    scanPagesHint: "Photograph the manual pages (max 12); AI reads parts, hardware and steps, then builds the 3D guide.",
    scanPagesCta: "Scan → Build 3D Guide",
    scanPagesClear: "Clear pages",
    scanAnalyzing: "Reading manual pages…",
    manualFlowTab: "Manual → 3D Video",
    repairFlowTab: "Scan → Print Part",
    uploadManualLabel: "Upload Assembly Manual (PDF)",
    uploadManualHint: "We extract real parts & quantities, then play a 3D step-by-step video.",
    manualExtracting: "Extracting parts from PDF…",
    manualReady: "Manual extracted",
    manualProductLabel: "Product",
    manualArticleLabel: "Article",
    manualHardwareLabel: "Hardware parts",
    manualStepPagesLabel: "Step pages",
    manualUseInViewer: "Open 3D Manual",
    playManualCta: "▶ Play 3D Manual",
    pauseManualCta: "⏸ Pause",
    recordStart: "● Record Video",
    recordStop: "■ Stop & Save .webm",
    recordingBadge: "REC",
    videoExported: "3D manual video saved (.webm)",
    videoUnsupported: "Video recording is not supported in this browser",
    tagline: "Hi3D Model Splitting Exploded Guide & Printable Replacement Parts (MY)",
    billyQuickLaunch: "IKEA BILLY 14-Step Manual",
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
    stepManualStripLabel: "Jump to Manual Step",
    stepWord: "Step",
    explodeWord: "Explode",
    completedWord: "done",
    markStepDoneAria: "Toggle step completed",
    prevStepAria: "Previous step",
    nextStepAria: "Next step",
    keyboardHint: "Tip: Tap Step 1–N, use ← / → keys, or click any 3D part",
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
    viewerGhostOthers: "Ghost Others",
    viewerIsolate: "Isolate",
    viewerSpin: "Spin",
    viewerReset: "Reset",
    viewerBuildMode: "Step-by-Step",
    viewerFullMode: "All Parts",
    viewerLayersBtn: "Parts & Layers",
    viewerLayersTitle: "Parts & Layers",
    viewerLayersHint: "Tap part to inspect · Eye icon to show/hide",
    viewerShowAllLayers: "Show All",
    viewerExpandLabel: "3D Exploded-View Slider",
    camIso: "Iso",
    camFront: "Front",
    camBack: "Back",
    camSide: "Side",
    camTop: "Top",
    actionLabels: {
      unscrew: "UNSCREW",
      pull: "PULL",
      align: "ALIGN",
      "snap-in": "SNAP IN",
      "print-part": "PRINT PART",
    },
  },
  ms: {
    qrScanHint: "Halakan ke kod QR Baiki3D untuk membuka bahagian yang dikongsi",
    welcomeManualBtn: "Macam mana NAK PASANG?",
    welcomeManualSub: "Imbas manual kertas → tengok pasang dalam 3D",
    welcomeRepairBtn: "Ada barang ROSAK",
    welcomeRepairSub: "Imbas bahagian rosak → cetak ganti",
    cameraDeniedHint: "Kamera disekat. Anda masih boleh gunakan butang di bawah.",
    cameraStartingHint: "Memulakan kamera…",
    cameraTurnOff: "Matikan kamera",
    cameraTurnOn: "Hidupkan kamera",
    appTitle: "Baiki3D · Baiki dalam 3D",
    bigNextStep: "Seterusnya",
    bigPrevStep: "Kembali",
    bigStepOf: "Langkah {n} daripada {total}",
    bigPlayGuide: "Tengok cara pasang",
    bigSaveVideo: "Simpan video",
    bigPrintPart: "Cetak bahagian ini",
    bigSavings: "Jimat {amount}",
    scanPagesLabel: "Atau imbas manual kertas dengan kamera",
    scanPagesHint: "Ambil gambar halaman manual (maks 12); AI baca bahagian, perkakasan dan langkah, lalu bina panduan 3D.",
    scanPagesCta: "Imbas → Bina Panduan 3D",
    scanPagesClear: "Kosongkan halaman",
    scanAnalyzing: "Membaca halaman manual…",
    manualFlowTab: "Manual → Video 3D",
    repairFlowTab: "Imbas → Cetak Bahagian",
    uploadManualLabel: "Muat Naik Manual Pemasangan (PDF)",
    uploadManualHint: "Kami ekstrak bahagian & kuantiti sebenar, kemudian mainkan video 3D langkah demi langkah.",
    manualExtracting: "Mengekstrak bahagian dari PDF…",
    manualReady: "Manual diekstrak",
    manualProductLabel: "Produk",
    manualArticleLabel: "Artikel",
    manualHardwareLabel: "Bahagian perkakasan",
    manualStepPagesLabel: "Halaman langkah",
    manualUseInViewer: "Buka Manual 3D",
    playManualCta: "▶ Main Manual 3D",
    pauseManualCta: "⏸ Jeda",
    recordStart: "● Rakam Video",
    recordStop: "■ Berhenti & Simpan .webm",
    recordingBadge: "RAKAM",
    videoExported: "Video manual 3D disimpan (.webm)",
    videoUnsupported: "Rakaman video tidak disokong pelayar ini",
    tagline: "Panduan Letupan 3D Hi3D & Alat Ganti Bercetak 3D (Malaysia)",
    billyQuickLaunch: "Manual 14 Langkah BILLY",
    apuTestStart: "Ujian APU",
    apuTestStop: "Henti",
    liveBackend: "API Pelayan Langsung",
    instantCache: "Cache Disahkan Segera",
    scannerHeading: "Imbas Perkakas / Kod Ralat",
    queryPlaceholder: "cth. Rak buku BILLY, klip peti sejuk, kipas Khind...",
    codePlaceholder: "Kod (BILLY-14 / E-CLIP)",
    uploadPhoto: "Muat naik foto bahagian rosak",
    removePhotoAria: "Buang foto dimuat naik",
    analyzing: "Menganalisis...",
    identifyCta: "Kenal Pasti & Letupkan 3D",
    verifiedCasesHeading: "Kes Demo Malaysia Disahkan (Cache Segera)",
    stepsHeading: "Langkah Manual 3D Tanpa Halangan Bahasa",
    stepManualStripLabel: "Pilih Langkah Manual",
    stepWord: "Langkah",
    explodeWord: "Renggang",
    completedWord: "selesai",
    markStepDoneAria: "Tanda langkah selesai",
    prevStepAria: "Langkah sebelumnya",
    nextStepAria: "Langkah seterusnya",
    keyboardHint: "Tip: Tekan Langkah 1–N, kekunci ← / →, atau klik bahagian 3D",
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
    viewerGhostOthers: "Bayangkan Lain",
    viewerIsolate: "Asingkan 3D",
    viewerSpin: "Putar",
    viewerReset: "Set Semula",
    viewerBuildMode: "Ikut Langkah",
    viewerFullMode: "Semua Bahagian",
    viewerLayersBtn: "Sistem & Paparan",
    viewerLayersTitle: "Bahagian & Lapisan",
    viewerLayersHint: "Klik bahagian untuk semak · Mata: hidup/matikan lapisan",
    viewerShowAllLayers: "Papar Semua",
    viewerExpandLabel: "Renggangkan Struktur 3D",
    camIso: "Iso",
    camFront: "Depan",
    camBack: "Belakang",
    camSide: "Sisi",
    camTop: "Atas",
    actionLabels: {
      unscrew: "SKRU / KUNCI",
      pull: "LUNCUR / TARIK",
      align: "JAJARKAN",
      "snap-in": "KLIP MASUK",
      "print-part": "CETAK 3D",
    },
  },
  zh: {
    qrScanHint: "对准 Baiki3D 二维码即可打开共享零件",
    welcomeManualBtn: "怎么组装？",
    welcomeManualSub: "扫描纸质说明书 → 观看 3D 组装",
    welcomeRepairBtn: "东西坏了",
    welcomeRepairSub: "扫描坏零件 → 打印替换",
    cameraDeniedHint: "相机被拒绝。您仍可使用下方按钮。",
    cameraStartingHint: "正在启动相机…",
    cameraTurnOff: "关闭相机",
    cameraTurnOn: "打开相机",
    appTitle: "Baiki3D · 3D 修理",
    bigNextStep: "下一步",
    bigPrevStep: "上一步",
    bigStepOf: "第 {n} 步，共 {total} 步",
    bigPlayGuide: "观看组装",
    bigSaveVideo: "保存视频",
    bigPrintPart: "打印此零件",
    bigSavings: "省 {amount}",
    scanPagesLabel: "或用相机扫描纸质说明书",
    scanPagesHint: "拍摄说明书页面（最多 12 页）；AI 读取零件、五金与步骤，然后生成 3D 指南。",
    scanPagesCta: "扫描 → 生成 3D 指南",
    scanPagesClear: "清除页面",
    scanAnalyzing: "正在读取说明书页面…",
    manualFlowTab: "说明书 → 3D 视频",
    repairFlowTab: "扫描 → 打印零件",
    uploadManualLabel: "上传安装说明书 (PDF)",
    uploadManualHint: "我们提取真实零件与数量，然后播放逐步 3D 视频。",
    manualExtracting: "正在从 PDF 提取零件…",
    manualReady: "说明书已提取",
    manualProductLabel: "产品",
    manualArticleLabel: "货号",
    manualHardwareLabel: "五金件",
    manualStepPagesLabel: "步骤页数",
    manualUseInViewer: "打开 3D 说明书",
    playManualCta: "▶ 播放 3D 说明书",
    pauseManualCta: "⏸ 暂停",
    recordStart: "● 录制视频",
    recordStop: "■ 停止并保存 .webm",
    recordingBadge: "录制中",
    videoExported: "3D 说明书视频已保存（.webm）",
    videoUnsupported: "此浏览器不支持视频录制",
    tagline: "Hi3D 智能拆件 3D 爆炸图维修指南与可打印替换件（马来西亚）",
    billyQuickLaunch: "BILLY 书柜 14 步说明书",
    apuTestStart: "APU 测试",
    apuTestStop: "停止",
    liveBackend: "实时后端 API",
    instantCache: "已验证即时缓存",
    scannerHeading: "扫描家电 / 故障代码",
    queryPlaceholder: "例如：BILLY 书柜、Panasonic 冰箱卡扣、Khind 风扇...",
    codePlaceholder: "代码 (BILLY-14 / E-CLIP)",
    uploadPhoto: "上传损坏部件照片",
    removePhotoAria: "移除已上传照片",
    analyzing: "分析中...",
    identifyCta: "识别并生成 3D 爆炸图",
    verifiedCasesHeading: "已验证马来西亚常见案例（即时缓存）",
    stepsHeading: "无语言障碍 3D 组装与维修步骤",
    stepManualStripLabel: "选择说明书步骤",
    stepWord: "步骤",
    explodeWord: "展开",
    completedWord: "已完成",
    markStepDoneAria: "切换步骤完成状态",
    prevStepAria: "上一步",
    nextStepAria: "下一步",
    keyboardHint: "提示：点击步骤 1–N、按 ← / → 键，或直接点击 3D 部件",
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
    viewerGhostOthers: "半透明其余",
    viewerIsolate: "单独隔离",
    viewerSpin: "自动旋转",
    viewerReset: "重置视角",
    viewerBuildMode: "分步组装",
    viewerFullMode: "全部部件",
    viewerLayersBtn: "部件与图层",
    viewerLayersTitle: "部件与图层控制",
    viewerLayersHint: "点击部件查看 · 眼睛图标显示或隐藏图层",
    viewerShowAllLayers: "显示全部",
    viewerExpandLabel: "3D 结构展开滑块",
    camIso: "等轴",
    camFront: "正面",
    camBack: "背面",
    camSide: "侧面",
    camTop: "俯视",
    actionLabels: {
      unscrew: "拧紧 / 拆卸",
      pull: "滑入 / 拔出",
      align: "对齐定位",
      "snap-in": "卡扣安装",
      "print-part": "3D 打印",
    },
  },
};
