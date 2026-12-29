import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/workflow";

export const messages = {
  "error.workflow.missing": "Quy trình này không còn tồn tại.",
  "error.workflow.versionMissing": "Phiên bản này của quy trình không còn tồn tại.",
  "error.workflow.annotation": "Văn bản, ghi chú và hình khối không thể có kết nối.",
  "error.workflow.port": "Bước không thể nhận loại đầu vào này.",
  "error.workflow.unknownValue":
    "OpenBot này không nhận diện được một cài đặt của bước. Hãy cập nhật OpenBot rồi thử lại.",
  "error.workflow.branch": "Chỉ bước điều kiện mới có thể có kết nối Có và Không.",
  "error.workflow.conditionBranch": "Mỗi kết nối đi ra từ điều kiện phải là Có hoặc Không.",
  "error.workflow.duplicateEdge": "Hai bước này đã có kết nối này rồi.",
  "error.workflow.serverTooOld":
    "Máy chủ này không hỗ trợ quy trình. Hãy cập nhật OpenBot trên máy tính đang chạy máy chủ đó.",
  "error.workflow.newerSteps":
    "Quy trình này có các bước từ phiên bản OpenBot mới hơn. Hãy cập nhật OpenBot để chỉnh sửa.",
  "error.workflow.nodeUnsupported": "Phiên bản OpenBot này chưa thể chạy các bước hình ảnh, tệp và tin nhắn.",
  "error.workflow.approvalAlone":
    "Bước phê duyệt không thể chạy riêng lẻ. Hãy chạy toàn bộ quy trình hoặc chạy từ bước này.",
  "error.workflow.interrupted": "OpenBot đã dừng trong lúc bước này đang chạy. Hãy chạy lại bước.",
  "error.workflow.agentMissing": "Hãy chọn một agent cho bước này.",
  "error.workflow.handoffFailed": "OpenBot không thể gửi bước này tới agent của nó.",
  "error.workflow.agentStepEnded": "Tin nhắn của agent cho bước này đã bị gỡ trước khi agent trả lời.",
  "error.workflow.agentStepStopped": "Agent đã dừng trước khi trả lời bước này. Hãy chạy lại bước.",
  "error.workflow.conditionUnclear": "Mô hình không trả lời Có hoặc Không.",
  "error.workflow.answerInvalid":
    "Câu trả lời không có đủ các trường mà bước này yêu cầu: {fields}. Hãy chạy lại bước.",
  "error.workflow.answerSetup":
    "Các trường câu trả lời của quy trình này gặp lỗi tại đây: {fields}. Hãy sửa lại quy trình rồi chạy lại bước.",
  "error.workflow.answerSourceEnded":
    "Các trường này chưa có giá trị vì bước cung cấp chúng chưa hoàn tất: {fields}. Hãy chạy lại bước đó trước.",
  "error.workflow.runInputInvalid":
    "Đầu vào lượt chạy không khớp với các trường câu trả lời của bộ kích hoạt: {fields}. Hãy gửi một đối tượng JSON chứa các trường này.",
  "error.workflow.sourceNotDone":
    "Một bước trước bước này đã thất bại hoặc bị dừng ở lần chạy trước. Hãy chạy lại bước đó trước.",
  "error.workflow.checkInvalid": "Điều kiện kiểm tra của bước này không hợp lệ. Hãy sửa lại rồi chạy lại bước.",
  "error.workflow.modelFailed": "Mô hình không thể trả lời. Hãy chạy lại bước.",
  "error.workflow.modelNoAnswer":
    "Mô hình không đưa ra câu trả lời dùng được. Hãy chọn mô hình khác, hoặc chạy lại bước này.",
  "error.workflow.modelStopped": "Mô hình đã dừng trước khi trả lời. Hãy chạy lại bước này, hoặc chọn mô hình khác.",
  "error.workflow.modelTimedOut":
    "Mô hình không trả lời kịp thời. Hãy chọn mức suy luận thấp hơn hoặc mô hình nhanh hơn cho bước này, rồi chạy lại.",
  "error.workflow.modelToolUse":
    "Mô hình đã cố dùng công cụ, nhưng bước này chỉ có thể trả lời bằng văn bản. Hãy chạy lại bước hoặc chọn một mô hình khác.",
  "error.workflow.modelImageUnsupported":
    "Mô hình của bước này không thể đọc hình ảnh. Hãy chọn mô hình có hỗ trợ hoặc gỡ kết nối hình ảnh.",
  "error.workflow.modelImageType":
    "Bước mô hình chỉ đọc được ảnh PNG, JPEG, GIF và WebP. Hãy kết nối ảnh thuộc một trong các định dạng này.",
  "error.workflow.modelUnavailable": "Mô hình của bước này không khả dụng. Hãy chọn mô hình khác cho bước này.",
  "error.workflow.providerNoSteps":
    "{provider} không chạy được các bước của quy trình. Hãy chọn mô hình của nhà cung cấp khác cho bước này.",
  "error.workflow.providerBusy": "Nhà cung cấp đang bận. Hãy đợi vài phút rồi chạy lại bước.",
  "error.workflow.providerOffline":
    "OpenBot không thể kết nối tới nhà cung cấp. Hãy kiểm tra kết nối mạng rồi chạy lại bước.",
  "error.workflow.providerBilling":
    "Tài khoản không còn tín dụng hoặc gói cước không bao gồm mô hình này. Hãy kiểm tra gói cước hoặc chọn mô hình khác.",
  "error.workflow.modelRefused": "Nhà cung cấp không cho phép tài khoản này dùng mô hình này. Hãy chọn mô hình khác.",
  "error.workflow.modelRefusedReason":
    'Hãy chọn mô hình khác. Nhà cung cấp không cho phép tài khoản này dùng mô hình này: "{reason}"',
  "error.workflow.contentBlocked":
    "Nhà cung cấp đã chặn dữ liệu đầu vào. Hãy thay đổi đầu vào hoặc prompt, rồi chạy lại bước.",
  "error.workflow.inputTooLong": "Đầu vào quá dài đối với mô hình này. Hãy rút gọn lại hoặc chọn mô hình khác.",
  "error.workflow.requestRefused": "Nhà cung cấp không chấp nhận bước này. Hãy chọn mô hình khác.",
  "error.workflow.requestRefusedReason": 'Hãy chọn mô hình khác. Nhà cung cấp không chấp nhận bước này: "{reason}"',
  "error.workflow.providerRefused": 'Hãy chọn mô hình khác hoặc chạy lại bước. Nhà cung cấp phản hồi: "{reason}"',
  "error.workflow.modelBusy": "Đang có một yêu cầu mô hình khác chạy. Hãy chạy lại bước sau ít phút.",
  "error.workflow.mediaFailed": "Mô hình không thể tạo hình ảnh hoặc video. Hãy chạy lại bước.",
  "error.workflow.mediaNotMade": "Mô hình không tạo hình ảnh hoặc video. Mô hình phản hồi: {answer}",
  "error.workflow.pictureMissing": "Hình ảnh không còn trên máy chủ. Hãy gửi lại hình ảnh.",
  "error.workflow.pictureType": "Hãy dùng ảnh PNG, JPEG hoặc WebP.",
  "error.workflow.assetType":
    "Hãy dùng ảnh PNG, JPEG hoặc WebP, video MP4 hoặc MOV, hoặc tệp âm thanh MP3, M4A, WAV, AAC, OGG hay FLAC.",
  "error.workflow.mediaInputMissing": "Hình ảnh từ một bước phía trước không khả dụng. Hãy chạy lại bước đó.",
  "error.workflow.mediaEmptyRequest":
    "Hãy viết mô tả hoặc chạy các bước phía trước để truyền văn bản hay hình ảnh vào.",
  "error.workflow.mediaInputNotImage": "Bước này chỉ nhận hình ảnh, không nhận video. Hãy gỡ kết nối từ video.",
  "error.workflow.mediaInputTooLarge":
    "Một hình ảnh cho bước này quá lớn. Hãy dùng các ảnh tối đa 7 MB mỗi ảnh và tổng cộng không quá 14 MB.",
  "error.workflow.mediaInputType":
    "Mô hình này chỉ nhận ảnh PNG, JPEG và WebP. Hãy kết nối ảnh thuộc một trong các định dạng này.",
  "error.workflow.creditMediaPictureRequired":
    "Mô hình này cần một hình ảnh. Hãy kết nối một bước hình ảnh vào bước này rồi chạy lại.",
  "error.workflow.creditMediaPromptRequired":
    "Mô hình này cần một mô tả. Hãy viết mô tả trong bước này hoặc kết nối một bước văn bản vào.",
  "error.workflow.mediaInputNotClip": "Đầu vào này chỉ nhận tệp video và âm thanh. Hãy gỡ kết nối từ tệp đó.",
  "error.workflow.stepMissing": "Bước này không còn tồn tại.",
  "error.workflow.nodeMissing": "Bước này không có trong quy trình.",
  "error.workflow.runMissing": "Lượt chạy này không còn tồn tại.",
  "error.workflow.queuedMissing": "Sự kiện đang chờ này không còn tồn tại.",
  "error.workflow.githubItemBusy":
    "Một lần chạy cho issue hoặc pull request này vẫn đang mở. Sự kiện này sẽ bắt đầu khi lần chạy đó kết thúc.",
  "error.workflow.notRetryable": "Chỉ bước bị thất bại hoặc đã dừng mới có thể chạy lại.",
  "error.workflow.noDecision": "Bước này không chờ quyết định nào.",
  "error.workflow.outputPlaceMissing": "Hãy chọn nơi nhắn tin cho đầu ra này.",
  "error.workflow.outputChannelMissing": "Hãy chọn một kênh cho đầu ra này.",
  "error.workflow.outputChannelFailed": "OpenBot không thể đăng kết quả vào kênh. Hãy chạy lại bước.",
  "error.workflow.discordNoMessage":
    "Đầu ra này tác động lên tin nhắn Discord đã khởi chạy quy trình. Hãy bắt đầu lượt chạy từ một lượt nhắc tên trên Discord, hoặc chọn Đăng trong kênh.",
  "error.workflow.slackNoMessage":
    "Đầu ra này tác động lên tin nhắn Slack đã khởi chạy quy trình. Hãy bắt đầu lượt chạy từ một lượt nhắc tên trên Slack, hoặc chọn Đăng trong kênh.",
  "error.workflow.telegramNoMessage":
    "Đầu ra này tác động lên tin nhắn Telegram đã khởi chạy quy trình. Hãy bắt đầu lượt chạy từ một lượt nhắc tên trên Telegram, hoặc chọn Đăng trong đoạn chat.",
  "error.workflow.emailNoMessage":
    "Đầu ra này trả lời email đã khởi chạy lần chạy. Hãy khởi chạy từ một email mới trong hộp thư này, hoặc chọn Email mới.",
  "error.workflow.emailNoRecipient": "Thêm một địa chỉ trong Đến.",
  "error.workflow.emailNoSubject": "Thêm tiêu đề cho email.",
  "error.workflow.emailMailboxGone": "Hộp thư của đầu ra này đã bị xóa. Hãy chọn lại hộp thư.",
  "error.workflow.emailOff":
    "OpenBot hiện không kết nối được với hộp thư. Hãy kiểm tra hộp thư trong Email, rồi thử lại.",
  "error.workflow.emailRefused": "Máy chủ thư đã từ chối email. Hãy kiểm tra địa chỉ và dung lượng email.",
  "error.workflow.emailUncertain":
    "Email bị dừng trên đường đi. Email có thể đã được gửi. Hãy xem trong thư mục Đã gửi trước khi thử lại.",
  "error.workflow.emailDisabled":
    "Email đang tắt trên máy chủ này. Chủ sở hữu hoặc quản trị viên có thể bật trong cài đặt máy chủ.",
  "error.workflow.outputConnectionOff":
    "Kết nối nhắn tin của đầu ra này đang tắt hoặc đã bị gỡ. Hãy chọn lại nơi nhận.",
  "error.workflow.outputNotRunning": "Kết nối nhắn tin hiện không chạy. Hãy thử lại khi kết nối đang hoạt động.",
  "error.workflow.outputRefused": "Nơi nhận đã từ chối bài đăng. Hãy đảm bảo OpenBot có quyền đăng tại đó.",
  "error.workflow.outputUncertain":
    "Bài đăng bị gián đoạn giữa chừng. Một phần nội dung có thể đã được đăng lên nơi nhận. Hãy kiểm tra trước khi thử lại.",
  "error.workflow.tooLarge":
    "Quy trình này quá lớn để lưu. Hãy gỡ bớt một số hình vẽ hoặc đoạn văn bản dài, rồi thử lại.",
  "error.workflow.tooLargeToSend":
    "Quy trình này quá lớn để gửi sang máy tính khác. Hãy mở quy trình trên máy tính đang chạy máy chủ.",
  "error.workflow.webhookMissing": "Bước này không phải bộ kích hoạt webhook. Hãy lưu quy trình rồi thử lại.",
  "error.workflow.githubActionMissing": "Hãy chọn thao tác mà đầu ra này sẽ thực hiện trên GitHub.",
  "error.workflow.githubRepositoryMissing": "Hãy chọn một kho mã nguồn cho đầu ra này.",
  "error.workflow.githubItemMissing":
    "Đầu ra này chưa có issue hoặc pull request. Hãy bắt đầu lượt chạy từ sự kiện GitHub hoặc điền mã số vào đầu vào.",
  "error.workflow.githubItemOtherRepository":
    "Sự kiện GitHub đến từ {eventRepository}, nhưng đầu ra này được đặt cho {repository}. Hãy đặt kho của đầu ra thành “Giống trình kích hoạt”, hoặc điền số vào đầu vào.",
  "error.workflow.githubPullRequestOnly": "Thao tác này chỉ hoạt động trên pull request.",
  "error.workflow.githubTextMissing": "Đầu ra này chưa có văn bản để gửi. Hãy kết nối một bước tạo văn bản vào.",
  "error.workflow.githubEventText":
    "Đầu ra này không thể gửi trực tiếp sự kiện thô của bộ kích hoạt. Hãy đặt một agent ở giữa bộ kích hoạt và đầu ra này.",
  "error.workflow.githubChoiceMissing": "Hãy chọn nhãn hoặc người phụ trách cho đầu ra này.",
  "error.workflow.githubChoseNothing": "Mô hình chưa chọn nhãn hoặc người nào trong kho mã nguồn này.",
  "error.workflow.githubNotConnected": "Hãy kết nối GitHub trên máy tính đang chạy quy trình này.",
  "error.workflow.githubNoAccess":
    "Ứng dụng GitHub của OpenBot không thể xem kho mã nguồn hoặc mục này. Hãy mở GitHub và cấp quyền truy cập.",
  "error.workflow.githubNoWrite":
    "Ứng dụng GitHub của OpenBot không thể thay đổi kho mã nguồn này. Hãy mở GitHub và cấp quyền ghi.",
  "error.workflow.githubLocked": "Cuộc trò chuyện này đã bị khóa trên GitHub.",
  "error.workflow.githubRefused": "GitHub đã từ chối thay đổi: {detail}",
  "error.workflow.githubUnreachable": "OpenBot không thể kết nối tới GitHub. Hãy chạy lại bước.",
  "error.workflow.githubUncertain":
    "Thay đổi bị gián đoạn giữa chừng và có thể đã được áp dụng trên GitHub. Hãy kiểm tra trên GitHub trước khi chạy lại bước.",
  "error.workflow.githubNoEvent": "GitHub không có issue hoặc pull request nào khớp để khởi chạy bộ kích hoạt này.",
  "error.workflow.sunraSignIn": "Hãy đăng nhập Sunra trong mục Ứng dụng để dùng các mô hình Sunra.",
  "error.workflow.sunraNoCredits":
    "Tài khoản Sunra của bạn không đủ tín dụng. Hãy nạp thêm tín dụng tại sunra.ai/pricing rồi chạy lại bước.",
  "error.workflow.sunraNeedsPlan":
    "Mô hình Sunra này cần gói cước Sunra. Hãy đăng ký gói tại sunra.ai/pricing hoặc chọn mô hình khác.",
  "error.workflow.sunraTeamInputs":
    "Sunra chỉ dùng hình ảnh đầu vào với tài khoản Cá nhân. Hãy chọn tài khoản Cá nhân của bạn trong Sunra hoặc gỡ kết nối hình ảnh.",
  "error.workflow.sunraFailed": "Sunra không thể tạo tệp: {reason}",
  "error.workflow.sunraTimeout":
    "Sunra không hoàn tất tệp kịp thời. Hãy kiểm tra dự án OpenBot trên sunra.ai trước khi chạy lại bước.",
  "error.workflow.higgsfieldSignIn": "Hãy đăng nhập Higgsfield trong mục Ứng dụng để dùng các mô hình Higgsfield.",
  "error.workflow.higgsfieldNoCredits":
    "Tài khoản Higgsfield của bạn không đủ tín dụng. Hãy nạp thêm tín dụng tại higgsfield.ai/pricing rồi chạy lại bước.",
  "error.workflow.higgsfieldNeedsPlan":
    "Mô hình Higgsfield này cần gói cước Higgsfield. Hãy đăng ký gói tại higgsfield.ai/pricing hoặc chọn mô hình khác.",
  "error.workflow.higgsfieldBlocked":
    "Higgsfield không tạo tệp vì bộ kiểm duyệt nội dung đã chặn. Hãy sửa prompt hoặc hình ảnh đầu vào, rồi chạy lại bước.",
  "error.workflow.higgsfieldFramesWithReferences":
    "Mô hình Higgsfield này không dùng được khung hình đầu hoặc cuối cùng lúc với tư liệu tham khảo. Hãy gỡ khung hình hoặc tư liệu tham khảo, rồi chạy lại bước này.",
  "error.workflow.higgsfieldFailed": "Higgsfield không thể tạo tệp: {reason}",
  "error.workflow.higgsfieldTimeout":
    "Higgsfield không hoàn tất tệp kịp thời. Hãy kiểm tra lịch sử trên higgsfield.ai trước khi chạy lại bước.",
} as const satisfies PartialTranslation<typeof source>;
