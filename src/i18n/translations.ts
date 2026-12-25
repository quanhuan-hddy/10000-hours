import type { AggMode, Language, RangeFilter, TableStatusFilter } from '../types/dashboard';

export interface TranslationDict {
  locale: string;
  pageTitle: string;
  appTitle: string;
  appSubtitle: string;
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
  dataMenuBtn: string;
  syncCodeBtn: string;
  viewTabs: {
    heatmap: string;
    charts: string;
    records: string;
  };
  syncModalTitle: string;
  syncExportHeading: string;
  syncExportDesc: string;
  syncCopyBtn: string;
  syncCopiedBtn: string;
  syncLengthLabel: (chars: number) => string;
  syncImportHeading: string;
  syncImportDesc: string;
  syncPasteBtn: string;
  syncPlaceholder: string;
  syncApplyBtn: string;
  syncSuccessToast: string;
  syncBadCodeToast: string;
  editProjectsBtn: string;
  dropHintPrefix: string;
  dropHintStrong: string;
  dropHintSuffix: string;
  dropActiveText: string;
  archivedTag: string;
  rangeLabel: string;
  rangeOptions: Record<RangeFilter, string>;
  timerLabel: string;
  timerFocusBtn: string;
  timerFocusExitBtn: string;
  timerFocusExitFull: string;
  timerFocusReadyPrompt: string;
  timerFocusRunningStatus: string;
  timerFocusSaveOnStop: (mins: number) => string;
  timerFocusMinSaveHint: string;
  timerFocusBreakSavedNote: (work: number) => string;
  timerFocusRemainingLine: (remStr: string) => string;
  timerFocusGoalDoneLine: string;
  timerFocusSettingsBtn: string;
  timerFocusStartBtn: string;
  timerFocusHeroRemaining: (remStr: string) => string;
  timerFocusShortcutHint: string;
  timerFocusSpaceHint: string;
  timerInlineModeLink: string;
  timerBackToFocusCardLink: string;
  timerModes: {
    countdown: string;
    countup: string;
    pomodoro: (work: number, brk: number) => string;
  };
  timerCountdownReady: (mins: number) => string;
  timerCountdownGoalBtn: string;
  timerCountdownCustomReady: (durStr: string) => string;
  timerPomodoroReady: (work: number, brk: number) => string;
  timerPomodoroWorkBadge: (work: number) => string;
  timerPomodoroBreakBadge: (brk: number) => string;
  timerPomodoroBreakHint: (work: number, brk: number) => string;
  timerPomodoroWorkDoneToast: (mins: number, name: string, brk: number) => string;
  timerPomodoroWorkOnlyDoneToast: (mins: number, name: string) => string;
  timerPomodoroBreakDoneToast: string;
  timerPomodoroWorkLabel: string;
  timerPomodoroBreakLabel: string;
  timerCountdownDoneToast: (mins: number, name: string) => string;
  timerStopBreak: string;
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
  projPreviewTitle: string;
  projPreviewFinish: (targetH: string, days: string, yrs: string, dateStr: string) => string;
  projPreviewRemaining: (targetH: string, days: string, yrs: string, dateStr: string) => string;
  projPreviewMilestonesLabel: string;
  projPreviewMilestoneLabel: (hours: string) => string;
  projPreviewMilestoneEta: (days: string, dateStr: string) => string;
  projListTitle: string;
  projEditTitle: string;
  projDailyLabel: string;
  projTotalLabel: string;
  projPreset30m: string;
  projPreset1h: string;
  projPreset2h: string;
  projPresetOther: string;
  projSaveChangesBtn: string;
  projDeleteLinkBtn: string;
  projCardPerDay: (durStr: string) => string;
  projCardLogged: (loggedH: string, targetH: string) => string;
  projCardEtaShort: (mmYyyy: string) => string;
  projForecastYearsTitle: (yrs: string, dateStr: string) => string;
  projForecastLongTip: (altYrs: string) => string;
  projBackToList: string;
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
  bannerOnTrack: string;
  bannerCompleted: string;
  bannerRemainingLabel: string;
  bannerNextMilestoneLabel: string;
  bannerNextMilestoneSub: (targetH: string, remH: string) => string;
  bannerTotalGoalLabel: string;
  bannerStartDateLabel: string;
  bannerCurrentStreakLabel: string;
  bannerDaysUnit: string;
  bannerForecastShort: (targetLabel: string, dateStr: string) => string;
  shareBtn: string;
  shareModalTitle: string;
  shareHeadline: (hours: string, projectName: string) => string;
  shareSubMetrics: (mins: string, avgHours: string) => string;
  shareDaysLabel: string;
  shareStreakLabel: string;
  shareNextLabel: string;
  shareDownloadBtn: string;
  shareNativeBtn: string;
  shareSavedToast: string;
  guideBtn: string;
  guideModalTitle: string;
  guideGithubLabel: string;
  guideChangelogTitle: string;
  guideSections: {
    title: string;
    items: string[];
  }[];
  editLogBtn: string;
  addLogBtn: string;
  editLogModalTitle: string;
  editLogDateLabel: string;
  editLogDurationLabel: string;
  editLogQuickAddLabel: string;
  editLogClearDayBtn: string;
  editLogSavedToast: (durStr: string, name: string, dt: string) => string;
  editLogClearedToast: (name: string, dt: string) => string;
  todayGoalHeading: string;
  todayGoalRemaining: (remStr: string, goalStr: string) => string;
  todayGoalMet: (goalStr: string) => string;
  todayLogged: (hours: number, mins: number) => string;
  todayGoalNote: string;
  weeklySignalHeading: string;
  weeklyBetter: string;
  weeklySteady: string;
  weeklySlower: string;
  weeklyLast7: string;
  weeklyPrev7: string;
  weeklyChange: string;
  todayTipHeading: string;
  todayTipTwoTitle: string;
  todayTipTwoBody: (m1: number, m2: number) => string;
  todayTipOneTitle: string;
  todayTipOneBody: (rem: number) => string;
  todayTipDoneTitle: string;
  todayTipDoneBody: string;
  milestonesTitle: string;
  milestonesNext: (title: string, hours: string, remHours: string) => string;
  milestonesAllDone: string;
  milestoneAddBtn: string;
  milestoneNamePlaceholder: string;
  milestoneHoursPlaceholder: string;
  milestoneSaveBtn: string;
  milestoneAddedToast: (title: string) => string;
  milestoneDeletedToast: (title: string) => string;
  defaultMilestones: { targetHours: number; title: string }[];
  kpi1Title: string;
  kpi1CompareSub: (arrow: string, pct: string, days: number) => string;
  kpiActiveDaysSub: (active: number, span: number) => string;
  kpi2Title: string;
  kpi2Val: (durStr: string) => string;
  kpi2ActiveAvgSub: (durStr: string) => string;
  kpi3Title: string;
  kpi3Val: (met: number, span: number, pct: string) => string;
  kpi3Sub: (near: number) => string;
  kpi4Title: string;
  kpi4Val: (cur: number, max: number) => string;
  kpi4Best: (dur: string, dt: string) => string;
  kpiStreakTitle: string;
  kpiStreakVal: (cur: number) => string;
  kpiStreakSub: (max: number) => string;
  kpiStreakRecordSub: string;
  kpiRecordTitle: string;
  kpiRecordSub: (dt: string) => string;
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
  heatmapMonthLabel: (month: number, year: number) => string;
  heatmapYearLabel: (year: number) => string;
  heatmapGoalSummary: (goalStr: string, met: number, total: number) => string;
  heatmapTodayRemind: string;
  heatmapTapHint: string;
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
  thProgressWithAvg: (avgStr: string) => string;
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
  confirmResetAll: string;
  navTabs: { today: string; journey: string; analytics: string };
  journeyTitle: string;
  analyticsTitle: string;
  journeyGridCaption: (startDate: string, isRolling100: boolean) => string;
  journeyPctSummary: (pct: string, targetH: string) => string;
  milestoneReachedLabel: string;
  milestoneLeftLabel: (hrs: string) => string;
  onboardingHoursSub: string;
  onboardingPresets: string[];
  onboardingCreateBtn: string;
  onboardingHaveCodeBtn: string;
  todaySummaryLine: (streak: number, avgStr: string) => string;
  footer: string;
}

