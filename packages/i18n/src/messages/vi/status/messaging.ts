import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/messaging";

export const messages = {
  "status.messaging.working": "Đang xử lý…",
  "status.messaging.queued": "Đang chờ yêu cầu trước hoàn tất. Câu trả lời sẽ gửi tại đây.",
  "status.messaging.busy": "Đang có quá nhiều yêu cầu chờ xử lý. Hãy thử lại sau.",
  "status.messaging.requestRefused":
    "Một tin nhắn từ {name} chưa đến được agent vì có quá nhiều yêu cầu đang chờ. Hãy gửi lại khi agent rảnh.",
  "status.messaging.failed": "OpenBot không thể hoàn tất yêu cầu này. Xem chi tiết trên máy host OpenBot.",
  "status.messaging.stalled":
    "Agent không có tiến triển trong thời gian dài nên OpenBot đã kết thúc yêu cầu này. Hãy gửi lại tin nhắn.",
  "status.messaging.noAnswer": "OpenBot đã hoàn tất mà không có câu trả lời dạng văn bản.",
  "status.messaging.answerNotPosted":
    "Agent đã làm xong, nhưng OpenBot không xác nhận được câu trả lời đã đăng ở đây. Nếu không thấy, hãy gửi lại tin nhắn.",
  "status.messaging.answerNotConfirmed":
    "OpenBot không xác nhận được câu trả lời này đã được đăng, nên có thể người đó chưa nhận được.",
  "status.messaging.noAgent": "Chưa có agent nào trả lời tại đây. Hãy thêm Điều phối viên Slack trong OpenBot.",
  "status.messaging.delegated": "Một đồng đội đang xử lý việc này. Câu trả lời sẽ gửi tại đây.",
  "status.messaging.delegatedBehindOtherWork":
    "Một đồng đội sẽ bắt đầu xử lý ngay sau khi hoàn tất việc hiện tại. Câu trả lời sẽ gửi tại đây.",
  "status.messaging.delegatedTo": "Đồng đội {agent} đang xử lý việc này. Câu trả lời sẽ gửi tại đây.",
  "status.messaging.delegatedToBusy":
    "Đồng đội {agent} sẽ bắt đầu xử lý sau khi hoàn tất việc hiện tại. Câu trả lời sẽ gửi tại đây.",
  "status.messaging.stopped": "Đã dừng.",
  "status.messaging.stop": "Dừng",
  "status.messaging.approvalTitle": "OpenBot yêu cầu phê duyệt để tiếp tục.",
  "status.messaging.approvalTitleTeammate": "Đồng đội {agent} yêu cầu phê duyệt để tiếp tục.",
  "status.messaging.approvalCommand": "Chạy lệnh",
  "status.messaging.approvalFileChange": "Thay đổi tệp",
  "status.messaging.approvalPermissions": "Cấp thêm quyền hạn",
  "status.messaging.approve": "Phê duyệt",
  "status.messaging.deny": "Từ chối",
  "status.messaging.approvedBy": "Đã được {user} phê duyệt.",
  "status.messaging.deniedBy": "Đã bị {user} từ chối.",
  "status.messaging.answeredOnHost": "Đã trả lời trên máy host OpenBot.",
  "status.messaging.requestInactive": "Yêu cầu này không còn hiệu lực.",
  "status.messaging.onlyRequester": "Chỉ {user} mới thực hiện được thao tác này. Máy host OpenBot cũng có thể trả lời.",
  "status.messaging.hostOnly": "Chỉ máy host OpenBot mới trả lời được yêu cầu này.",
  "status.messaging.filesSkipped": "Một số tệp chưa được gửi: {names}.",
  "status.messaging.orchestratorName": "Điều phối viên Slack",
  "status.messaging.orchestratorTitle": "Trả lời trên Slack và trao đổi với cả nhóm",
  "status.messaging.discordNoAgent":
    "Chưa có agent nào trả lời tại đây. Hãy thêm Điều phối viên Discord trong OpenBot.",
  "status.messaging.discordOrchestratorName": "Điều phối viên Discord",
  "status.messaging.discordOrchestratorTitle": "Trả lời trên Discord và trao đổi với cả nhóm",
  "status.messaging.integrationsSection": "Tích hợp",
  "status.messaging.signInReceived": "OpenBot đã nhận cài đặt Slack. Bạn có thể đóng tab này.",
  "status.messaging.signInUnknown": "OpenBot không khởi tạo lượt cài đặt Slack này. Hãy bắt đầu lại trong OpenBot.",
  "status.messaging.telegramNoAgent":
    "Chưa có agent nào trả lời tại đây. Trong OpenBot, hãy mở Kho tiện ích > Ứng dụng > Telegram rồi nhấn Thêm agent.",
  "status.messaging.telegramLinked":
    "OpenBot đã kết nối với đoạn chat này. Hãy nhắc tới {bot} hoặc trả lời tin nhắn của OpenBot để hỏi các agent.",
  "status.messaging.telegramNotLinked":
    "OpenBot chưa kết nối với đoạn chat này. Để kết nối, hãy mở ứng dụng OpenBot và vào Kho tiện ích → Ứng dụng → Telegram. Trên máy tính, trước tiên hãy chọn Kết nối Telegram, hoặc Liên kết đoạn chat nếu bạn đã có đoạn chat được liên kết. Sau đó chọn Thêm vào nhóm hoặc Mở chat trực tiếp.",
  "status.messaging.telegramLinkTaken":
    "Một tài khoản OpenBot khác đang kết nối với đoạn chat này. Để kết nối với OpenBot của bạn, trước tiên hãy ngắt kết nối ở tài khoản kia: Kho tiện ích → Ứng dụng → Telegram → Ngắt kết nối.",
  "status.messaging.telegramLinkLimit":
    "Máy chủ OpenBot này đã đạt số đoạn chat Telegram tối đa. Để kết nối đoạn chat này, hãy ngắt kết nối một đoạn chat khác trong OpenBot: Kho tiện ích → Ứng dụng → Telegram.",
  "status.messaging.telegramLinkExpired":
    "Liên kết này đã hết hạn hoặc đã được sử dụng. Trong OpenBot, hãy vào Kho tiện ích → Ứng dụng → Telegram. Trên máy tính, trước tiên hãy chọn Kết nối Telegram, hoặc Liên kết đoạn chat nếu bạn đã có đoạn chat được liên kết. Sau đó chọn lại Mở chat trực tiếp hoặc Thêm vào nhóm.",
  "status.messaging.telegramLinkFailed":
    "OpenBot không thể kết nối đoạn chat này. Hãy đợi vài phút. Sau đó, trong OpenBot, vào Kho tiện ích → Ứng dụng → Telegram. Trên máy tính, trước tiên hãy chọn Kết nối Telegram, hoặc Liên kết đoạn chat nếu bạn đã có đoạn chat được liên kết. Tiếp theo, chọn lại Thêm vào nhóm hoặc Mở chat trực tiếp.",
  "status.messaging.telegramLinkRefusedGroup":
    "OpenBot không thể kết nối nhóm này. Nguyên nhân có thể do liên kết đã hết hạn, máy chủ OpenBot đã đạt số đoạn chat tối đa hoặc một tài khoản OpenBot khác đang kết nối với nhóm. Trong OpenBot, hãy vào Kho tiện ích → Ứng dụng → Telegram. Trên máy tính, trước tiên hãy chọn Kết nối Telegram, hoặc Liên kết đoạn chat nếu bạn đã có đoạn chat được liên kết. Sau đó chọn lại Thêm vào nhóm.",
  "status.messaging.telegramOrchestratorName": "Điều phối viên Telegram",
  "status.messaging.telegramOrchestratorTitle": "Trả lời trên Telegram và trao đổi với cả nhóm",
  "status.messaging.whatsappGroupFailed": "Tôi không hoàn tất được yêu cầu của bạn.",
  "status.messaging.whatsappNoAgent":
    "Chưa có agent nào trả lời tại đây. Hãy thêm Điều phối viên WhatsApp trong OpenBot.",
  "status.messaging.whatsappApprovalMenu": "Trả lời 1 để phê duyệt hoặc 2 để từ chối.",
  "status.messaging.whatsappStopMenu": "Trả lời stop để dừng.",
  "status.messaging.whatsappQuotedMedia": "Tệp đính kèm",
  "status.messaging.whatsappPairingCode":
    "Số này chỉ trả lời những người được chủ sở hữu cho phép. Hãy gửi mã này cho chủ sở hữu: {code}",
  "status.messaging.whatsappPairingApproved": "Giờ bạn đã có thể gửi yêu cầu tới số này.",
  "status.messaging.whatsappOwnChat": "Nhắn tin cho chính mình",
  "status.messaging.whatsappWelcomeOwn":
    "👋 *Đã kết nối OpenBot*\n\nNhắn tại đây để hỏi các agent của bạn. Điều phối viên WhatsApp sẽ trả lời hoặc giao việc cho đúng agent.\n\nGửi *stop* để dừng yêu cầu.",
  "status.messaging.whatsappWelcomeDedicated":
    "👋 *Đã kết nối OpenBot*\n\nNhững người bạn cho phép trong OpenBot hiện có thể nhắn tới số này. Người mới sẽ nhận được một mã: hãy phê duyệt trong OpenBot tại mục Yêu cầu.\n\nGửi *stop* để dừng yêu cầu.",
  "status.messaging.whatsappOtherOpenBot":
    "Một OpenBot khác đang liên kết với số WhatsApp này nên bạn có thể nhận hai câu trả lời. Để khắc phục, hãy mở Thiết bị đã liên kết trong WhatsApp trên điện thoại và đăng xuất OpenBot bạn không dùng.",
  "status.messaging.whatsappPaused":
    "OpenBot tạm ngừng trả lời tại đây trong 10 phút vì có quá nhiều tin nhắn gửi đến trong thời gian ngắn. Nếu có một OpenBot khác đang liên kết với số này, hãy mở Thiết bị đã liên kết trong WhatsApp trên điện thoại và đăng xuất OpenBot bạn không dùng.",
  "status.messaging.whatsappNotDelivered": "WhatsApp không chấp nhận câu trả lời này nên người nhận chưa nhận được.",
  "status.messaging.whatsappPartlyDelivered":
    "WhatsApp không chấp nhận toàn bộ câu trả lời này nên người nhận chỉ nhận được một phần.",
  "status.messaging.whatsappOrchestratorName": "Điều phối viên WhatsApp",
  "status.messaging.whatsappOrchestratorTitle": "Trả lời trên WhatsApp và trao đổi với cả nhóm",
} as const satisfies PartialTranslation<typeof source>;
