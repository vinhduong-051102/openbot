import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/auth";

export const messages = {
  "error.auth.serviceUnavailable":
    "OpenBot không thể kết nối tới dịch vụ tài khoản. Hãy kiểm tra xem API có đang chạy không rồi thử lại.",
  "error.auth.sessionTimeout": "OpenBot không phản hồi kịp thời. Hãy kiểm tra kết nối mạng rồi thử lại.",
  "error.auth.networkBlocked":
    "Tường lửa hoặc proxy trên mạng này đã chặn OpenBot kết nối tới {host}. Hãy nhờ quản trị viên mạng cho phép {host} rồi thử lại.",
  "error.auth.signInFirst": "Hãy đăng nhập vào OpenBot trước.",
  "error.auth.signInRequired": "Cần đăng nhập.",
  "error.auth.chatColorUnavailable": "Dịch vụ tài khoản hiện chưa hỗ trợ màu đoạn chat. Hãy thử lại sau.",
  "error.auth.accountChangedDuringRegister": "Tài khoản đăng nhập đã thay đổi trong lúc máy chủ này đang được đăng ký.",
  "error.auth.hostCredentialUnavailable":
    "Thông tin xác thực của máy host từ xa không khả dụng. Hãy đăng ký lại máy host.",
  "error.auth.codeNotVerified": "Không thể xác minh mã đăng nhập.",
  "error.auth.earlierCodeExpired": "Mã này đã hết hạn. Hãy dùng mã trong email mới nhất.",
  "error.auth.serviceError": "Dịch vụ tài khoản trả về lỗi.",
  "error.auth.serviceUnreachable": "OpenBot không thể kết nối tới dịch vụ tài khoản. Hãy kiểm tra kết nối rồi thử lại.",
  "error.auth.serviceTimeout": "Dịch vụ tài khoản không phản hồi kịp thời. Hãy thử lại.",
  "error.auth.serviceStatus": "Dịch vụ tài khoản trả về lỗi ({status}). Hãy thử lại sau.",
  "error.auth.invalidHostedServer": "Dịch vụ tài khoản trả về máy chủ lưu trữ không hợp lệ.",
  "error.auth.invalidServerClaim": "Dịch vụ tài khoản trả về xác nhận quyền máy chủ không hợp lệ.",
  "error.auth.invalidAccountDeletion": "Dịch vụ tài khoản trả về trạng thái xóa tài khoản không hợp lệ.",
  "error.auth.codeNotSent": "OpenBot không thể gửi mã đăng nhập.",
  "error.auth.emailUndeliverable": "Email gửi tới địa chỉ này bị trả lại. Hãy kiểm tra địa chỉ hoặc dùng email khác.",
  "error.auth.hostedServerSessionProtected":
    "Không thể ngắt kết nối phiên của máy chủ này. Để xóa máy chủ, hãy mở Thanh toán.",
  "error.auth.deliveryTimeout":
    "OpenBot không thể xác nhận việc gửi mã kịp thời. Mã vẫn có thể đến; hãy kiểm tra hộp thư trước khi gửi lại.",
  "error.auth.deliveryInterrupted":
    "Kết nối đã ngắt trước khi OpenBot xác nhận việc gửi mã. Hãy kiểm tra hộp thư để tránh gửi thêm mã khác.",
  "error.auth.deliveryUnknown":
    "OpenBot không thể xác nhận mã đăng nhập đã được gửi hay chưa. Hãy kiểm tra hộp thư trước khi gửi lại.",
  "error.auth.companySignInFailed": "Đăng nhập doanh nghiệp chưa hoàn tất. Hãy thử lại.",
  "error.auth.companySignInCancelled": "Đã hủy đăng nhập doanh nghiệp.",
  "error.auth.companySignInTimeout": "Đăng nhập doanh nghiệp mất quá nhiều thời gian. Hãy mở lại trang đăng nhập.",
  "error.auth.companySignInRefused": "Yêu cầu đăng nhập tại doanh nghiệp của bạn đã bị hủy hoặc từ chối.",
  "error.auth.companySignInDomainMismatch": "Tài khoản doanh nghiệp có email thuộc tên miền không nằm trong thiết lập.",
  "error.auth.companySignInAccountDisabled":
    "Doanh nghiệp của bạn đã vô hiệu hóa tài khoản này. Hãy liên hệ quản trị viên.",
  "error.auth.companySignInOff": "Đăng nhập doanh nghiệp đang tắt đối với email này.",
  "error.auth.companySignInEmailMissing": "Tài khoản doanh nghiệp của bạn không cung cấp địa chỉ email đã xác minh.",
  "error.auth.companySignInUnavailable": "OpenBot này không thể mở trình duyệt để đăng nhập doanh nghiệp.",
  "error.auth.companySignInProviderRejected": "Nhà cung cấp không chấp nhận client ID hoặc khóa bí mật.",
  "error.auth.companySignInTokenInvalid": "Nhà cung cấp trả về thông tin đăng nhập mà OpenBot không thể kiểm tra.",
  "error.auth.companySignInProviderUnreachable": "Nhà cung cấp đăng nhập doanh nghiệp không phản hồi.",
  "error.auth.companySignInDomainTaken": "Một trong các tên miền này đã đăng nhập thông qua một máy chủ khác.",
  "error.auth.companySignInNoServer": "Hãy khởi động máy chủ này trước khi thiết lập đăng nhập doanh nghiệp.",
  "error.auth.browserExtensionNotListed":
    "OpenBot không nhận ra tiện ích mở rộng này. Hãy nhấn Hủy và cài OpenBot từ Chrome Web Store. Chỉ dùng mã qua email nếu bạn lấy tiện ích này từ kho GitHub của OpenBot.",
} as const satisfies PartialTranslation<typeof source>;
