# Tài liệu Mô tả Sản phẩm & Kiến trúc UI/UX — App **10k Uhr (10,000 Hours)**

> Phiên bản tài liệu cập nhật theo bản **`version 20261216-4c8e12a`**. Tài liệu mô tả đầy đủ triết lý, hệ thống thiết kế, kiến trúc 3 tab, các thành phần giao diện và luồng người dùng hiện tại trên mã nguồn để phục vụ bảo trì và các vòng tối ưu tiếp theo.

---

## 1. Tổng quan sản phẩm (Product Overview)

- **Tên ứng dụng:** 10k Uhr / Theo dõi tiến độ 10,000 Giờ (`10,000 Hours — Progress Dashboard`)
- **Phiên bản hiện tại:** `version 20261216-4c8e12a` (quy ước `yyyymmdd-<short-hash>`, định nghĩa tập trung tại `src/version.ts`)
- **URL live:** `https://10k-hours.ai.studio/`
- **Repository:** `https://github.com/quanhuan-hddy/10000-hours`
- **Thông điệp cốt lõi (Tagline):**
  - **VIE:** *"Mỗi người đều có 168 giờ mỗi tuần, bạn dùng vào việc gì?"*
  - **ENG:** *"Everyone gets 168 hours a week — how do you spend yours?"*
  - **DEU:** *"Jeder hat 168 Stunden pro Woche – wofür nutzt du deine?"*
- **Đối tượng người dùng chính:**
  - Người tự học kỹ năng dài hạn (ngoại ngữ như tiếng Đức / Deutsch, nhạc cụ, đọc sách, lập trình...).
  - Giáo viên / người tập luyện hằng ngày (ví dụ: giáo viên dạy Yoga 75 phút/lớp, người tập Yoga mỗi ngày).
  - Phần lớn là **người dùng phổ thông (non-tech)** dùng hằng ngày trên nhiều thiết bị: **iPhone/iPad (iOS Safari PWA)**, **Android (Chrome PWA)**, **macOS (Safari/Chrome)** và **Windows (Chrome)**.
- **Triết lý sản phẩm:**
  1. **Gọn nhẹ & Tối giản (Focus-first):** Mở app lên là thấy ngay nút tròn **Focus** trung tâm để bước vào phiên tập trung chỉ với 1 chạm (hoặc phím `F`), không bị phân tán bởi quá nhiều biểu đồ ngay ở màn hình đầu.
  2. **Không cần tài khoản (Privacy-first):** Toàn bộ dữ liệu lưu cục bộ trên trình duyệt (`localStorage`), đồng bộ qua mã nén `Sync Code` hoặc file `.json`.
  3. **Offline-first PWA:** Dùng mượt mà ngay cả khi bật chế độ máy bay để tập trung học/luyện tập.
  4. **Đồng hành tạo động lực:** Kết hợp bộ đếm giờ linh hoạt với mục tiêu ngày, lưới 100 ô hành trình 10.000 giờ, cột mốc truyền cảm hứng, gợi ý chia phiên nhỏ và thẻ ảnh chia sẻ thành tích kèm QR code.

---

## 2. Nền tảng kỹ thuật & Ràng buộc thiết kế (Tech Stack & Constraints)

- **Frontend Stack:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Chart.js + Lucide React Icons (`lucide-react`) + `qrcode` (tạo QR offline).
- **PWA & Offline:** Có `public/manifest.webmanifest`, Service Worker (`public/sw.js`), icon PNG 192×192, 512×512 và `apple-touch-icon.png` (180×180). Chế độ hiển thị `standalone`.
- **Đa ngôn ngữ (3 ngôn ngữ):** `VIE`, `ENG`, `DEU`.
  - *Lưu ý thiết kế:* Tiếng Đức (`DEU`) thường dài hơn tiếng Việt/Anh khoảng **20–30%** (ví dụ: *Tagesziel-Erfüllung*, *Einstellungen*, *Daten zurücksetzen*). Các nút, tab, badge và bảng đều hỗ trợ xuống dòng hoặc card view trên mobile để không vỡ khung.
