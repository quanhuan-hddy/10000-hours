import type { AggMode, Language, RangeFilter, TableStatusFilter } from '../types/dashboard';

export interface TranslationDict {
  locale: string;
  pageTitle: string;
  appTitle: string;
  updatedAt: (dt: string | null, n: number) => string;
  unitMin: string;
  unitHour: string;
  unitMinShort: string;
  unitHourShort: string;
  unitMinWord: string;
  unitHourWord: string;
  importBtn: string;
  exportBtn: string;
  resetBtn: string;
  editProjectsBtn: string;
  dropHintPrefix: string;
  dropHintStrong: string;
  dropHintSuffix: string;
  dropActiveText: string;
  archivedTag: string;
  rangeLabel: string;
  rangeOptions: Record<RangeFilter, string>;
  timerLabel: string;
  timerStart: string;
  timerStop: string;
  timerDiscard: string;
  timerReadyHint: string;
  timerRunningHint: (mins: number) => string;
  timerSavedToast: (mins: number, name: string, dt: string) => string;
  timerTooShortToast: string;
  timerDiscardedToast: string;
  modalTitle: string;
  addProjectHeading: string;
  lblNewName: string;
  lblNewDaily: string;
  lblNewTotal: string;
  addProjSubmit: string;
  existingProjectsHeading: string;
  saveProjBtn: string;
  deleteProjBtn: string;
  confirmDeleteBtn: string;
  cancelBtn: string;
  doneModalBtn: string;
  projAddedToast: (name: string) => string;
  projSavedToast: (name: string) => string;
  projDeletedToast: (name: string) => string;
  confirmDeleteProj: (name: string, days: number) => string;
  noProjectTitle: string;
  noProjectHint: string;
  exportSuccessToast: (filename: string) => string;
  dailyGoalBadge: (m: number, h: string) => string;
  projectMeta: (created: string, days: number, streak: number) => string;
  masterProgressLabel: (targetH: string) => string;
  remainingText: (h: string, m: string) => string;
  forecastText: (avg: number, days: string, yrs: string, dateStr: string) => string;
  forecastDone: string;
  forecastNoData: string;
  kpi1Title: string;
  kpi1Sub: (mins: string, active: number, span: number) => string;
  kpi2Title: string;
  kpi2Val: (m: number) => string;
  kpi2Sub: (m: number, h: string) => string;
  kpi3Title: string;
  kpi3Val: (met: number, span: number, pct: string) => string;
  kpi3Sub: (near: number) => string;
  kpi4Title: string;
  kpi4Val: (cur: number, max: number) => string;
  kpi4Best: (dur: string, dt: string) => string;
  noData: string;
  trend1Label: string;
  trend1Val: (dur: string, avg: number) => string;
  trendNoCompare: string;
  trend2Label: string;
  trend2Val: (pct: string) => string;
  trend2Sub: (a: number, t: number) => string;
  trend3Label: string;
  dailyChartTitle: string;
  dailyChartSub: string;
  fillMissingLabel: string;
  chartDurationLabel: (u: string) => string;
  chartMa7Label: (u: string) => string;
  chartGoalLabel: (val: number, u: string) => string;
  tooltipDetail: (dur: string, pct: string) => string;
  cumChartTitle: string;
  cumChartSub: string;
  cumChartLabel: string;
  aggChartTitle: string;
  aggChartSub: string;
  aggTabs: Record<AggMode, string>;
  aggLabels: Record<AggMode, (u: string) => string>;
  weekdaysShort: string[];
  weekdaysFull: string[];
  heatmapDays: string[];
  monthShort: (m: number) => string;
  heatmapTitle: string;
  heatmapSub: string;
  heatmapLess: string;
  heatmapMore: string;
  heatmapTooltip: (dt: string, dur: string, pct: number) => string;
  tableTitle: string;
  tableSub: string;
  searchPlaceholder: string;
  tableFilters: Record<TableStatusFilter, string>;
  thDate: string;
  thDay: string;
  thDuration: string;
  thProgress: string;
  thStatus: string;
  tableEmpty: string;
  statusBadge: {
    rest: string;
    met: string;
    near: string;
    low: string;
  };
  toastImportOk: (name: string) => string;
  toastBadFormat: string;
  toastParseErr: (msg: string) => string;
  toastReset: string;
  footer: string;
}

