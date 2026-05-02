export interface TourStep {
  /** data-tour attribute value on the target element; null = center-screen */
  target: string | null
  title: string
  description: string
  placement: 'top' | 'bottom' | 'left' | 'right' | 'center'
  /** Navigate to this app step before showing the tooltip */
  appStep?: 1 | 2 | 3 | 4
}

export const TOUR_STEPS: TourStep[] = [
  {
    target: null,
    title: 'Chào mừng đến với ChromaSys Pro! 🎨',
    description:
      'Hãy cùng khám phá quy trình tạo hệ màu chuyên nghiệp. Tour này sẽ dẫn bạn qua 4 bước để xây dựng bảng màu đạt chuẩn thiết kế — từ chọn màu gốc đến xuất file dùng thực tế.',
    placement: 'center',
  },
  {
    target: 'step-nav',
    title: 'Quy trình 4 bước',
    description:
      'Toàn bộ workflow nằm ở thanh điều hướng này: Expand (mở rộng màu) → Harmonize (kiểm tra hòa sắc) → Accessibility (độ tương phản) → Roles (gán vai trò token). Click bất kỳ bước nào để nhảy tới.',
    placement: 'bottom',
    appStep: 1,
  },
  {
    target: 'base-colors',
    title: 'Màu gốc (Base Colors)',
    description:
      'Chọn 1–3 màu gốc bằng cách click vào ô màu để mở color picker. ChromaSys Pro sẽ tự động mở rộng thành bộ 8–14 màu hoàn chỉnh dựa trên quy tắc hòa sắc bạn chọn.',
    placement: 'right',
    appStep: 1,
  },
  {
    target: 'harmony-rule',
    title: 'Quy tắc hòa sắc',
    description:
      'Chọn cách các màu liên kết nhau trên bánh xe màu: Analogous (±30°), Complementary (180°), Triadic (120°/240°), Split Complementary (150°/210°), hoặc Custom để tự chọn.',
    placement: 'bottom',
    appStep: 1,
  },
  {
    target: 'generate-btn',
    title: 'Tạo bảng màu',
    description:
      'Nhấn "Generate Palette" để tạo bộ màu từ màu gốc và quy tắc đã chọn. Nhấn "Shuffle" để thử biến thể ngẫu nhiên với cùng quy tắc. Ctrl+Z để hoàn tác bất kỳ lúc nào.',
    placement: 'bottom',
    appStep: 1,
  },
  {
    target: 'palette-grid',
    title: 'Bảng màu được tạo',
    description:
      'Bộ màu đầy đủ của bạn hiện ra ở đây. Click vào màu để chỉnh hex code và nhãn. Icon 🔒 để khóa màu khi shuffle. Icon ✕ để xóa màu. Màu gốc được đánh dấu "base".',
    placement: 'top',
    appStep: 1,
  },
  {
    target: 'harmony-actions',
    title: 'Kiểm tra hài hòa (Bước 2)',
    description:
      '"Re-scan" phân tích và phát hiện các vấn đề: màu quá tối, quá rực rỡ, đục (muddy) hoặc va chạm ΔE < 15. Ma trận bên phải hiển thị khoảng cách ΔE giữa từng cặp màu — đỏ là va chạm.',
    placement: 'bottom',
    appStep: 2,
  },
  {
    target: 'autofix-btn',
    title: 'Tự động sửa lỗi',
    description:
      '"Auto-Fix All" tự động điều chỉnh HSL qua 2 lần lặp: tăng lightness cho màu quá tối, giảm saturation cho màu quá rực rỡ, xoay hue ±20° để giải quyết va chạm ΔE thấp.',
    placement: 'right',
    appStep: 2,
  },
  {
    target: 'contrast-controls',
    title: 'Kiểm tra tương phản (Bước 3)',
    description:
      'Chuyển đổi giữa WCAG 2.1 (tỉ lệ ≥4.5:1 cho văn bản thường, ≥7:1 cho AAA) và APCA (Lc ≥60 cho chữ lớn, ≥75 cho chữ thường — chuẩn W3C thế hệ mới). Chọn "Normal/Large" theo kích thước chữ.',
    placement: 'bottom',
    appStep: 3,
  },
  {
    target: 'vision-mode',
    title: 'Giả lập mù màu',
    description:
      'Xem bảng màu qua góc nhìn của người khiếm thị màu: Protanopia (mù đỏ), Deuteranopia (mù xanh lá), Tritanopia (mù xanh lam), Greyscale. Ma trận tương phản cập nhật theo chế độ đã chọn.',
    placement: 'bottom',
    appStep: 3,
  },
  {
    target: 'contrast-matrix',
    title: 'Ma trận tương phản N×N',
    description:
      'Mỗi ô hiển thị tỉ lệ tương phản giữa một cặp màu fg (cột) và bg (hàng). Xanh = đạt AA/pass, đỏ = không đạt. Click vào ô để xem chi tiết. Dùng để quyết định màu chữ/nền hợp lệ.',
    placement: 'center',
    appStep: 3,
  },
  {
    target: 'role-palette',
    title: 'Kéo thả để gán vai trò (Bước 4)',
    description:
      'Kéo màu từ danh sách này sang slot bên phải. Nhấn "Auto-Assign" để hệ thống tự gán dựa trên lightness — màu sáng nhất làm background, tối nhất làm text-primary, màu gốc làm primary/secondary.',
    placement: 'right',
    appStep: 4,
  },
  {
    target: 'role-board',
    title: 'Slots vai trò thiết kế',
    description:
      'Mỗi slot là một design token: Primary, Secondary, Accent, Background, Surface, Text Primary, Text Secondary, Error, Success. Sau khi gán, các biến này được xuất thành CSS variables và design tokens chính xác.',
    placement: 'top',
    appStep: 4,
  },
  {
    target: 'header-preview',
    title: 'Xem trước giao diện thực',
    description:
      'Mở Live UI Preview để thấy bảng màu của bạn áp dụng vào giao diện thực tế: Navbar, Hero section, Feature cards và Form. Chuyển đổi dark/light mode để kiểm tra cả hai chế độ.',
    placement: 'bottom',
    appStep: 4,
  },
  {
    target: 'header-export',
    title: 'Xuất thiết kế 🚀',
    description:
      'Xuất bảng màu dưới 4 định dạng chuyên nghiệp: CSS Variables (với dark mode block), Tailwind Config (v3 JS hoặc v4 CSS @theme), W3C Design Tokens JSON (DTCG format), và Figma Variables API JSON.',
    placement: 'bottom',
    appStep: 4,
  },
  {
    target: null,
    title: 'Bạn đã sẵn sàng! 🎉',
    description:
      'Đó là toàn bộ ChromaSys Pro! Bắt đầu bằng cách chọn màu gốc ở Bước 1 và nhấn Generate. Click biểu tượng "?" trên header bất kỳ lúc nào để xem lại tour này. Chúc bạn thiết kế vui vẻ!',
    placement: 'center',
  },
]