- **Đơn vị hiển thị:** Thống nhất hiển thị theo **giờ** ở biểu đồ và các chỉ số tổng, kết hợp `Xg Yp` (giờ + phút) cho các khoảng ngắn trong ngày.
- **Responsive & Safe Area:**
  - **Mobile (`< 768px`, `360px – 430px`):** Sticky header gọn nhẹ + **Bottom Navigation Bar cố định ở đáy** gồm 3 tab (`Hôm nay` · `Hành trình` · `Phân tích`), tôn trọng `env(safe-area-inset-top)` và `env(safe-area-inset-bottom)` cho iOS PWA.
  - **Tablet & Desktop (`>= 768px`, breakpoint `md`):** **Left Sidebar cố định (`md:w-56 lg:w-60`)** chứa logo `10K`, tagline 168 giờ/tuần hiển thị trọn vẹn (không cắt chữ `...`), 3 tab điều hướng, bộ chuyển ngôn ngữ, nút Hướng dẫn (`?`), menu `Dữ liệu` và dòng `version ...` mờ ở đáy sidebar.

---

## 3. Hệ thống thiết kế (Design System)

### Bảng màu (Color Palette)
- **Nền trang (Canvas):** `#f8fafc` (`slate-50`)
- **Nền thẻ (Card Surface):** `#ffffff` (`white`) với viền `#e2e8f0` (`slate-200`), bo góc đồng nhất `rounded-2xl` (`16px`) cho thẻ chính và `rounded-xl` (`12px`) cho phần tử con / modal.
- **Bề mặt tối nổi bật (Dark Surfaces):**
  - **Focus Hero CTA & Focus Mode toàn màn hình:** `#0b1120` (tạo tương phản mạnh làm điểm nhấn chính trên màn hình `Hôm nay` và không gian tập trung toàn màn hình).
  - **Master Progress Banner (Lưới 100 ô) & Share Card:** `#0f172a` (`slate-900`) với viền `#1e293b` (`slate-800`).
- **Màu ngữ nghĩa (Semantic Accents):**
  - `emerald-600 / emerald-500` (`#10b981`): Vòng tròn tiến độ mục tiêu hôm nay quanh nút Focus, các ô đã hoàn thành trên lưới 100 ô, nút `Start / Bắt đầu`, trạng thái tích cực.
  - `blue-600 / blue-700`: Cột mốc tiếp theo trong `Hành trình`, hành động phụ trợ nổi bật, mức gần trung bình.
  - `amber-500 / amber-700`: Gợi ý hôm nay (`GỢI Ý HÔM NAY`), ngọn lửa chuỗi ngày, pha nghỉ Pomodoro, mức dưới trung bình.
  - `red-600 / red-700`: Dừng & Lưu bộ đếm (`Stop & Lưu`), xóa dữ liệu (`Reset Data` / `Xóa project...`).
- **Màu nhận diện từng Project (10 màu riêng biệt trong `src/utils/projectAccents.ts`):**
  - Vạch màu dọc `w-1` sát mép trái thẻ project theo thứ tự 10 màu (`blue` → `emerald` → `amber` → `red` → `violet` → `cyan` → `pink` → `indigo` → `teal` → `orange`).
  - **Tương phản Active vs. Idle rõ ràng:** Thẻ đang chọn có nền tint nhẹ (`bg-{color}-50`), viền đậm (`border-{color}-500`), `ring-1`, vạch trái `opacity-100`; thẻ chưa chọn dịu xuống (`bg-slate-50/90 text-slate-500`, vạch trái `opacity-45`) để nhận diện tức thì project đang bấm giờ.

### Kiểu chữ (Typography)
- **Chữ giao diện (`--font-sans`):** `Plus Jakarta Sans`
- **Số liệu & đồng hồ (`--font-mono`):** `IBM Plex Mono` luôn bật `.tabular-nums` để số chạy không bị giật khung.

---

## 4. Kiến trúc 3 Tab & Chi tiết các thành phần (Information Architecture)

