import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/backend";

export const messages = {
  "error.backend.eventsUnavailable": "Sự kiện không khả dụng trên máy host này.",
  "error.backend.databaseIntegrity": "Cơ sở dữ liệu OpenBot không vượt qua kiểm tra toàn vẹn.",
  "error.backend.creditsHoldAdminOnly":
    "Chỉ chủ sở hữu hoặc quản trị viên máy chủ này mới có thể cho phép agent dùng tín dụng.",
  "error.backend.creditsHoldShort": "Hiện chưa có đủ tín dụng.",
  "error.backend.creditsHoldAgentsOff":
    "Agent trên máy chủ này không thể dùng tín dụng. Hãy nhờ chủ sở hữu hoặc quản trị viên máy chủ bật tính năng này.",
  "error.backend.webhookRouteLimit": "Một máy host có thể có tối đa {limit} tác vụ định kỳ webhook.",
  "error.backend.webhookSettingsInvalid": "Hãy kiểm tra cài đặt webhook rồi thử lại.",
  "error.backend.webhookSenderSecretInvalid":
    "Hãy dán đầy đủ mã bí mật ký từ bên gửi. Mã dài từ 16 đến 1024 ký tự và không có khoảng trắng.",
  "error.backend.webhookRouteUnavailable":
    "Đường dẫn webhook công khai chưa sẵn sàng. Hãy kiểm tra kết nối máy host rồi thử lại.",
  "error.backend.webhookTestUnavailable":
    "Máy host hiện không thể nhận sự kiện kiểm thử. Hãy đảm bảo máy đã đăng nhập rồi thử lại.",
  "error.backend.webhookTestFailed": "Sự kiện kiểm thử chưa đến được tác vụ định kỳ. Hãy thử lại.",
  "error.backend.browserViewRemoteOnly": "Chế độ xem trình duyệt trực tiếp chỉ dành cho máy host từ xa.",
  "error.backend.browserViewUnsupported": "Máy host từ xa này không hỗ trợ xem trình duyệt trực tiếp.",
  "error.backend.browserViewLimit": "Đang mở quá nhiều khung xem trình duyệt trên máy host này.",
  "error.backend.browserViewEnded": "Phiên xem trực tiếp trang này đã kết thúc.",
  "error.backend.browserViewFailed": "Phiên xem trực tiếp trang này gặp lỗi.",
  "error.backend.windowTemporarilyUnavailable": "Cửa sổ OpenBot tạm thời không khả dụng.",
  "error.backend.windowUnavailable": "Cửa sổ OpenBot không khả dụng.",
  "error.backend.sunshineApiHttp": "Sunshine API gặp lỗi với mã HTTP {status}.",
  "error.backend.sunshinePortsUnavailable": "Không thể cấp phát nhóm cổng Sunshine trống cho Màn hình từ xa.",
  "error.backend.moonlightPortsUnavailable": "Không thể cấp phát dải cổng Moonlight WebRTC trống cho Màn hình từ xa.",
  "error.backend.iceServerNoPort": "Máy chủ ICE của Màn hình từ xa không nhận được cổng.",
  "error.backend.remoteDesktopStoppedWhileStarting": "Môi trường chạy Màn hình từ xa đã bị dừng trong lúc khởi động.",
  "error.backend.sunshineNotStarted": "Sunshine không khởi động được trên nhóm cổng đã cấp phát.",
  "error.backend.moonlightNoHost": "Moonlight chưa có máy host cục bộ nào được ghép nối.",
  "error.backend.sunshineNoDesktop": "Sunshine chưa công bố ứng dụng Desktop.",
  "error.backend.sunshineAmbiguousPairing": "Sunshine trả về các yêu cầu ghép nối cục bộ không rõ ràng.",
  "error.backend.sunshineNoPairingRequest": "Sunshine không nhận được yêu cầu ghép nối cục bộ như dự kiến.",
  "error.backend.moonlightPairingHttp": "Ghép nối Moonlight thất bại với mã HTTP {status}.",
  "error.backend.moonlightRejectedPairing": "Moonlight đã từ chối ghép nối Sunshine.",
  "error.backend.moonlightNoPin": "Moonlight không trả về mã PIN ghép nối.",
  "error.backend.moonlightPairingIncomplete": "Ghép nối Moonlight chưa hoàn tất.",
  "error.backend.moonlightWebNotEmbedded": "Moonlight Web không phải là bản dựng nhúng của OpenBot.",
  "error.backend.moonlightEmptyResponse": "Moonlight trả về phản hồi trống.",
  "error.backend.remoteDesktopTimeout": "Yêu cầu Màn hình từ xa đã hết thời gian chờ.",
  "error.backend.moonlightApiHttp": "Moonlight API gặp lỗi với mã HTTP {status}.",
  "error.backend.sunshineExited": "Sunshine đã thoát trước khi HTTPS API trên cổng {port} sẵn sàng.",
  "error.backend.sunshineNoAnswer": "Sunshine không phản hồi.",
  "error.backend.sunshineTlsUnexpected": "Sunshine trả về chứng chỉ TLS bất thường.",
  "error.backend.moonlightWebExited": "Moonlight Web đã thoát trước khi {url} sẵn sàng.",
  "error.backend.moonlightWebNotReady": "Moonlight Web chưa sẵn sàng.",
  "error.backend.channelDeleteUnsupported": "Máy chủ này không hỗ trợ xóa kênh.",
  "error.backend.browserNavigateUnsupported":
    "Máy host từ xa này không hỗ trợ điều hướng thanh địa chỉ trong thẻ hiện có.",
  "error.backend.browserUserControlBusy":
    "Thẻ trình duyệt này đang chờ nhập thông tin bí mật. Hãy trả lời yêu cầu đó trước.",
  "error.backend.browserTeachBusy": "Đang có người khác điều khiển thẻ trình duyệt này. Hãy thử lại khi họ hoàn tất.",
  "error.backend.browserTeachUnavailable": "Thẻ trình duyệt này không có agent nào có thể học tác vụ.",
  "error.backend.browserTeachUnsupported": "Máy host từ xa này không hỗ trợ ghi lại tác vụ.",
  "error.backend.browserUserControlUnsupported":
    "Máy host từ xa này không hỗ trợ tiếp quản điều khiển thẻ trình duyệt.",
  "error.backend.browserSignInUnsupported": "Máy host từ xa này không thể nhận lượt đăng nhập từ máy tính này.",
  "error.backend.browserSignInOpenFailed": "OpenBot không thể mở cửa sổ đăng nhập.",
  "error.backend.browserSignInLoadFailed":
    "OpenBot không thể tải trang trong cửa sổ đăng nhập. Hãy kiểm tra kết nối mạng rồi mở lại cửa sổ đăng nhập.",
  "error.backend.browserSignInReadFailed": "OpenBot không thể đọc thông tin đăng nhập từ cửa sổ.",
  "error.backend.browserSignInSitePrompt":
    "Trang web này yêu cầu tên người dùng và mật khẩu riêng. OpenBot không thể gửi kiểu đăng nhập đó từ máy tính này.",
  "error.backend.browserStopUnsupported": "Máy host từ xa này không thể dừng tải trang.",
  "error.backend.browserSiteDataUnsupported": "Máy host từ xa này không thể xóa dữ liệu trang web.",
  "error.backend.browserSiteDataUnavailable": "Thẻ này không hiển thị trang web nào nên không có dữ liệu để xóa.",
  "error.backend.browserSiteDataMoved": "Thẻ này giờ hiển thị trang web khác nên chưa xóa gì. Hãy mở lại menu của thẻ.",
  "error.backend.browserLocationFailed": "Không thể đặt vị trí cho trang.",
  "error.backend.browserPermissionsUnsupported": "Máy host từ xa này không thể trả lời yêu cầu vị trí.",
  "error.backend.browserLocationRequired": "Hãy gửi vị trí thiết bị để cho phép yêu cầu.",
  "error.backend.browserHttpSignInInactive": "Trang web này không còn yêu cầu đăng nhập. Hãy tải lại trang để thử lại.",
  "error.backend.browserHttpSignInUnsupported": "Máy host từ xa này không thể nhận đăng nhập trang web.",
  "error.backend.browserElementNotesUnavailable": "Ghi chú phần tử trang không khả dụng trên thẻ hoặc máy host này.",
  "error.backend.browserElementNotesLimit":
    "Thẻ này có tối đa {limit} ghi chú. Hãy gửi hoặc xóa bớt ghi chú để thêm mới.",
  "error.backend.sharedDataLocalOnly": "Dữ liệu dùng chung được quản lý trên máy tính chạy các agent này.",
  "error.backend.browserUrlProtocol": "Chỉ cho phép URL trình duyệt HTTP(S).",
  "error.backend.sunshineNotReady": "Sunshine chưa sẵn sàng.",
  "error.backend.sunshineNotReadyReason": "Sunshine chưa sẵn sàng. {reason}",
  "error.backend.channelLeadModelUnavailable": "Mô hình của trưởng nhóm kênh hiện không khả dụng.",
  "error.backend.contextCompactionIneffective":
    "Thu gọn ngữ cảnh không làm đoạn chat này nhỏ hơn: sau hai lần thu gọn, đoạn chat vẫn dùng {percent}% cửa sổ ngữ cảnh của mô hình nên OpenBot ngừng thu gọn. Công cụ và chỉ dẫn chiếm phần lớn cửa sổ ngữ cảnh. Hãy tắt các máy chủ MCP hoặc tính năng điều khiển máy tính mà agent này không cần, hoặc chọn mô hình có cửa sổ ngữ cảnh lớn hơn, rồi bắt đầu đoạn chat mới.",
  "error.backend.contextCompactionStopped":
    "Hai lần thu gọn đoạn chat này liên tiếp bị lỗi nên OpenBot ngừng tự động thu gọn. Mỗi lần thử đều gửi toàn bộ đoạn chat tới mô hình và tiêu tốn hạn mức gói của bạn. Hãy chọn Thu gọn ngay để thử lại hoặc bắt đầu đoạn chat mới.",
  "error.backend.contextCompactionRetrying":
    "Nhà cung cấp không thu gọn được đoạn chat này và đang thử lại. Tin nhắn mới trong đoạn chat sẽ chờ đến khi thu gọn xong. Nếu quá lâu chưa xong, OpenBot sẽ dừng thu gọn và gửi tin nhắn của bạn.",
  "error.backend.contextCompactionFailed":
    "Thu gọn đoạn chat này thất bại. Đoạn chat không thay đổi. Các tin nhắn đang chờ sẽ được gửi tới agent ngay.",
  "error.backend.contextCompactionRefused":
    "{provider} đã từ chối nén đoạn chat này. Đoạn chat không thay đổi. Các tin nhắn đang chờ sẽ được gửi tới agent ngay. Hãy chọn Nén ngay để thử lại, hoặc bắt đầu đoạn chat mới.",
  "error.backend.contextCompactionRefusedStopped":
    "{provider} đã từ chối nén đoạn chat này. Hai lần nén liên tiếp thất bại nên OpenBot ngừng tự động nén đoạn chat này. Hãy chọn Nén ngay để thử lại, hoặc bắt đầu đoạn chat mới.",
  "error.backend.contextCompactionTimedOut":
    "Thu gọn đoạn chat này quá thời gian chờ nên OpenBot đã dừng lại. Đoạn chat không thay đổi. Các tin nhắn đang chờ sẽ được gửi tới agent ngay.",
  "error.backend.providerModelAtCapacity":
    "Mô hình đang quá tải. Nhà cung cấp sẽ thử lại sau vài phút. Để tiếp tục ngay, hãy dừng lượt chạy này và chọn mô hình khác.",
  "error.backend.providerModelRerouted":
    "OpenAI đã trả lời bằng {toModel}, không phải {fromModel}. Cài đặt agent của bạn không thay đổi.",
  "error.backend.providerModelReroutedCyber":
    "OpenAI đã trả lời bằng {toModel}, không phải {fromModel}, vì đã gắn cờ tài khoản này do nghi có hoạt động mạng rủi ro cao. Để dùng lại mô hình đã chọn, hãy xác minh tài khoản với OpenAI.",
  "error.backend.providerRetrying":
    "Nhà cung cấp gặp lỗi với yêu cầu này {attempts} lần và đang thử lại. Nếu agent không tiếp tục, hãy dừng lượt chạy.",
  "error.backend.providerRetryingNetwork":
    "Nhà cung cấp đã xử lý lỗi yêu cầu này {attempts} lần và đang thử lại. Lần gần nhất, kết nối tới nhà cung cấp bị lỗi. Nếu agent không tiếp tục, hãy dừng lượt.",
  "error.backend.providerRetryingTimeout":
    "Nhà cung cấp đã xử lý lỗi yêu cầu này {attempts} lần và đang thử lại. Lần gần nhất, nhà cung cấp không trả lời kịp. Nếu agent không tiếp tục, hãy dừng lượt.",
  "error.backend.providerRetryingRateLimited":
    "Nhà cung cấp đã xử lý lỗi yêu cầu này {attempts} lần và đang thử lại. Hiện nhà cung cấp đang giới hạn số yêu cầu nên việc này có thể mất vài phút. Để tiếp tục ngay, hãy dừng lượt và chọn mô hình khác.",
  "error.backend.providerRetryingServerError":
    "Nhà cung cấp đã xử lý lỗi yêu cầu này {attempts} lần và đang thử lại. Lần gần nhất, máy chủ của nhà cung cấp bận hoặc gặp lỗi. Nếu agent không tiếp tục, hãy dừng lượt.",
  "error.backend.providerRetryingSignIn":
    "Nhà cung cấp đã xử lý lỗi yêu cầu này {attempts} lần và đang thử lại. Lần gần nhất, nhà cung cấp không chấp nhận phiên đăng nhập. Nếu agent không tiếp tục, hãy dừng lượt.",
  "error.backend.providerRetryingLargeContext":
    "Nhà cung cấp gặp lỗi với yêu cầu này {attempts} lần và đang thử lại. Đoạn chat này dùng {percent}% cửa sổ ngữ cảnh của mô hình. Nếu agent không tiếp tục, hãy dừng lượt chạy: khi đó OpenBot sẽ thu gọn đoạn chat trước tin nhắn tiếp theo.",
  "error.backend.sharedDataUnavailable": "Dữ liệu dùng chung hiện không khả dụng.",
  "error.backend.sharedTableMissing": "Bảng này không còn tồn tại.",
  "error.backend.shuttingDown": "OpenBot đang tắt.",
  "error.backend.channelUnconfirmedStart":
    "Kênh có một phân công chưa xác nhận bắt đầu. Hãy kiểm tra kết quả trước khi xóa kênh.",
  "error.backend.channelNotFound": "Không tìm thấy kênh.",
  "error.backend.channelMemberUnavailable": "Một thành viên trong kênh hiện không khả dụng.",
  "error.backend.channelInstructionsTooLong":
    "Hãy rút ngắn chỉ dẫn xuống còn 2.000 ký tự. Chỉ dẫn dài hơn sẽ không được lưu.",
  "error.backend.channelWaitBeforeNewConversation":
    "Hãy đợi công việc trong kênh này dừng lại rồi mới bắt đầu cuộc trò chuyện mới.",
  "error.backend.channelWaitBeforeCompact": "Hãy đợi công việc trong kênh này dừng lại rồi mới thu gọn.",
  "error.backend.channelWaitBeforeDeleteHistory": "Hãy đợi công việc trong kênh này dừng lại rồi mới xóa lịch sử.",
  "error.backend.channelCompactUnavailable":
    "Hiện không có thành viên nào trong kênh này có thể thu gọn ngữ cảnh. Phải có thành viên trả lời trong kênh trước và nhà cung cấp của thành viên đó phải hỗ trợ thu gọn.",
  "error.backend.channelCompactNoSession":
    "Các thành viên trong kênh này chưa có cuộc trò chuyện nào để thu gọn. Hãy thu gọn sau khi có thành viên trả lời trong kênh.",
  "error.backend.channelCompactNotSupported":
    "Không có thành viên nào trong kênh này hỗ trợ thu gọn theo yêu cầu. Những thành viên có hỗ trợ sẽ tự động thu gọn ngữ cảnh khi gần đầy.",
  "error.backend.channelCompactProviderUnavailable":
    "Nhà cung cấp của các thành viên trong kênh hiện không hoạt động. Hãy làm mới nhà cung cấp rồi thu gọn lại kênh.",
  "error.backend.channelCompactSessionUnavailable":
    "Các thành viên không mở được cuộc trò chuyện kênh của mình để nén. Hãy gửi một tin nhắn trong kênh rồi nén lại.",
  "error.backend.channelCompactStartFailed":
    "Nhà cung cấp của các thành viên trong kênh chưa bắt đầu nén. Hãy nén kênh lại sau, hoặc bắt đầu cuộc trò chuyện mới.",
  "error.backend.channelMemberCompactNotStarted":
    "Agent này không nén được cuộc trò chuyện kênh của mình. Các thành viên khác trong kênh đã nén xong. Hãy nén kênh lại sau.",
  "error.backend.channelArchived": "Hãy khôi phục kênh này trước khi gửi tin nhắn hoặc thay đổi tác vụ.",
  "error.backend.channelArchiveRunning": "Hãy dừng công việc đang chạy trong kênh này rồi mới xóa.",
  "error.backend.channelReferenceUnavailable": "Tin nhắn kênh được tham chiếu không khả dụng.",
  "error.backend.channelTaskNotFound": "Không tìm thấy tác vụ kênh.",
  "error.backend.channelTaskComplete": "Tác vụ này đã hoàn tất.",
  "error.backend.channelTaskNotStopped": "Chỉ có thể hủy tác vụ đã dừng hoặc bị lỗi.",
  "error.backend.channelSelectAgent": "Hãy chọn một agent.",
  "error.backend.channelLeadRequired": "Hãy chọn trưởng nhóm kênh khả dụng hoặc giao tác vụ này cho một thành viên.",
  "error.backend.channelRoutingTooLong":
    "Yêu cầu này vượt quá giới hạn ngữ cảnh định tuyến. Hãy chọn một thành viên hoặc gửi yêu cầu ngắn hơn.",
  "error.backend.channelTaskMemberRequired": "Hãy chọn một thành viên cho tác vụ này.",
  "error.backend.channelPromptBlocked":
    "Codex đã chặn yêu cầu trước khi tác vụ bắt đầu. Hãy sửa yêu cầu hoặc giao lại tác vụ.",
  "error.backend.channelTaskStopped": "Đã dừng. Hãy tiếp tục hoặc giao lại tác vụ này.",
  "error.backend.channelSteerUnconfirmed":
    "Agent chưa xác nhận đã nhận tin nhắn mới của bạn. Hãy kiểm tra câu trả lời gần nhất của nó, rồi tiếp tục hoặc giao lại công việc này.",
  "error.backend.channelTaskUnconfirmed":
    "Lượt trước chưa có kết quả được xác nhận. Hãy kiểm tra công việc trước khi tiếp tục.",
  "error.backend.channelRoutingUnreadable":
    "Trưởng nhóm không thể định tuyến tin nhắn này. Hãy giao lại cho một thành viên.",
  "error.backend.channelRoutingFailed": "Định tuyến thất bại. Hãy chọn một thành viên hoặc thử lại.",
  "error.backend.channelLeadTimedOut":
    "Trưởng nhóm kênh không phản hồi kịp thời. Hãy chọn một thành viên hoặc thử lại.",
  "error.backend.channelLeadFailed":
    "Trưởng nhóm kênh không thể định tuyến tin nhắn này. Hãy chọn một thành viên hoặc thử lại.",
  "error.backend.channelLeadBusy":
    "Mô hình của trưởng nhóm hiện đang bận. Hãy thử lại sau vài phút hoặc chọn một thành viên.",
  "error.backend.channelLeadOffline": "Mô hình của trưởng nhóm bị mất kết nối. Hãy thử lại hoặc chọn một thành viên.",
  "error.backend.channelLeadSignIn":
    "Phiên đăng nhập nhà cung cấp của trưởng nhóm đã hết hạn. Hãy đăng nhập lại hoặc chọn một thành viên.",
  "error.backend.channelLeadModelGone":
    "Mô hình của trưởng nhóm không khả dụng. Hãy chọn mô hình khác cho trưởng nhóm hoặc chọn một thành viên.",
  "error.backend.channelLeadRefused":
    "Mô hình của trưởng nhóm đã từ chối yêu cầu này. Hãy chọn một thành viên hoặc chọn mô hình khác cho trưởng nhóm.",
  "error.backend.channelLeadNotPermitted":
    "Nhà cung cấp của trưởng nhóm đã từ chối quyền truy cập của tài khoản này. Hãy kiểm tra tài khoản hoặc chọn một thành viên.",
  "error.backend.channelLeadBilling":
    "Tài khoản của trưởng nhóm đã hết tín dụng hoặc gói cước không bao gồm mô hình này. Hãy kiểm tra gói cước hoặc chọn một thành viên.",
  "error.backend.channelLeadUsageLimit":
    "Mô hình của trưởng nhóm đã đạt giới hạn sử dụng. Hãy chọn một thành viên hoặc chọn mô hình khác cho trưởng nhóm.",
  "error.backend.channelLeadBlocked":
    "Nhà cung cấp của trưởng nhóm đã chặn yêu cầu này. Hãy sửa lại yêu cầu hoặc chọn một thành viên.",
  "error.backend.channelLeadSafetyBlocked":
    "Mô hình của agent phụ trách đã chặn yêu cầu này vì quy tắc an toàn. Tin nhắn trước đó trong kênh cũng có thể là nguyên nhân. Để tiếp tục, hãy giao lại tác vụ này cho một thành viên. Hoặc chọn Hủy tác vụ, bắt đầu cuộc trò chuyện mới trong Cài đặt kênh, rồi gửi lại yêu cầu với cách diễn đạt khác.",
  "error.backend.channelLeadNoAnswer":
    "Mô hình của trưởng nhóm không đưa ra câu trả lời. Hãy thử lại hoặc chọn một thành viên.",
  "error.backend.channelLeadProviderError":
    "Nhà cung cấp của trưởng nhóm gặp lỗi. Hãy thử lại sau vài phút hoặc chọn một thành viên.",
  "error.backend.channelLeadStopped":
    "Mô hình của trưởng nhóm đã dừng trước khi trả lời. Hãy thử lại hoặc chọn một thành viên.",
  "error.backend.channelRequestMemberRequired": "Hãy chọn một thành viên cho yêu cầu này.",
  "error.backend.channelDeliveryNotCreated": "Chưa tạo được lượt chuyển giao trong kênh.",
  "error.backend.channelAssignmentStopped": "Phân công trong kênh này đã bị dừng hoặc thay thế.",
  "error.backend.channelAssigneeUnavailable": "Agent được giao hiện không khả dụng.",
  "error.backend.channelAssigneeRemoved": "Thành viên được giao đã bị gỡ khỏi kênh.",
  "error.backend.channelAssigneeReassign": "Thành viên được giao hiện không khả dụng. Hãy giao lại tác vụ này.",
  "error.backend.channelAssignmentChanged": "Phân công trong kênh này đã thay đổi.",
  "error.backend.channelMemberRequired": "Hãy chọn một thành viên khả dụng trong kênh này.",
  "error.backend.memoryEssentialBudget":
    "Các ghi nhớ thiết yếu vượt quá giới hạn prompt. Hãy chuyển bớt mục sang tìm kiếm khi cần rồi thử lại.",
  "error.backend.memorySelectionConflict": "Ghi nhớ đã thay đổi. Hãy tải lại rồi thử lại.",
  "error.backend.memorySelectionUserControlled":
    "Người dùng kiểm soát lựa chọn ghi nhớ này. Hãy giữ nguyên lựa chọn của người dùng.",
  "error.backend.memorySearchQuery": "Hãy nhập một hoặc nhiều từ khóa tìm kiếm, tối đa 256 ký tự.",
  "error.backend.memoryOperationFailed": "Thao tác bộ nhớ thất bại. Hãy thử lại.",
  "error.backend.memoryGone": "Ghi nhớ này không còn tồn tại.",
  "error.backend.routineGone": "Tác vụ định kỳ này không còn tồn tại.",
  "error.backend.routineCheckScriptInvalid":
    "Tập lệnh kiểm tra phải là tên một tệp nằm trong thư mục scripts của agent.",
  "error.backend.routineEndTimeInvalid": "Giờ kết thúc phải là ngày giờ hợp lệ.",
  "error.backend.routineEndTimePassed": "Giờ kết thúc phải ở tương lai.",
  "error.backend.routineRunGone": "Lượt chạy tác vụ định kỳ này không còn tồn tại.",
  "error.backend.routineProviderFailures":
    "Yêu cầu tới nhà cung cấp đã thất bại trong ba lần chạy theo lịch gần nhất của “{name}”. Lịch vẫn đang hoạt động. Hãy kiểm tra lịch sử chạy và mô hình của agent.",
  "error.backend.routineRunFailedNoReason":
    "Lượt chạy dừng do lỗi nhưng không kèm nguyên nhân. Hãy mở lượt chạy để xem agent đã làm gì.",
  "error.backend.routineRunNotStarted": "OpenBot không mở được thư mục của agent nên lần chạy này không bắt đầu.",
  "error.backend.turnNotStarted": "Nhà cung cấp chưa bắt đầu lượt chạy này.",
  "error.backend.turnStartUnconfirmed":
    "{provider} chưa xác nhận kịp thời việc bắt đầu tin nhắn này. OpenBot không gửi lại để tránh chạy lặp hai lần. OpenBot sẽ chờ tối đa 5 phút để agent bắt đầu.",
  "error.backend.turnStartAbandoned": "Agent không bắt đầu xử lý tin nhắn này sau 5 phút. Hãy gửi lại tin nhắn.",
  "error.backend.routineResultConnectionOff": "Kết nối nhắn tin này đang tắt hoặc đã bị gỡ. Hãy chọn nơi nhận khác.",
  "error.backend.routineResultNoDelivery": "Lượt chạy này không có câu trả lời để gửi lại.",
  "error.backend.channelMemoryLimit": "Một kênh có thể có tối đa {limit} ghi nhớ.",
  "error.backend.channelRoutineLimit": "Một kênh có thể có tối đa {limit} tác vụ định kỳ.",
  "error.backend.agentRoutineLimit": "Một agent có thể có tối đa {limit} tác vụ định kỳ.",
  "error.backend.agentMemoryLimit": "Một agent có thể có tối đa {limit} ghi nhớ.",
  "error.backend.agentMemoryLimitReached":
    "Bạn đã dùng {saved}/{limit} ghi nhớ. Để lấy thêm chỗ trống, hãy cập nhật một ghi nhớ theo memoryId bằng nội dung gộp của hai ghi nhớ liên quan rồi xóa ghi nhớ còn lại, hoặc xóa một ghi nhớ không còn đúng nữa, sau đó thử lại.",
  "error.backend.agentMemoryArchivesLeastUsed":
    "Bạn có {saved}/{limit} ghi nhớ. Khi ghi nhớ này được lưu, ghi nhớ lâu nhất chưa dùng của bạn sẽ chuyển vào kho lưu trữ. search_memories cũng tìm được các ghi nhớ đã lưu trữ và khôi phục chúng.",
  "error.backend.agentMemoryArchiveFull":
    "Agent này có {limit} ghi nhớ và không ghi nhớ nào chuyển được vào kho lưu trữ. Hãy xóa hoặc lưu trữ một ghi nhớ trước.",
  "error.backend.agentMemoryLimitExceeded":
    "Bạn đang có {saved} ghi nhớ trong khi giới hạn là {limit}. Người dùng đã đặt giới hạn thấp hơn số ghi nhớ đã lưu. Đừng xóa ghi nhớ để lấy chỗ trống. Hãy báo cho người dùng rằng ghi nhớ này chưa được lưu.",
  "error.backend.channelHistoryArriving":
    "Một tin nhắn dùng chung vẫn đang được nhận. Hãy tiếp tục khi tin nhắn hoàn tất.",
  "error.backend.channelHistoryLeadRequired": "Hãy chọn trưởng nhóm kênh để chuẩn bị lịch sử dùng chung.",
  "error.backend.channelHistoryInvalid": "Bản tóm tắt lịch sử không hợp lệ. Hãy tiếp tục để thử lại.",
  "error.backend.channelContextTooLong":
    "Phân công này vượt quá giới hạn ngữ cảnh dùng chung. Hãy gửi yêu cầu ngắn hơn hoặc giao lại.",
  "error.backend.draftAttachmentLimit": "Chỉ giữ tối đa {limit} tệp đính kèm nháp.",
  "error.backend.recipientRequired": "Cần ít nhất một người nhận.",
  "error.backend.recipientLimit": "Một tin nhắn có thể có tối đa {limit} người nhận.",
  "error.backend.attachmentDraftGone": "Một tệp đính kèm không còn khả dụng. Hãy gỡ ra và đính kèm lại.",
  "error.backend.attachmentInQueueEdit": "Một tệp đính kèm thuộc về bản sửa trong hàng đợi.",
  "error.backend.messageEmpty": "Tin nhắn không được để trống.",
  "error.backend.attachLimit": "Đính kèm tối đa {limit} tệp.",
  "error.backend.queuedMessageNotFound": "Không tìm thấy tin nhắn trong hàng đợi.",
  "error.backend.cancelQueuedOnly": "Chỉ có thể hủy tin nhắn đang trong hàng đợi.",
  "error.backend.messageBeingEdited": "Tin nhắn này đang được sửa. Hãy lưu hoặc hủy sửa trước.",
  "error.backend.queuedMessageUnavailable": "Tin nhắn trong hàng đợi này không còn khả dụng.",
  "error.backend.editedOnOtherDevice": "Tin nhắn này đang được sửa trên thiết bị khác.",
  "error.backend.editUnavailable": "Bản sửa này không còn khả dụng.",
  "error.backend.attachmentInOtherEdit": "Một tệp đính kèm thuộc về bản sửa khác.",
  "error.backend.messageBeingSaved": "Tin nhắn này đang được lưu. Hãy thử lại sau khi lưu xong.",
  "error.backend.editQueuedOnly": "Chỉ có thể sửa tin nhắn đang trong hàng đợi.",
  "error.backend.attachmentNotInMessage": "Một tệp đính kèm không thuộc về tin nhắn trong hàng đợi.",
  "error.backend.queueOrderStale": "Thứ tự hàng đợi đã cũ. Hãy làm mới hàng đợi rồi thử lại.",
  "error.backend.fileGone": "Tệp không tồn tại hoặc đã bị xóa.",
  "error.backend.managedAttachmentChanged": "Tệp đính kèm được quản lý bị thiếu hoặc đã thay đổi: {name}",
  "error.backend.mailboxStateCorrupt":
    "Trạng thái hộp thư bị hỏng hoặc thuộc phiên bản OpenBot mới hơn; từ chối ghi đè.",
  "error.backend.recipientDeleting": "Người nhận đang được xóa. Hãy thử lại sau khi xóa xong.",
  "error.backend.recipientHidden": "Agent này đang bị ẩn. Hãy khôi phục agent để gửi tin nhắn.",
  "error.backend.agentIdUnknown":
    "Không có agent nào mang ID {id}. Hãy lấy danh sách ID từ openbot.list_agents rồi thử lại.",
  "error.backend.agentIdNear":
    "Không có agent nào mang ID {id}. Agent {name} có ID {nearId} gần giống. Nếu ý bạn là agent đó, hãy thử lại với ID của agent đó.",
  "error.backend.replyReferenceUnknown":
    "replyToMessageId {id} không khớp với tin nhắn nào. Hãy dùng Message ID của tin nhắn bạn trả lời hoặc bỏ trống replyToMessageId.",
  "error.backend.replyReferenceRequests": "Tin nhắn từ những người nhận này trong lượt hiện tại: {ids}.",
  "error.backend.attachBetween": "Hãy đính kèm từ 1 đến {limit} tệp.",
  "error.backend.attachmentNotFile": "Mục đính kèm không phải là tệp: {path}",
  "error.backend.generatedImageTooLarge": "Ảnh được tạo vượt quá giới hạn 100 MB.",
  "error.backend.generatedVideoTooLarge": "Video được tạo vượt quá giới hạn 100 MB.",
  "error.backend.videoGenerationFailed": "Tạo video thất bại.",
  "error.backend.videoGenerationNoVideo": "Quá trình tạo video không trả về video nào.",
  "error.backend.videoGenerationInterrupted": "Quá trình tạo video bị gián đoạn.",
  "error.backend.imageGenerationNoReason": "Nhà cung cấp không tạo ảnh và không cho biết lý do. Hãy thử lại.",
  "error.backend.imageGenerationNoImage": "Việc tạo ảnh không trả về ảnh nào.",
  "error.backend.imageGenerationInterrupted": "Tạo hình ảnh đã bị gián đoạn.",
  "error.backend.grokVideoNoQuota":
    "Tài khoản Grok của bạn không thể tạo video. Hãy dùng tín dụng để tạo video thay thế.",
  "error.backend.attachmentNotRegularFile": "Chỉ có thể đính kèm tệp thông thường: {name}",
  "error.backend.attachmentCopyFailed": "OpenBot không thể sao chép {name}.",
  "error.backend.routineNameRequired": "Cần nhập tên tác vụ định kỳ.",
  "error.backend.routineNameTooLong": "Tên tác vụ định kỳ quá dài.",
  "error.backend.routineInstructionRequired": "Cần nhập chỉ dẫn cho tác vụ định kỳ.",
  "error.backend.routineInstructionTooLong": "Chỉ dẫn tác vụ định kỳ quá dài.",
  "error.backend.routineScheduleInvalid": "Lịch chạy tác vụ định kỳ không hợp lệ.",
  "error.backend.routineIntervalTooShort":
    "Chu kỳ tác vụ định kỳ phải từ {minutes} phút trở lên. Hãy dùng mốc từ {minutes} phút trở lên hoặc lịch hàng ngày, hàng tuần hay cron.",
  "error.backend.routineIntervalTooShortFixed":
    "Chu kỳ tác vụ định kỳ phải từ {minutes} phút trở lên. Hãy dùng mốc từ {minutes} phút trở lên hoặc giờ cố định.",
  "error.backend.routineCronTooOften": "Lịch tùy chỉnh không được chạy dày hơn mỗi {minutes} phút một lần.",
  "error.backend.routineAnchorInvalid": "Mốc neo chu kỳ tác vụ định kỳ không hợp lệ.",
  "error.backend.routineNoOccurrence": "Lịch chạy không có lần kích hoạt nào trong 5 năm tới.",
  "error.backend.routineOncePassed": "Thời điểm của tác vụ chạy một lần này đã qua. Hãy chọn ngày hoặc giờ muộn hơn.",
  "error.backend.routineTimezoneInvalid": "Múi giờ của tác vụ định kỳ không hợp lệ.",
  "error.backend.routineCronFields": "Lịch tùy chỉnh phải dùng đủ 5 trường cron.",
  "error.backend.routineCronValueInvalid": "Giá trị cron {field} không hợp lệ.",
  "error.backend.routineCronFieldEmpty": "Trường cron {field} đang để trống.",
  "error.backend.routineDeletionBusy": "Đang có một thao tác xóa tác vụ định kỳ khác diễn ra cho agent này.",
  "error.backend.routineWaitForAgent": "Hãy đợi thao tác của agent hoàn tất trước khi chạy tác vụ định kỳ.",
  "error.backend.routineRunStarting":
    "Lượt chạy tác vụ định kỳ này vẫn đang khởi động. Hãy thử lại sau khi lượt chạy bắt đầu.",
  "error.backend.routineRunNoSession":
    "OpenBot không thể ngắt lượt chạy tác vụ định kỳ đang hoạt động vì phiên của nhà cung cấp không khả dụng.",
  "error.backend.interruptSelf": "Agent không thể tự ngắt chính mình.",
  "error.backend.interruptOtherWork":
    "Agent này đang thực hiện tác vụ không do tin nhắn của bạn bắt đầu. Chỉ người dùng hoặc bên gửi tác vụ đó mới có thể dừng lại.",
  "error.backend.interruptSharedWork":
    "Lượt chạy của agent này xử lý đồng thời tin nhắn của bạn cùng tin nhắn từ người dùng hoặc agent khác. Chỉ người dùng mới có thể dừng bằng nút Dừng agent trong đoạn chat của agent đó.",
  "error.backend.interruptStarting": "Agent này vẫn đang bắt đầu lượt chạy. Hãy thử lại sau khi lượt chạy bắt đầu.",
  "error.backend.interruptStartingCancelled":
    "Các yêu cầu đang chờ của bạn đã bị hủy. Lượt vẫn đang khởi động. Để dừng lượt, hãy thử lại sau khi lượt bắt đầu.",
  "error.backend.interruptNoSession": "OpenBot không thể ngắt agent này vì phiên của nhà cung cấp không khả dụng.",
  "error.backend.memoryTextRequired": "Cần nhập nội dung ghi nhớ.",
  "error.backend.memoryTextTooLong": "Nội dung ghi nhớ quá dài.",
  "error.backend.mcpServerGone": "Máy chủ MCP này không còn tồn tại.",
  "error.backend.routineFlowLinkGone": "Kết nối này không còn tồn tại.",
  "error.backend.routineFlowSameAgent": "Agent không thể tự chuyển giao công việc cho chính mình.",
  "error.backend.routineFlowIntoOwner":
    "Tác vụ định kỳ bắt đầu từ agent sở hữu nên agent đó không thể nhận công việc chuyển tiếp từ agent khác.",
  "error.backend.routineFlowNotOnPath":
    "Agent này chưa thuộc tác vụ định kỳ. Hãy kết nối agent vào tác vụ định kỳ trước.",
  "error.backend.routineFlowDuplicate": "Các agent này đã được kết nối với nhau trong tác vụ định kỳ này.",
  "error.backend.routineFlowCycle": "Kết nối này sẽ tạo thành vòng lặp.",
  "error.backend.routineFlowLinkLimit": "Một tác vụ định kỳ có thể có tối đa {limit} kết nối.",
  "error.backend.agentWaitLimit":
    "Agent này đang có {count} trạng thái chờ mở. Hãy đóng bớt bằng openbot.close_wait trước khi mở trạng thái chờ mới.",
  "error.backend.agentWaitGone": "Trạng thái chờ này không còn mở. Agent đã đóng hoặc có người đã hủy.",
  "error.backend.agentWaitNoRequest":
    "Trạng thái chờ cần có tin nhắn để tiếp tục. Lượt chạy này không có tin nhắn nào.",
  "error.backend.agentWaitOwnChatOnly":
    "Chỉ mở trạng thái chờ trong đoạn chat riêng hoặc trong luồng phụ. Kênh hoặc cuộc trò chuyện nhắn tin không thể mở trạng thái chờ.",
  "error.backend.agentWaitNoteRequired": "Hãy viết ghi chú ngắn nêu rõ lý do chờ.",
  "error.backend.agentWaitUnknownFields":
    "{fields}: không phải là trường của openbot.await_event. Chỉ đưa note, và routineId nếu cần. OpenBot tự tạo waitId và trả về trong kết quả.",
  "error.backend.agentWaitRoutineGone": "Agent này không có tác vụ định kỳ nào mang ID này.",
  "error.backend.agentWaitNoRoutine":
    "Chỉ lượt chạy của một trong các tác vụ định kỳ của bạn mới đánh thức được trạng thái chờ, nhưng bạn chưa có tác vụ định kỳ nào. Hãy tạo bằng openbot.create_routine rồi mở trạng thái chờ.",
  "error.backend.markUnreadRemoteUnsupported":
    "Đánh dấu tin nhắn chưa đọc chỉ khả dụng cho các agent trên máy tính này.",
  "error.backend.messageDeleteUnsupported": "Máy chủ này không hỗ trợ xóa tin nhắn.",
  "error.backend.messageDeleteNotFound": "Tin nhắn này không có trong đoạn chat.",
  "error.backend.messageDeleteBusy": "Tin nhắn này thuộc lượt chạy đang diễn ra. Hãy xóa khi lượt chạy kết thúc.",
  "error.backend.messageDeleteForbidden": "Bạn chỉ có thể xóa những tin nhắn do chính bạn gửi.",
  "error.backend.messagePinNotFound": "Tin nhắn cần ghim không có trong đoạn chat này.",
  "error.backend.messagePinLimit":
    "Đoạn chat này đã có 50 tin nhắn được ghim. Hãy bỏ ghim một tin nhắn trước khi ghim thêm.",
  "error.backend.routineFlowHandoffFailed": "Tác vụ định kỳ không thể chuyển giao công việc sang agent này.",
  "error.backend.routineFlowNoReport": "Agent trước đó kết thúc mà không có báo cáo nên agent này không bắt đầu.",
  "error.backend.routineFlowEarlierAgentEnded": "Agent trước đó chưa làm xong việc nên agent này không bắt đầu.",
  "error.backend.mcpServerLimit": "OpenBot giữ tối đa {limit} máy chủ MCP.",
  "error.backend.mcpServerNameTaken": "Đã có máy chủ MCP tên {name}.",
  "error.backend.mcpServerInvalid": "OpenBot không thể lưu cấu hình máy chủ MCP này.",
  "error.backend.mcpHeaderNameInvalid":
    "Tên header không được chứa khoảng trắng hoặc ký hiệu như : ( ) /. Hãy dùng tên như Authorization, và đặt khoá hoặc token vào Giá trị.",
  "error.backend.mcpServerNoAnswer": "Máy chủ không phản hồi trong {seconds} giây.",
  "error.backend.mcpServerNoAnswerWithOutput": "Máy chủ không trả lời sau {seconds} giây. Nó đã ghi: {detail}",
  "error.backend.mcpSignInNotAccepted": "Máy chủ không chấp nhận đăng nhập đó.",
  "error.backend.mcpSignInGrantRefused":
    "Máy chủ không chấp nhận đăng nhập. Hãy đăng nhập lại. Nếu sự cố vẫn tiếp diễn, hãy đảm bảo tài khoản của bạn cùng trang web hoặc khu vực với ứng dụng này.",
  "error.backend.mcpSignInAccountRefused":
    "Máy chủ đã từ chối tài khoản bạn dùng để đăng nhập. Hãy kiểm tra tài khoản này có thể dùng dịch vụ hay không. Để dùng tài khoản khác, hãy đăng xuất rồi đăng nhập lại.",
  "error.backend.mcpSignInUnsavedAccountRefused":
    "Máy chủ đã từ chối tài khoản này. Hãy kiểm tra xem tài khoản có quyền truy cập không, hoặc đổi tài khoản trong trình duyệt rồi thử lại.",
  "error.backend.mcpSignInClientRefused":
    "Máy chủ đăng nhập không chấp nhận OpenBot khi hoàn tất đăng nhập. Hãy đăng nhập lại: OpenBot sẽ đăng ký lại với máy chủ.",
  "error.backend.googleSignInNeedsAccount":
    "Trước tiên hãy đăng nhập tài khoản OpenBot. OpenBot cần tài khoản này để hoàn tất đăng nhập Google.",
  "error.backend.googleSignInUnavailable": "OpenBot không hoàn tất được đăng nhập Google. Hãy thử lại sau.",
  "error.backend.googleMcpDailyLimit":
    "{service} đã đạt giới hạn OpenBot hôm nay cho tài khoản Google này. Dịch vụ sẽ hoạt động lại vào ngày mai.",
  "error.backend.googleMcpLimited": "Google hiện đã giới hạn việc sử dụng {service}. Hãy thử lại sau.",
  "error.backend.googleAppsLimitReached":
    "{service} đã dừng: máy chủ này đã dùng hết hạn mức tín dụng hằng tháng cho các ứng dụng Google. Chủ sở hữu hoặc quản trị viên có thể thay đổi hạn mức trong Cài đặt máy chủ > Ứng dụng Google.",
  "error.backend.googleAppsNoCredits":
    "{service} đã dừng: máy chủ này không đủ tín dụng cho thêm lượt gọi ứng dụng Google. Chủ sở hữu hoặc quản trị viên có thể mua thêm tín dụng trong Cài đặt máy chủ > Ứng dụng Google.",
  "error.backend.googleAppsBuyOnComputer":
    "{service} đã dừng: máy chủ này đã dùng hết lượt gọi ứng dụng Google miễn phí trong tháng và không đủ tín dụng để gọi thêm. Lượt gọi miễn phí mới bắt đầu vào tháng sau. Trên máy tính, chủ sở hữu hoặc quản trị viên có thể mua tín dụng trong Cài đặt máy chủ > Ứng dụng Google.",
  "error.backend.googleAppsCreditsUnavailable":
    "OpenBot hiện không thể lấy tín dụng cho các lượt gọi {service}. Hãy thử lại sau.",
  "error.backend.googleAppsMonthlyLimit":
    "Máy chủ này không còn lượt gọi ứng dụng Google trả phí nào trong tháng này. Hãy nạp thêm tín dụng rồi thử lại.",
  "error.backend.googleCalendarWithheld":
    "Google đã từ chối yêu cầu này: một quy tắc bảo vệ dữ liệu của Google bảo vệ một hoặc nhiều lịch hay sự kiện trong đó. OpenBot không thể thay đổi quy tắc này. Để đọc sự kiện, hãy thử lại chỉ với lịch chính hoặc khoảng thời gian ngắn hơn.",
  "error.backend.mcpSignInAppRefused":
    "Máy chủ đăng nhập không chấp nhận ứng dụng đăng nhập của máy chủ này. Hãy kiểm tra client ID và client secret của ứng dụng đăng nhập, rồi đăng nhập lại.",
  "error.backend.mcpSignInAppSecretMissing":
    "Máy chủ đăng nhập cần client secret. Hãy nhập client secret vào ứng dụng đăng nhập của máy chủ này, rồi đăng nhập lại.",
  "error.backend.mcpCommandNotFound": "Không tìm thấy lệnh: {command}",
  "error.backend.mcpPaperDesktopMissing":
    "OpenBot không tìm thấy Paper. Hãy cài Paper Desktop trên máy tính chạy OpenBot. Khởi động Paper Desktop, mở một tệp, rồi kết nối lại. Hoặc kết nối ứng dụng Paper Cloud, ứng dụng này không cần Paper Desktop.",
  "error.backend.mcpProviderLimit":
    "Agent này chỉ có thể dùng một số lượng máy chủ MCP giới hạn. Để dùng máy chủ này, hãy tắt một máy chủ MCP mà agent không cần.",
  "error.backend.mcpWorkingDirectoryConfined":
    "Agent ở chế độ Chỉ trong workspace không thể khởi động máy chủ MCP trong một thư mục làm việc. Hãy xóa thư mục làm việc của máy chủ, hoặc chọn Toàn quyền trong cài đặt agent.",
  "error.backend.mcpRegistrationRefused":
    "Máy chủ đăng nhập chưa chấp nhận OpenBot làm ứng dụng. Nguyên nhân không phải do tài khoản của bạn. Hãy dùng cách kết nối khác, chẳng hạn máy chủ MCP cục bộ.",
  "error.backend.mcpRegistrationUnavailable":
    "Máy chủ đăng nhập không thể đăng ký OpenBot làm ứng dụng. Nguyên nhân không phải do tài khoản của bạn. Để kết nối, hãy lưu máy chủ này trong Kho tiện ích, mục Ứng dụng, rồi thêm ứng dụng đăng nhập cho nó.",
  "error.backend.mcpSignInAppNeeded":
    "Máy chủ đăng nhập không thể đăng ký OpenBot làm ứng dụng. Nguyên nhân không phải do tài khoản của bạn. Để kết nối, hãy mở máy chủ này trong Kho tiện ích, mục Ứng dụng, nhấp Kiểm tra kết nối, rồi thêm ứng dụng đăng nhập.",
  "error.backend.mcpSignInAbandonedGeneric": "Đăng nhập đã bị bỏ dở.",
  "error.backend.mcpSignInForgotten": "Phiên đăng nhập MCP đã bị quên trong lúc đang chạy.",
  "error.backend.mcpSignInAbandoned": "Đăng nhập MCP đã bị bỏ dở.",
  "error.backend.mcpSignInNoBrowser": "Đăng nhập MCP này không thể mở trình duyệt.",
  "error.backend.mcpSignInNotWebPage": "Địa chỉ đăng nhập không phải trang web.",
  "error.backend.mcpSignInRequired":
    "Máy chủ này yêu cầu bạn đăng nhập. Hãy chọn Đăng nhập để tiếp tục trong trình duyệt.",
  "error.backend.mcpSignInOnHost":
    "Máy chủ này yêu cầu đăng nhập. Hãy đăng nhập vào nó trong OpenBot trên máy tính host.",
  "error.backend.mcpSignInRenewalUnreached":
    "Hiện OpenBot không gia hạn được phiên đăng nhập vào máy chủ này vì dịch vụ đăng nhập không trả lời. Bạn vẫn đang đăng nhập. Hãy thử lại sau vài phút.",
  "error.backend.mcpSignInNeedsHttps":
    "Máy chủ này yêu cầu đăng nhập, và OpenBot chỉ đăng nhập qua https. Hãy đổi URL thành {url}.",
  "error.backend.mcpSignInOtherAddress":
    "Máy chủ này chỉ đăng nhập tại {url}. Hãy đổi URL thành địa chỉ này, rồi đăng nhập lại.",
  "error.backend.mcpSignInCancelled": "Đăng nhập đã bị huỷ.",
  "error.backend.mcpSignInTimedOut": "Đăng nhập chưa hoàn tất trong trình duyệt.",
  "error.backend.mcpSignInReturnTaken":
    "Một chương trình khác trên máy tính này chặn đường quay về từ trang đăng nhập. Hãy đóng các bản OpenBot khác, khởi động lại OpenBot, rồi đăng nhập lại. Bạn cũng có thể đăng nhập từ ứng dụng OpenBot trên điện thoại hoặc openbot.run/app.",
  "error.backend.mcpSignInRefused": "Trang đăng nhập đã từ chối truy cập. Hãy đăng nhập lại.",
  "error.backend.mcpSignInResponseTimedOut": "Phản hồi đăng nhập không đến kịp thời.",
  "error.backend.mcpSignInMetadataUnreadable":
    "OpenBot không thể đọc thông tin đăng nhập của máy chủ này. Hãy kiểm tra địa chỉ máy chủ và thử lại.",
  "error.backend.mcpSignInAnswerUnreadable":
    "Máy chủ đăng nhập gửi phản hồi mà OpenBot không đọc được. Nếu dịch vụ cấp cho bạn khoá API hoặc token, hãy thêm nó vào cài đặt của máy chủ này, rồi kiểm tra lại kết nối.",
  "error.backend.mcpSignInMetadataInvalid":
    "Máy chủ này gửi thông tin đăng nhập mà OpenBot không dùng được. Có thể máy chủ không biết địa chỉ của chính nó: trong ứng dụng chạy máy chủ, hãy đặt URL của máy chủ rồi đăng nhập lại. Hoặc nếu dịch vụ cung cấp khóa API hay token, hãy thêm vào mục Header rồi kiểm tra kết nối lại.",
  "error.backend.mcpServerExited":
    "Máy chủ đã dừng trước khi phản hồi. Hãy chạy lệnh trong terminal để xem lỗi của nó.",
  "error.backend.mcpServerExitedWithOutput": "Máy chủ đã dừng trước khi phản hồi. Nó đã ghi: {detail}",
  "error.backend.mcpServerExitedWithCode":
    "Máy chủ đã dừng với mã thoát {code} trước khi trả lời. Máy chủ ghi: {detail}",
  "error.backend.mcpServerExitedSilentlyWithCode":
    "Máy chủ đã dừng với mã thoát {code} trước khi trả lời và không ghi lỗi nào. OpenBot khởi động máy chủ với ít biến môi trường hơn terminal, và không ở thư mục của terminal. Nếu máy chủ cần một biến, chẳng hạn khóa API, hãy thêm tên biến vào Chuyển tiếp biến môi trường: khi đó máy chủ lấy giá trị từ máy tính chạy OpenBot. Nếu máy chủ đọc tệp từ một thư mục, hãy đặt Thư mục làm việc thành thư mục đó: khi đó chỉ agent Claude và Codex có máy chủ này.",
  "error.backend.mcpServerDownloadFailed":
    "Máy chủ không khởi động vì tải xuống thất bại. Hãy kiểm tra kết nối internet, rồi thử lại.",
  "error.backend.mcpServerCaFileUnusable":
    "Máy chủ không khởi động vì tệp chứng chỉ {path} bị thiếu hoặc không hợp lệ. Hãy sửa hoặc xóa dòng cafile trong tệp .npmrc hoặc .bunfig.toml ở thư mục chính của máy tính chạy OpenBot, rồi thử lại.",
  "error.backend.mcpServerFailedToStart": "Máy chủ không khởi động: {reason}",
  "error.backend.mcpServerProgramMissing":
    "OpenBot không thể khởi động máy chủ MCP {name} vì chương trình của nó chưa được cài trên máy tính đang chạy OpenBot. Hãy cài ứng dụng cung cấp {name} trên máy tính đó, hoặc tắt {name} trong Kho tiện ích, mục Ứng dụng.",
  "error.backend.mcpServerToolNameUnsupported":
    "{provider} không dùng được máy chủ MCP {name} vì không chấp nhận tên công cụ {tool}. Các nhà cung cấp khác vẫn dùng được {name}.",
  "error.backend.mcpServerToolSchemaUnsupported":
    "{provider} không thể dùng máy chủ MCP {name} vì công cụ {tool} của nó có định dạng đầu vào mà {provider} không hỗ trợ. Các agent {provider} vẫn hoạt động khi không có {name}. Agent của nhà cung cấp khác vẫn có thể dùng nó.",
  "error.backend.mcpServerToolCheckPending":
    "Các agent {provider} không dùng máy chủ MCP {name} trong đoạn chat này vì {name} không gửi kịp danh sách công cụ. Một đoạn chat sau có thể dùng {name} khi OpenBot đã kiểm tra xong các công cụ của nó.",
  "error.backend.mcpServerStartAbandoned":
    "{provider} đã ngừng chờ trước khi máy chủ khởi động nên các agent của nó không nhận được công cụ của máy chủ này.",
  "error.backend.mcpServerStoppedDuringCall": "Máy chủ MCP đã dừng trước khi phản hồi lệnh gọi này.",
  "error.backend.mcpToolSchemaRefused":
    "Công cụ {tool} của nó có định dạng đầu vào mà nhà cung cấp này không đọc được. Agent của nhà cung cấp khác vẫn nhận được máy chủ.",
  "error.backend.mcpServerToolFormatRefusedByModel":
    "Mô hình của một agent OpenCode không đọc được định dạng đầu vào của công cụ {tool} từ {name}, nên agent làm việc mà không có {name} trong đoạn chat đó. Để dùng {name}, hãy chọn mô hình khác và bắt đầu đoạn chat mới.",
  "error.backend.mcpServerSignInForProvider":
    "{provider} không thể dùng máy chủ MCP {name} vì máy chủ yêu cầu đăng nhập. Hãy mở {name} trong Kho tiện ích, mục Ứng dụng, và chọn Đăng nhập.",
  "error.backend.mcpServerKeyForProvider":
    "{provider} không thể dùng máy chủ MCP {name} vì máy chủ yêu cầu khoá. Hãy mở {name} trong Kho tiện ích, mục Ứng dụng, chọn Sửa, và nhập đúng khoá trong Header.",
  "error.backend.mcpServerFailedForProvider":
    "{provider} không thể khởi động máy chủ MCP {name}. Hãy mở {name} trong Kho tiện ích, mục Ứng dụng, và chọn Kiểm tra kết nối để xem nguyên nhân.",
  "error.backend.mcpServerFailedInProvider":
    "{provider} không thể khởi động máy chủ MCP {name}. Các công cụ của nó không khả dụng với {provider}. {provider} tự khởi động máy chủ nên kiểm tra kết nối trong OpenBot vẫn có thể đạt. Hãy bắt đầu cuộc trò chuyện mới để thử lại.",
  "error.backend.mcpServerRateLimitedInProvider":
    "{provider} không khởi động được máy chủ MCP {name} vì máy chủ nhận quá nhiều yêu cầu. Hãy chờ vài phút rồi bắt đầu đoạn chat mới để thử lại.",
  "error.backend.mcpServerTimedOutInProvider":
    "{provider} không thể khởi động máy chủ MCP {name} vì máy chủ không phản hồi kịp thời. Hãy bắt đầu cuộc trò chuyện mới để thử lại.",
  "error.backend.mcpServerUnavailableInProvider":
    "{provider} không thể khởi động máy chủ MCP {name} vì hiện máy chủ không khả dụng. Hãy chờ vài phút, rồi bắt đầu cuộc trò chuyện mới để thử lại.",
  "error.backend.mcpServerUnreachableInProvider":
    "{provider} không thể kết nối tới máy chủ MCP {name}. Hãy mở {name} trong Kho tiện ích, mục Ứng dụng, và đảm bảo địa chỉ đúng và máy chủ đang chạy. Sau đó bắt đầu cuộc trò chuyện mới để thử lại.",
  "error.backend.mcpServerProgramNotFoundForProvider":
    "{provider} không khởi động được máy chủ MCP {name} vì OpenBot không tìm thấy chương trình của nó. Hãy bắt đầu đoạn chat mới để thử lại. Nếu vẫn không khởi động, hãy mở {name} trong Kho tiện ích, Ứng dụng, chọn Sửa rồi kiểm tra lệnh.",
  "error.backend.mcpServerNameConflictForProvider":
    "{provider} không dùng được máy chủ MCP {name} vì một máy chủ MCP khác có cùng tên đối với {provider}. Hãy mở {name} trong Kho tiện ích, Ứng dụng, chọn Sửa rồi đặt tên khác.",
  "error.backend.mcpServerWorkingDirectoryForProvider":
    "{provider} không khởi động được máy chủ MCP {name} vì {provider} không thể chạy máy chủ trong một thư mục làm việc. Agent dùng nhà cung cấp khác vẫn dùng được {name}.",
  "error.backend.mcpServerWorkingDirectoryConfinedForProvider":
    "{provider} không khởi động được máy chủ MCP {name} vì agent ở chế độ Chỉ trong workspace không thể chạy máy chủ MCP trong một thư mục làm việc. Hãy xóa thư mục làm việc của {name}, hoặc chọn Toàn quyền trong cài đặt agent.",
  "error.backend.mcpServerOverLimitForProvider":
    "Agent {provider} không nhận được máy chủ MCP {name} vì chỉ dùng được một số lượng máy chủ MCP có hạn. Để dùng {name}, hãy tắt một máy chủ MCP mà các agent không cần.",
  "error.backend.mcpServerConnectionForProvider":
    "{provider} không dùng được máy chủ MCP {name} vì OpenBot không chuẩn bị được kết nối. Hãy khởi động lại OpenBot rồi thử lại.",
  "error.backend.githubToolsNotStarted":
    "{provider} không thể lấy các công cụ GitHub vì GitHub không phản hồi. Hãy mở GitHub trong Kho tiện ích, mục Ứng dụng, và kết nối lại nếu được yêu cầu. Sau đó bắt đầu cuộc trò chuyện mới để thử lại.",
  "error.backend.computerUseNotStarted":
    "{provider} không thể khởi động Computer Use nên hiện các agent không thể dùng ứng dụng khác. Hãy bắt đầu cuộc trò chuyện mới để thử lại. Nếu vẫn lỗi, hãy khởi động lại OpenBot và kiểm tra thiết lập trong Cài đặt, Computer Use.",
  "error.backend.mcpAppReconnect":
    "{name} trên ChatGPT yêu cầu bạn đăng nhập lại. Hãy kết nối lại {name} trên ChatGPT, rồi nhờ agent lại.",
  "error.backend.mcpAppNeedsAccess":
    "Agent chưa có quyền truy cập cần thiết vào {name} trên ChatGPT. Hãy kết nối {name} trên ChatGPT, rồi yêu cầu agent lại.",
  "error.backend.mcpAppAutoReview":
    "Ứng dụng ChatGPT này không chạy khi agent ở chế độ Hỏi trước hoặc Toàn quyền truy cập. Ứng dụng cần cơ chế tự động xét duyệt phê duyệt của Codex mà OpenBot chưa hỗ trợ. Bạn có thể thử đặt Quyền truy cập thành Chỉ không gian làm việc trong cài đặt agent, rồi nhờ agent lại.",
  "error.backend.mcpServerSignInPage":
    "Máy chủ MCP {name} yêu cầu bạn đăng nhập trên một trang web. OpenBot không mở trang này cho máy chủ nên đã từ chối. Hãy mở {name} trong Kho tiện ích, mục Ứng dụng, và đăng nhập, rồi nhờ agent lại.",
  "error.backend.mcpServerRequestDeclined":
    "Máy chủ MCP {name} yêu cầu một nội dung mà OpenBot không thể hiển thị nên OpenBot đã từ chối.",
  "error.backend.mcpRequestDeclined":
    "Một máy chủ MCP yêu cầu một nội dung mà OpenBot không thể hiển thị nên OpenBot đã từ chối.",
  "error.backend.mcpOAuthProxyUnavailable":
    "OpenBot không thể khởi động kết nối đăng nhập cục bộ cho máy chủ này. Hãy khởi động lại OpenBot, rồi thử lại.",
  "error.backend.mcpOAuthProxyBusy":
    "OpenBot đang gửi các yêu cầu lớn khác tới máy chủ MCP. Hãy chờ chúng hoàn tất rồi gửi lại yêu cầu này.",
  "error.backend.mcpOAuthSignInNeeded":
    "Phiên đăng nhập vào máy chủ MCP này đã kết thúc. Người dùng phải đăng nhập lại vào nó trong OpenBot.",
  "error.backend.mcpOAuthRenewalFailed":
    "Hiện OpenBot không gia hạn được phiên đăng nhập vào máy chủ MCP này. Phiên đăng nhập vẫn được giữ và yêu cầu tiếp theo sẽ thử lại. Nếu lỗi vẫn tiếp diễn, người dùng có thể đăng xuất khỏi máy chủ trong OpenBot rồi đăng nhập lại.",
  "error.backend.mcpOAuthRequestRefused":
    "Máy chủ MCP đã từ chối yêu cầu này, nhưng phiên đăng nhập vào nó vẫn còn hiệu lực. Có thể tài khoản không dùng được công cụ này, hoặc đăng nhập chưa cấp đủ quyền truy cập cần thiết. Người dùng có thể xem gói và quyền truy cập của tài khoản tại dịch vụ, hoặc đăng nhập lại vào máy chủ trong OpenBot và cho phép mọi quyền truy cập mà nó yêu cầu.",
  "error.backend.mcpOAuthRequestTooLarge":
    "Yêu cầu này quá lớn để OpenBot gửi tới máy chủ MCP. OpenBot gửi tối đa {limit} MB trong một yêu cầu, và tệp trong yêu cầu lớn hơn tệp trên ổ đĩa khoảng một phần ba. Hãy báo người dùng dùng tệp nhỏ hơn, hoặc tải tệp lên trang web của dịch vụ.",
  "error.backend.mcpOAuthScopeNeeded":
    "Máy chủ MCP cần nhiều quyền truy cập hơn cho yêu cầu này so với đăng nhập hiện cấp. Phiên đăng nhập vẫn được giữ cho các công cụ khác. Người dùng phải đăng nhập lại vào máy chủ trong OpenBot và cho phép quyền truy cập mà nó yêu cầu.",
  "error.backend.mcpApprovalDeclined":
    "Người dùng đã không duyệt thao tác này trong OpenBot nên ứng dụng đã không thực hiện. Đừng thử lại trừ khi người dùng yêu cầu.",
  "error.backend.mcpApprovalClosed":
    "Yêu cầu duyệt cho thao tác này đã đóng trước khi người dùng trả lời nên ứng dụng đã không thực hiện. Hãy hỏi người dùng trước khi thử lại.",
  "error.backend.mcpApprovalNobodyAnswers":
    "Ứng dụng này cần người dùng duyệt thao tác này, nhưng trong cuộc trò chuyện này không ai trả lời yêu cầu duyệt được, ví dụ cuộc trò chuyện qua ứng dụng nhắn tin, hoặc khi OpenBot không biết cuộc chat nào đã gọi. Ứng dụng đã không thực hiện. Hãy nhờ người dùng làm việc này trong một cuộc chat OpenBot hoặc ngay trong ứng dụng đó.",
  "error.backend.googleItemsWithheld":
    "Google đã giữ lại một hoặc nhiều mục trong kết quả này vì một quy tắc bảo vệ dữ liệu, và chưa có phê duyệt nào cho phép hiện chúng. Điều này không có nghĩa là không có gì khớp. Hãy báo người dùng rằng có mục bị thiếu. Đừng thử lại trừ khi người dùng yêu cầu. Trong đoạn chat OpenBot, Google có thể xin người dùng phê duyệt, nhưng vẫn có thể giữ lại các mục vì quy tắc của tổ chức. Người dùng có thể mở các mục đó trong ứng dụng Google.",
  "error.backend.mcpOAuthScopeUnavailable":
    "Máy chủ MCP cần nhiều quyền hơn cho yêu cầu này so với quyền mà đăng nhập Google của OpenBot có thể cấp. Phiên đăng nhập vẫn được giữ cho các công cụ khác, và đăng nhập lại không cấp được quyền này. Người dùng có thể thực hiện thao tác này ngay trong ứng dụng đó, ví dụ trên trang web của nó, hoặc lưu ứng dụng đăng nhập riêng cho máy chủ này trong OpenBot.",
  "error.backend.mcpApprovalUnavailable":
    "Ứng dụng này cần người dùng phê duyệt thao tác này, nhưng agent này chưa thể hiện phê duyệt. Chưa có gì thay đổi. Người dùng có thể làm thao tác này trong chính ứng dụng, ví dụ trên trang web của nó.",
  "error.backend.mcpServerUnreachable": "OpenBot không thể kết nối tới máy chủ. Hãy kiểm tra URL và mạng của bạn.",
  "error.backend.mcpServerCertificateUntrusted":
    "OpenBot không tin cậy chứng chỉ bảo mật của máy chủ này. Hãy đảm bảo máy tính đang chạy OpenBot tin cậy nó. Nếu bạn đã tin cậy sau khi OpenBot khởi động, hãy thoát OpenBot trên máy tính đó và mở lại.",
  "error.backend.mcpLocalServerOff":
    "Không có máy chủ nào phản hồi tại {address} trên máy tính này. Hãy khởi động máy chủ, hoặc bật nó trong ứng dụng đang chạy nó, rồi thử lại.",
  "error.backend.mcpServerBlocked":
    "Máy tính này đã chặn kết nối tới máy chủ. Hãy kiểm tra tường lửa hoặc phần mềm bảo mật, rồi thử lại.",
  "error.backend.mcpServerCookieCheck":
    "Máy chủ này yêu cầu một bước kiểm tra trình duyệt có đặt cookie. OpenBot không giữ được cookie này nên không kết nối được. Hãy nhờ chủ máy chủ bỏ bước kiểm tra cho địa chỉ này, hoặc dùng địa chỉ khác.",
  "error.backend.mcpServerIncompatible":
    "Có phản hồi tại địa chỉ này nhưng không phải máy chủ MCP qua Streamable HTTP. Hãy kiểm tra URL và cập nhật ứng dụng đang chạy máy chủ.",
  "error.backend.mcpServerKeyNotAccepted": "Máy chủ không chấp nhận khoá API. Hãy kiểm tra khoá, rồi thử lại.",
  "error.backend.mcpRemoteBridge":
    "{reason} Lệnh này chạy cầu nối mcp-remote. Thay vào đó, hãy chọn Streamable HTTP với URL {url}, và OpenBot sẽ đăng nhập cho bạn.",
  "error.backend.oauthNotHttps": "Điểm cuối OAuth {origin} không dùng https nên thông tin xác thực không được gửi.",
  "error.backend.oauthTooManyRedirects": "Điểm cuối OAuth đã chuyển hướng quá nhiều lần.",
  "error.backend.oauthRedirectOrigin":
    "Điểm cuối OAuth đã chuyển hướng tới {origin} nên thông tin xác thực không được chuyển tiếp.",
  "error.backend.oauthTimedOut": "Điểm cuối OAuth {origin} không phản hồi kịp thời.",
  "error.backend.oauthResponseTooLarge": "Điểm cuối OAuth {origin} đã gửi phản hồi quá lớn.",
  "error.backend.oauthResponseUnreadable": "Không thể đọc phản hồi của điểm cuối OAuth {origin}.",
  "error.backend.mcpOAuthPrivateEndpoint":
    "Điểm cuối OAuth {origin} nằm trong mạng riêng, nhưng máy chủ MCP là công khai nên thông tin xác thực không được gửi.",
  "error.backend.sidebarSectionLimit": "Một máy chủ có tối đa {limit} mục thanh bên.",
  "error.backend.sectionNameRequired": "Cần có tên mục.",
  "error.backend.sectionNameTooLong": "Tên mục quá dài.",
  "error.backend.sidebarFolderTooDeep": "Thư mục chỉ có thể lồng tối đa ba cấp.",
  "error.backend.sidebarFolderMoveInvalid": "Không thể di chuyển thư mục này tới đó.",
  "error.backend.libraryFolderName": "Tên thư mục phải có từ 1 đến {limit} ký tự.",
  "error.backend.libraryFolderLimit": "Một máy chủ có tối đa {limit} thư mục Thư viện.",
  "error.backend.libraryFolderFileLimit": "Có quá nhiều tệp trong các thư mục Thư viện.",
  "error.backend.libraryFolderTooDeep": "Thư mục Thư viện chỉ có thể lồng tối đa {limit} cấp.",
  "error.backend.libraryFolderGone": "Thư mục không tồn tại hoặc đã bị xoá.",
  "error.backend.libraryFolderOtherAgent": "Một tệp chỉ có thể nằm trong thư mục của agent của nó.",
  "error.backend.libraryFolderMoveInvalid": "Không thể chuyển thư mục này tới đó.",
  "error.backend.dashboardCardLimit": "Bảng điều khiển chỉ chứa tối đa {limit} thẻ.",
  "error.backend.dashboardCardGone": "Thẻ không tồn tại hoặc đã bị gỡ.",
  "error.backend.customWidgetLimit": "Máy chủ này chỉ giữ được {limit} widget Màn hình chính.",
  "error.backend.customWidgetGone": "Widget không tồn tại hoặc đã bị xóa.",
  "error.backend.customWidgetPictureGone": "Ảnh của widget không tồn tại hoặc đã được thay thế.",
  "error.backend.dashboardCardSize": "Thẻ không thể có kích thước này.",
  "error.backend.dashboardChart": "Biểu đồ trên thẻ không hợp lệ.",
  "error.backend.dashboardContent": "Tiêu đề hoặc nội dung thẻ trống hoặc quá dài.",
  "error.backend.dashboardRefresh": "Cập nhật tự động cần một lệnh và khoảng thời gian từ 10 giây đến 1 ngày.",
  "error.backend.dashboardPageLimit": "Bảng điều khiển chỉ có thể chứa tối đa {limit} trang.",
  "error.backend.dashboardPageGone": "Trang không tồn tại hoặc đã bị xóa.",
  "error.backend.dashboardPagePublishUnavailable": "Hãy đăng nhập vào OpenBot để xuất bản trang.",
  "error.backend.dashboardPageContent":
    "Tiêu đề hoặc nội dung trang bị trống hoặc quá dài, hoặc nguồn hay tác vụ định kỳ của trang không hợp lệ.",
  "error.backend.dashboardPageMasked":
    "OpenBot ẩn bí mật khi hiển thị trang, và sẽ ẩn một phần của văn bản {field} ở dòng {line}, ký tự {column}. Một mật khẩu, mã PIN hoặc khóa đã lưu có thể là một phần của từ hay màu ở đó, hoặc một trường ở đó có tên giống bí mật, chẳng hạn key. Hãy đổi phần đó rồi viết lại trang.",
  "error.backend.workflowFolderLimit": "Một máy chủ có tối đa {limit} thư mục quy trình.",
  "error.backend.workflowFolderPlacementLimit": "Có quá nhiều quy trình trong các thư mục.",
  "error.backend.sectionNameDuplicate": "Tên mục không được trùng nhau.",
  "error.backend.directMessageRequired": "Hãy viết tin nhắn trước.",
  "error.backend.directMessageTooLong": "Một tin nhắn trực tiếp có tối đa {limit} ký tự.",
  "error.backend.directMessageSelf": "Bạn không thể gửi tin nhắn trực tiếp cho chính mình.",
  "error.backend.readBoundaryUnavailable": "Ranh giới đọc không còn khả dụng.",
  "error.backend.sharedFileOutside": "Tệp chia sẻ phải nằm trong thư mục chia sẻ.",
  "error.backend.sharedPathIsFolder": "Đường dẫn chia sẻ là một thư mục, không phải tệp.",
  "error.backend.pathIsFolder":
    "Liên kết này trỏ tới một thư mục, không phải tệp. Hãy nhờ agent cung cấp liên kết tới một tệp trong thư mục.",
  "error.backend.spreadsheetTooLarge": "Bảng tính này quá lớn để sửa tại đây. Hãy mở bằng ứng dụng khác.",
  "error.backend.spreadsheetSheetMissing": "Trang tính này không còn trong bảng tính. Hãy mở lại tệp.",
  "error.backend.spreadsheetEditFailed": "OpenBot không thể thay đổi bảng tính này.",
  "error.backend.sharedPathNotFile": "Đường dẫn chia sẻ không phải là tệp.",
  "error.backend.workspaceFileOutside": "Tệp không gian làm việc phải nằm trong không gian làm việc của agent.",
  "error.backend.workspacePathNotFile": "Đường dẫn không gian làm việc không phải là tệp.",
  "error.backend.workspacePathNotDirectory": "Đường dẫn không gian làm việc không phải là thư mục.",
  "error.backend.workspacePathMissing": "Không có gì tại {path} trong không gian làm việc {root} của agent.",
  "error.backend.workspacePathMissingForMember": "Không có gì tại {path} trong không gian làm việc của agent.",
  "error.backend.useChannelTaskControls": "Hãy dùng các điều khiển tác vụ của kênh cho việc giao này.",
  "error.backend.editFinished": "Chỉnh sửa này đã hoàn tất.",
  "error.backend.editCancelled": "Chỉnh sửa này đã bị huỷ nên tin nhắn giữ nguyên nội dung ban đầu.",
  "error.backend.editSaved": "Chỉnh sửa này đã được lưu.",
  "error.backend.editSavedDifferent": "Chỉnh sửa này đã được lưu với nội dung khác. Thay đổi của bạn chưa được lưu.",
  "error.backend.useChannelTaskControlsWork": "Hãy dùng các điều khiển tác vụ của kênh cho công việc của kênh.",
  "error.backend.steerTurnChanged": "Lượt đang chạy đã thay đổi trước khi tin nhắn này kịp điều hướng.",
  "error.backend.steerUnsupported":
    "Nhà cung cấp này không thể điều hướng một lượt đang chạy. Tin nhắn của bạn vẫn nằm trong hàng đợi.",
  "error.backend.steerRoutineRun":
    "Hiện có một tác vụ định kỳ đang chạy. Tin nhắn của bạn vẫn nằm trong hàng đợi và sẽ bắt đầu sau tác vụ định kỳ.",
  "error.backend.steerQueuedOnly": "Chỉ có thể điều hướng các tin nhắn đang trong hàng đợi.",
  "error.backend.promptInactive": "Prompt này không còn hiệu lực.",
  "error.backend.promptAnswerMismatch": "Câu trả lời cho prompt không khớp với câu hỏi đang hoạt động.",
  "error.backend.promptChoiceOnly":
    "Câu hỏi này chỉ nhận các lựa chọn trong danh sách. Hãy trả lời bằng một trong số đó.",
  "error.backend.uiBlockAnswerInvalid": "Câu trả lời này không phù hợp với khối của agent.",
  "error.backend.uiBlockActionNotAllowed": "Chỉ chủ sở hữu máy chủ hoặc quản trị viên mới có thể chọn hành động này.",
  "error.backend.approvalInactive": "Phê duyệt này không còn hiệu lực.",
  "error.backend.approvalOwnerOnly": "Chỉ chủ sở hữu máy chủ mới có thể phê duyệt hành động này.",
  "error.backend.feedbackNeedsPhone":
    "Chỉ ứng dụng OpenBot trên điện thoại mới có thể gửi báo cáo này vì nó thêm phiên bản và nhật ký hỗ trợ của điện thoại. Hãy mở cuộc trò chuyện này trên điện thoại. Nếu bạn thấy thông báo này ở đó, hãy cập nhật ứng dụng trên điện thoại.",
  "error.backend.takeoverInactive": "Việc tiếp quản trình duyệt này không còn hiệu lực.",
  "error.backend.authSubmitting": "Đang gửi xác thực.",
  "error.backend.apiKeyListFailed": "OpenBot không thể đọc các khoá API đã lưu.",
  "error.backend.apiKeySaveFailed": "OpenBot không thể lưu khoá API. Hãy thử lại.",
  "error.backend.apiKeySaving": "Khoá API đang được lưu.",
  "error.backend.apiKeyAnswerUnreadable":
    "OpenBot không thể đọc khoá API. Hãy nhập khoá từ 8.000 ký tự trở xuống, và chọn người được phép dùng.",
  "error.backend.vaultItemSaving": "Mục trong Kho bảo mật đang được lưu.",
  "error.backend.authRequestInactive": "Yêu cầu xác thực bảo mật này không còn hiệu lực.",
  "error.backend.secureAuthUnavailable": "Xác thực bảo mật không khả dụng.",
  "error.backend.browserUrlRequired": "Cần có URL trình duyệt.",
  "error.backend.browserUrlTooLong": "URL trình duyệt quá dài.",
  "error.backend.browserTabLimit": "Trình duyệt có thể mở tối đa {limit} thẻ.",
  "error.backend.browserProfileMissing":
    "Hồ sơ trình duyệt của agent này không còn tồn tại. Hãy chọn hồ sơ khác trong cài đặt agent.",
  "error.backend.browserProfileNotFound": "Hồ sơ trình duyệt này không còn tồn tại.",
  "error.backend.browserProfileNameTaken": "Đã có hồ sơ trình duyệt với tên này.",
  "error.backend.browserSessionInUse": "Một thẻ vẫn đang dùng phiên trình duyệt này. Hãy thử lại.",
  "error.backend.browserProfileLimit": "Bạn có thể có tối đa {limit} hồ sơ trình duyệt.",
  "error.backend.browserProxyNotFound": "Proxy này không còn tồn tại.",
  "error.backend.browserProxyAddressInvalid":
    "Hãy nhập địa chỉ proxy như socks5://host:1080 hoặc http://user:password@host:3128.",
  "error.backend.browserProxyLimit": "Bạn có thể có tối đa {limit} proxy.",
  "error.backend.browserProxyTaken": "Đã có proxy với địa chỉ này.",
  "error.backend.browserProxyChanged": "Proxy này đã thay đổi sau khi bạn mở nó. Hãy xem lại, rồi thử lại.",
  "error.backend.browserProxyUnreachable": "Proxy {name} không phản hồi nên trang không mở được.",
  "error.backend.browserProxySignInRefused": "Proxy {name} đã từ chối đăng nhập nên trang không mở được.",
  "error.backend.browserSystemProxyFailed":
    "Proxy trong cài đặt của máy tính đang chạy OpenBot không phản hồi hoặc đã từ chối kết nối nên trang không mở được. Hãy kiểm tra cài đặt proxy của máy tính đó.",
  "error.backend.browserSystemProxyOrSiteClosed":
    "Trang web hoặc proxy trong cài đặt của máy tính đang chạy OpenBot đã đóng kết nối mà không phản hồi nên trang không mở được. Nếu không trang web nào mở được, hãy kiểm tra cài đặt proxy của máy tính đó.",
  "error.backend.browserProfileProxyOrSiteClosed":
    "Trang web hoặc proxy của hồ sơ trình duyệt này đã đóng kết nối mà không phản hồi nên trang không mở được. Nếu không trang web nào mở được, hãy kiểm tra proxy của hồ sơ.",
  "error.backend.browserProxyComputerUnreachable":
    "Máy tính mà hồ sơ này sử dụng không phản hồi nên trang không mở được.",
  "error.backend.browserProxyMemberComputerOffline":
    "Máy tính của {name} đang ngoại tuyến, nên trang không mở được. Hãy mở OpenBot trên máy tính đó. Chủ sở hữu hoặc quản trị viên cũng có thể đổi proxy của hồ sơ trình duyệt này thành Tự động.",
  "error.backend.browserProxyComputerOffline":
    "Máy tính mà hồ sơ này dùng đang ngoại tuyến, nên trang không mở được. Hãy mở OpenBot trên máy tính đó. Chủ sở hữu hoặc quản trị viên cũng có thể đổi proxy của hồ sơ trình duyệt này thành Tự động.",
  "error.backend.browserProxyComputerSiteNotFound":
    "Máy tính mà hồ sơ này dùng không tìm thấy trang web này, nên trang không mở được. Hãy kiểm tra địa chỉ. Nếu không trang nào mở được, hãy kiểm tra kết nối internet của máy tính đó.",
  "error.backend.browserProxyComputerSiteNoAnswer":
    "Trang web này không phản hồi máy tính mà hồ sơ này dùng, nên trang không mở được. Hãy thử lại sau. Nếu không trang nào mở được, hãy kiểm tra kết nối internet của máy tính đó.",
  "error.backend.browserProxyComputerLocalAddress":
    "Máy tính mà hồ sơ này sử dụng chỉ mở các trang web công khai. Nó không mở địa chỉ trong mạng cục bộ nên trang không mở được.",
  "error.backend.browserCertificateUntrusted":
    "Chứng chỉ bảo mật của trang web này không đáng tin cậy nên trang không mở được.",
  "error.backend.browserPageKeptOpen":
    "Trang này vẫn mở vì có thay đổi chưa lưu. Hãy lưu lại, hoặc đóng thẻ để bỏ các thay đổi.",
  "error.backend.browserLowMemory":
    "Máy chủ này sắp thiếu bộ nhớ nên trình duyệt không thể mở thêm thẻ. Hãy đóng một thẻ, hoặc chờ các agent khác hoàn tất.",
  "error.backend.browserNoMemory":
    "Máy chủ này gần như hết bộ nhớ nên hiện trình duyệt không thể mở thẻ. Hãy chờ các agent khác hoàn tất, rồi thử lại.",
  "error.backend.browserProcessLimit":
    "Trình duyệt không chạy được trang này, có lẽ vì máy chủ đã chạm giới hạn {limit} tiến trình và luồng. Hãy nhờ chủ sở hữu máy chủ tăng giới hạn đó, ví dụ giới hạn tiến trình của container, rồi khởi động lại OpenBot. {detail}",
  "error.backend.browserOpenFailed": "Không thể mở {url}: {reason}",
  "error.backend.popupSecureInput":
    "Cửa sổ bật lên bị chặn trong lúc nhập bảo mật. Hãy hoàn tất hoặc huỷ nhập bảo mật, rồi thử lại từ trang.",
  "error.backend.popupUnsupportedType":
    "Loại cửa sổ bật lên này không được hỗ trợ. Hãy dùng liên kết thông thường hoặc nút đăng nhập trên trang.",
  "error.backend.popupUnsupportedAddress":
    "Cửa sổ bật lên này dùng địa chỉ không được hỗ trợ. Hãy dùng tuỳ chọn đăng nhập HTTP hoặc HTTPS trên trang.",
  "error.backend.popupTabLimit": "Đã đạt giới hạn số thẻ trình duyệt. Hãy đóng một thẻ, rồi thử lại từ trang.",
  "error.backend.popupLoadFailed": "Không thể tải cửa sổ bật lên. Hãy thử đăng nhập lại từ trang gốc.",
  "error.backend.browserTabNotFound": "Không tìm thấy thẻ trình duyệt.",
  "error.backend.authActive": "Xác thực đang diễn ra.",
  "error.backend.authWebPageRequired": "Xác thực bảo mật yêu cầu HTTP hoặc HTTPS.",
  "error.backend.authDigitsRange": "Mã xác thực yêu cầu từ 4–12 chữ số.",
  "error.backend.authExpired": "Yêu cầu xác thực đã hết hạn.",
  "error.backend.authDigitsRequired": "Hãy nhập đúng số chữ số được yêu cầu.",
  "error.backend.browserViewProtected": "Khung nhìn trình duyệt được bảo vệ trong lúc xác thực.",
  "error.backend.browserPreviewPageChanged": "Trang trình duyệt đã thay đổi trong lúc xem trước. Hãy thử lại.",
  "error.backend.browserInputProtected": "Dữ liệu nhập trình duyệt được bảo vệ trong lúc xác thực.",
  "error.backend.browserClickMoved":
    "Chưa nhấp vào đâu cả. Trang đã dời mục tiêu khi con trỏ tiến gần, và lần nhấn rơi vào {element}. Hãy chụp lại ảnh chụp nhanh mới.",
  "error.backend.browserTypingFocusMoved":
    "Trang đã chuyển tiêu điểm khỏi mục tiêu trước khi nhập. Chưa nhập gì cả. Hãy chụp lại ảnh chụp nhanh mới.",
  "error.backend.browserTypingFocusMovedWhileTyping":
    "Trang đã chuyển tiêu điểm trước khi nhập hết văn bản. Chỉ phần đầu của văn bản nằm trong ô. Hãy chụp lại ảnh chụp nhanh mới và kiểm tra ô trước khi nhập lại.",
  "error.backend.browserScreenshotViewportCut":
    "Ảnh chụp màn hình không hiện được toàn bộ khung nhìn giả lập vì khung trình duyệt đổi kích thước trong lúc chụp. Hãy chụp lại.",
  "error.backend.browserTypingSubmitSkipped":
    "Văn bản đã nằm trong ô, nhưng trang đã chuyển tiêu điểm nên phím Enter chưa được gửi. Đừng nhập lại văn bản. Hãy chụp lại ảnh chụp nhanh mới.",
  "error.backend.browserTypingTargetHidden":
    "Trường này đang ẩn nên chưa nhập gì. Hãy nhấn vào thành phần làm nó hiện ra, như hàng hoặc nút bao quanh, chụp trạng thái trang mới, rồi nhập lại.",
  "error.backend.browserTypingTargetNotFocusable":
    "Hiện trường này không nhận được tiêu điểm nên chưa nhập gì. Trường có thể đang bị tắt hoặc nằm sau một hộp thoại đang mở. Hãy chụp trạng thái trang mới.",
  "error.backend.browserTypingValueRefused":
    "Trường không chấp nhận văn bản và giữ nguyên giá trị. Hãy dùng định dạng {format}.",
  "error.backend.browserTypingReadOnly": "Trường này chỉ đọc và giữ nguyên giá trị.",
  "error.backend.browserTypingValueChanged":
    "Trang đã thay đổi giá trị sau khi nhập. Hãy đọc giá trị của trường trước khi tiếp tục.",
  "error.backend.browserTargetNoMatch":
    "Không có phần tử nào khớp với {target}. Nếu phần tử đang ẩn, trước tiên hãy nhấn vào thành phần làm nó hiện ra.",
  "error.backend.mcpServerHttpCredentials":
    "Máy chủ phản hồi {status}. Hãy kiểm tra khoá API hoặc thông tin xác thực khác.",
  "error.backend.mcpServerHttpUrl":
    "Máy chủ phản hồi {status}. Hãy kiểm tra URL. Liên kết có thể sai, đã hết hạn hoặc đã bị xoá.",
  "error.backend.mcpServerTemporaryFailure": "{host} hiện đang gặp sự cố. Hãy thử lại sau vài phút.",
  "error.backend.mcpServerBlocksNetwork":
    "{host} chặn kết nối từ mạng của máy tính đang chạy OpenBot. Đăng nhập lại sẽ không khắc phục được. Hãy thử lại sau hoặc dùng mạng khác.",
  "error.backend.mcpServerBearerKey":
    "Máy chủ này dùng khoá API, không dùng đăng nhập. Trong Header, hãy đặt khoá là Authorization và giá trị là Bearer, một dấu cách, rồi khoá API của bạn.",
  "error.backend.mcpSignInAppUrl": "Ứng dụng đăng nhập cần một URL máy chủ hợp lệ.",
  "error.backend.mcpSignInAppClientId": "Hãy nhập client ID của ứng dụng đăng nhập.",
  "error.backend.mcpSignInAppIssuerChanged":
    "Máy chủ đăng nhập của máy chủ MCP này đã thay đổi nên OpenBot không gửi ứng dụng đăng nhập cho nó. Nếu thay đổi này là đúng, hãy xoá ứng dụng đăng nhập và thêm lại.",
  "error.backend.mcpSignInAppNoServer":
    "Hãy lưu máy chủ MCP này dưới dạng máy chủ URL trước khi thêm ứng dụng đăng nhập.",
  "error.backend.mcpSignInAppUnavailable": "Máy tính này không thể lưu giữ ứng dụng đăng nhập.",
  "error.backend.taskMoveRefused": "Chỉ tin nhắn bạn gửi riêng cho agent này mới có thể chạy như một tác vụ.",
  "error.backend.archiveThreadsInUse": "Các luồng này đang được dùng lại nên vẫn mở.",
  "error.backend.taskNotFound": "Tác vụ này không khả dụng.",
  "error.backend.taskClosed": "Tác vụ này đã đóng. Hãy mở lại để gửi tin nhắn.",
  "error.backend.taskStillRunning": "Tác vụ này vẫn đang chạy. Hãy chờ đến khi nó dừng, rồi đóng.",
  "error.backend.threadNotFound": "Luồng này không khả dụng.",
  "error.backend.threadStillRunning": "Luồng này vẫn đang chạy. Hãy dừng nó, rồi thử lại.",
  "error.backend.threadArchived": "Luồng này đã được lưu trữ. Hãy khôi phục để gửi tin nhắn.",
  "error.backend.threadTitleRequired": "Hãy đặt tiêu đề ngắn cho luồng.",
  "error.backend.threadOpenLimitReached":
    "Agent này có {count} luồng đang mở. Hãy lưu trữ một luồng, rồi bắt đầu hoặc khôi phục luồng khác.",
  "error.backend.threadRemoteUnsupported": "Luồng chỉ khả dụng cho agent trên máy tính này.",
  "error.backend.branchSourceBusy": "Hãy dừng lượt hiện tại trước khi tách nhánh cuộc trò chuyện này.",
  "error.backend.branchMessageNotFound": "Bạn chỉ có thể tách nhánh từ một câu trả lời đã hoàn tất của agent.",
  "error.backend.branchRemoteUnsupported": "Nhánh chỉ khả dụng cho agent trên máy tính này.",
  "error.backend.feedbackWithdrawRemoteUnsupported": "Để gỡ báo cáo này, hãy nhờ agent gỡ nó.",
  "error.backend.threadMoveRefused": "Chỉ tin nhắn bạn gửi riêng cho agent này mới có thể chạy trong luồng mới.",
  "error.backend.taskTitleRequired": "Hãy đặt tiêu đề ngắn cho tác vụ.",
  "error.backend.taskToolInvalid":
    "Hãy đặt cho tác vụ một tiêu đề tối đa 120 ký tự và một bản mô tả ngắn nêu việc cần làm.",
  "error.backend.taskControlInvalid":
    "Hãy cung cấp taskId của một tác vụ mà bạn đã bắt đầu. Tin nhắn cũng cần có văn bản.",
  "error.backend.taskOwnChatOnly":
    "Chỉ bắt đầu tác vụ từ cuộc trò chuyện của chính bạn. Kênh, cuộc trò chuyện nhắn tin hoặc tác vụ khác không thể bắt đầu tác vụ.",
  "error.backend.taskUnfinishedLimit":
    "Agent này đã có {count} tác vụ chưa hoàn thành. Hãy bắt đầu tác vụ khác khi một trong số đó kết thúc.",
  "error.backend.taskOpenLimitReached":
    "Agent này có {count} tác vụ đang mở. Hãy đóng một tác vụ, rồi bắt đầu hoặc mở tác vụ khác.",
  "error.backend.taskRemoteUnsupported": "Tác vụ chỉ khả dụng cho agent trên máy tính này.",
  "error.backend.taskMessageFailed": "OpenBot không thể gửi tin nhắn tới tác vụ. Hãy thử lại sau.",
  "error.backend.taskStartFailed": "OpenBot không thể bắt đầu tác vụ. Hãy thực hiện công việc ngay trong lượt này.",
  "error.backend.uiBlockActionRunning": "OpenBot vẫn đang xử lý việc này. Hãy chờ đến khi xong.",
  "error.backend.gmailDraftChanged":
    "Thư nháp đã thay đổi sau khi OpenBot hiển thị, nên chưa được gửi. Hãy nhờ agent hiển thị lại.",
  "error.backend.gmailSendFailed": "Gmail không gửi được thư nháp: {reason}",
  "error.backend.outlookSendFailed": "Outlook chưa gửi thư nháp: {reason}",
  "error.backend.memorySourceSignedOut":
    "{name} chưa đăng nhập cho agent này. Hãy nhờ người dùng đăng nhập lại trong cài đặt của bạn.",
  "error.backend.memorySourceUnavailable":
    "{name} không khả dụng cho agent này. Hãy nhờ người dùng kết nối lại trong cài đặt của bạn.",
  "error.backend.webhookDomainInvalid": "Nhập tên miền, ví dụ hooks.example.com.",
  "error.backend.webhookDomainUnreachable":
    "OpenBot không kết nối được https://{domain}. Hãy kiểm tra bản ghi DNS và chứng chỉ TLS, rồi thử lại.",
  "error.backend.webhookDomainNotForwarded":
    "{domain} không chuyển nguyên vẹn các yêu cầu webhook đến hooks.openbot.run. Hãy kiểm tra proxy, rồi thử lại.",
  "error.backend.dashboardPageChanged": "Trang Bảng điều khiển đã thay đổi. Hãy xem lại rồi thử lại.",
} as const satisfies PartialTranslation<typeof source>;
