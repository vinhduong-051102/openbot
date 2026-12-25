import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/kind";

export const messages = {
  "error.kind.network": "Không thể kết nối. Hãy kiểm tra kết nối và thử lại.",
  "error.kind.timeout":
    "Yêu cầu mất quá nhiều thời gian. Hãy kiểm tra xem thao tác đã hoàn tất chưa trước khi thử lại.",
  "error.kind.storage":
    "Không đủ dung lượng lưu trữ. Hãy giải phóng dung lượng trên máy tính chạy OpenBot rồi thử lại.",
  "error.kind.databaseBusy":
    "OpenBot không lưu được vì cơ sở dữ liệu đang bận. Hãy chờ một lát rồi thử lại. Nguyên nhân có thể là một chương trình khác trên máy tính chạy OpenBot.",
  "error.kind.filePermission":
    "OpenBot không có quyền thực hiện thao tác này. Hãy kiểm tra quyền hạn của tệp hoặc thư mục rồi thử lại.",
  "error.kind.notFound": "Không tìm thấy tệp hoặc thư mục cần thiết. Hãy khôi phục hoặc chọn mục khác rồi thử lại.",
  "error.kind.readOnly": "Thư mục này chỉ cho phép đọc. Hãy chọn thư mục có quyền ghi rồi thử lại.",
  "error.kind.conflict": "Đã có mục trùng tên này. Hãy chọn tên khác rồi thử lại.",
  "error.kind.auth": "Xác thực thất bại. Hãy kiểm tra tài khoản hoặc kết nối máy chủ rồi thử lại.",
  "error.kind.permission": "Bạn không có quyền thực hiện thao tác này. Hãy liên hệ chủ sở hữu để được cấp quyền.",
  "error.kind.rateLimit": "Quá nhiều yêu cầu. Hãy đợi một lát rồi thử lại.",
  "error.kind.service": "Dịch vụ hiện không khả dụng. Hãy đợi một lát rồi thử lại.",
  "error.kind.clock":
    "Kết nối bảo mật thất bại do ngày hoặc giờ trên máy tính chạy OpenBot có thể bị sai. Hãy chỉnh lại ngày giờ rồi thử lại.",
  "error.kind.interrupted": "Kết nối đã đóng trước khi câu trả lời hoàn tất. Hãy gửi lại tin nhắn của bạn.",
} as const satisfies PartialTranslation<typeof source>;
