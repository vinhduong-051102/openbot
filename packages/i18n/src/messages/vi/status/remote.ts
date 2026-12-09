import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/remote";

export const messages = {
  "status.remote.setupMacOnly": "Thiết lập quyền hạn chỉ khả dụng trên macOS.",
  "status.remote.setupInstallHost": "Cài đặt thành phần máy host cho màn hình từ xa rồi kiểm tra lại.",
  "status.remote.setupUpdateRuntime": "Cập nhật môi trường chạy màn hình từ xa để kiểm tra quyền hạn macOS.",
  "status.remote.setupCheckFailed":
    "Sunshine không thể hoàn tất kiểm tra quyền hạn. Hãy kiểm tra phiên trên máy host rồi thử lại.",
  "status.remote.setupServiceFailed":
    "Dịch vụ màn hình từ xa không thể khởi động. Hãy kiểm tra xem người dùng macOS này có phiên GUI đang hoạt động hay không.",
  "status.remote.connectingSunshine": "Đang kết nối qua Sunshine…",
  "status.remote.switchingMonitor": "Đang chuyển màn hình chia sẻ…",
  "status.remote.controlConnected": "Đã kết nối điều khiển từ xa.",
  "status.remote.controlFailed": "Kết nối điều khiển từ xa thất bại.",
  "status.remote.stagePreferences": "Đang tải tùy chọn chat cục bộ: {reason}",
  "status.remote.stageConnection": "Đang kết nối tới máy tính: {reason}",
  "status.remote.stageCompatibility": "Đang kiểm tra tính tương thích với máy tính: {reason}",
  "status.remote.stageAgents": "Đang tải danh sách agent: {reason}",
  "status.remote.stageReads": "Đang tải trạng thái đã đọc: {reason}",
  "status.remote.suspendedDetail": "Cập nhật OpenBot Mobile hoặc ứng dụng máy tính trước khi kết nối.\n{detail}",
  "status.remote.cooldownDetail": "Kết nối thất bại sau {limit} lần thử. Thử lại sau {minutes}:{seconds}.\n{detail}",
  "status.remote.cooldown": "Kết nối thất bại sau {limit} lần thử. Thử lại sau {minutes}:{seconds}.",
  "status.remote.connectionLostDetail": { other: "Mất kết nối. Thử lại sau {count} giây.\n{detail}" },
  "status.remote.connectionLost": { other: "Mất kết nối. Thử lại sau {count} giây." },
  "status.remote.attemptFailedDetail": { other: "Kết nối thất bại. Thử lại sau {count} giây.\n{detail}" },
  "status.remote.attemptFailed": { other: "Kết nối thất bại. Thử lại sau {count} giây." },
  "status.remote.reconnectingDetail": { other: "Đang kết nối lại {attempt}/{count}\n{detail}" },
  "status.remote.reconnecting": { other: "Đang kết nối lại {attempt}/{count}" },
  "status.remote.messageCut":
    "[{size} MB của tin nhắn này không hiển thị trên thiết bị này. Hãy mở trên máy tính chạy máy chủ để đọc toàn bộ.]",
} as const satisfies PartialTranslation<typeof source>;