### A. Shell điều hướng & Onboarding Empty State (`src/App.tsx`)
1. **Onboarding Empty State (`168` Screen — khi chưa có Project nào):**
   - Hiển thị con số lớn **`168`** kèm thông điệp *"giờ mỗi tuần. Bạn muốn dành chúng cho việc gì?"*.
   - Hàng preset chọn nhanh 1 chạm (*Tiếng Đức*, *Yoga*, *Đọc sách*, *Nhạc cụ*, *Lập trình*) giúp mở thẳng form tạo Project đã điền sẵn tên.
   - Nút CTA chính **"Tạo project đầu tiên"** + liên kết phụ **"Tôi đã có mã đồng bộ"** (mở `SyncCodeModal`).
2. **Desktop Left Sidebar (`>= 768px`) & Mobile Shell (`< 768px`):**
   - **Sidebar trái (Desktop):** Logo `10K · 10k Uhr` + tagline 168 giờ/tuần hiển thị đầy đủ nhiều dòng → 3 tab điều hướng (`Hôm nay`, `Hành trình`, `Phân tích`) → Cụm công cụ đáy (`VIE | ENG | DEU`, nút `?` Hướng dẫn, menu dropdown `Dữ liệu` mở lên trên) → dòng `version 20261216-4c8e12a` chữ nhỏ mờ (`text-[10px] text-slate-400`).
   - **Mobile Top Header & Fixed Bottom Nav:** Header dính trên cùng có logo, `VIE | ENG | DEU`, nút `?` và menu `Dữ liệu`; đáy màn hình cố định thanh 3 tab `Hôm nay | Hành trình | Phân tích` thuận tiện bấm một tay.
3. **Thanh chọn Project 1 chạm (Project Quick-Selector Strip):**
   - Nằm ngay đầu vùng nội dung ở cả 3 tab (trừ màn hình Focus toàn màn hình).
   - Hiển thị toàn bộ các Project dạng pill có vạch màu trái, tên, tổng giờ đã tích lũy, chấm đỏ nhấp nháy nếu project đó đang chạy đồng hồ, và nút **Chỉnh sửa**.

---

### B. Tab 1 — `Hôm nay` (Focus & Tracking)
Bố cục 2 cột trên Desktop (`lg:grid-cols-12`, trái 7 cột ~60% · phải 5 cột ~40%), xếp dọc gọn trên Mobile:

1. **Cột trái — Khối Bộ đếm giờ & Nút tròn `Focus` trung tâm (`LiveTimerBar.tsx`):**
   - **Mặc định (Focus Hero View):**
     - **Hàng trên:** Bộ chuyển 3 chế độ dạng pill gọn (**`Count Down`** mặc định · **`Count Up`** · **`Pomodoro (75+0)`**) + nút icon `SlidersHorizontal` mở/đóng bảng tùy chỉnh nhanh (`Mục tiêu hôm nay`, `+15p/+30p/+60p`, `Giờ/Phút` hoặc preset `25+2`, `45+5`, `75+5`, `75+0`).
     - **Tâm điểm giữa thẻ — Nút tròn `Focus` (`#0b1120`):**
       - Đường kính `208px` (mobile) / `240px` (desktop), viền ngoài là **vòng SVG `% hoàn thành mục tiêu hôm nay`** (xanh ngọc `#10b981` trên nền xám nhạt).
       - Bên trong hiển thị chữ **`Focus`** trắng lớn + đồng hồ mục tiêu/phiên hiện tại màu xanh ngọc.
       - Bấm vào vòng tròn (hoặc nhấn phím **`F`** trên desktop) sẽ mở ngay **màn Focus toàn màn hình ở trạng thái chờ sẵn sàng** (không tự chạy giờ).
     - **Phía dưới nút tròn:** Dòng còn thiếu hôm nay (*"Còn ... cho mục tiêu hôm nay"*), gợi ý desktop (`Nhấn phím F để vào Focus`), thông báo vừa lưu giờ (`timerNotice` nếu có), và liên kết phụ **"Đếm giờ tại đây, không vào Focus"**.
   - **Chế độ Đếm giờ trực tiếp (Inline Mode — khi bấm *"Đếm giờ tại đây"* hoặc khi đồng hồ đang chạy ngoài Focus):**
     - Giữ card sáng hiển thị trực tiếp đồng hồ `HH:MM:SS`, nút **`Focus`** nổi bật (`bg-slate-900`), nút **Start / Stop & Lưu / Hủy**, thông báo lưu ngay gần nút Stop, và liên kết *"Thu gọn về nút Focus"* khi đang dừng.
   - **Chế độ `Focus` toàn màn hình (`#0b1120`):**
     - **Trên cùng:** `BỘ ĐẾM GIỜ` + tên project bên trái; nút **`Thoát focus`** (`Esc`) bên phải.
     - **Chính giữa — SVG Circular Timer Dial Ring:** Vòng tròn chấm đứt mảnh bao quanh đồng hồ lớn; khi chạy, cung tròn xanh ngọc (hoặc vàng khi nghỉ Pomodoro) cùng chấm sáng ở đầu cung chạy theo `%` tiến độ.
     - **Phía dưới:** Nút **`Bắt đầu` / `Stop & Lưu`** cỡ lớn (hỗ trợ phím **`Space`** trên desktop để bắt đầu/dừng nhanh) + nút **`Hủy`** khi đang chạy, dòng gợi ý phím tắt (`Nhấn Space để bắt đầu / dừng · Esc để thoát`), và nút **`Thiết lập`** mở drawer đổi chế độ / tùy chỉnh giờ ngay trong không gian tối.

