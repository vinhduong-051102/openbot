import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/widget";

export const messages = {
  "mobile.widget.needsYou.title": "Cần bạn xử lý",
  "mobile.widget.needsYou.inline": "Cần bạn xử lý: {number}",
  "mobile.widget.needsYou.clear": "Đã xong hết",
  "mobile.widget.needsYou.clearDetail": "Hiện không có agent nào cần bạn.",
  "mobile.widget.state.approval": "Phê duyệt",
  "mobile.widget.state.question": "Câu hỏi",
  "mobile.widget.state.takeover": "Trình duyệt",
  "mobile.widget.state.working": "Đang làm việc",
  "mobile.widget.state.idle": "Đang rảnh",
  "mobile.widget.updated": "Cập nhật {time}",
  "mobile.widget.agents.title": "Agent",
  "mobile.widget.agents.empty": "Chưa có agent nào. Hãy thêm agent trong OpenBot.",
  "mobile.widget.agents.first": "Agent được ghim đầu tiên",
  "mobile.widget.agents.waiting": "Cần bạn xử lý: {names}",
  "mobile.widget.chats.title": "Cuộc trò chuyện gần đây",
  "mobile.widget.chats.noReply": "Chưa có phản hồi.",
  "mobile.widget.routines.title": "Tác vụ định kỳ",
  "mobile.widget.routines.next": "Tác vụ định kỳ tiếp theo",
  "mobile.widget.routines.empty": "Chưa có tác vụ định kỳ nào được lên lịch.",
  "mobile.widget.routines.failed": "Lần chạy gần nhất thất bại: {name}",
  "mobile.widget.locked.title": "OpenBot đang bị khoá",
  "mobile.widget.locked.detail": "Hãy mở OpenBot và mở khoá để xem các agent của bạn.",
  "mobile.widget.signedOut.title": "Đăng nhập vào OpenBot",
  "mobile.widget.signedOut.detail": "Đăng nhập để xem các agent của bạn tại đây.",
} as const satisfies PartialTranslation<typeof source>;
