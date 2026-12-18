import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/host";

export const messages = {
  "error.host.iceServersMissing": "Signal từ xa chưa cung cấp máy chủ ICE.",
  "error.host.keyRotationUnavailable": "Máy chủ này không thể đổi khóa nếu không có dịch vụ tài khoản.",
  "error.host.keyRotationRefused":
    "Dịch vụ tài khoản không chấp nhận khóa máy chủ mới. Khóa hiện tại vẫn tiếp tục được sử dụng.",
  "error.host.webRtcNotConfigured": "Dịch vụ máy host WebRTC chưa được cấu hình.",
  "error.host.runtimeNotInstalled": "Runtime màn hình từ xa chưa được cài đặt.",
  "error.host.setupUnavailable": "Thiết lập quyền hạn không khả dụng.",
  "error.host.accountChangedDuringUpdate": "Tài khoản đăng nhập đã thay đổi trong lúc máy chủ này đang được cập nhật.",
  "error.host.nameBeforePublish": "Hãy đặt tên cho OpenBot này trước khi công khai.",
  "error.host.memberNotFound": "Thành viên từ xa không tồn tại.",
  "error.host.publishBeforeInvite": "Hãy đặt OpenBot này ở chế độ công khai trước khi tạo lời mời.",
  "error.host.teamAccessUnavailable": "Quyền truy cập nhóm của bạn hiện không khả dụng.",
  "error.host.ownerIdentityUnavailable": "Danh tính chủ sở hữu máy host không khả dụng.",
  "error.host.reserveAddressFailed": "Không thể đặt trước địa chỉ công khai.",
  "error.host.publishFailed": "Không thể công khai OpenBot này.",
  "error.host.mobileConnectPublishFailed": "Không thể công khai OpenBot này cho Mobile Connect.",
  "error.host.mobileConnectHostChanged": "Máy host Mobile Connect đã thay đổi. Hãy thử lại.",
  "error.host.mobileConnectHostMismatch": "Tài khoản của bạn có khóa khác cho máy chủ này. Hãy thử lại.",
  "error.host.noServer": "Máy tính này không có máy chủ nào để thay đổi.",
  "error.host.identityLocalOnly": "Chỉ có thể thay đổi tên và biểu trưng máy chủ trên máy tính chạy máy chủ đó.",
  "error.host.timezoneInvalid": "Không nhận diện được múi giờ này.",
  "error.host.signalHomeUnknown": "Máy chủ Signal này không khả dụng.",
  "error.host.turnLimitInvalid": "Giới hạn luồng này không hợp lệ.",
  "error.host.agentLimitInvalid": "Giới hạn agent này không hợp lệ.",
  "error.host.maintenanceInterrupted":
    "Bảo trì máy host bị gián đoạn. Hãy kiểm tra ứng dụng và đặt lại trạng thái máy host trước khi thử lại.",
  "error.host.updateFailed":
    "Cập nhật máy host thất bại trong giai đoạn {phase}. Hãy kiểm tra quyền sở hữu gói, chữ ký số, trạng thái người thuê và dung lượng đĩa trống trước khi đặt lại trạng thái.",
  "error.host.tenantsNotIdle": "Các phiên thuê không ở trạng thái rảnh đủ năm phút trong vòng hai giờ.",
  "error.host.tenantShutdownTimeout": "Quá thời gian tắt phiên thuê. Chưa bắt đầu thay thế ứng dụng.",
  "error.host.tenantHealthMissing":
    "Báo cáo tình trạng phiên thuê bị thiếu hoặc không ổn định sau khi khởi động lại. Hãy kiểm tra các phiên thuê trước lần cập nhật tiếp theo.",
  "error.host.sharedInstructionsInvalid": "Nội dung này không hợp lệ hoặc quá dài.",
  "error.host.personalityInvalid": "Không nhận diện được phong cách phản hồi này.",
} as const satisfies PartialTranslation<typeof source>;
