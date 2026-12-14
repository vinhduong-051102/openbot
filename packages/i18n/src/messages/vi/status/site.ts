import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/site";

export const messages = {
  "status.site.protectedTitle": "Trang được bảo vệ",
  "status.site.passwordPrompt": "Trang này cần có mật khẩu.",
  "status.site.passwordLabel": "Mật khẩu trang",
  "status.site.open": "Mở",
  "status.site.wrongPassword": "Mật khẩu không đúng.",
  "status.site.unsupported": "Trình duyệt này không thể mở trang này.",
  "status.site.showPassword": "Hiện mật khẩu",
  "status.site.hidePassword": "Ẩn mật khẩu",
  "status.site.encryptedNote": "Trang này đã được mã hóa. Chỉ mật khẩu mới có thể mở được.",
  "status.site.publishDashboard": "Xuất bản phiên bản mới nhất của “{title}” cho bất kỳ ai có liên kết?",
  "status.site.publishLockedDashboard": "Xuất bản phiên bản mới nhất của “{title}” kèm mật khẩu?",
  "status.site.stopDashboard": "Ngừng xuất bản “{title}”?",
  "status.site.deleteDashboard": "Xóa “{title}” đối với tất cả thành viên? Bạn không thể hoàn tác thao tác này.",
} as const satisfies PartialTranslation<typeof source>;
