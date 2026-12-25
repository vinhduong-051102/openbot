import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/host";

export const messages = {
  "status.host.registered": "Đã đăng ký OpenBot này cho truy cập WebRTC.",
  "status.host.keyRotated": "Đã đổi khóa máy chủ. Các thiết bị đã ghép đôi vẫn giữ kết nối.",
  "status.host.identityUpdated": "Đã cập nhật định danh máy chủ.",
  "status.host.starting": "Đang khởi động máy host WebRTC…",
  "status.host.ready": "OpenBot này đã sẵn sàng cho kết nối WebRTC.",
  "status.host.readyEmailSubject": "Máy chủ OpenBot của bạn đã sẵn sàng",
  "status.host.readyEmailTitle": "Máy chủ của bạn đã sẵn sàng",
  "status.host.readyEmailInstructions":
    "Hãy đăng nhập OpenBot bằng địa chỉ email này. Sau đó chọn {name} trong danh sách máy chủ của bạn.",
  "status.host.readyEmailOpen": "Tới OpenBot",
  "status.host.readyEmailHelp": "Cần trợ giúp? Hãy trả lời email này.",
  "status.host.readyEmailFooter": "Bạn nhận được email này vì đã đặt một máy chủ tùy chỉnh.",
  "status.host.signalLost": "Các thiết bị khác hiện không thể kết nối tới OpenBot này. Đang kết nối lại.",
  "status.host.stopping": "Đang chuyển OpenBot này sang riêng tư…",
  "status.host.private": "OpenBot này đang ở chế độ riêng tư.",
  "status.host.removed": "OpenBot này đã bị gỡ khỏi tài khoản của bạn. Hãy xuất bản lại để chia sẻ.",
} as const satisfies PartialTranslation<typeof source>;
