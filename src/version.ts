import type { Language } from './types/dashboard';

export const APP_VERSION = '20261213-c7e4b19';

export interface ChangelogEntry {
  version: string;
  summary: Record<Language, string>;
}

export const APP_CHANGELOG: ChangelogEntry[] = [
  {
    version: APP_VERSION,
    summary: {
      vi: 'Đổi lưới 100 ô trong tab Hành trình sang lưới 100 ngày theo mức độ tập trung (Streak & Focus Heatmap), hỗ trợ rê/chạm xem chi tiết từng ngày.',
      en: 'Converted the 100-cell grid in Journey to a 100-day Streak & Focus Intensity Heatmap with hover/tap daily inspection.',
      de: 'Das 100-Felder-Raster im Tab Reise auf eine 100-Tage-Fokus- & Serien-Heatmap mit Tipp-/Hover-Detailansicht umgestellt.',
    },
  },
  {
    version: '20261213-a3f9c2e',
    summary: {
      vi: 'Nâng cấp toàn diện UI/UX: bố cục 3 tab (Hôm nay · Hành trình · Phân tích), nút tròn Focus trung tâm kèm phím tắt F/Space, lưới 100 ô 10.000 giờ, quản lý Project dạng 2 cột / bottom sheet, tối ưu cảm ứng iOS & Android.',
      en: 'Major UI/UX upgrade: 3-tab layout (Today · Journey · Analytics), circular Focus hero CTA with F/Space shortcuts, 100-cell 10,000h journey grid, 2-column / bottom-sheet Project Manager, and touch-friendly iOS & Android ergonomics.',
      de: 'Umfassendes UI/UX-Upgrade: 3-Tab-Layout (Heute · Reise · Analyse), runder Fokus-Button mit F-/Leertasten-Kurzbefehlen, 100-Felder-10.000-Std.-Raster, 2-Spalten-/Bottom-Sheet-Projektverwaltung und optimierte Touch-Bedienung für iOS & Android.',
    },
  },
  {
    version: '20261212-b5cf74a',
    summary: {
      vi: 'Thêm chế độ Focus toàn màn hình tối, tùy chỉnh giờ Count Down và dự báo tiến độ trực tiếp khi tạo/sửa Project.',
      en: 'Added dark full-screen Focus mode, customizable Count Down duration, and live forecast preview when creating/editing Projects.',
      de: 'Vollbild-Fokusmodus, anpassbarer Count Down und Live-Fortschrittsprognose beim Erstellen/Bearbeiten von Projekten hinzugefügt.',
    },
  },
];