2. **Cột phải — Mục tiêu hôm nay, Gợi ý & Tín hiệu tuần:**
   - **Card `MỤC TIÊU HÔM NAY` + `GỢI Ý HÔM NAY` (gộp gọn 1 thẻ):**
     - Vòng tròn SVG `%` mục tiêu ngày, số phút còn lại hôm nay, dòng `Đã hoàn tất: X giờ Y phút.`, và hộp gợi ý vàng nhạt (`amber-50/70`) gợi ý chia 2 phiên hoặc 1 phiên ngắn.
   - **Card `Tín hiệu tuần này`:**
     - Trên Desktop hiển thị card so sánh **7 ngày gần nhất** vs **Tuần trước** & **% Thay đổi**.
     - Trên Mobile tinh gọn thành **1 dòng tóm tắt** ngay dưới khối Focus (`Chuỗi X ngày · 7 ngày qua ... (+Y%)`) để tiết kiệm chiều cao màn hình.

---

### C. Tab 2 — `Hành trình` (Master Progress & Milestones)
Bố cục 2 cột trên Desktop (`lg:grid-cols-12`, trái 7 cột · phải 5 cột):

1. **Lưới 100 Ngày Focus & Streak (`MasterProgressBanner.tsx`, nền tối `slate-900`):**
   - Số giờ tích lũy cỡ lớn (`tabular-nums`), `%` mục tiêu tổng (`10.000 giờ`), dòng dự báo ngày hoàn thành, và nút **`Chia sẻ`** mở `ShareCardModal`.
   - **Lưới `20 × 5 = 100 ô vuông` (100-Day Focus Heatmap):** **Mỗi ô là 1 ngày** (tăng dần từ ngày bắt đầu nếu `<= 100` ngày, hoặc cuộn 100 ngày gần nhất nếu `> 100` ngày). Tô 5 mức sắc độ xanh ngọc trên nền tối (`slate-800` → `emerald-900` → `emerald-700` → `emerald-500` → `emerald-300`) theo `%` hoàn thành mục tiêu ngày; ngày hôm nay có viền trắng mảnh; hỗ trợ rê chuột (desktop) và chạm từng ô (iOS/Android) để xem chi tiết ngày đó.
   - Dòng đáy: Chú thích *Mỗi ô là 1 ngày* (hoặc chi tiết ngày đang chọn) + dải màu chú giải *Ít → Đạt/Vượt mục tiêu* + badge ngọn lửa chuỗi hiện tại.
