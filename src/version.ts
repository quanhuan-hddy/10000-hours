import type { Language } from './types/dashboard';

export const APP_VERSION = '20261225-8f3c2d1';

export interface ChangelogEntry {
  version: string;
  summary: Record<Language, string>;
}

export const APP_CHANGELOG: ChangelogEntry[] = [
  {
    version: APP_VERSION,
    summary: {
      vi: 'Tối ưu UI/UX vòng tròn Focus khi đang đếm giờ: ẩn dòng mục tiêu hôm nay đứng yên, tách trạng thái "Đang tập trung" (hoặc badge Pomodoro) lên trên và dòng "Sẽ lưu +X phút khi bấm Stop" xuống dưới cho cân đối.',
      en: 'Refined Focus Mode timer dial while running: hid the static daily goal remaining line, moved concise status ("Focusing" or Pomodoro badge) above the clock, and placed the live save hint below.',
      de: 'Fokus-Timer-Zifferblatt im laufenden Betrieb optimiert: statische Tagesziel-Zeile ausgeblendet, kurzen Status ("Fokussiert" bzw. Pomodoro-Badge) über die Uhr und Speicherhinweis darunter gesetzt.',
    },
  },
  {
    version: '20261216-4c8e12a',
    summary: {
      vi: 'Nâng cấp tab Phân tích (bộ lọc 7 ngày / 30 ngày / Toàn bộ, Heatmap lịch tháng & năm 4 mức màu rõ nét, 4 thẻ KPI 1 dòng gọn), đồng bộ đơn vị Xg Yp trên thẻ Chia sẻ và sửa tràn khung Bộ đếm giờ.',
      en: 'Upgraded Analytics tab (7d / 30d / All time pills, 4-level calendar & year Heatmap, concise 1-line KPI cards), unified Xh Ym formatting on Share Card, and fixed Timer header layout.',
      de: 'Analyse-Tab verbessert (7T-/30T-/Gesamt-Buttons, 4-Stufen-Kalender- & Jahres-Heatmap, kompakte 1-Zeilen-KPIs), einheitliches XStd.-YMin.-Format auf der Teilen-Karte und Timer-Layout korrigiert.',
    },
  },
  {
    version: '20261215-7e2b91c',
    summary: {
      vi: 'Thêm tính năng Sửa giờ / Ghi bổ sung ngày làm việc khi quên bấm đồng hồ, và đồng bộ hiển thị thời lượng theo dạng Xg Yp.',
      en: 'Added Edit / Log Time by date when forgetting to start the timer, and unified duration formatting to Xh Ym.',
      de: 'Nachträgliches Bearbeiten/Erfassen von Tageszeiten ergänzt und Zeitangaben einheitlich auf XStd. YMin. umgestellt.',
    },
  },
  {
    version: '20261213-f1d8e54',
    summary: {
      vi: 'Nâng cấp toàn diện UI/UX: bố cục 3 tab (Hôm nay · Hành trình · Phân tích), nút tròn Focus trung tâm kèm phím tắt F/Space, lưới 100 ngày tập trung, quản lý Project dạng 2 cột / bottom sheet với 10 màu riêng biệt, tối ưu cảm ứng iOS & Android.',
      en: 'Major UI/UX upgrade: 3-tab layout (Today · Journey · Analytics), circular Focus hero CTA with F/Space shortcuts, 100-day focus grid, 2-column / bottom-sheet Project Manager with 10 distinct colors, and touch-friendly iOS & Android ergonomics.',
      de: 'Umfassendes UI/UX-Upgrade: 3-Tab-Layout (Heute · Reise · Analyse), runder Fokus-Button mit F-/Leertasten-Kurzbefehlen, 100-Tage-Fokusraster, 2-Spalten-/Bottom-Sheet-Projektverwaltung mit 10 Farben und optimierte Touch-Bedienung für iOS & Android.',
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
