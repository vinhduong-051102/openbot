import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/update";

export const messages = {
  "error.update.unsupported": "Bản cập nhật chỉ khả dụng trên các bản cài đặt máy tính.",
  "error.update.notReady": "Chưa có bản cập nhật sẵn sàng cài đặt.",
  "error.update.restartFailed": "OpenBot không thể khởi động lại để cài đặt bản cập nhật.",
  "error.update.downloadStalled": "Quá trình tải bản cập nhật đã ngừng phản hồi. Hãy thử lại.",
  "error.update.downloadStopped": "Quá trình tải bản cập nhật đã dừng. Hãy kiểm tra kết nối mạng rồi thử lại.",
  "error.update.installFailed": "Không thể cài đặt bản cập nhật. Hãy thoát và mở lại OpenBot, rồi thử lại.",
  "error.update.notInstalled": "Lần khởi động lại vừa rồi chưa cài đặt bản cập nhật. Hãy khởi động lại để thử lại.",
  "error.update.notInstalledAgain":
    "Bản cập nhật vẫn chưa thể cài đặt. Hãy khởi động lại để mở trang tải xuống và cài đặt OpenBot từ đó.",
  "error.update.needsAdministrator":
    "OpenBot không thể tự cài đặt bản cập nhật vì macOS yêu cầu mật khẩu quản trị viên để thay thế OpenBot. Hãy nhấp Khởi động lại trên máy tính này rồi nhập mật khẩu.",
  "error.update.downloadFailed": "Không thể tải xuống bản cập nhật. Hãy thử lại.",
  "error.update.signatureNotConfirmed":
    "OpenBot không thể xác minh bản cập nhật. Hãy thử lại. Nếu lỗi này tiếp diễn, hãy tải xuống OpenBot từ openbot.run/download.",
  "error.update.macSignatureRejected":
    "macOS không xác minh được chữ ký của bản cập nhật. Hãy tải OpenBot từ openbot.run/download và cài thủ công.",
  "error.update.checkFailed": "Không thể kiểm tra bản cập nhật. Hãy thử lại.",
  "error.update.checkStalled": "Quá trình kiểm tra bản cập nhật đã ngừng phản hồi. Hãy thử lại.",
  "error.update.checkOffline": "Không thể kết nối tới dịch vụ cập nhật. Hãy kiểm tra kết nối mạng rồi thử lại.",
  "error.update.checkUnavailable": "Dịch vụ cập nhật không phản hồi. OpenBot sẽ tự thử lại sau vài phút.",
  "error.update.checkNoRelease":
    "Không tìm thấy bản cập nhật nào được phát hành cho nền tảng này. OpenBot sẽ tự thử lại sau vài phút.",
  "error.update.managedByNix": "Nix quản lý cập nhật cho bản OpenBot này. Hãy cập nhật bằng Nix.",
  "error.update.managedByHost":
    "Các bản cập nhật trên máy Mac này do máy host cài đặt. Bản cập nhật sẽ ở trạng thái sẵn sàng cho tới đợt bảo trì của máy host.",
  "error.update.siblingSession":
    "Một phiên OpenBot khác từ ứng dụng này vẫn đang chạy. Hãy dừng OpenBot trên mọi tài khoản người dùng macOS khác trước, rồi cài đặt lại bản cập nhật.",
  "error.update.siblingSessionSameAccount":
    "Một tiến trình OpenBot khác vẫn đang chạy trong tài khoản người dùng này. Hãy thoát tiến trình đó rồi cài đặt lại bản cập nhật.",
  "error.update.siblingCheckFailed": "Không thể xác minh các phiên OpenBot khác. Hãy thử lại trước khi cài đặt.",
  "error.update.readOnlyLocation":
    "OpenBot không thể cài đặt bản cập nhật từ vị trí này. Hãy thoát OpenBot. Trong Finder, kéo OpenBot vào thư mục Applications (nếu đã ở đó, hãy kéo ra ngoài rồi kéo lại vào trong). Sau đó mở OpenBot và cài đặt lại bản cập nhật.",
  "error.update.appImageMissing":
    "OpenBot không thể cài đặt bản cập nhật vì tệp AppImage đã bị di chuyển, đổi tên hoặc thay thế. Hãy thoát OpenBot rồi mở lại tệp AppImage.",
  "error.update.appImageReadOnly":
    "OpenBot không thể cài đặt bản cập nhật trong thư mục chứa tệp AppImage. Hãy thoát OpenBot, chuyển tệp AppImage vào một thư mục trong thư mục chính của bạn, rồi mở lên và cài đặt lại bản cập nhật.",
  "error.update.remoteDisabled": "Bản cập nhật từ quản trị viên máy chủ đã bị tắt trên máy tính này.",
  "error.update.restartStarted": "OpenBot đang khởi động lại để cài đặt bản cập nhật.",
  "error.update.alreadyRestarting": "OpenBot đang khởi động lại.",
} as const satisfies PartialTranslation<typeof source>;
