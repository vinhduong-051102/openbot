import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/messaging";

export const messages = {
  "error.messaging.notConnected": "Không gian làm việc Slack này chưa được kết nối.",
  "error.messaging.unsupported": "Máy tính này không thể kết nối với Slack.",
  "error.messaging.relayUnavailable":
    "OpenBot không thể nhận sự kiện Slack trên máy tính này. Hãy đăng nhập, đặt tên cho máy tính này và thử lại.",
  "error.messaging.discordNotConnected": "Máy chủ Discord này chưa được kết nối.",
  "error.messaging.discordUnsupported": "Máy tính này không thể kết nối với Discord.",
  "error.messaging.discordRelayUnavailable":
    "OpenBot không thể nhận sự kiện Discord trên máy tính này. Hãy đăng nhập, đặt tên cho máy tính này và thử lại.",
  "error.messaging.discordRolesUnsupported": "OpenBot chưa thể lấy danh sách vai trò Discord. Hãy thử lại sau.",
  "error.messaging.telegramNotConnected": "Đoạn chat Telegram này chưa được kết nối.",
  "error.messaging.telegramUnsupported": "Máy tính này không thể kết nối với Telegram.",
  "error.messaging.telegramRelayUnavailable":
    "OpenBot không thể kết nối tới Telegram trên máy tính này. Hãy đăng nhập, đặt tên cho máy tính này và thử lại.",
  "error.messaging.telegramRelayUnreachable":
    "OpenBot không thể kết nối tới dịch vụ của mình từ máy tính này. Hãy kiểm tra kết nối mạng, VPN, proxy hoặc tường lửa rồi thử lại.",
  "error.messaging.telegramRelayCertificate":
    "OpenBot không thể tạo kết nối bảo mật tới dịch vụ của mình từ máy tính này. Nguyên nhân có thể do phần mềm bảo mật quét lưu lượng HTTPS hoặc sai ngày giờ trên máy tính này. Hãy kiểm tra lại và thử lại.",
  "error.messaging.telegramServiceUnavailable": "OpenBot hiện không thể kết nối Telegram. Hãy thử lại sau.",
  "error.messaging.whatsappNotConnected": "Số WhatsApp này chưa được kết nối.",
  "error.messaging.whatsappUnsupported": "Máy tính này không thể kết nối với WhatsApp.",
  "error.messaging.whatsappTooManySenders": "Một số WhatsApp có thể cho phép tối đa 200 liên hệ và nhóm.",
  "error.messaging.whatsappNumberNotFound":
    "Số này chưa có tài khoản WhatsApp. Hãy nhập kèm mã quốc gia, ví dụ +44 7700 900123.",
  "error.messaging.whatsappSenderNotFound": "Liên hệ hoặc nhóm này hiện không có trong danh sách.",
  "error.messaging.whatsappRequestEnded": "Yêu cầu này đã kết thúc. Hãy nhờ người đó nhắn lại để lấy mã mới.",
  "error.messaging.whatsappAgentUnsupported": "Máy tính này không kết nối được agent WhatsApp.",
  "error.messaging.whatsappAgentAgentMissing": "Agent này hiện không còn tồn tại. Hãy chọn agent khác.",
  "error.messaging.whatsappAgentTokenRefused":
    "WhatsApp không chấp nhận khóa API này. Hãy sao chép lại khóa từ WhatsApp → Cài đặt → Agent, hoặc tạo khóa mới.",
  "error.messaging.whatsappAgentUnreachable":
    "OpenBot hiện không kết nối được WhatsApp. Hãy kiểm tra kết nối internet và thử lại.",
  "error.messaging.whatsappAgentLimit":
    "WhatsApp cho phép tối đa 5 agent. Hãy ngắt kết nối một agent ở đây, rồi kết nối khóa mới.",
  "error.messaging.memoryLimit":
    "Một không gian làm việc đã kết nối có thể lưu tối đa {limit} ghi nhớ. Hãy xóa bớt một mục trước.",
} as const satisfies PartialTranslation<typeof source>;
