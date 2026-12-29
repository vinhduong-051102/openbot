import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/email";

export const messages = {
  "error.email.serverTooOld": "Máy chủ này không hỗ trợ Email. Hãy cập nhật OpenBot trên máy tính chạy máy chủ đó.",
  "error.email.tooLargeToSend": "Email này quá lớn để gửi tới ứng dụng khách này.",
  "error.email.auth": "Máy chủ thư không chấp nhận tên người dùng và mật khẩu này.",
  "error.email.appPassword":
    "Nhà cung cấp này cần mật khẩu ứng dụng chứ không phải mật khẩu thông thường của bạn. Hãy tạo mật khẩu ứng dụng trong cài đặt tài khoản rồi dùng tại đây.",
  "error.email.appPasswordRefused":
    "Nhà cung cấp không chấp nhận tên người dùng hoặc mật khẩu ứng dụng. Hãy kiểm tra cả hai: mật khẩu thông thường không dùng được, và tên người dùng trong phần cài đặt máy chủ có thể khác địa chỉ email của bạn.",
  "error.email.oauthOnly":
    "Nhà cung cấp này chỉ chấp nhận đăng nhập riêng chứ không dùng mật khẩu. OpenBot hiện chưa thể kết nối tới nhà cung cấp này.",
  "error.email.network": "OpenBot không thể kết nối tới máy chủ thư. Hãy kiểm tra tên máy chủ, cổng và kết nối mạng.",
  "error.email.tls": "Máy chủ thư không cung cấp kết nối bảo mật hợp lệ. Hãy kiểm tra tên máy chủ và cài đặt bảo mật.",
  "error.email.timeout": "Máy chủ thư không phản hồi kịp thời. Hãy thử lại.",
  "error.email.server": "Máy chủ thư đã từ chối yêu cầu. Hãy thử lại sau.",
  "error.email.senderRefused": "Máy chủ thư không cho hộp thư này gửi từ địa chỉ này. Hãy chọn địa chỉ Từ khác.",
  "error.email.recipientRefused": "Máy chủ thư từ chối một người nhận. Hãy kiểm tra các địa chỉ Đến, Cc và Bcc.",
  "error.email.messageRefused":
    "Máy chủ thư từ chối email này và không gửi. Hãy sửa email, hoặc hỏi nhà cung cấp thư lý do.",
  "error.email.busy": "Máy chủ thư hiện không nhận được email này nên email chưa được gửi. Hãy thử lại sau.",
  "error.email.maybeSent":
    "Máy chủ thư không xác nhận email này, nên có thể email đã được gửi. Hãy hỏi một người nhận trước khi gửi lại.",
  "error.email.keywords": "Máy chủ thư này không thể lưu thẻ phân loại trên thư.",
  "error.email.duplicate": "Mục này đã tồn tại.",
  "error.email.limit": "Máy chủ này đã đạt số hộp thư tối đa. Hãy gỡ một hộp thư trước khi thêm hộp thư khác.",
  "error.email.missing": "Mục này không còn tồn tại. Hãy tải lại thư.",
  "error.email.tooLarge": "Tệp quá lớn. Hãy gửi ít tệp hơn hoặc các tệp nhỏ hơn.",
  "error.email.filesGone": "Các tệp đính kèm không còn trên máy chủ. Hãy gỡ chúng rồi đính kèm lại.",
  "error.email.secretStorage": "OpenBot không thể lưu mật khẩu thư trên máy tính này.",
  "error.email.saveFailed": "OpenBot không thể lưu cài đặt email trên máy tính này.",
  "error.email.noReply": "Mô hình chưa viết nội dung trả lời. Hãy thử lại.",
} as const satisfies PartialTranslation<typeof source>;
