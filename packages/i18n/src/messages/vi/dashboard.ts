import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/dashboard";

export const messages = {
  "dashboard.page.title": "Bảng điều khiển",
  "dashboard.page.openWindow": "Mở trong cửa sổ mới",
  "dashboard.page.empty": "Yêu cầu agent thêm biểu đồ, con số hoặc ghi chú vào Bảng điều khiển.",
  "dashboard.card.options": "Tùy chọn cho {title}",
  "dashboard.card.move": "Di chuyển {title}",
  "dashboard.card.resize": "Đổi kích thước {title}",
  "dashboard.card.askUpdate": "Yêu cầu {agent} cập nhật",
  "dashboard.card.remove": "Gỡ",
  "dashboard.card.chartUnavailable": "Không thể hiển thị biểu đồ.",
  "dashboard.card.autoUpdate": "Tự động cập nhật",
  "dashboard.card.autoUpdateFailed": "Lần cập nhật tự động gần nhất đã thất bại",
  "dashboard.size.small": "Nhỏ",
  "dashboard.size.wide": "Rộng",
  "dashboard.size.tall": "Cao",
  "dashboard.size.large": "Lớn",
  "dashboard.size.largeTall": "Lớn, cao",
  "dashboard.size.full": "Toàn chiều rộng",
  "dashboard.size.largeExtraTall": "Lớn, rất cao",
  "dashboard.size.fullTall": "Toàn chiều rộng, cao",
  "dashboard.size.fullExtraTall": "Toàn chiều rộng, rất cao",
  "dashboard.error.change": "Chưa lưu được thay đổi trên Bảng điều khiển.",
  "dashboard.error.askUpdate": "Chưa gửi được yêu cầu cập nhật.",
  "dashboard.error.tryAgain": "Thử lại.",
  "dashboard.askUpdate.prompt": "Cập nhật thẻ Bảng điều khiển “{title}” (ID {id}) với dữ liệu hiện tại.",
} as const satisfies PartialTranslation<typeof source>;
