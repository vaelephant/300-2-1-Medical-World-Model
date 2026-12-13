/**
 * Clinical workstation mock patients + labs + imaging.
 * Persists current patient in sessionStorage.
 */
;(function () {
  const PATIENT_KEY = "mwm-cis-patient"

  const PATIENTS = [
    {
      id: "zhang",
      name: "张建国",
      sex: "男",
      age: 58,
      tag: "随访",
      time: "09:20",
      queue: 3,
      status: "就诊中",
      room: "3诊",
      opNo: "OP-2024-08419",
      ipNo: "ZY-2024-11903",
      mrn: "PT-HCC-0419",
      idMask: "3301**********3816",
      dept: "肝胆外科门诊",
      attending: "李明华",
      resident: "王思远",
      allergy: "青霉素",
      diagnosis: "肝细胞癌 C22.0",
      stage: "BCLC B · CNLC IIa",
      childPugh: "A5",
      ecog: "1",
      etiology: "HBV · HBeAg(-)",
      meds: "恩替卡韦 0.5mg qd",
      lastTx: "TACE 2025-09-02",
      visitType: "随访",
      visitDate: "2025-12-14",
      insurance: "职工",
      summary:
        "男，58岁，HCC 随访。末次 TACE 后标志物仍高，影像病灶稳定。Child-Pugh A5。",
      kpi: {
        afp: "184.2",
        afpS: "ng/mL · ↑ · 参考 ≤20",
        pivka: "412.0",
        pivkaS: "mAU/mL · ↑ · 参考 ≤40",
        liver: "38.4 / 19.6",
        span: "24 月",
        spanS: "14 次就诊 · 3 次介入",
        complete: "96.4%",
      },
      visits: [
        ["2024-03-18", "初诊", "HCC 确诊 · BCLC B", "AFP 96"],
        ["2024-04-02", "介入", "首次 TACE", "—"],
        ["2025-02-11", "介入", "二次 TACE", "AFP 142"],
        ["2025-07-10", "门诊", "标志物升高", "AFP 168"],
        ["2025-09-02", "介入", "第三次 TACE", "—"],
        ["2025-11-14", "门诊", "当前评估 t₀", "AFP 184.2"],
        ["2025-11-20", "影像", "增强 CT · 病灶稳定", "3.2cm ×2"],
      ],
      labsCurrent: [
        ["AFP", "184.2", "ng/mL", "0–20", "high", "+16.1"],
        ["PIVKA-II", "412.0", "mAU/mL", "0–40", "high", "+28.0"],
        ["ALT", "42", "U/L", "9–50", "ok", "-3"],
        ["AST", "48", "U/L", "15–40", "warn", "+2"],
        ["白蛋白", "38.4", "g/L", "35–55", "ok", "+0.2"],
        ["总胆红素", "19.6", "μmol/L", "3.4–20.5", "ok", "-0.4"],
        ["INR", "1.08", "—", "0.8–1.2", "ok", "0"],
        ["血小板", "118", "×10⁹/L", "125–350", "warn", "-6"],
        ["HBV DNA", "<20", "IU/mL", "<20", "ok", "—"],
      ],
      labOrders: [
        {
          id: "L20251214-0831",
          date: "2025-12-14 08:31",
          title: "肝病随访套餐 + 肿瘤标志物",
          status: "已审核",
          dept: "检验科",
          items: [
            ["AFP", "171.4", "ng/mL", "0–20", "high"],
            ["PIVKA-II", "396.2", "mAU/mL", "0–40", "high"],
            ["ALT", "38", "U/L", "9–50", "ok"],
            ["AST", "44", "U/L", "15–40", "warn"],
            ["白蛋白", "38.7", "g/L", "35–55", "ok"],
            ["总胆红素", "18.9", "μmol/L", "3.4–20.5", "ok"],
            ["直接胆红素", "6.2", "μmol/L", "0–6.8", "ok"],
            ["INR", "1.06", "—", "0.8–1.2", "ok"],
            ["血小板", "142", "×10⁹/L", "125–350", "ok"],
            ["肌酐", "76", "μmol/L", "57–111", "ok"],
            ["HBV DNA", "<20", "IU/mL", "<20", "ok"],
            ["HBsAg", "阳性", "—", "阴性", "warn"],
          ],
        },
        {
          id: "L20251114-0912",
          date: "2025-11-14 09:12",
          title: "门诊肝功能 + 肿瘤标志物",
          status: "已审核",
          dept: "检验科",
          items: [
            ["AFP", "184.2", "ng/mL", "0–20", "high"],
            ["PIVKA-II", "412.0", "mAU/mL", "0–40", "high"],
            ["ALT", "42", "U/L", "9–50", "ok"],
            ["AST", "48", "U/L", "15–40", "warn"],
            ["白蛋白", "38.4", "g/L", "35–55", "ok"],
            ["总胆红素", "19.6", "μmol/L", "3.4–20.5", "ok"],
            ["INR", "1.08", "—", "0.8–1.2", "ok"],
            ["血小板", "118", "×10⁹/L", "125–350", "warn"],
            ["HBV DNA", "<20", "IU/mL", "<20", "ok"],
          ],
        },
        {
          id: "L20250901-1540",
          date: "2025-09-01 15:40",
          title: "TACE 术前检验",
          status: "已审核",
          dept: "检验科",
          items: [
            ["AFP", "168.0", "ng/mL", "0–20", "high"],
            ["PIVKA-II", "384.0", "mAU/mL", "0–40", "high"],
            ["ALT", "51", "U/L", "9–50", "warn"],
            ["白蛋白", "38.3", "g/L", "35–55", "ok"],
            ["INR", "1.10", "—", "0.8–1.2", "ok"],
            ["血小板", "126", "×10⁹/L", "125–350", "ok"],
          ],
        },
      ],
      imaging: [
        {
          id: "IMG-20251120-CT",
          date: "2025-11-20 14:22",
          modality: "CT",
          body: "上腹部增强",
          status: "已报告",
          accession: "ACC20251120088",
          equipment: "Siemens SOMATOM Force",
          findings:
            "肝右叶可见两枚强化灶，较大者约 3.2×2.8 cm，边界尚清；门静脉主干通畅，未见癌栓。脾不大。腹腔未见明显积液。",
          impression:
            "符合 HCC 治疗后改变；与 2025-08 比较病灶大小大致稳定。建议继续随访。",
          keyImages: [
            { label: "动脉期 · 横断", note: "右叶病灶强化" },
            { label: "门脉期 · 横断", note: "廓清改变" },
            { label: "冠状位重建", note: "病灶定位" },
          ],
          measures: [
            ["病灶1 长径", "3.2 cm", "稳定"],
            ["病灶2 长径", "1.4 cm", "稳定"],
            ["病灶数目", "2", "无新发病灶"],
          ],
        },
        {
          id: "IMG-20250818-MRI",
          date: "2025-08-18 10:05",
          modality: "MRI",
          body: "上腹部增强（肝胆特异期）",
          status: "已报告",
          accession: "ACC20250818012",
          equipment: "GE SIGNA Architect 3.0T",
          findings:
            "肝右叶两枚异常信号灶，弥散稍受限，动脉期轻度强化，门脉期相对低信号。胆管未见明显扩张。",
          impression: "HCC 可能性大，建议结合肿瘤标志物与介入评估。",
          keyImages: [
            { label: "T2WI", note: "稍高信号灶" },
            { label: "动脉期", note: "强化" },
            { label: "肝胆特异期", note: "低信号" },
          ],
          measures: [
            ["病灶1 长径", "3.1 cm", "—"],
            ["病灶2 长径", "1.3 cm", "—"],
          ],
        },
        {
          id: "IMG-20250402-CT",
          date: "2025-04-02 09:40",
          modality: "CT",
          body: "上腹部平扫+增强",
          status: "已报告",
          accession: "ACC20250402033",
          equipment: "Philips IQon",
          findings: "TACE 后碘油沉积区，周围未见明确活跃强化灶。",
          impression: "介入治疗后改变，建议按计划复查。",
          keyImages: [
            { label: "碘油沉积", note: "右叶" },
            { label: "动脉期", note: "无明显活跃强化" },
          ],
          measures: [["碘油沉积范围", "约 3.0 cm", "沉积为主"]],
        },
      ],
    },
    {
      id: "li",
      name: "李晓梅",
      sex: "女",
      age: 47,
      tag: "初诊",
      time: "09:45",
      queue: 5,
      status: "候诊",
      room: "3诊",
      opNo: "OP-2025-12088",
      ipNo: "—",
      mrn: "PT-HEP-2201",
      idMask: "3306**********2291",
      dept: "肝胆外科门诊",
      attending: "李明华",
      resident: "赵文静",
      allergy: "无",
      diagnosis: "肝占位待查 R93.2",
      stage: "待分期",
      childPugh: "A5",
      ecog: "0",
      etiology: "否认乙肝 · 血脂异常",
      meds: "阿托伐他汀 20mg qn",
      lastTx: "—",
      visitType: "初诊",
      visitDate: "2025-12-14",
      insurance: "居民",
      summary:
        "女，47岁，体检发现肝右叶占位，AFP 轻度升高，待完善增强 MRI 与多学科评估。",
      kpi: {
        afp: "28.6",
        afpS: "ng/mL · 轻度↑ · 参考 ≤20",
        pivka: "36.0",
        pivkaS: "mAU/mL · 参考 ≤40",
        liver: "42.1 / 12.4",
        span: "初诊",
        spanS: "1 次就诊 · 待检查",
        complete: "62.0%",
      },
      visits: [
        ["2025-12-14", "初诊", "体检肝占位 · 开单 MRI", "AFP 28.6"],
        ["2025-12-10", "体检", "腹部彩超提示右叶低回声", "2.1 cm"],
      ],
      labsCurrent: [
        ["AFP", "28.6", "ng/mL", "0–20", "high", "—"],
        ["PIVKA-II", "36.0", "mAU/mL", "0–40", "ok", "—"],
        ["ALT", "28", "U/L", "7–40", "ok", "—"],
        ["AST", "24", "U/L", "13–35", "ok", "—"],
        ["白蛋白", "42.1", "g/L", "35–55", "ok", "—"],
        ["总胆红素", "12.4", "μmol/L", "3.4–20.5", "ok", "—"],
        ["INR", "0.98", "—", "0.8–1.2", "ok", "—"],
        ["血小板", "216", "×10⁹/L", "125–350", "ok", "—"],
        ["HBsAg", "阴性", "—", "阴性", "ok", "—"],
      ],
      labOrders: [
        {
          id: "L20251214-0948",
          date: "2025-12-14 09:48",
          title: "初诊肝病筛查套餐",
          status: "已审核",
          dept: "检验科",
          items: [
            ["AFP", "28.6", "ng/mL", "0–20", "high"],
            ["PIVKA-II", "36.0", "mAU/mL", "0–40", "ok"],
            ["ALT", "28", "U/L", "7–40", "ok"],
            ["AST", "24", "U/L", "13–35", "ok"],
            ["白蛋白", "42.1", "g/L", "35–55", "ok"],
            ["总胆红素", "12.4", "μmol/L", "3.4–20.5", "ok"],
            ["INR", "0.98", "—", "0.8–1.2", "ok"],
            ["血小板", "216", "×10⁹/L", "125–350", "ok"],
            ["HBsAg", "阴性", "—", "阴性", "ok"],
            ["HCV Ab", "阴性", "—", "阴性", "ok"],
            ["血糖", "5.4", "mmol/L", "3.9–6.1", "ok"],
            ["甘油三酯", "2.1", "mmol/L", "<1.7", "warn"],
          ],
        },
      ],
      imaging: [
        {
          id: "IMG-20251210-US",
          date: "2025-12-10 08:15",
          modality: "US",
          body: "腹部彩色多普勒",
          status: "已报告",
          accession: "ACC20251210007",
          equipment: "Philips EPIQ 7",
          findings:
            "肝右叶见约 2.1×1.8 cm 低回声结节，边界尚清，CDFI 可见点状血流。胆囊壁不厚，胆总管不宽。",
          impression: "肝右叶实性结节，性质待定，建议增强 MRI。",
          keyImages: [
            { label: "横切面", note: "低回声结节" },
            { label: "CDFI", note: "点状血流" },
          ],
          measures: [
            ["结节长径", "2.1 cm", "新发现"],
            ["结节短径", "1.8 cm", "—"],
          ],
        },
        {
          id: "IMG-20251214-MRI",
          date: "2025-12-14 预约",
          modality: "MRI",
          body: "上腹部增强（预约）",
          status: "已预约",
          accession: "ACC-PENDING",
          equipment: "待排班",
          findings: "尚未检查。",
          impression: "待检查完成后出具报告。",
          keyImages: [],
          measures: [],
        },
      ],
    },
    {
      id: "wang",
      name: "王志强",
      sex: "男",
      age: 63,
      tag: "取报告",
      time: "10:10",
      queue: 2,
      status: "已诊",
      room: "3诊",
      opNo: "OP-2025-11802",
      ipNo: "ZY-2025-06612",
      mrn: "PT-HCC-0388",
      idMask: "3302**********7710",
      dept: "肝胆外科门诊",
      attending: "陈国强",
      resident: "王思远",
      allergy: "磺胺",
      diagnosis: "肝细胞癌术后 C22.0",
      stage: "BCLC A · CNLC Ib",
      childPugh: "A6",
      ecog: "1",
      etiology: "HBV · 肝硬化",
      meds: "恩替卡韦 0.5mg qd；螺内酯 20mg qd",
      lastTx: "肝切除 2025-06-18",
      visitType: "取报告",
      visitDate: "2025-12-14",
      insurance: "职工",
      summary:
        "男，63岁，肝切除术后随访。本次取增强 CT 报告，AFP 回落接近正常，未见明确复发征象。",
      kpi: {
        afp: "12.4",
        afpS: "ng/mL · 正常 · 参考 ≤20",
        pivka: "22.0",
        pivkaS: "mAU/mL · 正常",
        liver: "36.8 / 22.1",
        span: "6 月",
        spanS: "术后随访 · 1 次手术",
        complete: "91.0%",
      },
      visits: [
        ["2025-05-20", "门诊", "术前评估", "AFP 86"],
        ["2025-06-18", "手术", "肝右叶部分切除", "—"],
        ["2025-07-20", "门诊", "术后首诊", "AFP 24"],
        ["2025-10-12", "门诊", "三月随访", "AFP 15"],
        ["2025-12-14", "门诊", "取 CT 报告", "AFP 12.4"],
      ],
      labsCurrent: [
        ["AFP", "12.4", "ng/mL", "0–20", "ok", "-2.6"],
        ["PIVKA-II", "22.0", "mAU/mL", "0–40", "ok", "-4.0"],
        ["ALT", "33", "U/L", "9–50", "ok", "-5"],
        ["AST", "36", "U/L", "15–40", "ok", "-2"],
        ["白蛋白", "36.8", "g/L", "35–55", "ok", "+0.4"],
        ["总胆红素", "22.1", "μmol/L", "3.4–20.5", "warn", "+1.2"],
        ["INR", "1.12", "—", "0.8–1.2", "ok", "0"],
        ["血小板", "98", "×10⁹/L", "125–350", "warn", "-4"],
        ["HBV DNA", "<20", "IU/mL", "<20", "ok", "—"],
      ],
      labOrders: [
        {
          id: "L20251212-1102",
          date: "2025-12-12 11:02",
          title: "术后随访检验",
          status: "已审核",
          dept: "检验科",
          items: [
            ["AFP", "12.4", "ng/mL", "0–20", "ok"],
            ["PIVKA-II", "22.0", "mAU/mL", "0–40", "ok"],
            ["ALT", "33", "U/L", "9–50", "ok"],
            ["AST", "36", "U/L", "15–40", "ok"],
            ["白蛋白", "36.8", "g/L", "35–55", "ok"],
            ["总胆红素", "22.1", "μmol/L", "3.4–20.5", "warn"],
            ["INR", "1.12", "—", "0.8–1.2", "ok"],
            ["血小板", "98", "×10⁹/L", "125–350", "warn"],
            ["HBV DNA", "<20", "IU/mL", "<20", "ok"],
          ],
        },
        {
          id: "L20251012-0833",
          date: "2025-10-12 08:33",
          title: "三月随访检验",
          status: "已审核",
          dept: "检验科",
          items: [
            ["AFP", "15.0", "ng/mL", "0–20", "ok"],
            ["PIVKA-II", "26.0", "mAU/mL", "0–40", "ok"],
            ["白蛋白", "36.4", "g/L", "35–55", "ok"],
            ["总胆红素", "20.9", "μmol/L", "3.4–20.5", "warn"],
            ["血小板", "102", "×10⁹/L", "125–350", "warn"],
          ],
        },
      ],
      imaging: [
        {
          id: "IMG-20251213-CT",
          date: "2025-12-13 16:08",
          modality: "CT",
          body: "上腹部增强（术后复查）",
          status: "已报告",
          accession: "ACC20251213055",
          equipment: "Siemens SOMATOM Force",
          findings:
            "肝右叶术后改变，术区未见明确异常强化灶。门静脉通畅。少量腹腔积液较前吸收。",
          impression: "术后改变，目前未见明确复发征象。建议继续随访。",
          keyImages: [
            { label: "动脉期", note: "术区无活跃强化" },
            { label: "门脉期", note: "血管通畅" },
            { label: "冠状位", note: "残肝形态" },
          ],
          measures: [
            ["残肝体积估价", "充足", "—"],
            ["新发病灶", "未见", "—"],
          ],
        },
        {
          id: "IMG-20250720-CT",
          date: "2025-07-20 11:30",
          modality: "CT",
          body: "上腹部增强（术后一月）",
          status: "已报告",
          accession: "ACC20250720019",
          equipment: "Philips IQon",
          findings: "术后早期改变，术区渗出，未见明确残留强化。",
          impression: "术后早期改变。",
          keyImages: [
            { label: "术区", note: "渗出" },
            { label: "动脉期", note: "无残留强化" },
          ],
          measures: [["渗出范围", "局限", "可吸收"]],
        },
      ],
    },
  ]

  function lightPatient(cfg) {
    const afp = cfg.afp || "8.2"
    const pivka = cfg.pivka || "18.0"
    const alb = cfg.alb || "40.2"
    const tbil = cfg.tbil || "14.0"
    const afpFlag = Number(afp) > 20 ? "high" : "ok"
    return {
      id: cfg.id,
      name: cfg.name,
      sex: cfg.sex,
      age: cfg.age,
      tag: cfg.tag,
      time: cfg.time,
      queue: cfg.queue,
      status: cfg.status,
      room: cfg.room || "3诊",
      opNo: cfg.opNo,
      ipNo: cfg.ipNo || "—",
      mrn: cfg.mrn,
      idMask: cfg.idMask || "3301**********0000",
      dept: "肝胆外科门诊",
      attending: cfg.attending || "李明华",
      resident: cfg.resident || "王思远",
      allergy: cfg.allergy || "无",
      diagnosis: cfg.diagnosis,
      stage: cfg.stage || "—",
      childPugh: cfg.childPugh || "A5",
      ecog: cfg.ecog || "0",
      etiology: cfg.etiology || "—",
      meds: cfg.meds || "—",
      lastTx: cfg.lastTx || "—",
      visitType: cfg.tag,
      visitDate: "2025-12-14",
      insurance: cfg.insurance || "职工",
      summary: cfg.summary,
      kpi: {
        afp: String(afp),
        afpS: afpFlag === "high" ? "ng/mL · ↑" : "ng/mL · 正常",
        pivka: String(pivka),
        pivkaS: "mAU/mL",
        liver: `${alb} / ${tbil}`,
        span: cfg.span || "随访",
        spanS: cfg.spanS || "门诊",
        complete: cfg.complete || "88%",
      },
      visits: cfg.visits || [
        ["2025-12-14", cfg.tag, cfg.diagnosis, `AFP ${afp}`],
      ],
      labsCurrent: [
        ["AFP", String(afp), "ng/mL", "0–20", afpFlag, "—"],
        ["PIVKA-II", String(pivka), "mAU/mL", "0–40", "ok", "—"],
        ["ALT", cfg.alt || "28", "U/L", "9–50", "ok", "—"],
        ["白蛋白", String(alb), "g/L", "35–55", "ok", "—"],
        ["总胆红素", String(tbil), "μmol/L", "3.4–20.5", "ok", "—"],
      ],
      labOrders: [
        {
          id: cfg.labId || `L20251214-${cfg.queue}`,
          date: `2025-12-14 ${cfg.time}`,
          title: cfg.labTitle || "门诊肝病套餐",
          status: "已审核",
          dept: "检验科",
          items: [
            ["AFP", String(afp), "ng/mL", "0–20", afpFlag],
            ["PIVKA-II", String(pivka), "mAU/mL", "0–40", "ok"],
            ["ALT", cfg.alt || "28", "U/L", "9–50", "ok"],
            ["白蛋白", String(alb), "g/L", "35–55", "ok"],
            ["总胆红素", String(tbil), "μmol/L", "3.4–20.5", "ok"],
          ],
        },
      ],
      imaging: [
        {
          id: cfg.imgId || `IMG-${cfg.id}`,
          date: cfg.imgDate || "2025-12-10 09:00",
          modality: cfg.modality || "US",
          body: cfg.imgBody || "腹部彩超",
          status: cfg.imgStatus || "已报告",
          accession: cfg.accession || `ACC-${cfg.id.toUpperCase()}`,
          equipment: cfg.equipment || "Philips EPIQ 7",
          findings: cfg.findings || "肝胆胰脾未见明显占位性病变。",
          impression: cfg.impression || "未见明显异常，建议临床随访。",
          keyImages: [{ label: "标准切面", note: "概览" }],
          measures: cfg.measures || [["—", "—", "—"]],
        },
      ],
    }
  }

  ;[
    lightPatient({
      id: "zhao",
      name: "赵丽华",
      sex: "女",
      age: 52,
      tag: "复诊",
      time: "10:25",
      queue: 6,
      status: "候诊",
      opNo: "OP-2025-12101",
      mrn: "PT-GB-1102",
      diagnosis: "胆囊结石伴慢性胆囊炎 K80.1",
      summary: "女，52岁，反复右上腹痛，拟评估手术指征。",
      afp: "6.1",
      etiology: "否认肝炎",
      meds: "熊去氧胆酸 250mg bid",
      imgBody: "上腹部彩超",
      findings: "胆囊多发结石，最大约 1.2 cm，壁稍毛糙。",
      impression: "胆囊结石伴慢性胆囊炎。",
    }),
    lightPatient({
      id: "chen",
      name: "陈伟",
      sex: "男",
      age: 61,
      tag: "随访",
      time: "10:40",
      queue: 7,
      status: "候诊",
      opNo: "OP-2025-12115",
      mrn: "PT-CIR-0881",
      diagnosis: "乙肝肝硬化 K74.6",
      stage: "代偿期",
      childPugh: "A6",
      summary: "男，61岁，肝硬化代偿期随访，血小板偏低。",
      afp: "9.8",
      pivka: "24.0",
      alb: "36.0",
      tbil: "21.5",
      etiology: "HBV",
      meds: "恩替卡韦 0.5mg qd",
      modality: "US",
      findings: "肝实质回声增粗，脾稍大，门静脉主干约 1.2 cm。",
      impression: "符合肝硬化声像；未见明确占位。",
    }),
    lightPatient({
      id: "liu",
      name: "刘芳",
      sex: "女",
      age: 39,
      tag: "初诊",
      time: "11:00",
      queue: 8,
      status: "候诊",
      opNo: "OP-2025-12130",
      mrn: "PT-CYST-0440",
      diagnosis: "肝囊肿 K76.8",
      insurance: "居民",
      summary: "女，39岁，体检发现肝囊肿，无明显不适。",
      afp: "4.2",
      findings: "肝右叶囊肿约 2.4 cm，壁薄，无分隔。",
      impression: "肝囊肿，建议一年复查。",
    }),
    lightPatient({
      id: "sun",
      name: "孙明",
      sex: "男",
      age: 45,
      tag: "复诊",
      time: "08:50",
      queue: 1,
      status: "已诊",
      opNo: "OP-2025-12055",
      mrn: "PT-BD-0312",
      diagnosis: "胆管炎治疗后 K83.0",
      summary: "男，45岁，胆管炎抗感染后复诊，症状缓解。",
      afp: "5.5",
      lastTx: "抗感染 2025-12-01",
      findings: "胆管未见明显扩张，胆囊壁不厚。",
      impression: "治疗后改变，建议门诊随访。",
    }),
    lightPatient({
      id: "zhou",
      name: "周静",
      sex: "女",
      age: 55,
      tag: "取报告",
      time: "09:05",
      queue: 4,
      status: "已诊",
      opNo: "OP-2025-12070",
      mrn: "PT-FAT-0199",
      diagnosis: "脂肪肝 K76.0",
      summary: "女，55岁，取腹部彩超报告，中度脂肪肝。",
      afp: "7.0",
      etiology: "代谢相关",
      meds: "生活方式干预",
      findings: "肝实质回声增强，远场衰减，符合中度脂肪肝。",
      impression: "中度脂肪肝。",
    }),
    lightPatient({
      id: "wu",
      name: "吴强",
      sex: "男",
      age: 68,
      tag: "随访",
      time: "08:30",
      queue: 9,
      status: "已诊",
      room: "2诊",
      opNo: "OP-2025-12040",
      mrn: "PT-PH-0777",
      diagnosis: "门静脉高压症 I81",
      childPugh: "B7",
      ecog: "1",
      attending: "陈国强",
      summary: "男，68岁，门脉高压随访，血小板偏低，无新发出血。",
      afp: "11.2",
      alb: "32.5",
      tbil: "28.0",
      etiology: "HBV · 肝硬化",
      meds: "普萘洛尔 10mg bid；恩替卡韦 0.5mg qd",
      modality: "US",
      findings: "门静脉主干增宽约 1.4 cm，脾大，腹腔少量积液。",
      impression: "门脉高压声像，建议继续随访。",
    }),
    lightPatient({
      id: "zheng",
      name: "郑雪",
      sex: "女",
      age: 42,
      tag: "初诊",
      time: "11:20",
      queue: 10,
      status: "候诊",
      opNo: "OP-2025-12148",
      mrn: "PT-HEP-2308",
      diagnosis: "肝功能异常 R94.5",
      insurance: "居民",
      allergy: "头孢",
      summary: "女，42岁，体检转氨酶升高，待排查病因。",
      afp: "5.8",
      alt: "86",
      findings: "肝实质回声稍增粗，未见明确占位。",
      impression: "轻度弥漫性肝损害可能，建议结合生化。",
      labTitle: "肝功能复查",
    }),
  ].forEach((p) => PATIENTS.push(p))

  const zheng = PATIENTS.find((p) => p.id === "zheng")
  if (zheng) {
    zheng.labsCurrent[2] = ["ALT", "86", "U/L", "9–50", "warn", "—"]
    if (zheng.labOrders[0]) {
      zheng.labOrders[0].items[2] = ["ALT", "86", "U/L", "9–50", "warn"]
    }
  }

  function r1(n) {
    return Math.round(n * 10) / 10
  }

  function piBand(mid, width) {
    const lo = Math.max(0, r1(mid - width))
    const hi = r1(mid + width)
    return `${lo}–${hi}`
  }

  /** Dense clinical forecast table + risk, derived per patient. */
  function getForecast(id) {
    const p = getPatient(id)
    const afp0 = Number(p.kpi?.afp) || 0
    const pivka0 = Number(p.kpi?.pivka) || 0
    const liver = String(p.kpi?.liver || "—").split("/")
    const alb0 = Number(String(liver[0] || "38").trim()) || 38

    // Hand-tuned HCC follow-up case (matches prior demo numbers)
    if (p.id === "zhang") {
      return {
        origin: "2025-11-14",
        horizon: "30d ×5",
        method: "Conformal",
        risk: "中危",
        progress90: "18%",
        followup: "30 天",
        followupNote: "AFP+PIVKA · 必要时影像",
        narrative:
          "90 天内 AFP/PIVKA 中位仍高于参考上限；区间上沿提示波动，建议按 30 天随访。",
        rows: [
          {
            t: "t₀ 实测",
            afp: "184.2",
            pi80: "—",
            pi95: "—",
            pivka: "412",
            alb: "38.4",
            tip: "原点",
            flag: "",
          },
          {
            t: "+30d",
            afp: "178",
            pi80: "158–198",
            pi95: "148–212",
            pivka: "398",
            alb: "38.3",
            tip: "下次窗口",
            flag: "",
          },
          {
            t: "+60d",
            afp: "171",
            pi80: "146–192",
            pi95: "136–205",
            pivka: "378",
            alb: "38.2",
            tip: "—",
            flag: "",
          },
          {
            t: "+90d",
            afp: "164",
            pi80: "138–186",
            pi95: "128–210",
            pivka: "360",
            alb: "38.1",
            tip: "仍超参考",
            flag: "high",
          },
          {
            t: "+120d",
            afp: "158",
            pi80: "130–180",
            pi95: "118–204",
            pivka: "348",
            alb: "38.0",
            tip: "—",
            flag: "",
          },
          {
            t: "+150d",
            afp: "152",
            pi80: "122–174",
            pi95: "110–198",
            pivka: "336",
            alb: "37.9",
            tip: "长期展望",
            flag: "",
          },
        ],
        spark: [184.2, 178, 171, 164, 158, 152],
      }
    }

    function packRows(afpSeries, pivkaSeries, tips, flags) {
      return [0, 30, 60, 90, 120, 150].map((d, i) => {
        const afp = r1(afpSeries[i])
        const pivka = r1(pivkaSeries[i])
        const w80 = Math.max(2, Math.abs(afp) * 0.08 + i * 1.6)
        const w95 = Math.max(3, Math.abs(afp) * 0.12 + i * 2.4)
        return {
          t: i === 0 ? "t₀ 实测" : `+${d}d`,
          afp: String(afp),
          pi80: i === 0 ? "—" : piBand(afp, w80),
          pi95: i === 0 ? "—" : piBand(afp, w95),
          pivka: String(pivka),
          alb: String(r1(alb0 - i * 0.04)),
          tip: tips[i] || "—",
          flag: flags[i] || "",
        }
      })
    }

    // Post-op: near-normal, slight sawtooth then flat (not linear slide)
    if (p.id === "wang") {
      const afpSeries = [
        afp0,
        afp0 - 0.4,
        afp0 + 0.3,
        afp0 - 0.8,
        afp0 - 0.6,
        afp0 - 1.0,
      ]
      const pivkaSeries = [
        pivka0,
        pivka0 - 0.5,
        pivka0 + 0.4,
        pivka0 - 1.0,
        pivka0 - 0.8,
        pivka0 - 1.2,
      ]
      const rows = packRows(
        afpSeries,
        pivkaSeries,
        ["原点", "术后回落", "小幅波动", "低危维持", "—", "长期稳定"],
        ["", "", "", "", "", ""],
      )
      return {
        origin: p.visitDate,
        horizon: "30d ×5",
        method: "Conformal",
        risk: "低危",
        progress90: "6%",
        followup: "90 天",
        followupNote: "标志物 + 影像",
        narrative: "术后标志物接近正常，轨迹在低位小幅波动；90 天进展概率低。",
        rows,
        spark: afpSeries.map(r1),
      }
    }

    // Workup / lesion TBD: mild climb then plateau (uncertainty), not a straight decline
    if (p.id === "li" || /待查|占位/.test(p.diagnosis || "")) {
      const afpSeries = [
        afp0,
        r1(afp0 + 1.2),
        r1(afp0 + 3.4),
        r1(afp0 + 4.1),
        r1(afp0 + 3.8),
        r1(afp0 + 4.6),
      ]
      const pivkaSeries = [
        pivka0,
        r1(pivka0 + 1.0),
        r1(pivka0 + 2.8),
        r1(pivka0 + 3.2),
        r1(pivka0 + 2.9),
        r1(pivka0 + 3.5),
      ]
      const rows = packRows(
        afpSeries,
        pivkaSeries,
        ["原点", "下次窗口", "观察上升", "关注上沿", "平台波动", "待影像定性"],
        ["", "", "warn", "warn", "", "warn"],
      )
      return {
        origin: p.visitDate,
        horizon: "30d ×5",
        method: "Conformal",
        risk: "中低危",
        progress90: "14%",
        followup: "30–60 天",
        followupNote: "复查标志物 · 完善影像",
        narrative:
          "占位未定性前，中位呈前段抬升后平台；上沿仍需影像澄清，不宜解读为自行好转。",
        rows,
        spark: afpSeries.map(r1),
      }
    }

    // Mild elevation known chronic: slow rise → kink → partial settle
    if (afp0 > 20) {
      const afpSeries = [
        afp0,
        r1(afp0 * 1.03),
        r1(afp0 * 1.07),
        r1(afp0 * 1.05),
        r1(afp0 * 1.02),
        r1(afp0 * 0.99),
      ]
      const pivkaSeries = [
        pivka0,
        r1(pivka0 * 1.02),
        r1(pivka0 * 1.06),
        r1(pivka0 * 1.04),
        r1(pivka0 * 1.01),
        r1(pivka0 * 0.98),
      ]
      const rows = packRows(
        afpSeries,
        pivkaSeries,
        ["原点", "下次窗口", "短暂上行", "回落拐点", "—", "长期展望"],
        ["", "", "warn", "high", "", ""],
      )
      return {
        origin: p.visitDate,
        horizon: "30d ×5",
        method: "Conformal",
        risk: "中低危",
        progress90: "11%",
        followup: "30–60 天",
        followupNote: "复查标志物 · 必要时影像",
        narrative:
          "中位先升后缓降，不是匀速直线；沟通时强调区间上沿与影像复核。",
        rows,
        spark: afpSeries.map(r1),
      }
    }

    // Stable low: flat with small biological noise
    const afpSeries = [
      afp0,
      r1(afp0 + 0.4),
      r1(afp0 - 0.3),
      r1(afp0 + 0.2),
      r1(afp0 - 0.5),
      r1(afp0 + 0.1),
    ]
    const pivkaSeries = [
      pivka0,
      r1(pivka0 + 0.3),
      r1(pivka0 - 0.2),
      r1(pivka0 + 0.4),
      r1(pivka0 - 0.3),
      r1(pivka0),
    ]
    const rows = packRows(
      afpSeries,
      pivkaSeries,
      ["原点", "小幅波动", "—", "稳定展望", "—", "长期稳定"],
      ["", "", "", "", "", ""],
    )
    return {
      origin: p.visitDate,
      horizon: "30d ×5",
      method: "Conformal",
      risk: "低危",
      progress90: "4%",
      followup: "90 天",
      followupNote: "常规随访",
      narrative: "当前指标低位波动、无明确上行趋势；按专科随访计划执行。",
      rows,
      spark: afpSeries.map(r1),
    }
  }

  /**
   * Scenario compare payload.
   * mode: compare = treatment counterfactuals; stable = low-risk conclusion;
   *       workup = diagnosis pending, no treatment branches yet.
   */
  function getScenarios(id) {
    const p = getPatient(id)
    const afp0 = Number(p.kpi?.afp) || 0
    const dx = p.diagnosis || ""

    // Active HCC on surveillance / after local therapy — full treatment compare
    if (p.id === "zhang") {
      return {
        mode: "compare",
        originLabel: `t₀ · AFP ${afp0}`,
        disclaimer: "假设推演，不构成治疗推荐；需结合禁忌证、肝储备与 MDT。",
        defs: [
          { id: "A", name: "观察随访", note: "30d 抽血" },
          { id: "B", name: "再次 TACE", note: "假设可耐受" },
          { id: "C", name: "系统治疗", note: "假设启动靶免" },
        ],
        rows: [
          { t: "t₀", a: 184.2, b: 184.2, c: 184.2 },
          { t: "+30d", a: 178, b: 160, c: 152 },
          { t: "+60d", a: 171, b: 144, c: 132 },
          { t: "+90d", a: 164, b: 132, c: 118 },
          { t: "+120d", a: 158, b: 126, c: 110 },
        ],
        discuss: {
          benefit: "B/C 相对 A 可压低 90 天 AFP 中位（Δ 约 32–46）。",
          cost: "B 介入风险与肝储备；C 需评估适应证、费用与不良反应。",
          bottom: "非处方；请结合指南与 MDT 结论。",
        },
      }
    }

    // Post-op / remitted / stable low markers — no forced 3-way AFP table
    if (
      p.id === "wang" ||
      /术后|脂肪肝|胆管炎|囊肿|结石|肝硬化|门静脉|肝功能异常/.test(dx) ||
      (afp0 > 0 && afp0 <= 20 && !/待查|占位/.test(dx))
    ) {
      const postop = /术后/.test(dx) || p.id === "wang"
      return {
        mode: "stable",
        originLabel: `当前 AFP ${afp0}`,
        title: postop ? "术后稳定 · 暂不开展治疗情景对照" : "低危随访 · 暂不开展治疗情景对照",
        verdict: postop
          ? "标志物接近正常、影像未见明确复发时，标准随访即可；加密随访或辅助治疗需新的影像/标志物触发。"
          : "当前风险分层偏低，干预分支的预期收益有限，不宜用微小 AFP 差值做方案对照。",
        recommend: postop
          ? "建议路径：90 天标志物 + 影像；若 AFP 回升或影像可疑，再进入治疗情景对照。"
          : "建议路径：按专科随访计划监测；明确进展或定性后再做 A/B/C 治疗推演。",
        triggers: [
          "AFP / PIVKA 较本次明显上升",
          "影像出现新发病灶或活性强化",
          "症状变化或肝储备下降",
        ],
        currentPlan: postop ? "标准随访（90d）" : "继续专科随访",
        risk: "低危",
        discuss: {
          benefit: "避免对稳定患者做无效对照，把推演留给真正需要决策的节点。",
          cost: "过早干预增加负担与风险。",
          bottom: "非处方；以无复发 / 无进展证据为主。",
        },
      }
    }

    // Workup / lesion TBD — diagnose first
    if (p.id === "li" || /待查|占位|待分期/.test(dx) || /待查|待分期/.test(p.stage || "")) {
      return {
        mode: "workup",
        originLabel: `当前 AFP ${afp0}`,
        title: "定性未完成 · 暂不宜治疗情景对照",
        verdict:
          "肝占位性质未定前，观察 / 局部 / 系统治疗分支缺乏共同临床前提；先完成增强 MRI 与多学科评估。",
        recommend: "建议路径：完善影像与标志物 → 定性/分期 → 再打开方案对照。",
        checklist: [
          "增强 MRI（或等效）报告",
          "肿瘤标志物趋势复核",
          "MDT / 分期结论",
        ],
        risk: afp0 > 20 ? "待分层" : "待定性",
        discuss: {
          benefit: "避免在诊断不清时对比干预收益。",
          cost: "过早情景推演可能误导沟通。",
          bottom: "非处方；先定性再推演。",
        },
      }
    }

    // Fallback: mild elevation with known chronic liver disease — light compare only if elevated
    if (afp0 > 20) {
      return {
        mode: "compare",
        originLabel: `t₀ · AFP ${afp0}`,
        disclaimer: "假设推演，不构成治疗推荐。",
        defs: [
          { id: "A", name: "继续随访", note: "30–60d 复查" },
          { id: "B", name: "局部干预", note: "假设可耐受" },
          { id: "C", name: "系统治疗", note: "假设启动" },
        ],
        rows: [0, 30, 60, 90, 120].map((d, i) => ({
          t: i === 0 ? "t₀" : `+${d}d`,
          a: r1(afp0 * (1 - 0.02 * i)),
          b: r1(afp0 * (1 - 0.05 * i)),
          c: r1(afp0 * (1 - 0.08 * i)),
        })),
        discuss: {
          benefit: "若进展确认，B/C 相对 A 可压低标志物中位。",
          cost: "干预需分期与肝储备评估。",
          bottom: "非处方；请结合指南与 MDT。",
        },
      }
    }

    return {
      mode: "stable",
      originLabel: `当前 AFP ${afp0}`,
      title: "暂不开展治疗情景对照",
      verdict: "当前更适合随访监测，而非多方案 AFP 对照。",
      recommend: "建议回到随访工作台，按计划复查；出现进展信号后再对照。",
      triggers: ["标志物上升", "影像进展", "症状变化"],
      currentPlan: "继续随访",
      risk: "低危",
      discuss: {
        benefit: "把对照留给决策节点。",
        cost: "—",
        bottom: "非处方。",
      },
    }
  }

  function getPatientId() {
    const id = sessionStorage.getItem(PATIENT_KEY)
    if (PATIENTS.some((p) => p.id === id)) return id
    return PATIENTS[0].id
  }

  function setPatientId(id) {
    if (!PATIENTS.some((p) => p.id === id)) return getPatientId()
    sessionStorage.setItem(PATIENT_KEY, id)
    return id
  }

  function getPatient(id) {
    const pid = id || getPatientId()
    return PATIENTS.find((p) => p.id === pid) || PATIENTS[0]
  }

  function listPatients() {
    return PATIENTS.map((p) => ({
      id: p.id,
      name: p.name,
      sex: p.sex,
      age: p.age,
      tag: p.tag,
      time: p.time,
      opNo: p.opNo,
      diagnosis: p.diagnosis,
      queue: p.queue,
      status: p.status,
      room: p.room,
    }))
  }

  function getClinicStats() {
    const total = PATIENTS.length
    const waiting = PATIENTS.filter((p) => p.status === "候诊").length
    const active = PATIENTS.filter((p) => p.status === "就诊中").length
    const done = PATIENTS.filter((p) => p.status === "已诊").length
    return { total, waiting, active, done }
  }

  function getClinicAlerts() {
    return [
      {
        id: "alert-crit",
        level: "high",
        text: "张建国 AFP 184.2 超参考 · 建议核对趋势",
        href: "../01-patient-journey/PatientJourney.html?cis=labs",
        patientId: "zhang",
      },
      {
        id: "alert-img",
        level: "info",
        text: "李晓梅 增强 MRI 已预约 · 待出报告",
        href: "../01-patient-journey/PatientJourney.html?cis=imaging",
        patientId: "li",
      },
    ]
  }

  window.MWM_CIS_DATA = {
    PATIENT_KEY,
    listPatients,
    getPatientId,
    setPatientId,
    getPatient,
    getClinicStats,
    getClinicAlerts,
    getForecast,
    getScenarios,
    PATIENTS,
  }
})()
