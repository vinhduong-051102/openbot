import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/provider";

export const messages = {
  "status.provider.downloadStopped": "Đã dừng tải xuống. Hãy thử lại.",
  "status.provider.downloadFailed": "Tải xuống thất bại. Hãy thử lại.",
  "status.provider.updateWaiting": "Bản cập nhật sẽ bắt đầu khi lượt hiện tại kết thúc.",
  "status.provider.confirmContinue": "Tiếp tục",
  "status.provider.confirmCancel": "Hủy",
  "status.provider.retryUnreachable":
    "{provider} không thể kết nối tới máy chủ của mình. Đang thử lại lần {attempt}/{maxAttempts}.",
  "status.provider.retryServerError":
    "Máy chủ {provider} đang bận hoặc gặp lỗi. Đang thử lại lần {attempt}/{maxAttempts}.",
  "status.provider.retryUnreachableAgain": "{provider} không kết nối được máy chủ của mình và đang thử lại.",
  "status.provider.retryServerErrorAgain": "Máy chủ {provider} đang bận hoặc gặp lỗi. {provider} đang thử lại.",
  "status.provider.retryNow": "Đang thử lại {provider}…",
  "status.provider.retryEmptyAnswer":
    "Mô hình gửi cho {provider} một câu trả lời trống. Thử lại lần {attempt}/{maxAttempts}.",
  "status.provider.retryEmptyAnswerAgain": "Mô hình gửi cho {provider} một câu trả lời trống. {provider} đang thử lại.",
  "status.provider.modelRetryUnreachable":
    "{provider} không thể kết nối tới nhà cung cấp mô hình. Đang thử lại: lần {attempt}.",
  "status.provider.modelRetryServerError":
    "Nhà cung cấp mô hình đang bận hoặc gặp lỗi. {provider} đang thử lại: lần {attempt}.",
  "status.provider.modelRetryOutOfMemory":
    "Máy chủ mô hình đã hết bộ nhớ cho đoạn chat này. {provider} đang thử lại: lần {attempt}. Đoạn chat mới sẽ tốn ít bộ nhớ hơn.",
  "status.provider.modelRetryRateLimited":
    "Nhà cung cấp mô hình giới hạn số yêu cầu. {provider} đang thử lại: lần {attempt}.",
  "status.provider.endpointRetryNotFound":
    'OpenBot không tìm thấy {host}, địa chỉ của "{provider}". Đang thử lại: lần {attempt}.',
  "status.provider.endpointRetryRefused":
    '"{provider}" tại {host} từ chối kết nối. OpenBot đang thử lại: lần {attempt}.',
  "status.provider.endpointRetryCertificate":
    'Chứng chỉ bảo mật của "{provider}" tại {host} không đáng tin cậy. OpenBot đang thử lại: lần {attempt}.',
  "status.provider.endpointRetryUnreachable":
    'OpenBot không thể kết nối tới "{provider}" tại {host}. Đang thử lại: lần {attempt}.',
  "status.provider.modelRetryRecovered": "Nhà cung cấp mô hình đã phản hồi trở lại.",
  "status.provider.modelAttemptRetried": "Mô hình đã dừng trước khi hoàn tất. {provider} đã thử lại.",
  "status.provider.retryRecovered": "{provider} đã nhận lại được phản hồi từ máy chủ.",
  "status.provider.claudeFastModeNeedsUsageCredits":
    "Claude đã trả lời ở tốc độ tiêu chuẩn. Chế độ nhanh trên gói thuê bao Claude cần dùng tín dụng theo mức sử dụng. Hãy bật tính năng này trong tài khoản Claude của bạn.",
  "status.provider.claudeFastModeNotOnPlan":
    "Claude đã trả lời ở tốc độ tiêu chuẩn. Gói Claude của bạn không bao gồm chế độ nhanh.",
  "status.provider.claudeFastModeNotFirstParty":
    "Claude đã trả lời ở tốc độ tiêu chuẩn. Chế độ nhanh chỉ hoạt động với khóa API Anthropic hoặc gói thuê bao Claude, không hỗ trợ qua Bedrock, Vertex, Foundry hoặc cổng trung gian.",
  "status.provider.claudeFastModeModelNotAllowed":
    "Claude đã trả lời ở tốc độ tiêu chuẩn. Mô hình này không thể dùng chế độ nhanh trên tài khoản của bạn.",
  "status.provider.claudeFastModeTurnedOff":
    "Claude đã trả lời ở tốc độ tiêu chuẩn. Chế độ nhanh đang bị tắt trong cài đặt Claude Code hoặc bởi tổ chức của bạn.",
  "status.provider.claudeFastModeUnavailable":
    "Claude đã trả lời ở tốc độ tiêu chuẩn. Claude Code không thể dùng chế độ nhanh ở lượt này.",
  "status.provider.claudeOwnApiKey":
    "Claude Code đang được cấu hình dùng khóa API Anthropic. Anthropic sẽ tính phí từng yêu cầu vào tín dụng API của khóa này thay vì gói Claude của bạn. Để dùng gói thuê bao, hãy gỡ khóa khỏi cài đặt Claude Code hoặc biến môi trường rồi khởi động lại OpenBot.",
  "status.provider.claudeCustomApiHost":
    "Claude Code gửi yêu cầu của tài khoản này tới {host}, không phải tới Anthropic. Cài đặt Claude Code hoặc biến môi trường đặt địa chỉ này.",
  "status.provider.codexAccountShared":
    "Tài khoản {provider} này cũng được kết nối ở một hàng khác ({account}), nên cả hai hàng dùng chung hạn mức của gói. Để dùng tài khoản khác tại đây, hãy chọn Ngắt kết nối, đăng xuất khỏi chatgpt.com trong trình duyệt, rồi chọn Đăng nhập lại.",
  "status.provider.accountRemovesAfterTurn":
    "OpenBot sẽ gỡ tài khoản này khi các lượt đang chạy kết thúc. Sau đó các agent sẽ dùng những tài khoản khác.",
  "status.provider.usageNoConnection":
    "Không kết nối được tới {provider}. Hãy kiểm tra kết nối internet và VPN của máy tính chạy OpenBot.",
  "status.provider.usageRateLimited": "{provider} giới hạn tần suất đọc mức sử dụng. OpenBot sẽ thử lại sau.",
  "status.provider.usageRefused": "{provider} từ chối gửi mức sử dụng của bạn. OpenBot sẽ thử lại sau.",
} as const satisfies PartialTranslation<typeof source>;
