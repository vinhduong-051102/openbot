import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/app";

export const messages = {
  "error.app.externalLinkProtocol": "Chỉ các liên kết HTTP(S) mới có thể mở trong trình duyệt ngoài.",
  "error.app.notificationsUnsupported": "Hệ thống này không hỗ trợ thông báo trên máy tính.",
  "error.app.notificationSettingsMissing": "Hệ thống này không có trang cài đặt thông báo.",
  "error.app.notReady": "OpenBot chưa sẵn sàng.",
  "error.app.macSecureStorageUnavailable": "Bộ nhớ bảo mật của macOS không khả dụng.",
  "error.app.secretStorageUnavailable": "Bộ nhớ bí mật của hệ thống không khả dụng.",
  "error.app.remoteIdentityUnavailable": "Danh tính máy host từ xa không khả dụng.",
  "error.app.iceServersMissing": "Signal từ xa chưa cung cấp máy chủ ICE.",
  "error.app.finishLocalTest": "Hãy hoàn tất bài kiểm tra cục bộ trước khi chuyển màn hình.",
  "error.app.windowBlockedBySecuritySoftware":
    "Phần mềm bảo mật trên máy tính này có thể đã chặn cửa sổ OpenBot. Trong phần mềm bảo mật của bạn, ví dụ Kaspersky, hãy thêm OpenBot.exe vào danh sách ứng dụng tin cậy, sau đó khởi động lại OpenBot.",
  "error.app.fileWindowUnavailable":
    "OpenBot không mở được cửa sổ chọn tệp vì màn hình Linux này không tải được hình ảnh cho cửa sổ đó. Hãy cài đặt hoặc sửa bubblewrap, và cài một desktop portal có trình chọn tệp, ví dụ xdg-desktop-portal-gtk. Sau đó khởi động lại OpenBot.",
} as const satisfies PartialTranslation<typeof source>;