2. **Danh sách Cột mốc cảm hứng (`MilestonesSection.tsx`):**
   - Chuyển từ timeline cuộn ngang sang **danh sách dọc dễ chạm**, tự động highlight thẻ cột mốc kế tiếp với thanh tiến độ nhỏ.
   - Nút xóa `×` luôn hiển thị (không giấu bằng `hover`), form **`+ Thêm cột mốc`** inline ngay trong thẻ.
   - Giữ nguyên bộ 8 cột mốc mặc định theo 3 ngôn ngữ (`vi`: *Khởi động → Sifuuu*, `en`: *Spark → 10K Legend*, `de`: *Funke → 10K-Legende*).

---

### D. Tab 3 — `Phân tích` (Analytics & Logs)
- **Header + Bộ lọc nút bấm 1 chạm:** **`7 ngày` · `30 ngày` · `Toàn bộ`**.
- **4 Thẻ KPI (Lưới `2×2` mobile, `4 cột` desktop — mỗi thẻ 1 dòng phụ gọn):**
  1. `Tổng thời gian` (so sánh `↑/↓ %` so với kỳ trước khi lọc `7/30 ngày`, hoặc `X/Y ngày hoạt động` khi xem `Toàn bộ`)
  2. `Trung bình / ngày` (`Xg Yp`, dòng phụ `Ngày hoạt động: ...` hoặc `X/Y ngày hoạt động`)
  3. `Chuỗi luyện tập` (`X ngày`, dòng phụ `Kỷ lục từ trước đến nay 🔥` hoặc `Dài nhất: Y ngày`)
  4. `Kỷ lục ngày` (`Xg Yp`, dòng phụ ngày tháng dạng `9 thg 12, 2026` / `Dec 9, 2026`)
- **3 Sub-tabs (`Heatmap` | `Biểu đồ` | `Nhật ký`):**
  1. **`ActivityHeatmap.tsx`:** Thang màu **4 mức** tương phản rõ (`0p`, `<50%`, `50–99%`, `>=100%`) kèm dòng `Mục tiêu: ... · đạt X/Y ngày`. Khi chọn `7 ngày` / `30 ngày` hiển thị **Lịch 7 cột (`T2 → CN`)** có ngày + thời lượng trong ô, ô đầu tiên ghi `d/m`, **Hôm nay** chưa ghi giờ hiện viền nét đứt, thanh phía trên hiện chi tiết ngày đang chọn & khoảng ngày. Khi chọn `Toàn bộ` hiển thị **Ma trận 12 tháng × 31 ngày theo năm** (tự chuyển năm mới khi có dữ liệu + nút `<` `>`).
  2. **`ChartsSection.tsx`:** Biểu đồ cột hằng ngày + TB trượt 7 ngày + đường mục tiêu ngày (có checkbox *Hiện cả ngày nghỉ*), đường tích lũy tổng giờ, và biểu đồ theo **Thứ / Tuần / Tháng** (đơn vị giờ).
  3. **`RecordsTable.tsx`:** Có nút `+ Ghi bổ sung` và icon bút chì sửa giờ từng ngày (`EditDailyLogModal.tsx`). Trên Mobile (`< sm`) tự chuyển sang **danh sách card dọc không cần cuộn ngang**; trên Desktop giữ bảng 5 cột đầy đủ.

---

### E. Các Modal chức năng (4 Modals)
1. **`EditProjectsModal.tsx` (Quản lý Project dạng Master-Detail / Bottom Sheet):**
   - **Desktop (`>= md`):** Modal 2 cột (trái là danh sách project với vạch màu trái, tiến độ giờ và tháng đích; phải là form thêm/sửa chi tiết). Khi đang mở form thêm mới (`selectedId === 'new'`), nút `+ Thêm Project mới` ở cột trái được ẩn trên desktop để tránh trùng lặp với nút `Thêm Project`.
   - **Mobile (`< md`):** Bottom Sheet 2 bước (Danh sách Project → Chạm chọn để vào form chỉnh sửa có nút quay lại *Danh sách*).
   - **Form tối ưu nhập liệu:** Chọn nhanh preset **Mỗi ngày** (`30 phút` | `1 giờ` | `2 giờ` | `Khác`) và **Tổng mục tiêu** (`100 giờ` | `1.000 giờ` | `10.000 giờ` | `Khác`) kèm hậu tố đơn vị đặt trong ô input.
   - **Dự báo rõ ràng & trung tính:** Hiển thị đúng mục tiêu đã chọn (`Mục tiêu 10.000 giờ: ~X ngày (~Y năm · dự kiến ...)`), không chèn gợi ý đổi mục tiêu để người dùng tự quyết định, kèm xem trước 4 cột mốc dự kiến (`50 giờ đầu tiên...`).
   - Nút **`Xóa project...`** thu gọn thành liên kết đỏ an toàn ở đáy form (có xác nhận 2 bước).