export const I18N: Record<Language, TranslationDict> = {
  vi: {
    locale: 'vi-VN',
    pageTitle: '10,000 Giờ — Bảng theo dõi tiến độ',
    appTitle: 'Theo dõi tiến độ 10,000 Giờ',
    appSubtitle: 'Mỗi người đều có 168 giờ mỗi tuần, bạn dùng vào việc gì?',
    updatedAt: (dt, n) => (dt ? `Cập nhật lúc ${dt} · ${n} dự án` : `${n} dự án`),
    unitMin: 'Phút',
    unitHour: 'Giờ',
    unitMinShort: 'p',
    unitHourShort: 'g',
    unitMinWord: 'phút',
    unitHourWord: 'giờ',
    importBtn: 'Import JSON',
    exportBtn: 'Export JSON',
    resetBtn: 'Reset Data',
    dataMenuBtn: 'Dữ liệu',
    syncCodeBtn: 'Mã đồng bộ (Copy / Paste)',
    viewTabs: {
      heatmap: 'Heatmap',
      charts: 'Biểu đồ',
      records: 'Nhật ký',
    },
    syncModalTitle: 'Đồng bộ bằng mã (Sync Code)',
    syncExportHeading: 'Xuất mã đồng bộ',
    syncExportDesc: 'Sao chép đoạn mã dưới đây để gửi sang điện thoại hoặc thiết bị khác.',
    syncCopyBtn: 'Sao chép mã',
    syncCopiedBtn: 'Đã sao chép!',
    syncLengthLabel: (chars) => `${chars} ký tự`,
    syncImportHeading: 'Nhập mã đồng bộ',
    syncImportDesc: 'Dán mã đồng bộ từ thiết bị khác vào ô dưới để khôi phục toàn bộ dữ liệu.',
    syncPasteBtn: 'Dán',
    syncPlaceholder: 'Dán mã 10KH1:... vào đây',
    syncApplyBtn: 'Khôi phục dữ liệu',
    syncSuccessToast: 'Đã đồng bộ dữ liệu từ mã thành công!',
    syncBadCodeToast: 'Mã đồng bộ không hợp lệ hoặc bị thiếu ký tự.',
    editProjectsBtn: 'Chỉnh sửa',
    dropHintPrefix: 'Mẹo: Bạn có thể',
    dropHintStrong: 'kéo thả trực tiếp',
    dropHintSuffix: 'vào trang này để cập nhật dữ liệu.',
    dropActiveText: 'Thả file backup JSON vào đây để nhập dữ liệu ngay',
    archivedTag: '(Lưu trữ)',
    rangeLabel: 'Khoảng thời gian:',
    rangeOptions: {
      all: 'Toàn bộ',
      '7': '7 ngày',
      '14': '14 ngày',
      '30': '30 ngày',
      month: 'Tháng gần nhất',
    },
    timerLabel: 'Bộ đếm giờ',
    timerFocusBtn: 'Focus',
    timerFocusExitBtn: 'Thoát',
    timerFocusExitFull: 'Thoát focus',
    timerFocusReadyPrompt: 'Sẵn sàng cho một phiên tập trung?',
    timerFocusRunningStatus: 'Đang tập trung',
    timerFocusSaveOnStop: (mins) => `Sẽ lưu +${mins} phút khi bấm Stop`,
    timerFocusMinSaveHint: 'Bắt đầu lưu sau 5 giây',
    timerFocusBreakSavedNote: (work) => `Phiên ${work} phút đã được lưu`,
    timerFocusRemainingLine: (remStr) => `Mục tiêu hôm nay còn ${remStr}`,
    timerFocusGoalDoneLine: 'Bạn đã hoàn thành mục tiêu hôm nay!',
    timerFocusSettingsBtn: 'Thiết lập',
    timerFocusStartBtn: 'Bắt đầu',
    timerFocusHeroRemaining: (remStr) => `Còn ${remStr} cho mục tiêu hôm nay`,
    timerFocusShortcutHint: 'Nhấn phím F để vào Focus',
    timerFocusSpaceHint: 'Nhấn Space để bắt đầu / dừng · Esc để thoát',
    timerInlineModeLink: 'Đếm giờ tại đây, không vào Focus',
    timerBackToFocusCardLink: 'Thu gọn về nút Focus',
    timerModes: {
      countdown: 'Count Down',
      countup: 'Count Up',
      pomodoro: (work, brk) => `Pomodoro (${work}+${brk})`,
    },
    timerCountdownReady: (mins) => `Đếm ngược ${mins} phút mục tiêu hôm nay`,
    timerCountdownGoalBtn: 'Mục tiêu hôm nay',
    timerCountdownCustomReady: (durStr) => `Đếm ngược tùy chỉnh ${durStr} (không đổi mục tiêu ngày)`,
    timerPomodoroReady: (work, brk) =>
      brk > 0 ? `${work} phút tập trung + ${brk} phút nghỉ` : `${work} phút tập trung liên tục`,
    timerPomodoroWorkBadge: (work) => `Tập trung ${work}p`,
    timerPomodoroBreakBadge: (brk) => `Nghỉ ${brk}p`,
    timerPomodoroBreakHint: (work, brk) =>
      `Đang nghỉ ${brk} phút · Phiên ${work} phút đã được lưu`,
    timerPomodoroWorkDoneToast: (mins, name, brk) =>
      `Xong phiên +${mins} phút cho "${name}"! Bắt đầu nghỉ ${brk} phút.`,
    timerPomodoroWorkOnlyDoneToast: (mins, name) =>
      `Hoàn thành phiên +${mins} phút cho "${name}"!`,
    timerPomodoroBreakDoneToast: 'Hết giờ nghỉ — sẵn sàng cho phiên mới!',
    timerPomodoroWorkLabel: 'Phiên',
    timerPomodoroBreakLabel: 'Nghỉ',
    timerCountdownDoneToast: (mins, name) =>
      `Hoàn thành đếm ngược! Đã lưu +${mins} phút cho "${name}".`,
    timerStopBreak: 'Kết thúc nghỉ',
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
    projPreviewTitle: 'Dự báo tiến độ với mục tiêu này',
    projPreviewFinish: (targetH, days, yrs, dateStr) =>
      `Mục tiêu ${targetH} giờ: ~${days} ngày (~${yrs} năm · dự kiến ${dateStr})`,
    projPreviewRemaining: (targetH, days, yrs, dateStr) =>
      `Đích ${targetH} giờ: còn ~${days} ngày (~${yrs} năm · ${dateStr})`,
    projPreviewMilestonesLabel: 'Các cột mốc dự kiến:',
    projPreviewMilestoneLabel: (hours) => `${hours} giờ đầu tiên`,
    projPreviewMilestoneEta: (days, dateStr) => `~${days} ngày (${dateStr})`,
    projListTitle: 'Project',
    projEditTitle: 'Sửa project',
    projDailyLabel: 'Mỗi ngày',
    projTotalLabel: 'Tổng mục tiêu',
    projPreset30m: '30 phút',
    projPreset1h: '1 giờ',
    projPreset2h: '2 giờ',
    projPresetOther: 'Khác',
    projSaveChangesBtn: 'Lưu thay đổi',
    projDeleteLinkBtn: 'Xóa project...',
    projCardPerDay: (durStr) => `${durStr} mỗi ngày`,
    projCardLogged: (loggedH, targetH) => `Đã tập ${loggedH}/${targetH} giờ`,
    projCardEtaShort: (mmYyyy) => `Đích ${mmYyyy}`,
    projForecastYearsTitle: (yrs, dateStr) => `Khoảng ${yrs} năm nữa (${dateStr})`,
    projForecastLongTip: (altYrs) =>
      `Gợi ý mục tiêu ngắn hơn: nếu chọn 1.000 giờ thay vì 10.000 giờ, bạn chỉ cần khoảng ${altYrs} năm.`,
    projBackToList: 'Danh sách',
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
    bannerOnTrack: 'Đang đi đúng hướng',
    bannerCompleted: 'Hoàn thành',
    bannerRemainingLabel: 'Còn lại',
    bannerNextMilestoneLabel: 'Cột mốc tiếp theo',
    bannerNextMilestoneSub: (targetH, remStr) => `${targetH}g (còn ${remStr})`,
    bannerTotalGoalLabel: 'Mục tiêu tổng',
    bannerStartDateLabel: 'Ngày bắt đầu',
    bannerCurrentStreakLabel: 'Chuỗi hiện tại',
    bannerDaysUnit: 'ngày',
    bannerForecastShort: (targetLabel, dateStr) =>
      `Dự kiến hoàn thành ${targetLabel} giờ vào ${dateStr}`,
    shareBtn: 'Chia sẻ',
    shareModalTitle: 'Chia sẻ kết quả',
    shareHeadline: (dur, projectName) => `Đã đạt ${dur} "${projectName}"`,
    shareSubMetrics: (mins, avgStr) => `${mins} phút • TB ${avgStr} / ngày`,
    shareDaysLabel: 'Ngày luyện tập',
    shareStreakLabel: 'Chuỗi hiện tại',
    shareNextLabel: 'Cột mốc tiếp theo',
    shareDownloadBtn: 'Lưu ảnh (PNG)',
    shareNativeBtn: 'Chia sẻ ngay',
    shareSavedToast: 'Đã tạo ảnh kết quả!',
    guideBtn: 'Hướng dẫn',
    guideModalTitle: 'Hướng dẫn sử dụng',
    guideGithubLabel: 'Xem mã nguồn mở & hướng dẫn đầy đủ trên Github.',
    guideChangelogTitle: '5. Lịch sử cập nhật',
    guideSections: [
      {
        title: '1. Cài app vào điện thoại (dùng được cả khi Offline)',
        items: [
          'iPhone / iPad (Safari): Bấm nút Chia sẻ (ô vuông có mũi tên lên) → chọn "Thêm vào Màn hình chính" → bấm Thêm.',
          'Android (Chrome): Bấm nút 3 chấm (⋮) góc trên phải → chọn "Cài đặt ứng dụng" (hoặc Thêm vào màn hình chính).',
        ],
      },
      {
        title: '2. Bắt đầu sử dụng',
        items: [
          'Xóa dữ liệu mẫu: Bấm Dữ liệu → Reset Data để xóa toàn bộ dữ liệu mẫu và bắt đầu mới.',
          'Tạo dự án: Bấm "Chỉnh sửa" cạnh danh sách project để thêm mục tiêu, số phút/ngày và tổng giờ.',
          'Bộ đếm giờ 3 chế độ: Count Down (đếm ngược mục tiêu hôm nay), Count Up (đếm xuôi tự do), và Pomodoro (chọn nhanh 25+2, 45+5, 75+5, 75+0 hoặc tự nhập phút).',
          'Cột mốc & Chia sẻ: Bấm "Thêm cột mốc" để đặt mốc riêng (A1, B2...), và bấm "Chia sẻ" ở banner để lưu ảnh kết quả kèm QR code.',
        ],
      },
      {
        title: '3. Đồng bộ giữa máy tính & điện thoại (Sync Code)',
        items: [
          'Trên máy có dữ liệu: Vào Dữ liệu → Mã đồng bộ → bấm "Sao chép mã" (10KH1:...) rồi gửi qua Zalo/Notes.',
          'Trên máy mới: Vào Dữ liệu → Mã đồng bộ → bấm "Dán" → bấm "Khôi phục dữ liệu".',
        ],
      },
      {
        title: '4. Sao lưu bằng file JSON & Lưu ý',
        items: [
          'Vào Dữ liệu → Export JSON để tải file dự phòng, hoặc Import JSON (có thể kéo-thả file vào trang trên máy tính).',
          'Dữ liệu được lưu trực tiếp trên trình duyệt (localStorage) để bảo mật & giữ sự riêng tư dữ liệu cho người dùng. Hãy sao lưu định kỳ trước khi xóa dữ liệu trình duyệt.',
        ],
      },
    ],
    editLogBtn: 'Sửa giờ',
    addLogBtn: 'Ghi bổ sung',
    editLogModalTitle: 'Chỉnh sửa giờ đã làm',
    editLogDateLabel: 'Ngày',
    editLogDurationLabel: 'Tổng thời lượng trong ngày',
    editLogQuickAddLabel: 'Cộng nhanh',
    editLogClearDayBtn: 'Đặt về 0',
    editLogSavedToast: (durStr, name, dt) => `Đã cập nhật ${durStr} cho "${name}" (${dt})!`,
    editLogClearedToast: (name, dt) => `Đã xóa giờ ghi nhận của "${name}" ngày ${dt}.`,
    todayGoalHeading: 'MỤC TIÊU HÔM NAY',
    todayGoalRemaining: (remStr) => `${remStr}.`,
    todayGoalMet: (goalStr) => `Đã hoàn thành mục tiêu ${goalStr} hôm nay!`,
    todayLogged: (hours, mins) => `Đã hoàn tất: ${hours} giờ ${mins} phút.`,
    todayGoalNote: 'Mục tiêu tính theo ngày có luyện tập',
    weeklySignalHeading: 'Tín hiệu tuần này',
    weeklyBetter: 'Bạn đang giữ nhịp tốt hơn tuần trước',
    weeklySteady: 'Nhịp luyện tập đang giữ ổn định',
    weeklySlower: 'Nhịp tuần này nhẹ hơn tuần trước một chút',
    weeklyLast7: '7 ngày gần nhất',
    weeklyPrev7: 'Tuần trước',
    weeklyChange: 'Thay đổi',
    todayTipHeading: 'GỢI Ý HÔM NAY',
    todayTipTwoTitle: 'Chia thành 2 phiên nhỏ',
    todayTipTwoBody: (m1, m2) =>
      `Một phiên ${m1} phút và một phiên ${m2} phút là đủ để hoàn thành mục tiêu còn lại.`,
    todayTipOneTitle: 'Chỉ cần thêm 1 phiên ngắn',
    todayTipOneBody: (rem) => `Thêm ${rem} phút nữa là bạn chạm mốc mục tiêu hôm nay.`,
    todayTipDoneTitle: 'Tuyệt vời! Bạn đã đạt mục tiêu',
    todayTipDoneBody: 'Bạn đã hoàn thành mục tiêu hôm nay — có thể nghỉ ngơi hoặc học thêm nhẹ nhàng.',
    milestonesTitle: 'Cột mốc cảm hứng',
    milestonesNext: (title, hours, remHours) =>
      `Tiếp theo: ${title} (${hours} giờ) · còn ${remHours} giờ`,
    milestonesAllDone: 'Đã chinh phục toàn bộ cột mốc!',
    milestoneAddBtn: 'Thêm cột mốc',
    milestoneNamePlaceholder: 'Tên cột mốc (vd: Bằng B2, 100h đầu tiên...)',
    milestoneHoursPlaceholder: 'Số giờ (vd: 300)',
    milestoneSaveBtn: 'Lưu cột mốc',
    milestoneAddedToast: (title) => `Đã thêm cột mốc "${title}"!`,
    milestoneDeletedToast: (title) => `Đã xóa cột mốc "${title}".`,
    defaultMilestones: [
      { targetHours: 50, title: 'Khởi động' },
      { targetHours: 100, title: 'Tăng tốc' },
      { targetHours: 300, title: 'Đều đều' },
      { targetHours: 500, title: 'Bền vững' },
      { targetHours: 1000, title: 'Kiên Định' },
      { targetHours: 2500, title: 'Ghê quá' },
      { targetHours: 5000, title: 'Quá ghê' },
      { targetHours: 10000, title: 'Sifuuu' },
    ],
    kpi1Title: 'Tổng thời gian',
    kpi1CompareSub: (arrow, pct, days) => `${arrow} ${pct} so với ${days} ngày trước`,
    kpiActiveDaysSub: (active, span) => `${active}/${span} ngày hoạt động`,
    kpi2Title: 'Trung bình / ngày',
    kpi2Val: (durStr) => durStr,
    kpi2ActiveAvgSub: (durStr) => `Ngày hoạt động: ${durStr}`,
    kpi3Title: 'Đạt mục tiêu ngày',
    kpi3Val: (met, span, pct) => `${met}/${span} ngày (${pct}%)`,
    kpi3Sub: (near) => `Gần đạt (70–99%): ${near} ngày`,
    kpi4Title: 'Chuỗi & Kỷ lục',
    kpi4Val: (cur, max) => `${cur} ngày (Max: ${max})`,
    kpi4Best: (dur, dt) => `Kỷ lục: ${dur} (${dt})`,
    kpiStreakTitle: 'Chuỗi luyện tập',
    kpiStreakVal: (cur) => `${cur} ngày`,
    kpiStreakSub: (max) => `Dài nhất: ${max} ngày`,
    kpiStreakRecordSub: 'Kỷ lục từ trước đến nay 🔥',
    kpiRecordTitle: 'Kỷ lục ngày',
    kpiRecordSub: (dt) => `Đạt vào ${dt}`,
    noData: 'Chưa có dữ liệu',
    trend1Label: '7 ngày gần nhất vs 7 ngày trước',
    trend1Val: (dur, avg) => `${dur} (TB ${avg}p/ngày)`,
    trendNoCompare: 'Chưa đủ dữ liệu so sánh',
    trend2Label: 'Độ đều đặn (Consistency)',
    trend2Val: (pct) => `${pct}% số ngày có làm việc`,
    trend2Sub: (a, total) => `${a} / ${total} ngày`,
    trend3Label: 'Ngày thấp nhất (hoạt động)',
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
    heatmapMonthLabel: (month, year) => `Tháng ${month}/${year}`,
    heatmapYearLabel: (year) => `Năm ${year}`,
    heatmapGoalSummary: (goalStr, met, total) =>
      `Mục tiêu: ${goalStr}/ngày · đạt ${met}/${total} ngày`,
    heatmapTodayRemind: 'Hôm nay · chưa ghi giờ',
    heatmapTapHint: 'Chạm hoặc rê vào một ô để xem chi tiết ngày đó',
    heatmapSub: 'Rê chuột vào từng ô để xem chi tiết ngày và % mục tiêu',
    heatmapLess: 'Ít',
    heatmapMore: 'Đạt/Vượt mục tiêu',
    heatmapTooltip: (dt, dur, pct) => `${dt}: ${dur} (${pct}% mục tiêu)`,
    tableTitle: 'Nhật ký chi tiết từng ngày',
    tableSub: 'Danh sách toàn bộ các ngày được ghi nhận trong khoảng lọc',
    searchPlaceholder: 'Tìm ngày (vd: 2026-11)...',
    tableFilters: {
      all: 'Tất cả trạng thái',
      met: 'Cao hơn TB (>=100%)',
      near: 'Gần mức TB (70% - 99%)',
      low: 'Dưới mức TB (<70%)',
    },
    thDate: 'Ngày',
    thDay: 'Thứ',
    thDuration: 'Thời lượng',
    thProgress: 'So với TB /ngày',
    thProgressWithAvg: (avgStr) => `So với TB /ngày (${avgStr})`,
    thStatus: 'Trạng thái',
    tableEmpty: 'Không có dữ liệu phù hợp bộ lọc.',
    statusBadge: {
      rest: 'Nghỉ',
      met: 'Cao hơn TB',
      near: 'Gần mức TB',
      low: 'Dưới mức TB',
    },
    toastImportOk: (name) => `Đã cập nhật thành công từ file "${name}"!`,
    toastBadFormat: 'File JSON không đúng định dạng backup 10000hours!',
    toastParseErr: (msg) => `Lỗi đọc file JSON: ${msg}`,
    toastReset: 'Đã xóa toàn bộ dữ liệu. Sẵn sàng bắt đầu mới!',
    confirmResetAll:
      'Xóa toàn bộ dữ liệu hiện tại để bắt đầu lại từ đầu? Hãy sao lưu (Export JSON hoặc Copy mã đồng bộ) trước nếu cần.',
    navTabs: { today: 'Hôm nay', journey: 'Hành trình', analytics: 'Phân tích' },
    journeyTitle: 'Hành trình',
    analyticsTitle: 'Phân tích',
    journeyGridCaption: (startDate, isRolling100) =>
      isRolling100 ? '100 ngày gần nhất · mỗi ô là 1 ngày' : `Mỗi ô là 1 ngày · Bắt đầu ${startDate}`,
    journeyPctSummary: (pct, targetH) => `${pct}% của ${targetH} giờ`,
    milestoneReachedLabel: 'Đã đạt',
    milestoneLeftLabel: (hrs) => `Còn ${hrs} giờ`,
    onboardingHoursSub: 'giờ mỗi tuần. Bạn muốn dành chúng cho việc gì?',
    onboardingPresets: ['Tiếng Đức', 'Yoga', 'Đọc sách', 'Nhạc cụ', 'Lập trình'],
    onboardingCreateBtn: 'Tạo project đầu tiên',
    onboardingHaveCodeBtn: 'Tôi đã có mã đồng bộ',
    todaySummaryLine: (streak, avgStr) =>
      `Chuỗi ${streak} ngày · Trung bình mỗi ngày ${avgStr}`,
    footer: '10,000 Hours Interactive Dashboard · Lưu trữ cục bộ trên trình duyệt của bạn',
  },

  en: {
    locale: 'en-US',
    pageTitle: '10,000 Hours — Progress Dashboard',
    appTitle: '10,000 Hours Progress Tracker',
    appSubtitle: 'Everyone gets 168 hours a week — how do you spend yours?',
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
    resetBtn: 'Reset Data',
    dataMenuBtn: 'Data',
    syncCodeBtn: 'Sync Code (Copy / Paste)',
    viewTabs: {
      heatmap: 'Heatmap',
      charts: 'Charts',
      records: 'Activity Log',
    },
    syncModalTitle: 'Sync via Code',
    syncExportHeading: 'Export Sync Code',
    syncExportDesc: 'Copy this compact code to transfer your data to a phone or another device.',
    syncCopyBtn: 'Copy Code',
    syncCopiedBtn: 'Copied!',
    syncLengthLabel: (chars) => `${chars} chars`,
    syncImportHeading: 'Import Sync Code',
    syncImportDesc: 'Paste a sync code from another device below to restore your data.',
    syncPasteBtn: 'Paste',
    syncPlaceholder: 'Paste 10KH1:... code here',
    syncApplyBtn: 'Restore Data',
    syncSuccessToast: 'Data synced from code successfully!',
    syncBadCodeToast: 'Invalid or incomplete sync code.',
    editProjectsBtn: 'Edit',
    dropHintPrefix: 'Tip: You can',
    dropHintStrong: 'drag & drop',
    dropHintSuffix: 'anywhere on this page to import.',
    dropActiveText: 'Drop your JSON backup file to import immediately',
    archivedTag: '(Archived)',
    rangeLabel: 'Timeframe:',
    rangeOptions: {
      all: 'All time',
      '7': '7 days',
      '14': '14 days',
      '30': '30 days',
      month: 'Latest month',
    },
    timerLabel: 'Timer',
    timerFocusBtn: 'Focus',
    timerFocusExitBtn: 'Exit',
    timerFocusExitFull: 'Exit focus',
    timerFocusReadyPrompt: 'Ready for a focus session?',
    timerFocusRunningStatus: 'Focusing',
    timerFocusSaveOnStop: (mins) => `Will save +${mins} min on Stop`,
    timerFocusMinSaveHint: 'Saves after 5 seconds',
    timerFocusBreakSavedNote: (work) => `${work}m focus session saved`,
    timerFocusRemainingLine: (remStr) => `Today's goal: ${remStr} remaining`,
    timerFocusGoalDoneLine: "Today's daily goal is complete!",
    timerFocusSettingsBtn: 'Settings',
    timerFocusStartBtn: 'Start',
    timerFocusHeroRemaining: (remStr) => `${remStr} left for today's goal`,
    timerFocusShortcutHint: 'Press F to enter Focus',
    timerFocusSpaceHint: 'Press Space to start / stop · Esc to exit',
    timerInlineModeLink: 'Use inline timer without Focus',
    timerBackToFocusCardLink: 'Back to Focus button',
    timerModes: {
      countdown: 'Count Down',
      countup: 'Count Up',
      pomodoro: (work, brk) => `Pomodoro (${work}+${brk})`,
    },
    timerCountdownReady: (mins) => `Count down ${mins} min for today's goal`,
    timerCountdownGoalBtn: "Today's goal",
    timerCountdownCustomReady: (durStr) =>
      `Custom countdown ${durStr} (daily goal unchanged)`,
    timerPomodoroReady: (work, brk) =>
      brk > 0 ? `${work} min focus + ${brk} min break` : `${work} min uninterrupted focus`,
    timerPomodoroWorkBadge: (work) => `Focus ${work}m`,
    timerPomodoroBreakBadge: (brk) => `Break ${brk}m`,
    timerPomodoroBreakHint: (work, brk) =>
      `On ${brk}-min break · ${work}m focus session already saved`,
    timerPomodoroWorkDoneToast: (mins, name, brk) =>
      `Session done! Saved +${mins} min to "${name}". Starting ${brk}-min break.`,
    timerPomodoroWorkOnlyDoneToast: (mins, name) =>
      `Session complete! Saved +${mins} min to "${name}".`,
    timerPomodoroBreakDoneToast: 'Break finished — ready for the next session!',
    timerPomodoroWorkLabel: 'Focus',
    timerPomodoroBreakLabel: 'Break',
    timerCountdownDoneToast: (mins, name) =>
      `Countdown complete! Saved +${mins} min to "${name}".`,
    timerStopBreak: 'End Break',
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
    projPreviewTitle: 'Estimated timeline at this pace',
    projPreviewFinish: (targetH, days, yrs, dateStr) =>
      `${targetH} hrs goal: ~${days} days (~${yrs} yrs · est. ${dateStr})`,
    projPreviewRemaining: (targetH, days, yrs, dateStr) =>
      `${targetH} hrs goal: ~${days} days left (~${yrs} yrs · ${dateStr})`,
    projPreviewMilestonesLabel: 'Estimated milestones:',
    projPreviewMilestoneLabel: (hours) => `First ${hours} hrs`,
    projPreviewMilestoneEta: (days, dateStr) => `~${days}d (${dateStr})`,
    projListTitle: 'Projects',
    projEditTitle: 'Edit project',
    projDailyLabel: 'Daily',
    projTotalLabel: 'Total goal',
    projPreset30m: '30 min',
    projPreset1h: '1 hr',
    projPreset2h: '2 hrs',
    projPresetOther: 'Other',
    projSaveChangesBtn: 'Save changes',
    projDeleteLinkBtn: 'Delete project...',
    projCardPerDay: (durStr) => `${durStr}/day`,
    projCardLogged: (loggedH, targetH) => `${loggedH}/${targetH} hrs`,
    projCardEtaShort: (mmYyyy) => `Est. ${mmYyyy}`,
    projForecastYearsTitle: (yrs, dateStr) => `About ${yrs} years left (${dateStr})`,
    projForecastLongTip: (altYrs) =>
      `Shorter goal tip: choosing 1,000 hrs instead of 10,000 hrs takes about ${altYrs} years.`,
    projBackToList: 'Back',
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
    bannerOnTrack: 'On track',
    bannerCompleted: 'Done',
    bannerRemainingLabel: 'Remaining',
    bannerNextMilestoneLabel: 'Next Milestone',
    bannerNextMilestoneSub: (targetH, remStr) => `${targetH}h (${remStr} left)`,
    bannerTotalGoalLabel: 'Total Goal',
    bannerStartDateLabel: 'Start Date',
    bannerCurrentStreakLabel: 'Current Streak',
    bannerDaysUnit: 'days',
    bannerForecastShort: (targetLabel, dateStr) =>
      `Estimated to reach ${targetLabel} hrs on ${dateStr}`,
    shareBtn: 'Share',
    shareModalTitle: 'Share Milestone',
    shareHeadline: (dur, projectName) => `Reached ${dur} on "${projectName}"`,
    shareSubMetrics: (mins, avgStr) => `${mins} mins • Avg ${avgStr} / day`,
    shareDaysLabel: 'Active Days',
    shareStreakLabel: 'Current Streak',
    shareNextLabel: 'Next Milestone',
    shareDownloadBtn: 'Save Image (PNG)',
    shareNativeBtn: 'Share Now',
    shareSavedToast: 'Result card saved!',
    guideBtn: 'User Guide',
    guideModalTitle: 'User Guide',
    guideGithubLabel: 'View open-source code & full guide on GitHub',
    guideChangelogTitle: '5. Release Updates',
    guideSections: [
      {
        title: '1. Install on your phone (works offline)',
        items: [
          'iPhone / iPad (Safari): Tap Share → "Add to Home Screen" → Add.',
          'Android (Chrome): Tap menu (⋮) → "Install app" (or Add to Home screen).',
        ],
      },
      {
        title: '2. Getting started',
        items: [
          'Clear sample data: Open Data → Reset Data to wipe sample projects and start fresh.',
          'Create a project: Click "Edit" next to the project tabs to add your goal, daily minutes, and total hours.',
          '3-mode Live Timer: Count Down (remaining daily goal), Count Up, and customizable Pomodoro (25+2, 45+5, 75+5, 75+0, or custom minutes).',
          'Milestones & Share: Add custom milestones anytime, and tap "Share" on the banner to save a PNG result card with QR code.',
        ],
      },
      {
        title: '3. Sync across devices (Sync Code)',
        items: [
          'On source device: Open Data → Sync Code → "Copy Code" (10KH1:...) and send it to yourself.',
          'On target device: Open Data → Sync Code → "Paste" → "Restore Data".',
        ],
      },
      {
        title: '4. JSON Backup & Privacy',
        items: [
          'Use Data → Export JSON / Import JSON (or drag & drop a .json file onto the page on desktop).',
          'All data is stored locally in your browser (localStorage) to protect your privacy and keep data under your control. Back up periodically before clearing browser site data.',
        ],
      },
    ],
    editLogBtn: 'Edit time',
    addLogBtn: 'Log time',
    editLogModalTitle: 'Edit Logged Time',
    editLogDateLabel: 'Date',
    editLogDurationLabel: 'Total duration for this day',
    editLogQuickAddLabel: 'Quick add',
    editLogClearDayBtn: 'Set to 0',
    editLogSavedToast: (durStr, name, dt) => `Updated "${name}" to ${durStr} on ${dt}!`,
    editLogClearedToast: (name, dt) => `Cleared logged time for "${name}" on ${dt}.`,
    todayGoalHeading: "TODAY'S GOAL",
    todayGoalRemaining: (remStr) => `${remStr} left.`,
    todayGoalMet: (goalStr) => `Today's ${goalStr} goal completed!`,
    todayLogged: (hours, mins) => `Completed: ${hours} hrs ${mins} min.`,
    todayGoalNote: 'Goal tracked per active practice day',
    weeklySignalHeading: "This week's signal",
    weeklyBetter: "You're keeping a stronger pace than last week",
    weeklySteady: 'Your practice pace is holding steady',
    weeklySlower: 'This week is slightly lighter than last week',
    weeklyLast7: 'Last 7 days',
    weeklyPrev7: 'Previous week',
    weeklyChange: 'Change',
    todayTipHeading: "TODAY'S SUGGESTION",
    todayTipTwoTitle: 'Split into 2 short sessions',
    todayTipTwoBody: (m1, m2) =>
      `One ${m1}-min session and one ${m2}-min session will finish today's goal.`,
    todayTipOneTitle: 'Just 1 short session left',
    todayTipOneBody: (rem) => `${rem} more minutes to hit today's target.`,
    todayTipDoneTitle: "Great job! Today's goal is met",
    todayTipDoneBody: 'You hit your target today — rest well or do a light bonus session.',
    milestonesTitle: 'Inspiring Milestones',
    milestonesNext: (title, hours, remHours) =>
      `Next: ${title} (${hours} hrs) · ${remHours} hrs left`,
    milestonesAllDone: 'All milestones conquered!',
    milestoneAddBtn: 'Add Milestone',
    milestoneNamePlaceholder: 'Milestone name (e.g. B2 Certificate, First 100h...)',
    milestoneHoursPlaceholder: 'Hours (e.g. 300)',
    milestoneSaveBtn: 'Save Milestone',
    milestoneAddedToast: (title) => `Added milestone "${title}"!`,
    milestoneDeletedToast: (title) => `Removed milestone "${title}".`,
    defaultMilestones: [
      { targetHours: 50, title: 'Spark' },
      { targetHours: 100, title: 'Awaken' },
      { targetHours: 300, title: 'Momentum' },
      { targetHours: 500, title: 'Grounded' },
      { targetHours: 1000, title: 'Dedicated' },
      { targetHours: 2500, title: 'Elevated' },
      { targetHours: 5000, title: 'Mastery' },
      { targetHours: 10000, title: '10K Legend' },
    ],
    kpi1Title: 'Total Time',
    kpi1CompareSub: (arrow, pct, days) => `${arrow} ${pct} vs prior ${days}d`,
    kpiActiveDaysSub: (active, span) => `${active}/${span} days active`,
    kpi2Title: 'Daily Average',
    kpi2Val: (durStr) => durStr,
    kpi2ActiveAvgSub: (durStr) => `${durStr} on active days`,
    kpi3Title: 'Daily Goal Hit Rate',
    kpi3Val: (met, span, pct) => `${met}/${span} days (${pct}%)`,
    kpi3Sub: (near) => `Close (70–99%): ${near} days`,
    kpi4Title: 'Streak & Best Day',
    kpi4Val: (cur, max) => `${cur} days (Max: ${max})`,
    kpi4Best: (dur, dt) => `Record: ${dur} (${dt})`,
    kpiStreakTitle: 'Practice Streak',
    kpiStreakVal: (cur) => `${cur} days`,
    kpiStreakSub: (max) => `Longest: ${max} days`,
    kpiStreakRecordSub: 'All-time best 🔥',
    kpiRecordTitle: 'Best Day Record',
    kpiRecordSub: (dt) => `Achieved on ${dt}`,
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
    heatmapMonthLabel: (month, year) =>
      new Date(year, month - 1, 1).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      }),
    heatmapYearLabel: (year) => `Year ${year}`,
    heatmapGoalSummary: (goalStr, met, total) =>
      `Goal: ${goalStr}/day · hit ${met}/${total} days`,
    heatmapTodayRemind: 'Today · no time logged yet',
    heatmapTapHint: 'Tap or hover any square to inspect that day',
    heatmapSub: 'Hover over any square to see date details and goal %',
    heatmapLess: 'Less',
    heatmapMore: 'Goal met/exceeded',
    heatmapTooltip: (dt, dur, pct) => `${dt}: ${dur} (${pct}% of goal)`,
    tableTitle: 'Daily Activity Log',
    tableSub: 'All recorded days within the selected timeframe',
    searchPlaceholder: 'Search date (e.g. 2026-11)...',
    tableFilters: {
      all: 'All statuses',
      met: 'Above avg (>=100%)',
      near: 'Near avg (70% - 99%)',
      low: 'Below avg (<70%)',
    },
    thDate: 'Date',
    thDay: 'Day',
    thDuration: 'Duration',
    thProgress: 'Vs. Daily Avg',
    thProgressWithAvg: (avgStr) => `Vs. Daily Avg (${avgStr})`,
    thStatus: 'Status',
    tableEmpty: 'No records match your filters.',
    statusBadge: {
      rest: 'Rest',
      met: 'Above Avg',
      near: 'Near Avg',
      low: 'Below Avg',
    },
    toastImportOk: (name) => `Successfully updated from "${name}"!`,
    toastBadFormat: 'Invalid JSON: not a 10000hours backup file!',
    toastParseErr: (msg) => `Error parsing JSON: ${msg}`,
    toastReset: 'All data cleared. Ready for a fresh start!',
    confirmResetAll:
      'Delete all current projects and records to start fresh? Back up via Export JSON or Sync Code first if needed.',
    navTabs: { today: 'Today', journey: 'Journey', analytics: 'Analytics' },
    journeyTitle: 'Journey',
    analyticsTitle: 'Analytics',
    journeyGridCaption: (startDate, isRolling100) =>
      isRolling100 ? 'Last 100 days · 1 cell = 1 day' : `1 cell = 1 day · Started ${startDate}`,
    journeyPctSummary: (pct, targetH) => `${pct}% of ${targetH} hours`,
    milestoneReachedLabel: 'Reached',
    milestoneLeftLabel: (hrs) => `${hrs} hrs left`,
    onboardingHoursSub: 'hours every week. What do you want to spend them on?',
    onboardingPresets: ['Deutsch', 'Yoga', 'Reading', 'Music', 'Coding'],
    onboardingCreateBtn: 'Create your first project',
    onboardingHaveCodeBtn: 'I already have a sync code',
    todaySummaryLine: (streak, avgStr) =>
      `${streak}-day streak · Daily avg ${avgStr}`,
    footer: '10,000 Hours Interactive Dashboard · Stored locally in your browser',
  },

  de: {
    locale: 'de-DE',
    pageTitle: '10.000 Stunden — Fortschritts-Dashboard',
    appTitle: '10.000 Stunden Fortschritts-Tracker',
    appSubtitle: 'Jeder hat 168 Stunden pro Woche – wofür nutzt du deine?',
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
    resetBtn: 'Daten zurücksetzen',
    dataMenuBtn: 'Daten',
    syncCodeBtn: 'Sync-Code (Kopieren / Einfügen)',
    viewTabs: {
      heatmap: 'Heatmap',
      charts: 'Diagramme',
      records: 'Protokoll',
    },
    syncModalTitle: 'Per Code synchronisieren',
    syncExportHeading: 'Sync-Code exportieren',
    syncExportDesc: 'Kopiere diesen kompakten Code, um Daten auf ein Handy oder anderes Gerät zu übertragen.',
    syncCopyBtn: 'Code kopieren',
    syncCopiedBtn: 'Kopiert!',
    syncLengthLabel: (chars) => `${chars} Zeichen`,
    syncImportHeading: 'Sync-Code importieren',
    syncImportDesc: 'Füge hier einen Sync-Code von einem anderen Gerät ein, um deine Daten wiederherzustellen.',
    syncPasteBtn: 'Einfügen',
    syncPlaceholder: '10KH1:-Code hier einfügen',
    syncApplyBtn: 'Daten wiederherstellen',
    syncSuccessToast: 'Daten erfolgreich per Sync-Code aktualisiert!',
    syncBadCodeToast: 'Ungültiger oder unvollständiger Sync-Code.',
    editProjectsBtn: 'Bearbeiten',
    dropHintPrefix: 'Tipp: Du kannst deine',
    dropHintStrong: 'per Drag & Drop',
    dropHintSuffix: 'hierher ziehen, um Daten zu importieren.',
    dropActiveText: 'JSON-Backup-Datei hier ablegen zum sofortigen Import',
    archivedTag: '(Archiviert)',
    rangeLabel: 'Zeitraum:',
    rangeOptions: {
      all: 'Gesamt',
      '7': '7 Tage',
      '14': '14 Tage',
      '30': '30 Tage',
      month: 'Letzter Monat',
    },
    timerLabel: 'Timer',
    timerFocusBtn: 'Fokus',
    timerFocusExitBtn: 'Beenden',
    timerFocusExitFull: 'Fokus beenden',
    timerFocusReadyPrompt: 'Bereit für eine Fokus-Einheit?',
    timerFocusRunningStatus: 'Fokussiert',
    timerFocusSaveOnStop: (mins) => `+${mins} Min. beim Stoppen speichern`,
    timerFocusMinSaveHint: 'Wird ab 5 Sek. gespeichert',
    timerFocusBreakSavedNote: (work) => `${work}-Min.-Einheit gespeichert`,
    timerFocusRemainingLine: (remStr) => `Tagesziel: noch ${remStr}`,
    timerFocusGoalDoneLine: 'Heutiges Tagesziel erreicht!',
    timerFocusSettingsBtn: 'Einstellungen',
    timerFocusStartBtn: 'Starten',
    timerFocusHeroRemaining: (remStr) => `Noch ${remStr} bis zum Tagesziel`,
    timerFocusShortcutHint: 'Drücke F für Fokus',
    timerFocusSpaceHint: 'Leertaste für Start / Stopp · Esc zum Beenden',
    timerInlineModeLink: 'Timer hier nutzen, ohne Fokus',
    timerBackToFocusCardLink: 'Zurück zur Fokus-Taste',
    timerModes: {
      countdown: 'Count Down',
      countup: 'Count Up',
      pomodoro: (work, brk) => `Pomodoro (${work}+${brk})`,
    },
    timerCountdownReady: (mins) => `${mins} Min. Tagesziel herunterzählen`,
    timerCountdownGoalBtn: 'Tagesziel',
    timerCountdownCustomReady: (durStr) =>
      `Eigener Countdown ${durStr} (Tagesziel unverändert)`,
    timerPomodoroReady: (work, brk) =>
      brk > 0 ? `${work} Min. Fokus + ${brk} Min. Pause` : `${work} Min. Fokus am Stück`,
    timerPomodoroWorkBadge: (work) => `Fokus ${work}m`,
    timerPomodoroBreakBadge: (brk) => `Pause ${brk}m`,
    timerPomodoroBreakHint: (work, brk) =>
      `${brk}-Min.-Pause läuft · ${work}-Min.-Einheit bereits gespeichert`,
    timerPomodoroWorkDoneToast: (mins, name, brk) =>
      `Einheit fertig! +${mins} Min. für "${name}" gespeichert. ${brk} Min. Pause.`,
    timerPomodoroWorkOnlyDoneToast: (mins, name) =>
      `Einheit abgeschlossen! +${mins} Min. für "${name}" gespeichert.`,
    timerPomodoroBreakDoneToast: 'Pause beendet — bereit für die nächste Einheit!',
    timerPomodoroWorkLabel: 'Fokus',
    timerPomodoroBreakLabel: 'Pause',
    timerCountdownDoneToast: (mins, name) =>
      `Countdown abgeschlossen! +${mins} Min. für "${name}" gespeichert.`,
    timerStopBreak: 'Pause beenden',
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
    projPreviewTitle: 'Geschätzter Zeitplan bei diesem Tempo',
    projPreviewFinish: (targetH, days, yrs, dateStr) =>
      `Ziel ${targetH} Std.: ~${days} Tage (~${yrs} Jahre · ca. ${dateStr})`,
    projPreviewRemaining: (targetH, days, yrs, dateStr) =>
      `Ziel ${targetH} Std.: noch ~${days} Tage (~${yrs} Jahre · ${dateStr})`,
    projPreviewMilestonesLabel: 'Geschätzte Meilensteine:',
    projPreviewMilestoneLabel: (hours) => `Erste ${hours} Std.`,
    projPreviewMilestoneEta: (days, dateStr) => `~${days} T. (${dateStr})`,
    projListTitle: 'Projekte',
    projEditTitle: 'Projekt bearbeiten',
    projDailyLabel: 'Täglich',
    projTotalLabel: 'Gesamtziel',
    projPreset30m: '30 Min.',
    projPreset1h: '1 Std.',
    projPreset2h: '2 Std.',
    projPresetOther: 'Andere',
    projSaveChangesBtn: 'Änderungen speichern',
    projDeleteLinkBtn: 'Projekt löschen...',
    projCardPerDay: (durStr) => `${durStr}/Tag`,
    projCardLogged: (loggedH, targetH) => `${loggedH}/${targetH} Std.`,
    projCardEtaShort: (mmYyyy) => `Ziel ${mmYyyy}`,
    projForecastYearsTitle: (yrs, dateStr) => `Noch ca. ${yrs} Jahre (${dateStr})`,
    projForecastLongTip: (altYrs) =>
      `Tipp für ein kürzeres Ziel: 1.000 Std. statt 10.000 Std. dauern etwa ${altYrs} Jahre.`,
    projBackToList: 'Zurück',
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
    bannerOnTrack: 'Auf Kurs',
    bannerCompleted: 'Erledigt',
    bannerRemainingLabel: 'Verbleibend',
    bannerNextMilestoneLabel: 'Nächster Meilenstein',
    bannerNextMilestoneSub: (targetH, remStr) => `${targetH} Std. (noch ${remStr})`,
    bannerTotalGoalLabel: 'Gesamtziel',
    bannerStartDateLabel: 'Startdatum',
    bannerCurrentStreakLabel: 'Aktuelle Serie',
    bannerDaysUnit: 'Tage',
    bannerForecastShort: (targetLabel, dateStr) =>
      `Voraussichtlich ${targetLabel} Std. erreicht am ${dateStr}`,
    shareBtn: 'Teilen',
    shareModalTitle: 'Ergebnis teilen',
    shareHeadline: (dur, projectName) => `${dur} für „${projectName}" erreicht`,
    shareSubMetrics: (mins, avgStr) => `${mins} Min. • Ø ${avgStr} / Tag`,
    shareDaysLabel: 'Aktive Tage',
    shareStreakLabel: 'Aktuelle Serie',
    shareNextLabel: 'Nächster Meilenstein',
    shareDownloadBtn: 'Bild speichern (PNG)',
    shareNativeBtn: 'Jetzt teilen',
    shareSavedToast: 'Ergebnisbild erstellt!',
    guideBtn: 'Anleitung',
    guideModalTitle: 'Bedienungsanleitung',
    guideGithubLabel: 'Open-Source-Code & vollständige Anleitung auf GitHub ansehen',
    guideChangelogTitle: '5. Versionshinweise',
    guideSections: [
      {
        title: '1. Auf dem Handy installieren (auch offline nutzbar)',
        items: [
          'iPhone / iPad (Safari): Teilen antippen → „Zum Home-Bildschirm“ → Hinzufügen.',
          'Android (Chrome): Menü (⋮) → „App installieren“ (oder Zum Startbildschirm hinzufügen).',
        ],
      },
      {
        title: '2. Erste Schritte',
        items: [
          'Beispieldaten löschen: Daten → Daten zurücksetzen wählen, um neu zu starten.',
          'Projekt anlegen: Auf „Bearbeiten“ klicken, um eigene Ziele und Tagesminuten festzulegen.',
          '3-Modus-Timer: Count Down (Rest-Tagesziel), Count Up und anpassbares Pomodoro (25+2, 45+5, 75+5, 75+0 oder eigene Minuten).',
          'Meilensteine & Teilen: Eigene Meilensteine hinzufügen und über „Teilen“ ein Ergebnisbild mit QR-Code speichern.',
        ],
      },
      {
        title: '3. Geräte synchronisieren (Sync-Code)',
        items: [
          'Auf dem Quellgerät: Daten → Sync-Code → „Code kopieren“ (10KH1:...).',
          'Auf dem Zielgerät: Daten → Sync-Code → „Einfügen“ → „Daten wiederherstellen“.',
        ],
      },
      {
        title: '4. JSON-Backup & Datenschutz',
        items: [
          'Über Daten → JSON exportieren / importieren (am PC auch per Drag & Drop möglich).',
          'Alle Daten werden lokal in deinem Browser (localStorage) gespeichert, um deine Privatsphäre und Datenkontrolle zu schützen. Erstelle regelmäßig ein Backup.',
        ],
      },
    ],
    editLogBtn: 'Zeit bearbeiten',
    addLogBtn: 'Nachtragen',
    editLogModalTitle: 'Erfasste Zeit bearbeiten',
    editLogDateLabel: 'Datum',
    editLogDurationLabel: 'Gesamtdauer an diesem Tag',
    editLogQuickAddLabel: 'Schnell +',
    editLogClearDayBtn: 'Auf 0 setzen',
    editLogSavedToast: (durStr, name, dt) => `"${name}" am ${dt} auf ${durStr} aktualisiert!`,
    editLogClearedToast: (name, dt) => `Erfasste Zeit für "${name}" am ${dt} gelöscht.`,
    todayGoalHeading: 'TAGESZIEL HEUTE',
    todayGoalRemaining: (remStr) => `Noch ${remStr}.`,
    todayGoalMet: (goalStr) => `Heutiges Ziel (${goalStr}) erreicht!`,
    todayLogged: (hours, mins) => `Abgeschlossen: ${hours} Std. ${mins} Min.`,
    todayGoalNote: 'Ziel pro aktivem Trainingstag',
    weeklySignalHeading: 'Wochensignal',
    weeklyBetter: 'Du hältst ein besseres Tempo als letzte Woche',
    weeklySteady: 'Dein Übungstempo bleibt stabil',
    weeklySlower: 'Diese Woche etwas ruhiger als letzte Woche',
    weeklyLast7: 'Letzte 7 Tage',
    weeklyPrev7: 'Vorwoche',
    weeklyChange: 'Veränderung',
    todayTipHeading: 'HEUTIGER TIPP',
    todayTipTwoTitle: 'In 2 kleine Einheiten teilen',
    todayTipTwoBody: (m1, m2) =>
      `Eine Einheit à ${m1} Min. und eine à ${m2} Min. reichen für das Tagesziel.`,
    todayTipOneTitle: 'Nur noch 1 kurze Einheit',
    todayTipOneBody: (rem) => `Noch ${rem} Minuten bis zum heutigen Tagesziel.`,
    todayTipDoneTitle: 'Stark! Tagesziel erreicht',
    todayTipDoneBody: 'Du hast dein Ziel heute geschafft — gönn dir Ruhe oder eine lockere Extra-Runde.',
    milestonesTitle: 'Motivierende Meilensteine',
    milestonesNext: (title, hours, remHours) =>
      `Nächster: ${title} (${hours} Std.) · noch ${remHours} Std.`,
    milestonesAllDone: 'Alle Meilensteine erreicht!',
    milestoneAddBtn: 'Meilenstein',
    milestoneNamePlaceholder: 'Name (z. B. B2-Zertifikat, Erste 100 Std...)',
    milestoneHoursPlaceholder: 'Stunden (z. B. 300)',
    milestoneSaveBtn: 'Speichern',
    milestoneAddedToast: (title) => `Meilenstein "${title}" hinzugefügt!`,
    milestoneDeletedToast: (title) => `Meilenstein "${title}" entfernt.`,
    defaultMilestones: [
      { targetHours: 50, title: 'Funke' },
      { targetHours: 100, title: 'Erwachen' },
      { targetHours: 300, title: 'Schwung' },
      { targetHours: 500, title: 'Geerdet' },
      { targetHours: 1000, title: 'Hingabe' },
      { targetHours: 2500, title: 'Aufstieg' },
      { targetHours: 5000, title: 'Meisterschaft' },
      { targetHours: 10000, title: '10K-Legende' },
    ],
    kpi1Title: 'Gesamtzeit',
    kpi1CompareSub: (arrow, pct, days) => `${arrow} ${pct} vs. ${days} T. zuvor`,
    kpiActiveDaysSub: (active, span) => `${active}/${span} aktive Tage`,
    kpi2Title: 'Tagesdurchschnitt',
    kpi2Val: (durStr) => durStr,
    kpi2ActiveAvgSub: (durStr) => `${durStr} an aktiven Tagen`,
    kpi3Title: 'Tagesziel-Quote',
    kpi3Val: (met, span, pct) => `${met}/${span} Tage (${pct}%)`,
    kpi3Sub: (near) => `Knapp (70–99%): ${near} Tage`,
    kpi4Title: 'Serie & Rekordtag',
    kpi4Val: (cur, max) => `${cur} Tage (Max: ${max})`,
    kpi4Best: (dur, dt) => `Rekord: ${dur} (${dt})`,
    kpiStreakTitle: 'Aktuelle Serie',
    kpiStreakVal: (cur) => `${cur} Tage`,
    kpiStreakSub: (max) => `Längste: ${max} Tage`,
    kpiStreakRecordSub: 'Persönlicher Rekord 🔥',
    kpiRecordTitle: 'Tagesrekord',
    kpiRecordSub: (dt) => `Erreicht am ${dt}`,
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
    heatmapMonthLabel: (month, year) =>
      new Date(year, month - 1, 1).toLocaleDateString('de-DE', {
        month: 'short',
        year: 'numeric',
      }),
    heatmapYearLabel: (year) => `Jahr ${year}`,
    heatmapGoalSummary: (goalStr, met, total) =>
      `Ziel: ${goalStr}/Tag · ${met}/${total} Tage erreicht`,
    heatmapTodayRemind: 'Heute · noch keine Zeit erfasst',
    heatmapTapHint: 'Tippe oder fahre über ein Feld für Tagesdetails',
    heatmapSub: 'Fahre mit der Maus über ein Feld für Tagesdetails & Ziel-%',
    heatmapLess: 'Wenig',
    heatmapMore: 'Ziel erreicht',
    heatmapTooltip: (dt, dur, pct) => `${dt}: ${dur} (${pct}% vom Ziel)`,
    tableTitle: 'Tägliches Aktivitätsprotokoll',
    tableSub: 'Alle erfassten Tage im ausgewählten Zeitraum',
    searchPlaceholder: 'Datum suchen (z. B. 2026-11)...',
    tableFilters: {
      all: 'Alle Status',
      met: 'Über Ø (>=100%)',
      near: 'Nahe Ø (70% - 99%)',
      low: 'Unter Ø (<70%)',
    },
    thDate: 'Datum',
    thDay: 'Tag',
    thDuration: 'Dauer',
    thProgress: 'Vs. Tages-Ø',
    thProgressWithAvg: (avgStr) => `Vs. Tages-Ø (${avgStr})`,
    thStatus: 'Status',
    tableEmpty: 'Keine passenden Einträge gefunden.',
    statusBadge: {
      rest: 'Ruhetag',
      met: 'Über Ø',
      near: 'Nahe Ø',
      low: 'Unter Ø',
    },
    toastImportOk: (name) => `Erfolgreich aktualisiert aus "${name}"!`,
    toastBadFormat: 'Ungültige JSON-Datei: Kein 10000hours-Backup!',
    toastParseErr: (msg) => `Fehler beim Lesen der JSON-Datei: ${msg}`,
    toastReset: 'Alle Daten gelöscht. Bereit für einen Neustart!',
    confirmResetAll:
      'Alle aktuellen Projekte und Einträge wirklich löschen? Erstelle vorher bei Bedarf ein JSON-Backup oder einen Sync-Code.',
    navTabs: { today: 'Heute', journey: 'Reise', analytics: 'Analyse' },
    journeyTitle: 'Reise',
    analyticsTitle: 'Analyse',
    journeyGridCaption: (startDate, isRolling100) =>
      isRolling100 ? 'Letzte 100 Tage · 1 Feld = 1 Tag' : `1 Feld = 1 Tag · Start ${startDate}`,
    journeyPctSummary: (pct, targetH) => `${pct}% von ${targetH} Stunden`,
    milestoneReachedLabel: 'Erreicht',
    milestoneLeftLabel: (hrs) => `Noch ${hrs} Std.`,
    onboardingHoursSub: 'Stunden pro Woche. Wofür möchtest du sie nutzen?',
    onboardingPresets: ['Deutsch', 'Yoga', 'Lesen', 'Musik', 'Programmieren'],
    onboardingCreateBtn: 'Erstes Projekt erstellen',
    onboardingHaveCodeBtn: 'Ich habe bereits einen Sync-Code',
    todaySummaryLine: (streak, avgStr) =>
      `${streak} Tage Serie · Ø pro Tag ${avgStr}`,
    footer: '10.000 Stunden Interaktives Dashboard · Lokal in deinem Browser gespeichert',
  },
};
