import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/vault";

export const messages = {
  "error.vault.unavailable": "Máy tính này không có bộ nhớ lưu trữ bí mật nên Kho bảo mật không thể lưu mục nào.",
  "error.vault.unreadable": "Không thể đọc tệp Kho bảo mật. Hãy đặt lại Kho bảo mật để sử dụng lại.",
  "error.vault.tooLarge": "Kho bảo mật đã đầy. Hãy xóa bớt một số mục rồi thử lại.",
  "error.vault.itemMissing": "Mục này không còn trong Kho bảo mật.",
  "error.vault.valueTooLong": "Một giá trị vượt quá độ dài cho phép.",
  "error.vault.websiteInvalid": "Hãy nhập địa chỉ trang web HTTP hoặc HTTPS.",
  "error.vault.passwordRequired": "Hãy nhập mật khẩu.",
  "error.vault.twoStepKeyInvalid":
    "Đây không phải khóa xác thực hai bước. Hãy nhập khóa thiết lập hoặc liên kết otpauth:// của trang web.",
  "error.vault.cardNumberInvalid": "Hãy nhập số thẻ hợp lệ.",
  "error.vault.securityCodeInvalid": "Hãy nhập mã bảo mật gồm 3 hoặc 4 chữ số.",
  "error.vault.expiryInvalid": "Hãy nhập tháng và năm hết hạn hợp lệ.",
  "error.vault.contactEmpty": "Hãy nhập tên, địa chỉ, số điện thoại hoặc địa chỉ email.",
  "error.vault.contactMissing": "Thông tin liên hệ thanh toán không còn trong Kho bảo mật.",
  "error.vault.apiKeyRequired": "Hãy nhập khóa API.",
  "error.vault.apiKeyNameInvalid":
    "Hãy nhập tên biến gồm chữ in hoa A–Z, chữ số và dấu _, bắt đầu bằng chữ cái, ví dụ OPENAI_API_KEY.",
  "error.vault.apiKeyNameTaken": "Kho bảo mật đã có khóa API mang tên biến này.",
  "error.vault.apiKeyAgentTaken": "Một agent bạn chọn đã có khóa API mang tên biến này.",
  "error.vault.agentsRequired": "Hãy chọn ít nhất một agent.",
  "error.vault.csvInvalid": "Tệp này không phải bản xuất mật khẩu định dạng CSV.",
  "error.vault.csvTooLarge": "Tệp CSV quá lớn.",
  "error.vault.csvRowTooLarge":
    "Một mục trong tệp CSV lớn hơn {size} KB. Hãy xóa ghi chú của mục đó, hoặc xóa mục đó khỏi tệp, rồi nhập lại tệp.",
  "error.vault.csvListTooLarge":
    "Tệp này có quá nhiều thông tin đăng nhập cho Kho bảo mật của máy chủ này nên chưa nhập gì. Kho bảo mật hiển thị được {limit} mục từ một máy chủ, và ít hơn khi các mục có ghi chú dài. Hãy nhập tệp có ít thông tin đăng nhập hơn hoặc ghi chú ngắn hơn.",
  "error.vault.csvListFull": {
    other:
      "Kho bảo mật đã nhập {count} thông tin đăng nhập của tệp này và không còn chỗ cho phần còn lại. Kho hiển thị được {limit} mục từ một máy chủ, và ít hơn khi các mục có ghi chú dài. Hãy xóa bớt mục rồi nhập lại tệp.",
  },
  "error.vault.csvPartlyImported": {
    other:
      "{reason} Kho bảo mật đã nhập {count} thông tin đăng nhập trước khi gặp lỗi này. Hãy nhập lại tệp để thêm các thông tin còn lại. Kho bỏ qua những thông tin đã có.",
  },
} as const satisfies PartialTranslation<typeof source>;