2. **`SyncCodeModal.tsx`:** Nén JSON bằng `gzip` + Base64url (`10KH1:...`) để Copy/Paste giữa các thiết bị.
3. **`ShareCardModal.tsx`:** Tạo ảnh PNG `1080×1080` nền tối gồm logo `10K`, ngày, tên project, tổng giờ, dòng phụ, thanh `%`, 3 chỉ số đáy, link `10k-hours.ai.studio` + **QR code quét trực tiếp**. Hỗ trợ tải PNG, Web Share API và nhấn giữ ảnh trên iOS PWA.
4. **`UserGuideModal.tsx`:** Hướng dẫn cài PWA iOS/Android, bắt đầu dùng, Sync Code, JSON backup, **mục 5 `Lịch sử cập nhật` lấy từ `src/version.ts`**, link GitHub, và hiển thị `version ...` ở chân modal.

---

## 5. Các luồng sử dụng chính (Core User Journeys)

1. **Người mới lần đầu mở app:** Xem dữ liệu mẫu hoặc `Reset Data` để gặp màn hình **`168`** → Bấm preset chủ đề hoặc **"Tạo project đầu tiên"** → Chọn mục tiêu ngày & tổng mục tiêu bằng preset → Lưu & quay lại tab `Hôm nay`.
2. **Phiên tập trung hằng ngày (Offline / Online):** Mở PWA → Chạm chọn Project trên thanh màu → Nhìn nút tròn **`Focus`** (hoặc đổi nhanh `Count Down` / `Pomodoro 75+0`) → Chạm **`Focus`** (hoặc nhấn `F`) để vào không gian tối ở trạng thái chờ → Chạm **`Bắt đầu`** (hoặc nhấn `Space`) → Hết giờ tự chuông + lưu phút + cập nhật vòng `%` hôm nay.
3. **Theo dõi tiến độ & Chia sẻ:** Chuyển sang tab **`Hành trình`** xem lưới 100 ô & cột mốc kế tiếp → Bấm **`Chia sẻ`** lưu ảnh PNG kèm QR code.
4. **Kiểm tra phiên bản & Đồng bộ đa thiết bị:** Kiểm tra số `version` ở đáy Sidebar (Desktop) hoặc chân modal **Hướng dẫn (`?`)**; dùng `Dữ liệu → Mã đồng bộ` để đồng bộ nhanh giữa iOS, Android, macOS và Windows.

---

## 6. Ghi chú hoàn thiện & Quy ước bảo trì (`version 20261216-4c8e12a`)

- **Quy ước phiên bản (`src/version.ts`):**
  - Định dạng chuẩn: `version yyyymmdd-<mã>` (ví dụ `version 20261216-4c8e12a`).
  - Mỗi bản cập nhật cần cập nhật `APP_VERSION` và thêm 1 mục mô tả ngắn gọn (đủ 3 ngôn ngữ `vi`, `en`, `de`) vào đầu mảng `APP_CHANGELOG` để tự động đồng bộ giữa Sidebar Desktop và mục *Lịch sử cập nhật* trong `UserGuideModal`.
- **Tính nhất quán đa ngôn ngữ:** Mọi thay đổi UI cần đối chiếu hiển thị bằng cả `VIE`, `ENG` và đặc biệt là `DEU` trên viewport mobile `360px` và desktop `1280px`.
