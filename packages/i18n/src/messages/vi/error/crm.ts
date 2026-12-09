import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/crm";

export const messages = {
  "error.crm.serverTooOld": "Máy chủ này không hỗ trợ CRM. Hãy cập nhật OpenBot trên máy tính chạy máy chủ đó.",
  "error.crm.tooLargeToSend": "Trang CRM này quá lớn để gửi tới ứng dụng khách này.",
  "error.crm.customerMissing": "Khách hàng này không còn tồn tại.",
  "error.crm.planMissing": "Gói này không còn tồn tại.",
  "error.crm.paymentMissing": "Khoản thanh toán này không còn tồn tại.",
  "error.crm.tagMissing": "Thẻ phân loại này không còn tồn tại.",
  "error.crm.statusMissing": "Trạng thái này không còn tồn tại.",
  "error.crm.proposalMissing": "Đề xuất này không còn tồn tại hoặc đã được quyết định.",
  "error.crm.tagExists": "Đã tồn tại thẻ phân loại có tên này.",
  "error.crm.statusExists": "Đã tồn tại trạng thái có tên này.",
  "error.crm.builtinStatus": "Bạn không thể đổi tên hoặc xóa trạng thái mặc định.",
  "error.crm.tooManyStatuses": "CRM đã đạt số lượng trạng thái tối đa. Hãy xóa bớt một trạng thái trước.",
  "error.crm.tooManyTags": "CRM đã đạt số lượng thẻ phân loại tối đa. Hãy xóa bớt một thẻ trước.",
  "error.crm.tooManyPlans": "Khách hàng này đã đạt số lượng gói tối đa. Hãy xóa bớt một gói trước.",
  "error.crm.paymentPaid": "Khoản thanh toán này đã được trả. Hãy đánh dấu là chưa thanh toán trước.",
  "error.crm.splitTotal": "Tổng các phần tách phải bằng đúng số tiền thanh toán.",
  "error.crm.planEndsBeforeStart": "Gói không thể kết thúc trước ngày bắt đầu.",
  "error.crm.currencyInUse": "Bạn không thể đổi đơn vị tiền tệ của khách hàng đã có gói hoặc khoản thanh toán.",
  "error.crm.badCursor": "Trang này không còn hợp lệ. Hãy tải lại danh sách.",
  "error.crm.invalidChange": "Thay đổi này không hợp lệ.",
  "error.crm.agentNotAllowed":
    "Agent này không thể dùng CRM. Chủ sở hữu hoặc quản trị viên có thể cấp quyền: mở trang CRM, nhấp Đề xuất, nhấp nút hiển thị số lượng agent rồi bật agent này.",
  "error.crm.tooManyProposals": "Có quá nhiều đề xuất đang chờ quyết định. Hãy đợi đến khi có người duyệt chúng.",
  "error.crm.amountInvalid": "Hãy nhập số tiền dưới dạng con số, ví dụ 129.00.",
  "error.crm.amountDecimals": "Số tiền có quá nhiều chữ số thập phân đối với {currency}.",
  "error.crm.fieldPrivate": "Trường này là riêng tư. Agent không thể đọc hoặc lọc theo trường này.",
  "error.crm.sourceOwned":
    "Dòng này do Stripe quản lý. Hãy thay đổi trong Stripe; CRM sẽ cập nhật ở lần đồng bộ tiếp theo.",
  "error.crm.sourceConnected": "Stripe đã được kết nối với CRM này rồi.",
  "error.crm.sourceMissing": "Kết nối Stripe này không còn tồn tại.",
  "error.crm.sourceSecretKey":
    "Đây là khóa bí mật có quyền thay đổi tài khoản Stripe của bạn. Hãy tạo khóa giới hạn chỉ có quyền đọc.",
  "error.crm.sourceInvalidKey": "Stripe không chấp nhận khóa này. Hãy sao chép lại khóa giới hạn.",
  "error.crm.sourcePermission":
    "Khóa này không thể đọc khách hàng, hóa đơn, gói đăng ký, sự kiện và sản phẩm. Hãy cấp quyền đọc cho các mục đó.",
  "error.crm.sourceRateLimited": "Stripe nhận quá nhiều yêu cầu. Hãy thử lại sau một phút.",
  "error.crm.sourceNetwork": "OpenBot không thể kết nối tới Stripe. Hãy kiểm tra kết nối mạng.",
  "error.crm.sourceFailed": "Stripe gửi phản hồi mà OpenBot không đọc được. Hãy thử lại sau.",
  "error.crm.sourceKeySaveFailed": "OpenBot không thể lưu khóa Stripe trên máy tính này.",
  "error.crm.off": "CRM đang tắt. Chủ sở hữu hoặc quản trị viên có thể bật trong Cài đặt máy chủ > Thử nghiệm.",
  "error.crm.settingsSaveFailed": "OpenBot không thể lưu cài đặt CRM trên máy chủ này.",
} as const satisfies PartialTranslation<typeof source>;