export const I18N: Record<Language, TranslationDict> = {
  vi: {
    locale: 'vi-VN',
    pageTitle: '10,000 Giờ — Bảng theo dõi tiến độ',
    appTitle: 'Theo dõi tiến độ 10,000 Giờ',
    updatedAt: (dt, n) => (dt ? `Cập nhật lúc ${dt} · ${n} dự án` : `${n} dự án`),
    unitMin: 'Phút',
    unitHour: 'Giờ',
    unitMinShort: 'p',
    unitHourShort: 'g',
    unitMinWord: 'phút',
    unitHourWord: 'giờ',
    importBtn: 'Import JSON',
    exportBtn: 'Export JSON',
    resetBtn: 'Dữ liệu mẫu',
    editProjectsBtn: 'Chỉnh sửa',
    dropHintPrefix: 'Mẹo: Bạn có thể',
    dropHintStrong: 'kéo thả trực tiếp',
    dropHintSuffix: 'vào trang này để cập nhật dữ liệu.',
    dropActiveText: 'Thả file backup JSON vào đây để nhập dữ liệu ngay',
    archivedTag: '(Lưu trữ)',
    rangeLabel: 'Khoảng thời gian:',
    rangeOptions: {
      all: 'Toàn bộ thời gian',
      '7': '7 ngày gần nhất',
      '14': '14 ngày gần nhất',
      '30': '30 ngày gần nhất',
      month: 'Tháng gần nhất',
    },
    timerLabel: 'Bộ đếm giờ trực tiếp',
    timerStart: 'Start',
    timerStop: 'Stop & Lưu',
    timerDiscard: 'Hủy',
    timerReadyHint: 'Bấm Start để bắt đầu tính giờ cho ngày hôm nay',
    timerRunningHint: (mins) => `Đang chạy · sẽ lưu +${mins} phút khi bấm Stop`,
    timerSavedToast: (mins, name, dt) => `Đã lưu +${mins} phút cho "${name}" (${dt})!`,
    timerTooShortToast: 'Thời gian dưới 5 giây nên chưa lưu.',
    timerDiscardedToast: 'Đã hủy phiên đếm giờ.',
    modalTitle: 'Quản lý Project (Thêm / Sửa / Xóa)',
    addProjectHeading: 'Thêm Project mới',
    lblNewName: 'Tên Project',
    lblNewDaily: 'Mục tiêu ngày (phút)',
    lblNewTotal: 'Tổng mục tiêu (giờ)',
    addProjSubmit: 'Thêm Project',
    existingProjectsHeading: 'Danh sách Project hiện có',
    saveProjBtn: 'Lưu',
    deleteProjBtn: 'Xóa',
    confirmDeleteBtn: 'Xác nhận xóa',
    cancelBtn: 'Hủy',
    doneModalBtn: 'Đóng',
    projAddedToast: (name) => `Đã thêm project "${name}"!`,
    projSavedToast: (name) => `Đã cập nhật project "${name}"!`,
    projDeletedToast: (name) => `Đã xóa project "${name}".`,
    confirmDeleteProj: (name, days) =>
      `Xóa "${name}" (${days} ngày dữ liệu)? Hành động này không thể hoàn tác.`,
    noProjectTitle: 'Chưa có Project nào',
    noProjectHint: 'Bấm "Chỉnh sửa" để thêm project mới.',
    exportSuccessToast: (filename) => `Đã xuất file "${filename}"!`,
    dailyGoalBadge: (m, h) => `Mục tiêu: ${m} phút/ngày (${h}g)`,
    projectMeta: (created, days, streak) =>
      `Tạo ngày ${created} · ${days} ngày ghi nhận · Chuỗi hiện tại ${streak} ngày`,
    masterProgressLabel: (targetH) => `Tiến độ mục tiêu tổng (${targetH} giờ)`,
    remainingText: (h, m) => `Còn lại: ${h} giờ (${m} phút)`,
    forecastText: (avg, days, yrs, dateStr) =>
      `Với tốc độ ${avg}p/ngày: còn ~${days} ngày (~${yrs} năm, dự kiến ${dateStr})`,
    forecastDone: 'Đã hoàn thành mục tiêu!',
    forecastNoData: 'Chưa đủ dữ liệu dự báo',
    kpi1Title: 'Tổng thời gian (Khoảng lọc)',
    kpi1Sub: (mins, active, span) => `${mins} phút trong ${active}/${span} ngày`,
    kpi2Title: 'Trung bình / ngày',
    kpi2Val: (m) => `${m} phút/ngày`,
    kpi2Sub: (m, h) => `Tính riêng ngày có học: ${m} phút (${h}g)`,
    kpi3Title: 'Đạt mục tiêu ngày',
    kpi3Val: (met, span, pct) => `${met}/${span} ngày (${pct}%)`,
    kpi3Sub: (near) => `Gần đạt (70–99%): ${near} ngày`,
    kpi4Title: 'Chuỗi & Kỷ lục',
    kpi4Val: (cur, max) => `${cur} ngày (Max: ${max})`,
    kpi4Best: (dur, dt) => `Kỷ lục: ${dur} (${dt})`,
    noData: 'Chưa có dữ liệu',
    trend1Label: '7 ngày gần nhất vs 7 ngày trước',
    trend1Val: (dur, avg) => `${dur} (TB ${avg}p/ngày)`,
    trendNoCompare: 'Chưa đủ dữ liệu so sánh',
    trend2Label: 'Độ đều đặn (Consistency)',
    trend2Val: (pct) => `${pct}% số ngày có làm việc`,
    trend2Sub: (a, total) => `${a} / ${total} ngày`,
    trend3Label: 'Ngày thấp nhất (có học)',
    dailyChartTitle: 'Biểu đồ thời gian làm việc hằng ngày',
    dailyChartSub:
      'Cột xanh lá = đạt/vượt mục tiêu ngày · Đường nét đứt = mục tiêu · Đường xanh lam = trung bình trượt 7 ngày',
    fillMissingLabel: 'Hiện cả ngày nghỉ (0 phút)',
    chartDurationLabel: (u) => `Thời lượng (${u})`,
    chartMa7Label: (u) => `TB trượt 7 ngày (${u})`,
    chartGoalLabel: (val, u) => `Mục tiêu (${val} ${u})`,
    tooltipDetail: (dur, pct) => `Chi tiết: ${dur} (${pct}% mục tiêu ngày)`,
    cumChartTitle: 'Đường tích lũy thời gian',
    cumChartSub: 'Tổng thời gian cộng dồn theo từng ngày',
    cumChartLabel: 'Tổng giờ tích lũy (giờ)',
    aggChartTitle: 'Phân tích theo chu kỳ',
    aggChartSub: 'Xem tổng hợp theo Thứ, Tuần hoặc Tháng',
    aggTabs: { weekday: 'Thứ', weekly: 'Tuần', monthly: 'Tháng' },
    aggLabels: {
      weekday: (u) => `Trung bình mỗi thứ (${u})`,
      weekly: (u) => `Tổng theo tuần (${u})`,
      monthly: (u) => `Tổng theo tháng (${u})`,
    },
    weekdaysShort: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
    weekdaysFull: ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'],
    heatmapDays: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
    monthShort: (m) => `T${m}`,
    heatmapTitle: 'Lịch nhiệt hoạt động (Activity Heatmap)',
    heatmapSub: 'Rê chuột vào từng ô để xem chi tiết ngày và % mục tiêu',
    heatmapLess: 'Ít',
    heatmapMore: 'Đạt/Vượt mục tiêu',
    heatmapTooltip: (dt, dur, pct) => `${dt}: ${dur} (${pct}% mục tiêu)`,
    tableTitle: 'Nhật ký chi tiết từng ngày',
    tableSub: 'Danh sách toàn bộ các ngày được ghi nhận trong khoảng lọc',
    searchPlaceholder: 'Tìm ngày (vd: 2026-11)...',
    tableFilters: {
      all: 'Tất cả trạng thái',
      met: 'Đạt mục tiêu (>=100%)',
      near: 'Gần đạt (70% - 99%)',
      low: 'Dưới 70%',
    },
    thDate: 'Ngày',
    thDay: 'Thứ',
    thDuration: 'Thời lượng',
    thProgress: 'Mức độ hoàn thành mục tiêu ngày',
    thStatus: 'Trạng thái',
    tableEmpty: 'Không có dữ liệu phù hợp bộ lọc.',
    statusBadge: {
      rest: 'Nghỉ',
      met: 'Đạt mục tiêu',
      near: 'Gần đạt',
      low: 'Dưới mục tiêu',
    },
    toastImportOk: (name) => `Đã cập nhật thành công từ file "${name}"!`,
    toastBadFormat: 'File JSON không đúng định dạng backup 10000hours!',
    toastParseErr: (msg) => `Lỗi đọc file JSON: ${msg}`,
    toastReset: 'Đã khôi phục dữ liệu mẫu ban đầu.',
    footer: '10,000 Hours Interactive Dashboard · Lưu trữ cục bộ trên trình duyệt của bạn',
  },

  en: {
    locale: 'en-US',
    pageTitle: '10,000 Hours — Progress Dashboard',
    appTitle: '10,000 Hours Progress Tracker',
    updatedAt: (dt, n) =>
      dt ? `Updated ${dt} · ${n} project${n !== 1 ? 's' : ''}` : `${n} projects`,
    unitMin: 'Minutes',
    unitHour: 'Hours',
    unitMinShort: 'm',
    unitHourShort: 'h',
    unitMinWord: 'min',
    unitHourWord: 'hrs',
    importBtn: 'Import JSON',
    exportBtn: 'Export JSON',
    resetBtn: 'Sample Data',
    editProjectsBtn: 'Edit',
    dropHintPrefix: 'Tip: You can',
    dropHintStrong: 'drag & drop',
    dropHintSuffix: 'anywhere on this page to import.',
    dropActiveText: 'Drop your JSON backup file to import immediately',
    archivedTag: '(Archived)',
    rangeLabel: 'Timeframe:',
    rangeOptions: {
      all: 'All time',
      '7': 'Last 7 days',
      '14': 'Last 14 days',
      '30': 'Last 30 days',
      month: 'Latest month',
    },
    timerLabel: 'Live Timer',
    timerStart: 'Start',
    timerStop: 'Stop & Save',
    timerDiscard: 'Discard',
    timerReadyHint: 'Press Start to track time for today',
    timerRunningHint: (mins) => `Running · will save +${mins} min on Stop`,
    timerSavedToast: (mins, name, dt) => `Saved +${mins} min to "${name}" (${dt})!`,
    timerTooShortToast: 'Under 5 seconds — nothing saved.',
    timerDiscardedToast: 'Timer session discarded.',
    modalTitle: 'Manage Projects (Add / Edit / Delete)',
    addProjectHeading: 'Add New Project',
    lblNewName: 'Project Name',
    lblNewDaily: 'Daily Goal (min)',
    lblNewTotal: 'Total Goal (hrs)',
    addProjSubmit: 'Add Project',
    existingProjectsHeading: 'Existing Projects',
    saveProjBtn: 'Save',
    deleteProjBtn: 'Delete',
    confirmDeleteBtn: 'Confirm Delete',
    cancelBtn: 'Cancel',
    doneModalBtn: 'Close',
    projAddedToast: (name) => `Added project "${name}"!`,
    projSavedToast: (name) => `Updated project "${name}"!`,
    projDeletedToast: (name) => `Deleted project "${name}".`,
    confirmDeleteProj: (name, days) =>
      `Delete "${name}" (${days} recorded days)? This cannot be undone.`,
    noProjectTitle: 'No Projects',
    noProjectHint: 'Click "Edit" to create a new project.',
    exportSuccessToast: (filename) => `Exported "${filename}"!`,
    dailyGoalBadge: (m, h) => `Daily goal: ${m} min/day (${h}h)`,
    projectMeta: (created, days, streak) =>
      `Created ${created} · ${days} active days · Current streak ${streak} days`,
    masterProgressLabel: (targetH) => `Master Goal Progress (${targetH} hours)`,
    remainingText: (h, m) => `Remaining: ${h} hrs (${m} min)`,
    forecastText: (avg, days, yrs, dateStr) =>
      `At ${avg}m/day pace: ~${days} days left (~${yrs} yrs, est. ${dateStr})`,
    forecastDone: 'Master goal completed!',
    forecastNoData: 'Not enough data to forecast',
    kpi1Title: 'Total Time (Filtered)',
    kpi1Sub: (mins, active, span) => `${mins} min across ${active}/${span} days`,
    kpi2Title: 'Daily Average',
    kpi2Val: (m) => `${m} min/day`,
    kpi2Sub: (m, h) => `Active days only: ${m} min (${h}h)`,
    kpi3Title: 'Daily Goal Hit Rate',
    kpi3Val: (met, span, pct) => `${met}/${span} days (${pct}%)`,
    kpi3Sub: (near) => `Close (70–99%): ${near} days`,
    kpi4Title: 'Streak & Best Day',
    kpi4Val: (cur, max) => `${cur} days (Max: ${max})`,
    kpi4Best: (dur, dt) => `Record: ${dur} (${dt})`,
    noData: 'No data yet',
    trend1Label: 'Last 7 days vs previous 7 days',
    trend1Val: (dur, avg) => `${dur} (Avg ${avg}m/day)`,
    trendNoCompare: 'Not enough data to compare',
    trend2Label: 'Consistency Rate',
    trend2Val: (pct) => `${pct}% active days`,
    trend2Sub: (a, total) => `${a} / ${total} days`,
    trend3Label: 'Lowest Active Day',
    dailyChartTitle: 'Daily Work Time Chart',
    dailyChartSub:
      'Green = goal met/exceeded · Dashed line = daily goal · Blue line = 7-day moving average',
    fillMissingLabel: 'Include rest days (0 min)',
    chartDurationLabel: (u) => `Duration (${u})`,
    chartMa7Label: (u) => `7-day Moving Avg (${u})`,
    chartGoalLabel: (val, u) => `Goal (${val} ${u})`,
    tooltipDetail: (dur, pct) => `Detail: ${dur} (${pct}% of daily goal)`,
    cumChartTitle: 'Cumulative Hours',
    cumChartSub: 'Total accumulated hours over time',
    cumChartLabel: 'Cumulative Hours (hrs)',
    aggChartTitle: 'Periodic Breakdown',
    aggChartSub: 'Analyze by Weekday, Week, or Month',
    aggTabs: { weekday: 'Weekday', weekly: 'Week', monthly: 'Month' },
    aggLabels: {
      weekday: (u) => `Average per weekday (${u})`,
      weekly: (u) => `Weekly total (${u})`,
      monthly: (u) => `Monthly total (${u})`,
    },
    weekdaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    weekdaysFull: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    heatmapDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    monthShort: (m) =>
      ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1],
    heatmapTitle: 'Activity Heatmap',
    heatmapSub: 'Hover over any square to see date details and goal %',
    heatmapLess: 'Less',
    heatmapMore: 'Goal met/exceeded',
    heatmapTooltip: (dt, dur, pct) => `${dt}: ${dur} (${pct}% of goal)`,
    tableTitle: 'Daily Activity Log',
    tableSub: 'All recorded days within the selected timeframe',
    searchPlaceholder: 'Search date (e.g. 2026-11)...',
    tableFilters: {
      all: 'All statuses',
      met: 'Goal met (>=100%)',
      near: 'Close (70% - 99%)',
      low: 'Below 70%',
    },
    thDate: 'Date',
    thDay: 'Day',
    thDuration: 'Duration',
    thProgress: 'Daily Goal Completion',
    thStatus: 'Status',
    tableEmpty: 'No records match your filters.',
    statusBadge: {
      rest: 'Rest',
      met: 'Goal Met',
      near: 'Close',
      low: 'Below Goal',
    },
    toastImportOk: (name) => `Successfully updated from "${name}"!`,
    toastBadFormat: 'Invalid JSON: not a 10000hours backup file!',
    toastParseErr: (msg) => `Error parsing JSON: ${msg}`,
    toastReset: 'Restored initial sample data.',
    footer: '10,000 Hours Interactive Dashboard · Stored locally in your browser',
  },

  de: {
    locale: 'de-DE',
    pageTitle: '10.000 Stunden — Fortschritts-Dashboard',
    appTitle: '10.000 Stunden Fortschritts-Tracker',
    updatedAt: (dt, n) =>
      dt ? `Aktualisiert ${dt} · ${n} Projekt${n !== 1 ? 'e' : ''}` : `${n} Projekte`,
    unitMin: 'Minuten',
    unitHour: 'Stunden',
    unitMinShort: 'Min.',
    unitHourShort: 'Std.',
    unitMinWord: 'Min.',
    unitHourWord: 'Std.',
    importBtn: 'JSON importieren',
    exportBtn: 'JSON exportieren',
    resetBtn: 'Beispieldaten',
    editProjectsBtn: 'Bearbeiten',
    dropHintPrefix: 'Tipp: Du kannst deine',
    dropHintStrong: 'per Drag & Drop',
    dropHintSuffix: 'hierher ziehen, um Daten zu importieren.',
    dropActiveText: 'JSON-Backup-Datei hier ablegen zum sofortigen Import',
    archivedTag: '(Archiviert)',
    rangeLabel: 'Zeitraum:',
    rangeOptions: {
      all: 'Gesamter Zeitraum',
      '7': 'Letzte 7 Tage',
      '14': 'Letzte 14 Tage',
      '30': 'Letzte 30 Tage',
      month: 'Letzter Monat',
    },
    timerLabel: 'Live-Stoppuhr',
    timerStart: 'Start',
    timerStop: 'Stopp & Speichern',
    timerDiscard: 'Verwerfen',
    timerReadyHint: 'Drücke Start, um die Zeit für heute zu erfassen',
    timerRunningHint: (mins) => `Läuft · +${mins} Min. werden beim Stoppen gespeichert`,
    timerSavedToast: (mins, name, dt) => `+${mins} Min. für "${name}" (${dt}) gespeichert!`,
    timerTooShortToast: 'Unter 5 Sekunden — nicht gespeichert.',
    timerDiscardedToast: 'Zeiterfassung verworfen.',
    modalTitle: 'Projekte verwalten (Hinzufügen / Bearbeiten / Löschen)',
    addProjectHeading: 'Neues Projekt hinzufügen',
    lblNewName: 'Projektname',
    lblNewDaily: 'Tagesziel (Min.)',
    lblNewTotal: 'Gesamtziel (Std.)',
    addProjSubmit: 'Projekt hinzufügen',
    existingProjectsHeading: 'Vorhandene Projekte',
    saveProjBtn: 'Speichern',
    deleteProjBtn: 'Löschen',
    confirmDeleteBtn: 'Endgültig löschen',
    cancelBtn: 'Abbrechen',
    doneModalBtn: 'Schließen',
    projAddedToast: (name) => `Projekt "${name}" hinzugefügt!`,
    projSavedToast: (name) => `Projekt "${name}" aktualisiert!`,
    projDeletedToast: (name) => `Projekt "${name}" gelöscht.`,
    confirmDeleteProj: (name, days) =>
      `"${name}" (${days} erfasste Tage) wirklich löschen? Nicht rückgängig zu machen.`,
    noProjectTitle: 'Keine Projekte vorhanden',
    noProjectHint: 'Klicke auf "Bearbeiten", um ein neues Projekt anzulegen.',
    exportSuccessToast: (filename) => `Datei "${filename}" exportiert!`,
    dailyGoalBadge: (m, h) => `Tagesziel: ${m} Min./Tag (${h} Std.)`,
    projectMeta: (created, days, streak) =>
      `Erstellt ${created} · ${days} aktive Tage · Aktuelle Serie ${streak} Tage`,
    masterProgressLabel: (targetH) => `Gesamtziel-Fortschritt (${targetH} Stunden)`,
    remainingText: (h, m) => `Verbleibend: ${h} Std. (${m} Min.)`,
    forecastText: (avg, days, yrs, dateStr) =>
      `Bei ${avg} Min./Tag: noch ~${days} Tage (~${yrs} Jahre, ca. ${dateStr})`,
    forecastDone: 'Gesamtziel erreicht!',
    forecastNoData: 'Nicht genügend Daten für Prognose',
    kpi1Title: 'Gesamtzeit (Filter)',
    kpi1Sub: (mins, active, span) => `${mins} Min. an ${active}/${span} Tagen`,
    kpi2Title: 'Tagesdurchschnitt',
    kpi2Val: (m) => `${m} Min./Tag`,
    kpi2Sub: (m, h) => `Nur aktive Tage: ${m} Min. (${h} Std.)`,
    kpi3Title: 'Tagesziel-Quote',
    kpi3Val: (met, span, pct) => `${met}/${span} Tage (${pct}%)`,
    kpi3Sub: (near) => `Knapp (70–99%): ${near} Tage`,
    kpi4Title: 'Serie & Rekordtag',
    kpi4Val: (cur, max) => `${cur} Tage (Max: ${max})`,
    kpi4Best: (dur, dt) => `Rekord: ${dur} (${dt})`,
    noData: 'Keine Daten',
    trend1Label: 'Letzte 7 Tage vs. vorherige 7 Tage',
    trend1Val: (dur, avg) => `${dur} (Ø ${avg} Min./Tag)`,
    trendNoCompare: 'Zu wenig Daten zum Vergleich',
    trend2Label: 'Beständigkeit (Konsistenz)',
    trend2Val: (pct) => `${pct}% aktive Tage`,
    trend2Sub: (a, total) => `${a} / ${total} Tage`,
    trend3Label: 'Kürzester aktiver Tag',
    dailyChartTitle: 'Tägliche Arbeitszeit',
    dailyChartSub:
      'Grün = Tagesziel erreicht · Gestrichelt = Tagesziel · Blau = 7-Tage-Durchschnitt',
    fillMissingLabel: 'Ruhetage anzeigen (0 Min.)',
    chartDurationLabel: (u) => `Dauer (${u})`,
    chartMa7Label: (u) => `7-Tage-Ø (${u})`,
    chartGoalLabel: (val, u) => `Ziel (${val} ${u})`,
    tooltipDetail: (dur, pct) => `Detail: ${dur} (${pct}% vom Tagesziel)`,
    cumChartTitle: 'Kumulierte Stunden',
    cumChartSub: 'Aufsummierte Gesamtstunden im Zeitverlauf',
    cumChartLabel: 'Kumulierte Stunden (Std.)',
    aggChartTitle: 'Periodische Auswertung',
    aggChartSub: 'Auswertung nach Wochentag, Woche oder Monat',
    aggTabs: { weekday: 'Wochentag', weekly: 'Woche', monthly: 'Monat' },
    aggLabels: {
      weekday: (u) => `Durchschnitt pro Wochentag (${u})`,
      weekly: (u) => `Wochensumme (${u})`,
      monthly: (u) => `Monatssumme (${u})`,
    },
    weekdaysShort: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
    weekdaysFull: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
    heatmapDays: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
    monthShort: (m) =>
      ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'][m - 1],
    heatmapTitle: 'Aktivitäts-Heatmap',
    heatmapSub: 'Fahre mit der Maus über ein Feld für Tagesdetails & Ziel-%',
    heatmapLess: 'Wenig',
    heatmapMore: 'Ziel erreicht',
    heatmapTooltip: (dt, dur, pct) => `${dt}: ${dur} (${pct}% vom Ziel)`,
    tableTitle: 'Tägliches Aktivitätsprotokoll',
    tableSub: 'Alle erfassten Tage im ausgewählten Zeitraum',
    searchPlaceholder: 'Datum suchen (z. B. 2026-11)...',
    tableFilters: {
      all: 'Alle Status',
      met: 'Ziel erreicht (>=100%)',
      near: 'Knapp (70% - 99%)',
      low: 'Unter 70%',
    },
    thDate: 'Datum',
    thDay: 'Tag',
    thDuration: 'Dauer',
    thProgress: 'Tagesziel-Erfüllung',
    thStatus: 'Status',
    tableEmpty: 'Keine passenden Einträge gefunden.',
    statusBadge: {
      rest: 'Ruhetag',
      met: 'Ziel erreicht',
      near: 'Knapp dran',
      low: 'Unter Ziel',
    },
    toastImportOk: (name) => `Erfolgreich aktualisiert aus "${name}"!`,
    toastBadFormat: 'Ungültige JSON-Datei: Kein 10000hours-Backup!',
    toastParseErr: (msg) => `Fehler beim Lesen der JSON-Datei: ${msg}`,
    toastReset: 'Beispieldaten wiederhergestellt.',
    footer: '10.000 Stunden Interaktives Dashboard · Lokal in deinem Browser gespeichert',
  },
};
