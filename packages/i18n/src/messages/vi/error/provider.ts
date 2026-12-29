import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/provider";

export const messages = {
  "error.provider.mcpConfig":
    "OpenBot không thể đăng ký máy chủ MCP trong cấu hình Codex. Hãy kiểm tra xem tệp config.toml của Codex có hợp lệ và ghi được không, sau đó khởi động lại OpenBot.",
  "error.provider.computerUseConfig":
    "OpenBot không thể đăng ký Điều khiển máy tính trong cấu hình Codex. Hãy kiểm tra xem tệp config.toml của Codex có hợp lệ và ghi được không, sau đó khởi động lại OpenBot. Bạn có thể tắt Điều khiển máy tính trong cài đặt đồng đội để tiếp tục mà không dùng tính năng này.",
  "error.provider.codexSettingsRefused":
    "Codex không chấp nhận cài đặt của nó. Hãy sửa vấn đề bên dưới rồi gửi lại tin nhắn.\n{detail}",
  "error.provider.codexComputerUseSettingsRefused":
    "Codex không chấp nhận cài đặt của nó. Hãy sửa vấn đề này rồi gửi lại tin nhắn.\n{detail}\nBạn có thể tắt Điều khiển máy tính trong cài đặt đồng đội để tiếp tục mà không dùng tính năng này.",
  "error.provider.codexUnresponsive": "Codex đã ngừng phản hồi nên OpenBot đã kết thúc tiến trình của nó.",
  "error.provider.acpUnresponsive": "{provider} không phản hồi kịp thời nên OpenBot đã kết thúc tiến trình của nó.",
  "error.provider.acpSignInLost":
    "{provider} đã mất phiên đăng nhập nên OpenBot đã kết thúc tiến trình của nó. Hãy gửi lại tin nhắn của bạn.",
  "error.provider.acpRefusedUntilRestart":
    "{provider} đã từ chối một tin nhắn nên OpenBot đã kết thúc tiến trình của nó. Hãy gửi lại tin nhắn của bạn.",
  "error.provider.acpServerLost": "{provider} bị mất kết nối. Hãy gửi lại tin nhắn của bạn.",
  "error.provider.accountCheckFailed": "Không xác minh được {provider}. Vẫn giữ kết nối hiện có.",
  "error.provider.acpServerLostEnded": "{provider} bị mất kết nối nên OpenBot đã kết thúc tiến trình của nó.",
  "error.provider.acpModelLimited":
    "Hiện {provider} không chạy được mô hình này. Hãy thử lại sau giây lát, hoặc chọn mô hình khác.",
  "error.provider.acpProviderFailed":
    "{provider} gặp lỗi phía họ nên câu trả lời đã dừng. Hãy gửi lại tin nhắn, hoặc chọn mô hình khác.",
  "error.provider.acpStopUnfinished":
    "{provider} không kết thúc được một lượt đã dừng nên OpenBot đã tắt tiến trình của nó.",
  "error.provider.acpSettingsTimedOut": "{provider} không phản hồi kịp thời. Hãy thử lại sau giây lát.",
  "error.provider.acpPlanUsedUp":
    "{provider} báo gói cước của bạn đã hết hạn mức. Hãy chọn mô hình khác hoặc nâng cấp gói {provider} của bạn.",
  "error.provider.acpPaymentNeeded":
    "{provider} yêu cầu phương thức thanh toán để tiếp tục. Hãy kiểm tra cài đặt sử dụng và thanh toán của tài khoản {provider}, hoặc chọn mô hình khác.",
  "error.provider.acpMcpNotLoaded":
    "{provider} không tải được các công cụ của OpenBot nên agent này không thể dùng chúng hoặc liên hệ đồng đội. Chính sách nhóm của {provider} có thể chặn máy chủ MCP cục bộ. Hãy nhờ quản trị viên nhóm cho phép, rồi thử lại.",
  "error.provider.acpToolsNotLoaded":
    "{provider} đã chạy tin nhắn này mà không có các công cụ của OpenBot nên agent không thể liên hệ đồng đội, dùng trình duyệt hoặc đính kèm tệp. Hãy thử lại.",
  "error.provider.acpToolsMissingInChat":
    "{provider} không tải công cụ của OpenBot trong đoạn chat này nên agent không thể liên hệ đồng đội, dùng trình duyệt hoặc đính kèm tệp tại đây. Hãy bắt đầu đoạn chat mới để tải lại công cụ.",
  "error.provider.acpRefusesOpenBotTools":
    "{provider} không chấp nhận công cụ của OpenBot nên agent này làm việc mà không có chúng. Agent không thể liên hệ đồng đội, dùng trình duyệt, đính kèm tệp hoặc dùng máy chủ MCP của bạn.",
  "error.provider.acpOwnMcpServerFailed":
    "{provider} không thể khởi động máy chủ MCP {name} nên phản hồi đã dừng lại. Máy chủ này nằm trong cài đặt {provider} riêng của bạn, không phải trong OpenBot. Hãy gỡ hoặc sửa máy chủ ở đó, sau đó bắt đầu đoạn chat mới.",
  "error.provider.endpointsReadOnly":
    "Các điểm cuối đã lưu được ghi bởi phiên bản OpenBot mới hơn hoặc không thể đọc tệp. Hãy cập nhật OpenBot để thay đổi chúng.",
  "error.provider.endpointsNewer":
    "Các điểm cuối đã lưu được ghi bởi phiên bản OpenBot mới hơn. Hãy cập nhật OpenBot để thay đổi chúng.",
  "error.provider.endpointsUnreadable":
    "OpenBot không đọc được các điểm cuối đã lưu nên chưa lưu thay đổi. Trong Cài đặt máy chủ → Nhà cung cấp → Nhà cung cấp tùy chỉnh, hãy tạo danh sách mới. Sau đó thử lại.",
  "error.provider.endpointNoSecureStorage":
    "Máy tính này không có bộ nhớ bảo mật nên không thể lưu khóa API hoặc header. Hãy gỡ chúng hoặc dùng điểm cuối không cần thông tin xác thực.",
  "error.provider.endpointDuplicate":
    "Đã có một điểm cuối lưu với ID nhà cung cấp này. Hãy gỡ nó trước hoặc dùng ID khác.",
  "error.provider.endpointNotSaved": "Điểm cuối này chưa được lưu. Hãy làm mới danh sách và thử lại.",
  "error.provider.endpointKeyForNewAddress":
    "Địa chỉ có máy host hoặc cổng mới. Hãy nhập lại khóa API và các header để không gửi thông tin đã lưu tới địa chỉ mới.",
  "error.provider.endpointSecretUnreadable":
    "Máy tính này không thể đọc khóa API và các header đã lưu. Hãy nhập lại khóa API và các header để không bị mất thông tin nào.",
  "error.provider.discoveryTimeout": "{host} không phản hồi kịp thời.",
  "error.provider.discoveryUnreachable": "OpenBot không thể kết nối tới {host}.",
  "error.provider.discoveryRedirect": "{host} đã gửi chuyển hướng. Hãy nhập địa chỉ cuối cùng của máy chủ.",
  "error.provider.discoveryRefused": "{host} đã từ chối yêu cầu. Hãy kiểm tra khóa API và các header.",
  "error.provider.discoveryHttp": "{host} phản hồi với mã HTTP {status}.",
  "error.provider.discoveryTooLarge": "Danh sách mô hình từ {host} quá lớn.",
  "error.provider.discoveryInvalid": "{host} không gửi danh sách mô hình tương thích chuẩn OpenAI.",
  "error.provider.detectionSettingsReadOnly":
    "Cài đặt tự động phát hiện được ghi bởi phiên bản OpenBot mới hơn hoặc không thể đọc tệp. Hãy cập nhật OpenBot để thay đổi chúng.",
  "error.provider.detectionEntryInvalid":
    "Địa chỉ phải là URL http:// hoặc https:// không kèm mật khẩu và thư mục phải là đường dẫn tuyệt đối.",
  "error.provider.detectionEntriesTooMany": "Có quá nhiều địa chỉ hoặc thư mục.",
  "error.provider.credentialFileUnreadable": "Không thể đọc tệp thông tin xác thực của nhà cung cấp.",
  "error.provider.credentialFileTooLarge": "Tệp thông tin xác thực của nhà cung cấp quá lớn.",
  "error.provider.environmentNameInvalid":
    "{name} không phải tên biến hợp lệ. Chỉ dùng chữ cái, chữ số và dấu _, đồng thời không bắt đầu bằng chữ số.",
  "error.provider.environmentNameReserved": "OpenBot đã thiết lập sẵn {name} cho nhà cung cấp này. Hãy gỡ biến này.",
  "error.provider.environmentNameDuplicate": "{name} xuất hiện nhiều hơn một lần trong danh sách.",
  "error.provider.environmentValueTooLong": "Giá trị của {name} quá dài.",
  "error.provider.environmentTooMany": "Mỗi nhà cung cấp chỉ có thể có tối đa {limit} biến.",
  "error.provider.environmentSecretsTooLarge":
    "Tổng độ dài các giá trị nhạy cảm quá lớn. Hãy lưu các giá trị ngắn hơn hoặc giảm số lượng.",
  "error.provider.archiveSpecialFile": "Gói nén runtime có chứa liên kết hoặc tệp đặc biệt.",
  "error.provider.archiveUnsafePath": "Gói nén runtime có chứa đường dẫn không an toàn.",
  "error.provider.runtimeSpecialFile": "Runtime có chứa liên kết hoặc tệp đặc biệt.",
  "error.provider.codexArchivePath": "Gói nén Codex có đường dẫn không mong đợi.",
  "error.provider.codexVersionUnexpected": "Phiên bản runtime Codex không mong đợi.",
  "error.provider.claudeArchivePath": "Gói nén Claude có đường dẫn không mong đợi.",
  "error.provider.claudePackageMismatch": "Gói Claude không khớp với danh mục runtime.",
  "error.provider.claudeChecksum": "Mã kiểm tra (checksum) runtime Claude không khớp.",
  "error.provider.claudeLicenseChecksum": "Mã kiểm tra (checksum) giấy phép Claude không khớp.",
  "error.provider.opencodeArchivePath": "Gói nén OpenCode có đường dẫn không mong đợi.",
  "error.provider.opencodePackageMismatch": "Gói OpenCode không khớp với danh mục runtime.",
  "error.provider.opencodeChecksum": "Mã kiểm tra (checksum) runtime OpenCode không khớp.",
  "error.provider.opencodeLicenseChecksum": "Mã kiểm tra (checksum) giấy phép OpenCode không khớp.",
  "error.provider.grokChecksum": "Mã kiểm tra (checksum) runtime Grok không khớp.",
  "error.provider.grokLicenseChecksum": "Mã kiểm tra (checksum) giấy phép Grok không khớp.",
  "error.provider.grokNoticesChecksum": "Mã kiểm tra (checksum) thông báo pháp lý Grok không khớp.",
  "error.provider.bunArchivePath": "Gói nén Bun có đường dẫn không mong đợi.",
  "error.provider.bunPackageMismatch": "Gói Bun không khớp với danh mục runtime.",
  "error.provider.bunChecksum": "Mã kiểm tra (checksum) runtime Bun không khớp.",
  "error.provider.bunLicenseChecksum": "Mã kiểm tra (checksum) giấy phép Bun không khớp.",
  "error.provider.bunxDamaged": "Trình chạy quản lý gói Bun bị thiếu hoặc bị hỏng.",
  "error.provider.releaseSourcesUnreachable":
    "OpenBot không thể kết nối tới nguồn phát hành của nhà cung cấp. Hãy kiểm tra kết nối mạng rồi thử lại.",
  "error.provider.runtimesUnsupported": "Runtime nhà cung cấp không khả dụng trên nền tảng này.",
  "error.provider.closing": "OpenBot đang đóng.",
  "error.provider.removeWhileOn": "Hãy tắt nhà cung cấp trước khi gỡ bản tải xuống của nó.",
  "error.provider.removeWhileDownloading": "Hãy đợi quá trình tải xuống kết thúc rồi mới gỡ.",
  "error.provider.removeIncomplete":
    "Một chương trình đang dùng một số tệp của CLI này. Hãy đóng chương trình đó rồi thử lại.",
  "error.provider.removeDownloadsFailed": "Không thể gỡ bản tải xuống CLI của {providers}.",
  "error.provider.cliOverride": "Hãy gỡ đường dẫn CLI tùy chỉnh trước khi cập nhật trong OpenBot.",
  "error.provider.runtimeUpdateIncomplete": "Quá trình cập nhật runtime chưa hoàn tất.",
  "error.provider.downloadHttp": "Tải xuống runtime thất bại với mã HTTP {status}.",
  "error.provider.downloadNoData": "Tải xuống runtime không trả về dữ liệu.",
  "error.provider.downloadStalled":
    "Quá trình tải xuống đã dừng vì không nhận được dữ liệu trong một phút. Hãy kiểm tra kết nối internet rồi thử lại.",
  "error.provider.downloadUnreachable": "Không tải xuống được tệp runtime. Hãy kiểm tra kết nối internet rồi thử lại.",
  "error.provider.downloadSize": "Bản tải xuống runtime có dung lượng không mong đợi.",
  "error.provider.downloadIntegrity": "Bản tải xuống runtime không vượt qua kiểm tra tính toàn vẹn.",
  "error.provider.runtimeReplacing": "Không thể cài đặt runtime vì một tiến trình khác đang thay thế nó.",
  "error.provider.runtimeFilesInUse":
    "Không thể cài đặt runtime vì một chương trình khác đang mở tệp của nó. Hãy đóng chương trình đó rồi thử lại.",
  "error.provider.runtimeInstallFailed":
    "Đã tải xuống xong nhưng OpenBot không thể cài đặt các tệp. Phần mềm diệt vi-rút hoặc chương trình khác có thể đang chặn chúng. Hãy thử lại.",
  "error.provider.runtimeStartTimedOut":
    "Đã tải xong nhưng chương trình không khởi động kịp thời. Có thể máy tính đang bận. Hãy thử lại. Nếu lỗi lặp lại, hãy khởi động lại máy tính chạy OpenBot.",
  "error.provider.runtimeFilesNotInstalled":
    "Đã tải xong nhưng OpenBot không cài được các tệp trên máy tính này. Hãy thử lại. Nếu lỗi vẫn tiếp diễn, hãy báo sự cố cho OpenBot.",
  "error.provider.runtimeSetupFailed": "OpenBot không thể hoàn tất thiết lập. Hãy thử lại.",
  "error.provider.metadataHttp": "Tải xuống siêu dữ liệu runtime thất bại với mã HTTP {status}.",
  "error.provider.metadataIntegrity": "Siêu dữ liệu runtime không vượt qua kiểm tra tính toàn vẹn.",
  "error.provider.diskSpace": "Không đủ dung lượng ổ đĩa trống cho nhà cung cấp này.",
  "error.provider.storageLimit":
    "OpenBot đã chạm giới hạn lưu trữ trên máy tính này. Hãy giải phóng dung lượng rồi thử lại.",
  "error.provider.unexpectedVersion": "Runtime nhà cung cấp trả về phiên bản không mong đợi.",
  "error.provider.metadataNoData": "Tải xuống siêu dữ liệu runtime không trả về dữ liệu.",
  "error.provider.metadataTooLarge": "Siêu dữ liệu runtime quá lớn.",
  "error.provider.requestFailed": "OpenBot không thể tải xuống {url}. {reason}",
  "error.provider.installRecordMismatch": "Bản ghi cài đặt runtime không khớp.",
  "error.provider.runtimeChecksum": "Mã kiểm tra (checksum) runtime nhà cung cấp không khớp.",
  "error.provider.codexReleaseShape": "Bản phát hành Codex có cấu trúc không mong đợi.",
  "error.provider.codexReleaseNoDownload": "Bản phát hành Codex không có tệp tải xuống xác thực được cho máy tính này.",
  "error.provider.claudeReleaseShape": "Bản phát hành Claude có cấu trúc không mong đợi.",
  "error.provider.grokReleaseVersion": "Bản phát hành Grok có phiên bản không mong đợi.",
  "error.provider.blockedListShape": "Danh sách phiên bản bị chặn có cấu trúc không mong đợi.",
  "error.provider.releaseNoDownload": "Bản phát hành {name} không có tệp tải xuống xác thực được.",
  "error.provider.releaseSizeUnknown": "Bản tải xuống phát hành không rõ dung lượng.",
  "error.provider.releaseMetadataNotObject": "Siêu dữ liệu bản phát hành không phải đối tượng JSON.",
  "error.provider.releaseCheckHttp": "Kiểm tra bản phát hành thất bại với mã HTTP {status}.",
  "error.provider.releaseMetadataTooLarge": "Siêu dữ liệu bản phát hành quá lớn.",
  "error.provider.idInvalid": "ID nhà cung cấp chỉ được gồm chữ thường, chữ số, `-` hoặc `_`.",
  "error.provider.baseUrlInvalid": "Base URL không phải là URL hợp lệ.",
  "error.provider.baseUrlProtocol": "Base URL phải bắt đầu bằng http:// hoặc https://.",
  "error.provider.baseUrlCredentials":
    "Base URL không được chứa tên người dùng hoặc mật khẩu. Hãy đặt thông tin xác thực trong header.",
  "error.provider.modelsRequired": "Cần có ít nhất một mô hình.",
  "error.provider.modelsTooMany": "Có quá nhiều mô hình.",
  "error.provider.modelIdCharacter": "ID mô hình chứa ký tự không sử dụng được.",
  "error.provider.modelIdDuplicate": "Có hai mô hình trùng ID.",
  "error.provider.contextWindowInvalid": "Cửa sổ ngữ cảnh của mô hình phải là số nguyên token từ {min} đến {max}.",
  "error.provider.maxOutputInvalid": "Đầu ra tối đa của mô hình phải là số nguyên token từ {min} đến {max}.",
  "error.provider.maxOutputAboveWindow": "Đầu ra tối đa của một mô hình phải nhỏ hơn cửa sổ ngữ cảnh của nó.",
  "error.provider.reasoningEffortsInvalid": "Các mức suy luận của mô hình không hợp lệ.",
  "error.provider.inputsInvalid": "Các loại đầu vào của mô hình không hợp lệ.",
  "error.provider.headersTooMany": "Có quá nhiều header.",
  "error.provider.headerNameCharacter": "Tên header chứa ký tự mà HTTP không cho phép.",
  "error.provider.headerNameTooLong": "Tên header quá dài.",
  "error.provider.headerNameDuplicate": "Có hai header trùng tên.",
  "error.provider.headerValueInvalid": "Giá trị header bị thiếu hoặc quá dài.",
  "error.provider.headerValueCharacter": "Một giá trị header có ký tự mà HTTP không cho phép.",
  "error.provider.headerValueMissing": "Header {name} cần có giá trị.",
  "error.provider.apiKeyTooLong": "Khóa API quá dài.",
  "error.provider.localOnly": "Chỉ có thể thay đổi nhà cung cấp trên máy tính đang chạy các agent.",
  "error.provider.keyRequired": "Cần có khóa nhà cung cấp.",
  "error.provider.keyTooLong": "Khóa nhà cung cấp quá dài.",
  "error.provider.keyInvalidCharacters": "Khóa nhà cung cấp chứa khoảng trắng hoặc ký tự không hợp lệ.",
  "error.provider.noModel": "Nhà cung cấp đã chọn không có mô hình khả dụng.",
  "error.provider.noModelNamed": "{provider} không có mô hình khả dụng.",
  "error.provider.acpModelsNotLoaded": "{provider} không thể tải danh sách mô hình. Hãy gửi lại tin nhắn của bạn.",
  "error.provider.acpNoModels":
    "ACP CLI không công bố bất kỳ mô hình ACP nào. OpenBot sẽ không tự đoán mô hình dự phòng.",
  "error.provider.endpointRemoveBusy": "Hãy đợi lượt xử lý hiện tại và hàng đợi hoàn tất trước khi gỡ điểm cuối này.",
  "error.provider.codexOutdated": "Codex CLI {version} đã quá cũ. OpenBot yêu cầu phiên bản 0.156.0 trở lên.",
  "error.provider.codexNotStarted": "Đã tìm thấy Codex CLI nhưng không thể khởi động.",
  "error.provider.codexNotStartedHint":
    "Đã tìm thấy Codex CLI nhưng không thể khởi động. Hãy chạy `codex --version` trong terminal mới.",
  "error.provider.codexManagedNotStarted": "Đã tải xuống ChatGPT nhưng không thể khởi động. Hãy tải lại trong OpenBot.",
  "error.provider.codexMissing": "Chưa tải xuống ChatGPT. Hãy tải xuống trong OpenBot để tiếp tục.",
  "error.provider.claudeOutdated": "Claude Code {version} đã quá cũ. OpenBot yêu cầu phiên bản 2.1.232 trở lên.",
  "error.provider.claudeNotStarted": "Đã tìm thấy Claude CLI nhưng không thể khởi động.",
  "error.provider.claudeNotStartedHint":
    "Đã tìm thấy Claude CLI nhưng không thể khởi động. Hãy chạy `claude --version` trong terminal mới.",
  "error.provider.claudeManagedNotStarted": "Đã tải xuống Claude nhưng không thể khởi động. Hãy tải lại trong OpenBot.",
  "error.provider.claudeMissing": "Chưa tải xuống Claude. Hãy tải xuống trong OpenBot để tiếp tục.",
  "error.provider.claudeCannotReadOpenBotFiles":
    'Claude Code này không mở được các tệp mà OpenBot đưa cho nó. Điều này có thể xảy ra khi nó chạy trong WSL. Nếu Nhà cung cấp hiện "Dùng bản của OpenBot" cho Claude, hãy chọn mục đó. Nếu không, hãy gỡ Claude Code này khỏi PATH trên máy tính chạy OpenBot, rồi khởi động lại OpenBot.',
  "error.provider.grokOutdated": "Grok CLI {version} đã quá cũ. OpenBot yêu cầu phiên bản 1.0.5 trở lên.",
  "error.provider.grokNotStarted": "Đã tìm thấy Grok CLI nhưng không thể khởi động.",
  "error.provider.grokNotStartedHint":
    "Đã tìm thấy Grok CLI nhưng không thể khởi động. Hãy chạy `grok --version` trong terminal mới.",
  "error.provider.grokMissing": "Chưa tải xuống Grok. Hãy tải xuống trong OpenBot để tiếp tục.",
  "error.provider.opencodeNotStarted": "OpenCode không thể khởi động. Hãy chạy `opencode --version` trong terminal.",
  "error.provider.opencodeMissing": "Chưa tải xuống OpenCode. Hãy tải xuống trong OpenBot để tiếp tục.",
  "error.provider.codexVersionUnreadable": "Không thể đọc phiên bản Codex CLI.",
  "error.provider.claudeVersionUnreadable": "Không thể đọc phiên bản Claude CLI.",
  "error.provider.grokVersionUnreadable": "Không thể đọc phiên bản Grok CLI.",
  "error.provider.opencodeVersionUnreadable": "Không thể đọc phiên bản OpenCode CLI.",
  "error.provider.bunVersionUnreadable": "Không thể đọc phiên bản runtime Bun.",
  "error.provider.connectBeforeProfile": "Hãy kết nối nhà cung cấp đã chọn trước khi tạo hồ sơ.",
  "error.provider.cliNotReady": "{provider} CLI chưa sẵn sàng hoặc chưa đăng nhập.",
  "error.provider.cliTimedOut": "{provider} không phản hồi kịp thời. Máy tính có thể đang bận. OpenBot sẽ thử lại.",
  "error.provider.cliTimedOutRefresh":
    "{provider} không phản hồi kịp thời. Máy tính có thể đang bận. Hãy làm mới danh sách nhà cung cấp để thử lại.",
  "error.provider.stoppedBeforeStart": "{provider} đã dừng trước khi tin nhắn này bắt đầu. Hãy gửi lại tin nhắn.",
  "error.provider.acpNotReadyBeforeStart":
    "{provider} chưa sẵn sàng nên tin nhắn này chưa bắt đầu. Hãy chờ một lát rồi gửi lại.",
  "error.provider.taskStartFailed":
    "{provider} không bắt đầu được tác vụ này. Hãy thử lại, hoặc khởi động lại {provider} trong Nhà cung cấp.",
  "error.provider.taskTurnEnded": "{provider} đã dừng trước khi làm xong tác vụ này. Hãy thử lại.",
  "error.provider.sessionStartTimedOut":
    "{provider} không mở kịp đoạn chat mới nên tin nhắn này chưa bắt đầu. Trên máy tính chạy OpenBot, hãy mở Nhà cung cấp, chọn {provider} và nhấp Khởi động lại, sau đó thử lại.",
  "error.provider.sessionResumeTimedOut":
    "{provider} không mở kịp đoạn chat này nên tin nhắn chưa bắt đầu. Trên máy tính chạy OpenBot, hãy mở Nhà cung cấp, chọn {provider} và nhấp Khởi động lại, sau đó thử lại.",
  "error.provider.acpSessionOpenTimedOut":
    "{provider} không mở kịp đoạn chat này nên tin nhắn chưa bắt đầu. Hãy gửi lại tin nhắn.",
  "error.provider.serviceUnreachable":
    "{provider} không thể kết nối tới dịch vụ của nó. Hãy kiểm tra kết nối internet. OpenBot sẽ thử lại.",
  "error.provider.serviceUnreachableRefresh":
    "{provider} không thể kết nối tới dịch vụ của nó. Hãy kiểm tra kết nối internet, sau đó làm mới danh sách nhà cung cấp.",
  "error.provider.serviceUnreachableTryAgain":
    "{provider} không thể kết nối tới dịch vụ của nó. Hãy kiểm tra kết nối internet rồi thử lại.",
  "error.provider.acpStartTimedOut":
    "{provider} không khởi động xong trong vòng {seconds} giây. Máy tính có thể đang bận.",
  "error.provider.acpModelsTimedOut":
    "{provider} không liệt kê danh sách mô hình trong vòng {seconds} giây. Máy tính có thể đang bận.",
  "error.provider.startStopped":
    "{provider} không khởi động được nhiều lần liên tiếp nên OpenBot đã ngừng thử lại. Hãy làm mới danh sách nhà cung cấp để thử lại.",
  "error.provider.startPaused":
    "{provider} không khởi động được nhiều lần liên tiếp. OpenBot sẽ thử lại ở tin nhắn hoặc tác vụ định kỳ tiếp theo. Để thử ngay, hãy làm mới danh sách nhà cung cấp.",
  "error.provider.tempDiskSpace":
    "{provider} cần ít nhất 1 GB dung lượng ổ đĩa trống để khởi động. Hãy giải phóng dung lượng, sau đó làm mới danh sách nhà cung cấp.",
  "error.provider.noCodeSignIn": "Không thể đăng nhập {provider} bằng mã.",
  "error.provider.codeLoginNoLink": "Nhà cung cấp không hiển thị liên kết đăng nhập. Hãy thử lại.",
  "error.provider.hostSignInEnded": "{provider} chưa hoàn tất đăng nhập. Hãy thử lại.",
  "error.provider.codeLoginNotWaiting": "Không có phiên đăng nhập nào đang chờ mã. Hãy bắt đầu đăng nhập lại.",
  "error.provider.codeLoginBadCode": "Hãy dán mã hiển thị trên trang đăng nhập.",
  "error.provider.codeLoginRefused": "Nhà cung cấp không chấp nhận mã này. Hãy bắt đầu đăng nhập lại.",
  "error.provider.codeLoginNotFinished": "Việc đăng nhập chưa hoàn tất. Hãy bắt đầu đăng nhập lại.",
  "error.provider.codeLoginUnsupported":
    "Máy chủ này không hỗ trợ đăng nhập bằng mã dán. Hãy đăng nhập trực tiếp trên trình duyệt của máy tính chạy máy chủ.",
  "error.provider.claudeLoginNotSaved":
    "Claude không thể lưu phiên đăng nhập trên máy Mac. Hãy khởi động lại máy Mac đang chạy OpenBot, sau đó kết nối lại Claude.",
  "error.provider.cliBusyRetry": "{provider} CLI đang xử lý một lượt. Hãy đợi hoàn tất rồi thử lại.",
  "error.provider.cliSigningIn": "{provider} CLI đang đăng nhập. Hãy hoàn tất hoặc hủy đăng nhập rồi mới cập nhật.",
  "error.provider.cliSelectFailed": "OpenBot không thể chọn bản CLI được quản lý đã cài đặt.",
  "error.provider.noAuthenticatedAccount": "{provider} không trả về tài khoản đã xác thực.",
  "error.provider.codexModelProvider":
    "Codex trên máy tính này đang dùng một nhà cung cấp mô hình khác không sử dụng đăng nhập ChatGPT hay khóa API OpenAI. Các agent ChatGPT hiện có thể dùng nhà cung cấp đó. Để dùng tài khoản ChatGPT của bạn, hãy đặt nhà cung cấp mô hình của Codex về lại OpenAI.",
  "error.provider.signInExpired": "Phiên đăng nhập {provider} của bạn đã hết hạn. Hãy đăng nhập lại để tiếp tục.",
  "error.provider.claudeFolderUnavailable":
    "Claude không gia hạn được phiên đăng nhập vì thư mục {path} của nó không khả dụng. Hãy kết nối ổ đĩa chứa thư mục này, hoặc đổi tên liên kết để Claude tạo được thư mục mới. Sau đó thử lại.",
  "error.provider.claudeFolderReadOnly":
    "Claude không gia hạn được phiên đăng nhập vì không ghi được vào thư mục {path} của nó. Hãy cấp cho tài khoản người dùng của bạn quyền ghi vào thư mục này, rồi gửi lại tin nhắn.",
  "error.provider.cliActivateFailed": "OpenBot không thể kích hoạt bản CLI được quản lý.",
  "error.provider.noMainlandChinaSignIn": "{provider} không hỗ trợ đăng nhập tại Trung Quốc đại lục.",
  "error.provider.cliNewVersionNotStarted": "Phiên bản mới không khởi động được.",
  "error.provider.cliVersionNotStarted":
    "Phiên bản {version} không khởi động được trên máy tính này. OpenBot giữ phiên bản đang hoạt động.",
  "error.provider.cliBusyReconnect": "{provider} CLI đang xử lý một lượt. Hãy đợi hoàn tất rồi mới kết nối lại.",
  "error.provider.signOutBusyAgents":
    "Các agent sau vẫn đang dùng {provider}: {agents}. Hãy dừng việc của chúng hoặc chờ đến khi xong, rồi ngắt kết nối. Agent không thể ngắt kết nối nhà cung cấp mà chính nó dùng.",
  "error.provider.signOutBusyBackground":
    "OpenBot vẫn đang dùng {provider} cho việc chạy nền. Hãy chờ một lát rồi ngắt kết nối.",
  "error.provider.opencodeCredentialsRejected":
    "Nhà cung cấp mô hình đã từ chối khóa API. Hãy sửa khóa OpenCode trong Cài đặt hoặc cập nhật khóa nhà cung cấp bằng `opencode auth login`, sau đó thử lại hoặc chọn mô hình khác.\n{detail}",
  "error.provider.opencodeAuthRequired":
    'OpenCode chưa đăng nhập nhà cung cấp mô hình "{provider}". Hãy chọn mô hình có nhãn Miễn phí hoặc kết nối nhà cung cấp: dán khóa OpenCode Go trong cài đặt OpenCode, hoặc chạy `opencode auth login` trong terminal, rồi thử lại.',
  "error.provider.opencodeAuthRequiredUnknown":
    "OpenCode chưa đăng nhập nhà cung cấp của mô hình này. Hãy chọn mô hình có nhãn Miễn phí hoặc kết nối nhà cung cấp: dán khóa OpenCode Go trong cài đặt OpenCode, hoặc chạy `opencode auth login` trong terminal, rồi thử lại.",
  "error.provider.opencodeProviderRefused":
    'Nhà cung cấp mô hình "{provider}" đã từ chối yêu cầu. OpenCode đã có khóa cho nhà cung cấp này nên nguyên nhân có thể do mạng của bạn: một số nhà cung cấp chặn VPN, proxy hoặc một số quốc gia. Hãy tắt VPN hoặc dùng mạng khác rồi thử lại. Nếu lỗi vẫn tiếp diễn, khóa có thể bị sai: hãy chạy `opencode auth login` trong terminal và nhập lại khóa.',
  "error.provider.opencodeProviderKeyRefused":
    'Nhà cung cấp mô hình "{provider}" đã từ chối khóa API mà OpenCode đang lưu cho nó. Hãy chạy `opencode auth login` trong terminal và nhập đúng khóa cho nhà cung cấp này, rồi thử lại.',
  "error.provider.opencodeFreeModelRefused":
    "OpenCode đã từ chối mô hình miễn phí này. Một số mô hình miễn phí không khả dụng ở mọi quốc gia. Hãy chọn một mô hình khác có nhãn Miễn phí, hoặc dán khóa OpenCode Go trong cài đặt OpenCode và chọn mô hình OpenCode Go.",
  "error.provider.customEndpointKeyRefused":
    'Điểm cuối "{provider}" đã từ chối khóa API hoặc các header. Hãy nhập lại trong Cài đặt máy chủ → Nhà cung cấp, rồi thử lại.',
  "error.provider.customEndpointAccessRefused":
    'Điểm cuối "{provider}" đã từ chối yêu cầu. Khóa API hoặc các header có thể bị sai, hoặc tài khoản không được dùng mô hình này. Hãy kiểm tra trong Cài đặt máy chủ → Nhà cung cấp hoặc chọn mô hình khác, rồi thử lại.',
  "error.provider.customEndpointRefusalReason":
    'Điểm cuối "{provider}" đã từ chối yêu cầu. Hãy thử lại sau, kiểm tra điểm cuối trong Cài đặt máy chủ → Nhà cung cấp, hoặc chọn mô hình khác. Lý do:\n{detail}',
  "error.provider.customEndpointKeyMissing":
    'Điểm cuối "{provider}" cần có khóa API. Hãy thêm khóa trong Cài đặt máy chủ → Nhà cung cấp, rồi thử lại.',
  "error.provider.customEndpointEffortRefused":
    'Điểm cuối "{provider}" đã từ chối mức suy luận của mô hình này. Trong Cài đặt máy chủ → Nhà cung cấp, hãy sửa "{provider}". Ở mục Mức suy luận, chỉ giữ lại các mức mà mô hình này chấp nhận hoặc chọn Không suy luận, rồi thử lại.',
  "error.provider.customEndpointEffortNeeded":
    'Mô hình này cần một trong các mức suy luận: {levels}. Trong Cài đặt máy chủ → Nhà cung cấp, hãy sửa "{provider}". Ở mục Mức suy luận, chỉ chọn các mức này. Sau đó thử lại.',
  "error.provider.customEndpointNotFound":
    'OpenBot không tìm thấy {host}, địa chỉ của điểm cuối "{provider}". Hãy kiểm tra Base URL trong Cài đặt máy chủ → Nhà cung cấp. Nếu địa chỉ đúng, hãy kiểm tra kết nối mạng của máy tính đang chạy OpenBot, rồi thử lại.\n{detail}',
  "error.provider.customEndpointRefused":
    'Điểm cuối "{provider}" tại {host} không chấp nhận kết nối hoặc đã đóng kết nối. Hãy đảm bảo máy chủ của điểm cuối đang chạy và không bị tường lửa hay proxy chặn, rồi thử lại.\n{detail}',
  "error.provider.customEndpointCertificate":
    'Chứng chỉ bảo mật của điểm cuối "{provider}" tại {host} không được tin cậy trên máy tính đang chạy OpenBot. Trong Cài đặt máy chủ → Nhà cung cấp, hãy dùng địa chỉ có chứng chỉ được tin cậy hoặc thêm chứng chỉ vào máy tính đó, rồi thử lại.\n{detail}',
  "error.provider.customEndpointRequestNotFound":
    'Điểm cuối "{provider}" tại {host} không tìm thấy mô hình này hoặc địa chỉ của yêu cầu. Trong Cài đặt máy chủ → Nhà cung cấp, hãy kiểm tra URL gốc và mã mô hình của "{provider}". Hoặc chọn mô hình khác. Sau đó thử lại.\n{detail}',
  "error.provider.customEndpointUnreachable":
    'OpenBot không thể kết nối tới điểm cuối "{provider}" tại {host}. Hãy kiểm tra Base URL trong Cài đặt máy chủ → Nhà cung cấp và kết nối mạng của máy tính đang chạy OpenBot, rồi thử lại.\n{detail}',
  "error.provider.opencodeKeyExpired":
    "Khóa API OpenCode của bạn đã hết hạn. Hãy tạo khóa mới trong OpenCode Console, dán vào cài đặt OpenCode rồi thử lại.",
  "error.provider.opencodeKeyRefused":
    "OpenCode Go đã từ chối khóa API đã lưu của bạn. Khóa có thể đã hết hạn. Hãy tạo khóa mới trong OpenCode Console, dán vào cài đặt OpenCode rồi thử lại.",
  "error.provider.opencodeOwnGoKeyRefused":
    "OpenCode không dùng khóa mà bạn đã lưu trong OpenBot. Nó dùng một khóa OpenCode Go khác do chính OpenCode lưu trữ và OpenCode Go đã từ chối khóa đó. Để gỡ khóa đó, hãy chạy `opencode auth logout opencode-go` trong terminal trên máy tính chạy agent và chọn khóa cần gỡ, rồi thử lại.",
  "error.provider.opencodeGoRequestRefused":
    "OpenCode Go đã từ chối yêu cầu. Tạo khóa API mới sẽ không khắc phục được lỗi này. Gói OpenCode Go của bạn có thể chưa hoạt động hoặc OpenCode Go đang chặn mạng của bạn: một số dịch vụ chặn VPN, proxy hoặc một số quốc gia. Hãy kiểm tra xem gói đã hoạt động trong OpenCode Console chưa hoặc tắt VPN rồi thử lại. Bạn cũng có thể chọn mô hình khác.",
  "error.provider.opencodeGoRefusalReason":
    "OpenCode Go từ chối yêu cầu. Hãy kiểm tra gói và khóa API trong OpenCode Console, hoặc chọn mô hình khác.\n{detail}",
  "error.provider.opencodeServiceFailure":
    "OpenCode không thể hoàn tất lượt này vì dịch vụ cục bộ gặp lỗi. Hãy thử lại. Nếu lỗi vẫn tiếp diễn, hãy kết nối lại OpenCode trong Cài đặt.",
  "error.provider.opencodeStorageFailure":
    "OpenCode không thể lưu lượt này vào bộ nhớ của nó nên lượt đã dừng. Hãy gửi lại tin nhắn của bạn. Nếu lỗi này xảy ra thường xuyên, hãy để ít agent OpenCode hoạt động cùng lúc hơn và đảm bảo ổ đĩa còn dung lượng trống.",
  "error.provider.opencodeEventTooLarge":
    "OpenCode đã dừng vì một agent mở tệp quá lớn đối với nó, làm dừng công việc của tất cả agent OpenCode cùng lúc. Hãy gửi lại tin nhắn của bạn và dặn các agent không mở tệp lớn hơn khoảng 7 MB.",
  "error.provider.opencodeStillStarting": "OpenCode không tải xong kịp thời. OpenBot sẽ thử lại.",
  "error.provider.opencodeLocalServiceBlocked":
    "OpenCode không kết nối được với dịch vụ cục bộ của chính nó trên máy tính đang chạy. Tường lửa, ứng dụng bảo mật, proxy hoặc VPN có thể đang chặn. Hãy cho phép OpenCode trong ứng dụng đó rồi thử lại.",
  "error.provider.opencodeRateLimited":
    "Nhà cung cấp mô hình đã từ chối yêu cầu do vượt giới hạn tần suất. Hãy đợi vài phút hoặc chọn mô hình khác rồi thử lại.\n{detail}",
  "error.provider.opencodeRateLimitedMinutes":
    "Nhà cung cấp mô hình từ chối yêu cầu vì giới hạn tần suất. Họ sẽ nhận yêu cầu trở lại sau khoảng {minutes} phút. Hãy đợi, hoặc chọn mô hình khác, rồi thử lại.\n{detail}",
  "error.provider.opencodeRateLimitedHours":
    "Nhà cung cấp mô hình từ chối yêu cầu vì giới hạn tần suất. Họ sẽ nhận yêu cầu trở lại sau khoảng {hours} giờ. Hãy đợi, hoặc chọn mô hình khác, rồi thử lại.\n{detail}",
  "error.provider.opencodeBilling":
    "Nhà cung cấp mô hình đã từ chối yêu cầu do vấn đề thanh toán của tài khoản. Chờ đợi sẽ không khắc phục được lỗi này. Hãy thêm phương thức thanh toán hoặc nạp tiền vào tài khoản nhà cung cấp, hoặc chọn mô hình khác.\n{detail}",
  "error.provider.opencodeInvalidUpload":
    "Nhà cung cấp mô hình của OpenCode báo yêu cầu tải lên không hợp lệ. Hãy chọn mô hình khác để tiếp tục và kiểm tra các tác vụ định kỳ đã lưu trước khi tạo lại.\n{detail}",
  "error.provider.opencodeUnreadableContent":
    "Mô hình này không thể đọc tệp hoặc hình ảnh trong đoạn chat này. OpenBot đã bắt đầu phiên OpenCode mới kèm lịch sử chat. Hãy gửi lại tin nhắn không kèm tệp hoặc chọn mô hình có thể đọc tệp. Nếu bạn đã thêm mô hình này vào nhà cung cấp tùy chỉnh, hãy bỏ chọn Hình ảnh ở mục Đầu vào chấp nhận trong cài đặt.",
  "error.provider.opencodeOutOfMemory":
    "Máy chủ mô hình đã hết bộ nhớ cho đoạn chat này. Hãy bắt đầu đoạn chat mới, hoặc nạp mô hình với độ dài ngữ cảnh nhỏ hơn và nhập cùng kích thước cửa sổ đó trong cài đặt nhà cung cấp của OpenBot.",
  "error.provider.opencodeContextTooSmall":
    "Đoạn chat này vượt quá cửa sổ ngữ cảnh của mô hình. Trong Ollama hoặc LM Studio, hãy nạp mô hình với độ dài ngữ cảnh lớn hơn và nhập cùng kích thước cửa sổ đó trong cài đặt nhà cung cấp của OpenBot, hoặc chọn mô hình lớn hơn.",
  "error.provider.customEndpointContextTooSmall":
    "Đoạn chat này không vừa cửa sổ ngữ cảnh của mô hình. Hãy nhập đúng cửa sổ ngữ cảnh của mô hình trong cài đặt nhà cung cấp của OpenBot, hoặc chọn mô hình có cửa sổ lớn hơn.",
  "error.provider.opencodeTokensPerMinuteTooSmall":
    "Gói của nhà cung cấp mô hình chỉ chấp nhận {limit} token mỗi phút. Tin nhắn này cần {requested} token vì nó cũng bao gồm chỉ dẫn và công cụ của agent. Chờ đợi hoặc gửi tin nhắn ngắn hơn sẽ không có tác dụng. Hãy chọn mô hình khác hoặc gói lớn hơn trong tài khoản nhà cung cấp.",
  "error.provider.opencodeFreeLimit":
    "Các mô hình OpenCode miễn phí đã đạt giới hạn sử dụng. Tất cả mô hình miễn phí đều dùng chung hạn mức này. Để tiếp tục, hãy dán khóa OpenCode Go trong cài đặt OpenCode hoặc chọn mô hình từ nhà cung cấp khác.",
  "error.provider.opencodeFreeLimitResetMinutes": {
    other:
      "Các mô hình OpenCode miễn phí đã đạt hạn mức sử dụng. Mọi mô hình miễn phí dùng chung hạn mức này và nó không gắn với tài khoản nào. Hạn mức đặt lại sau khoảng {count} phút. Để tiếp tục ngay, hãy dán khóa OpenCode Go trong cài đặt OpenCode, hoặc chọn mô hình từ nhà cung cấp khác.",
  },
  "error.provider.opencodeFreeLimitResetHours": {
    other:
      "Các mô hình OpenCode miễn phí đã đạt hạn mức sử dụng. Mọi mô hình miễn phí dùng chung hạn mức này và nó không gắn với tài khoản nào. Hạn mức đặt lại sau khoảng {count} giờ. Để tiếp tục ngay, hãy dán khóa OpenCode Go trong cài đặt OpenCode, hoặc chọn mô hình từ nhà cung cấp khác.",
  },
  "error.provider.opencodeProviderFailed":
    "Nhà cung cấp mô hình gặp sự cố từ phía họ, không phải do kết nối của bạn. Hãy thử lại sau hoặc chọn mô hình khác.\n{detail}",
  "error.provider.opencodeModelUnavailable":
    "Mô hình này hiện không khả dụng với bạn. Hãy chọn mô hình khác cho agent này.\n{detail}",
  "error.provider.opencodeRequestNotFound":
    "Nhà cung cấp mô hình không tìm thấy mô hình này hoặc địa chỉ của yêu cầu. Hãy chọn mô hình khác rồi gửi lại tin nhắn.\n{detail}",
  "error.provider.opencodeIncompleteReply":
    "Phản hồi của mô hình bị cắt ngang hoặc không hợp lệ. Hãy gửi lại tin nhắn của bạn hoặc chọn mô hình khác.\n{detail}",
  "error.provider.opencodeOutputLimit":
    "Phản hồi của mô hình vượt quá giới hạn đầu ra ba lần nên lượt xử lý đã dừng. Hãy chọn mức suy luận thấp hơn hoặc mô hình khác, rồi gửi lại tin nhắn của bạn.",
  "error.provider.opencodeOutputLimitEndpoint":
    "Phản hồi của mô hình vượt quá giới hạn đầu ra ba lần nên lượt xử lý đã dừng. Trong Cài đặt, hãy mở Nhà cung cấp tùy chỉnh, nhấp Sửa trên điểm cuối này và đặt Đầu ra tối đa lớn hơn cho mô hình, hoặc chọn mức suy luận thấp hơn hay mô hình khác.",
  "error.provider.opencodeOutputLimitEndpointNoLowerEffort":
    "Câu trả lời của mô hình vượt giới hạn đầu ra ba lần nên lượt đã dừng. Trong Cài đặt, hãy mở Nhà cung cấp tùy chỉnh, nhấn Sửa ở điểm cuối này và đặt Đầu ra tối đa lớn hơn cho mô hình. Hoặc chọn mô hình khác.",
  "error.provider.opencodeOutputLimitNoLowerEffort":
    "Câu trả lời của mô hình vượt giới hạn đầu ra ba lần nên lượt đã dừng. Hãy chọn mô hình khác rồi gửi lại tin nhắn.",
  "error.provider.opencodeContextFull":
    "Đoạn chat này đã lấp đầy cửa sổ ngữ cảnh nên mô hình không còn chỗ để trả lời. Hãy nén ngữ cảnh hoặc bắt đầu đoạn chat mới, rồi gửi lại tin nhắn.",
  "error.provider.opencodeReasoningOverlap":
    "OpenCode không thể đọc phần suy luận của mô hình này ở mức suy luận hiện tại. Hãy chọn mức suy luận thấp hơn hoặc mô hình khác, rồi gửi lại tin nhắn của bạn.",
  "error.provider.opencodeModelNotServed":
    "Nhà cung cấp mô hình hiện không cung cấp mô hình này cho tài khoản của bạn. Hãy chọn mô hình khác rồi gửi lại tin nhắn.",
  "error.provider.opencodeToolFormatRefused":
    "Mô hình này không đọc được định dạng đầu vào của một công cụ từ ứng dụng của bạn nên agent không trả lời. Hãy chọn mô hình khác, hoặc tắt lần lượt từng ứng dụng trong Kho tiện ích, Ứng dụng, rồi gửi lại tin nhắn. Công cụ cũng có thể đến từ một máy chủ MCP trong cài đặt OpenCode riêng của bạn.",
  "error.provider.opencodeSafetyBlocked":
    "Nhà cung cấp mô hình đã chặn tin nhắn này theo quy tắc an toàn. Hãy diễn đạt lại yêu cầu bằng từ ngữ khác. Nếu các tin nhắn tiếp theo vẫn bị chặn, hãy bắt đầu đoạn chat mới hoặc chọn mô hình khác.",
  "error.provider.opencodeNetwork":
    "OpenCode không thể kết nối tới nhà cung cấp mô hình. Hãy kiểm tra kết nối mạng của máy tính đang chạy OpenBot rồi thử lại.\n{detail}",
  "error.provider.opencodeConnectionClosed":
    "Nhà cung cấp mô hình đóng kết nối trước khi trả lời. Điều này hay xảy ra hơn ở các đoạn chat rất dài. Hãy đợi vài phút rồi gửi lại tin nhắn. Nếu vẫn lỗi, hãy bắt đầu đoạn chat mới hoặc thêm mô hình dự phòng trong cài đặt agent.\n{detail}",
  "error.provider.codexStateBusy":
    "ChatGPT vẫn đang chuẩn bị lịch sử cục bộ sau lần khởi động trước. Hãy đợi vài phút rồi thử lại.",
  "error.provider.codexWorkspaceMissing":
    "{provider} không chấp nhận không gian làm việc mà bạn đã chọn. Hãy đăng nhập lại và chọn tài khoản cá nhân hoặc không gian làm việc khác.",
  "error.provider.codexThreadInUse":
    "Một ứng dụng Codex khác đang mở đoạn chat này, chẳng hạn như ứng dụng Codex trên máy tính, Codex CLI hoặc tiện ích mở rộng IDE. Mỗi thời điểm chỉ một ứng dụng có thể ghi vào đoạn chat Codex. Hãy đóng đoạn chat trong ứng dụng đó rồi gửi lại tin nhắn.",
  "error.provider.codexHistoryBusy":
    "Codex đang bận lưu lịch sử chat nên tin nhắn này chưa bắt đầu. Hãy đợi giây lát rồi gửi lại tin nhắn. Nếu điều này xảy ra thường xuyên, hãy cho ít agent Codex làm việc cùng lúc hơn.",
  "error.provider.codexManagedPolicyRefused":
    "Chính sách Codex của tổ chức bạn không cho phép quyền truy cập mà agent này dùng. Hãy nhờ quản trị viên đổi chính sách, hoặc chọn nhà cung cấp khác cho agent.",
  "error.provider.realtimeLimitZero":
    "Linux đã dừng nhà cung cấp vì OpenBot có giới hạn CPU thời gian thực bằng 0 từ hệ thống của bạn. Hãy cài đặt và khởi động rtkit (`rtkit-daemon`), chạy `systemctl --user restart xdg-desktop-portal`, sau đó khởi động lại OpenBot. Chỉ khởi động lại xdg-desktop-portal sẽ không có tác dụng khi thiếu rtkit.",
  "error.provider.cpuUnsupported":
    "Bộ vi xử lý của máy tính này không thể chạy nhà cung cấp này. Hãy dùng nhà cung cấp khác.",
  "error.provider.programNotAllowed":
    "Máy tính này không cho OpenBot chạy chương trình từ thư mục dữ liệu của nó. Hãy nhờ người quản lý máy tính này cho phép.",
  "error.provider.programRefused":
    "Hệ điều hành của máy tính này không chạy được nhà cung cấp này. Hãy dùng nhà cung cấp khác.",
  "error.provider.programRefusedUpdate":
    "Hệ điều hành của máy tính này không chạy được phiên bản {provider} mới. OpenBot tiếp tục dùng phiên bản hiện tại.",
  "error.provider.largeMemoryPages":
    "Nhà cung cấp này không thể chạy trên nhân Linux hiện tại vì nhân dùng trang bộ nhớ lớn hơn 4 KiB, như trên Raspberry Pi 5 hoặc Asahi Linux. Hãy dùng nhân có trang 4 KiB hoặc chọn nhà cung cấp khác.",
  "error.provider.ipv6Missing":
    "Nhà cung cấp này cần IPv6 nhưng IPv6 đang tắt trên máy tính này. Hãy bật IPv6 rồi thử lại. Trên WSL, hãy xóa ipv6.disable=1 khỏi .wslconfig và chạy wsl --shutdown.",
  "error.provider.windowsBlocked":
    "Cài đặt bảo mật của Windows, chẳng hạn như Smart App Control, đã chặn nhà cung cấp này khởi động. Hãy dùng nhà cung cấp khác.",
  "error.provider.windowsBlockedStart":
    "Windows hoặc một chương trình bảo mật trên máy tính chạy OpenBot có thể đã chặn {provider} khởi động, ví dụ Smart App Control hoặc phần mềm diệt virus. Hãy thử lại. Nếu vẫn thất bại, hãy dùng nhà cung cấp khác.",
  "error.provider.windowsBlockedUpdate":
    "Windows hoặc một chương trình bảo mật trên máy tính này, như Smart App Control hoặc phần mềm diệt virus, đã chặn một tệp của phiên bản {provider} mới. OpenBot tiếp tục dùng phiên bản hiện tại.",
  "error.provider.opencodeDatabaseNewer":
    "OpenCode không thể mở cơ sở dữ liệu vì một phiên bản OpenCode mới hơn đã thay đổi cấu trúc. Hãy cập nhật OpenCode lên phiên bản 2 trở lên rồi thử lại.",
  "error.provider.grokDefaultModelNotAllowed":
    "Grok không khởi động được vì cài đặt allowed_models trong tệp cấu hình không bao gồm mô hình mặc định. Hãy thêm mô hình mặc định vào allowed_models hoặc xóa allowed_models, rồi thử lại.",
  "error.provider.hermesContextTooSmall":
    "Hermes không khởi động vì cửa sổ ngữ cảnh của mô hình mặc định nhỏ hơn 64.000 token mà Hermes cần. Trong Ollama, LM Studio hoặc máy chủ cục bộ khác, hãy tải mô hình với độ dài ngữ cảnh lớn hơn. Hoặc chọn mô hình mặc định khác trong Hermes. Sau đó thử lại.",
  "error.provider.opencodeNoAnswer":
    "Mô hình OpenCode đã kết thúc lượt mà không có câu trả lời. Hãy thử lại hoặc chọn mô hình khác.",
  "error.provider.opencodeSubagentNoAnswer": "Agent con kết thúc mà không có câu trả lời. Hãy yêu cầu agent chạy lại.",
  "error.provider.opencodeReasoningWithoutAnswer":
    "Mô hình OpenCode đã kết thúc lượt sau khi suy luận mà không đưa ra câu trả lời. Hãy thử lại hoặc chọn mô hình khác.",
  "error.provider.opencodeToolCallsAsText":
    "Mô hình OpenCode chỉ viết các hành động dưới dạng văn bản mà không thực thi chúng. Hãy thử lại hoặc chọn mô hình khác.",
  "error.provider.acpNoAnswer":
    "{provider} đã kết thúc lượt mà không có câu trả lời. Hãy gửi lại tin nhắn hoặc bắt đầu đoạn chat mới.",
  "error.provider.teammateResultsNoAnswer":
    "{provider} đã nhận kết quả từ đồng đội rồi kết thúc lượt mà không có câu trả lời. Hãy yêu cầu agent tiếp tục.",
  "error.provider.noAnswerAfterSteps":
    "{provider} đã thực hiện một số bước rồi kết thúc lượt mà không có câu trả lời. Hãy hỏi agent đã làm những gì trước khi gửi lại cùng yêu cầu đó.",
  "error.provider.stepsWithoutAnswer":
    "{provider} đã thực hiện một số bước nhưng không trả lời. Hãy hỏi agent đã làm những gì trước khi thử lại.",
  "error.provider.routineNoReport":
    "{provider} đã làm một số bước nhưng không gửi báo cáo. Hãy mở lần chạy để xem agent đã làm gì trước khi chạy lại tác vụ định kỳ.",
  "error.provider.acpRefusedNoReason": "{provider} đã dừng mà không có câu trả lời. Hãy gửi lại tin nhắn.",
  "error.provider.channelNoAnswer":
    "{provider} đã kết thúc lượt mà không có câu trả lời. Trong kênh, hãy nhấp Tiếp tục để chạy lại tác vụ hoặc Giao lại để chuyển cho thành viên khác.",
  "error.provider.channelStepsWithoutAnswer":
    "{provider} đã làm một số bước nhưng không trả lời. Chọn Tiếp tục có thể lặp lại các bước này.",
  "error.provider.acpProcessStopped": "{provider} đã dừng trước khi trả lời. Hãy gửi lại tin nhắn.",
  "error.provider.acpProcessStoppedWithOutput":
    "{provider} đã dừng trước khi trả lời. Hãy gửi lại tin nhắn. Nội dung nó ghi: {detail}",
  "error.provider.lowMemoryStopped":
    "{provider} đã dừng khi máy chủ này sắp hết bộ nhớ. Hãy để ít agent hoạt động cùng lúc hơn rồi gửi lại tin nhắn.",
  "error.provider.lowMemoryStoppedHosted":
    "{provider} đã dừng khi máy chủ này sắp hết bộ nhớ. Hãy để ít agent hoạt động cùng lúc hơn rồi gửi lại tin nhắn. Gói lớn hơn sẽ cấp thêm bộ nhớ cho máy chủ.",
  "error.provider.lowMemoryStoppedComputer":
    "{provider} đã dừng khi máy tính này sắp hết bộ nhớ. Hãy cho ít agent làm việc cùng lúc hơn, rồi gửi lại tin nhắn.",
  "error.provider.chatgptPageFailed": "OpenBot không thể mở trang kết nối ChatGPT.",
  "error.provider.noneReady": "Chưa có nhà cung cấp agent nào sẵn sàng.",
  "error.provider.claudeTurnActive": "Hãy chờ lượt Claude đang chạy kết thúc trước khi làm mới ngữ cảnh của nó.",
  "error.provider.codexLoginRequired": "Codex yêu cầu đăng nhập bằng gói đăng ký ChatGPT. Hãy chạy `codex login`.",
  "error.provider.cliUpdateFailed": "OpenBot không thể cập nhật CLI {provider}. {reason}",
  "error.provider.tryAgain": "Hãy thử lại.",
  "error.provider.noAgentProcess": "{provider} không có tiến trình nào đang chạy cho agent này.",
  "error.provider.stoppedBeforeAgentProcess": "{provider} đã dừng trước khi tiến trình của agent khởi động.",
  "error.provider.archiveUnreadable": "Không thể đọc tệp nén của môi trường chạy hoặc định dạng không được hỗ trợ.",
  "error.provider.antigravityMissing": "Chưa tải Gemini. Hãy tải trong OpenBot để tiếp tục.",
  "error.provider.antigravityNotStarted": "Đã tìm thấy máy chủ Gemini nhưng không thể đọc phiên bản của nó.",
  "error.provider.antigravityOverrideInvalid":
    "Máy chủ Gemini trong OPENBOT_ANTIGRAVITY_PATH bị thiếu hoặc không thể thực thi. Hãy sửa đường dẫn hoặc xoá biến này, rồi khởi động lại OpenBot.",
  "error.provider.antigravityVersionUnreadable": "Không thể đọc phiên bản máy chủ Gemini.",
  "error.provider.antigravitySignIn": "Hãy đăng nhập bằng Google để dùng Gemini.",
  "error.provider.antigravityModelAtCapacity":
    "Hiện Google không còn đủ tài nguyên trống cho mô hình Gemini này. Nguyên nhân không phải do hạn mức của gói bạn. Hãy thử lại sau vài phút hoặc chọn mô hình khác.\n{detail}",
  "error.provider.antigravityRateLimited":
    "Gemini từ chối yêu cầu vì đã chạm giới hạn tốc độ hoặc hạn mức của gói. Hãy chờ vài phút hoặc chọn mô hình khác, rồi thử lại.\n{detail}",
  "error.provider.antigravityQuotaReached":
    "Google cho biết đã đạt giới hạn sử dụng Gemini. Giới hạn có thể áp dụng riêng cho một mô hình, nên trang mức sử dụng của gói bạn có thể vẫn hiển thị còn lại. Hãy chọn mô hình Gemini khác hoặc chờ đến khi đặt lại.\n{detail}",
  "error.provider.antigravityQuotaLocked":
    "Google đã tạm dừng một nhóm mô hình trong gói của bạn cho đến khi giới hạn được đặt lại. Mô hình Gemini khác có thể chịu cùng giới hạn. Hãy chờ đến khi đặt lại hoặc chọn mô hình của nhà cung cấp khác.\n{detail}",
  "error.provider.antigravityModelUnavailable":
    "Hiện Gemini không thể dùng mô hình này. Hãy chọn mô hình khác, rồi thử lại.\n{detail}",
  "error.provider.antigravityServiceFailure":
    "Dịch vụ Gemini của Google chưa hoàn tất yêu cầu. Hãy thử lại sau vài phút.\n{detail}",
  "error.provider.antigravitySignInRefused":
    "Google không chấp nhận đăng nhập Gemini cho yêu cầu này. Hãy gửi lại tin nhắn. Nếu lỗi vẫn tiếp diễn, hãy kết nối lại Gemini trong Cài đặt.\n{detail}",
  "error.provider.antigravityToolFormatRefused":
    "Gemini không đọc được định dạng đầu vào của một công cụ từ một trong các ứng dụng của bạn nên agent này không trả lời. Trong Kho tiện ích, mục Ứng dụng, hãy tắt lần lượt từng ứng dụng rồi gửi lại tin nhắn, hoặc chọn mô hình của nhà cung cấp khác.",
  "error.provider.antigravityRequestRejected":
    "Gemini đã từ chối yêu cầu này. Hãy chọn mô hình khác, rồi gửi lại tin nhắn. Nếu vẫn lỗi, hãy bắt đầu cuộc trò chuyện mới.\n{detail}",
  "error.provider.antigravityNetwork": "Gemini bị mất kết nối. Hãy gửi lại tin nhắn. ({cause})",
  "error.provider.antigravitySessionRejected":
    "Gemini đã từ chối yêu cầu này và không nêu nguyên nhân. OpenBot đã bắt đầu phiên Gemini mới với lịch sử trò chuyện. Hãy thử lại. Nếu lỗi vẫn tiếp diễn, hãy chọn mô hình khác.",
  "error.provider.antigravityHistoryUnreadable":
    "Gemini không đọc được lịch sử đã lưu của cuộc trò chuyện này. OpenBot đã bắt đầu phiên Gemini mới với lịch sử trò chuyện. Hãy gửi lại tin nhắn.",
  "error.provider.acpTurnStuck":
    "{provider} chưa kết thúc lượt trước đó nên không nhận tin nhắn này. OpenBot đã bắt đầu phiên {provider} mới với lịch sử trò chuyện. Hãy gửi lại tin nhắn.",
  "error.provider.antigravityLicenseRefused":
    "Google cho biết tài khoản của bạn không có giấy phép dùng mô hình này. Hãy chọn mô hình khác, rồi gửi lại tin nhắn.\n{detail}",
  "error.provider.antigravityLocationUnsupported":
    "Google không cho phép Gemini hoạt động từ vị trí mạng của máy tính đang chạy agent này. Hãy dùng Gemini trên máy tính khác hoặc chọn nhà cung cấp khác cho agent này.\n{detail}",
  "error.provider.antigravityTurnStopped":
    "Gemini đã dừng do có lỗi. Hãy gửi lại tin nhắn. Nếu vẫn dừng, hãy chọn mô hình hoặc nhà cung cấp khác.",
  "error.provider.antigravityConnectionLost":
    "Gemini mất kết nối với agent của nó và đã dừng. Hãy gửi tin nhắn để tiếp tục.",
  "error.provider.grokServiceFailure":
    "Dịch vụ Grok đang bận hoặc gặp lỗi. Hãy thử lại sau vài phút hoặc chọn mô hình khác.",
  "error.provider.grokConnectionFailed":
    "Grok không thể kết nối tới dịch vụ của nó. Hãy kiểm tra kết nối internet, rồi gửi lại tin nhắn.",
  "error.provider.grokRefused":
    "Mô hình Grok đã từ chối yêu cầu này. Hãy đổi yêu cầu, hoặc chọn mô hình khác cho agent này, rồi thử lại.\n{detail}",
  "error.provider.antigravityRemoteWindowsSignIn":
    "Trên máy host Windows, Gemini mở trang Google ngay trên máy host. Hãy kết nối Gemini trên máy tính host.",
  "error.provider.cursorArchivePath": "Tệp nén Cursor chứa một tệp không mong đợi.",
  "error.provider.cursorChecksum": "Mã kiểm tra của môi trường chạy Cursor không khớp.",
  "error.provider.cursorReleaseShape": "Bản phát hành Cursor có cấu trúc không mong đợi.",
  "error.provider.cursorMissing": "Chưa tải Cursor. Hãy tải trong OpenBot để tiếp tục.",
  "error.provider.cursorNotStarted": "Đã tìm thấy agent Cursor nhưng không thể đọc phiên bản của nó.",
  "error.provider.cursorVersionUnreadable": "Không thể đọc phiên bản agent Cursor.",
  "error.provider.cursorSignIn": "Hãy đăng nhập bằng Cursor hoặc đặt CURSOR_API_KEY để dùng Cursor.",
  "error.provider.cursorSignInUnusable":
    "Cursor không thể kết nối tới máy chủ của nó bằng thông tin đăng nhập của bạn. Hãy kiểm tra kết nối internet, rồi đăng nhập lại Cursor.",
  "error.provider.copilotAccountRefused":
    "GitHub không cho tài khoản này dùng Copilot CLI. Đăng nhập lại cũng không giúp được. Hãy nhờ quản trị viên tổ chức GitHub của bạn bật chính sách Copilot CLI, hoặc kiểm tra gói Copilot của bạn.",
  "error.provider.cursorNoModels":
    "Cursor không gửi danh sách mô hình. Hãy chọn Kết nối để đăng nhập lại Cursor. Nếu thông báo này vẫn còn, hãy kiểm tra gói Cursor của bạn có bao gồm mô hình hay không.",
  "error.provider.geminiNoModels":
    "Gemini không gửi danh sách mô hình. Hãy chọn Kết nối để đăng nhập lại bằng Google. Nếu thông báo này vẫn còn, hãy kiểm tra tài khoản Google của bạn có thể dùng Gemini hay không.",
  "error.provider.geminiModelsVerifyAccount":
    "Google phải xác minh tài khoản Google này trước khi Gemini dùng được. Hãy đăng nhập ứng dụng Google Antigravity bằng tài khoản này và hoàn tất các bước xác minh. Sau đó chọn Kết nối.",
  "error.provider.geminiModelsAccountRefused":
    "Google không cho tài khoản Google này dùng Gemini. Đăng nhập lại bằng tài khoản này cũng không có tác dụng. Hãy chọn Kết nối và đăng nhập bằng tài khoản Google khác.",
  "error.provider.clineArchivePath": "Tệp nén Cline có đường dẫn không mong đợi.",
  "error.provider.clinePackageMismatch": "Gói Cline không khớp với danh mục môi trường chạy.",
  "error.provider.clineChecksum": "Mã kiểm tra của môi trường chạy Cline không khớp.",
  "error.provider.clineLicenseChecksum": "Mã kiểm tra giấy phép Cline không khớp.",
  "error.provider.clineMissing": "Chưa tải Cline. Hãy tải trong OpenBot để tiếp tục.",
  "error.provider.clineOutdated": "Cline CLI {version} đã quá cũ. OpenBot yêu cầu phiên bản 3.0.68 trở lên.",
  "error.provider.clineNotStarted": "Cline không thể khởi động. Hãy chạy `cline --version` trong terminal.",
  "error.provider.clineVersionUnreadable": "Không thể đọc phiên bản Cline CLI.",
  "error.provider.clineSignIn": "Hãy đăng nhập bằng Cline hoặc đặt CLINE_API_KEY để dùng Cline.",
  "error.provider.kimiArchivePath": "Tệp nén Kimi có đường dẫn không mong đợi.",
  "error.provider.kimiChecksum": "Mã kiểm tra của môi trường chạy Kimi không khớp.",
  "error.provider.kimiLicenseChecksum": "Mã kiểm tra giấy phép Kimi không khớp.",
  "error.provider.kimiMissing": "Chưa tải Kimi. Hãy tải trong OpenBot để tiếp tục.",
  "error.provider.kimiOutdated": "Kimi CLI {version} đã quá cũ. OpenBot yêu cầu phiên bản 1.52.0 trở lên.",
  "error.provider.kimiNotStarted": "Kimi không thể khởi động. Hãy chạy `kimi --version` trong terminal.",
  "error.provider.kimiNeedsGit":
    "Kimi không khởi động vì cần Git for Windows. Hãy cài Git for Windows từ gitforwindows.org trên máy tính chạy OpenBot, rồi thử lại.",
  "error.provider.kimiVersionUnreadable": "Không thể đọc phiên bản Kimi CLI.",
  "error.provider.kimiSignIn": "Hãy đăng nhập bằng Kimi Code để dùng Kimi.",
  "error.provider.kimiAccessDenied":
    "Kimi đã từ chối quyền truy cập (HTTP 403). Hãy kiểm tra xem gói của bạn có bao gồm Kimi Code và mô hình đã chọn không.",
  "error.provider.kimiRejectedRequest":
    "Kimi đã từ chối yêu cầu (HTTP {status}). Hãy kiểm tra mô hình, tệp và các ứng dụng đã kết nối trước khi thử lại.",
  "error.provider.devinSignIn": "Hãy đăng nhập bằng Devin để dùng Devin.",
  "error.provider.copilotSignIn": "Hãy đăng nhập bằng GitHub hoặc đặt COPILOT_GITHUB_TOKEN để dùng GitHub Copilot.",
  "error.provider.mistralSignIn": "Hãy đăng nhập bằng Mistral hoặc đặt MISTRAL_API_KEY để dùng Mistral.",
  "error.provider.hermesMissing": "Chưa cài đặt Hermes Agent. Hãy cài đặt, rồi thử lại.",
  "error.provider.hermesNotStarted": "Hermes Agent không thể khởi động. Hãy chạy `hermes --version` trong terminal.",
  "error.provider.hermesOutdated":
    "Hermes Agent {version} không kết nối được với OpenBot trên Windows. Hãy chạy `hermes update` trong terminal để cập nhật lên 0.23.6 trở lên, rồi khởi động lại OpenBot.",
  "error.provider.hermesVersionUnreadable": "Không thể đọc phiên bản Hermes Agent.",
  "error.provider.hermesSignIn":
    "Hãy đăng nhập bằng Nous Portal, hoặc chạy `hermes setup` trong terminal, để dùng Hermes.",
  "error.provider.hermesImageRejected":
    "Mô hình không dùng được một ảnh trong đoạn chat này. Hãy gửi ảnh nhỏ hơn hoặc dùng tệp khác.",
  "error.provider.hermesRequestInvalid":
    "Mô hình đã từ chối định dạng yêu cầu của Hermes. Hãy bắt đầu đoạn chat mới hoặc chọn mô hình khác.",
  "error.provider.hermesTurnFailed":
    "Hermes không thể hoàn tất lượt này. Nếu phản hồi của nó ở trên nêu lý do, hãy làm theo hướng dẫn. Nếu không, hãy gửi lại tin nhắn hoặc chọn mô hình khác cho agent này.",
  "error.provider.hermesProviderFailed":
    "Hermes không thể hoàn tất lượt này vì nhà cung cấp mô hình của nó trả về lỗi. Hãy làm theo thông báo của nhà cung cấp bên dưới, hoặc chọn mô hình khác cho agent này, rồi gửi lại tin nhắn.\n{detail}",
  "error.provider.hermesRefused":
    "Hermes đã từ chối tin nhắn này trước khi bắt đầu. Hãy gửi lại. Nếu Hermes từ chối mọi tin nhắn, hãy khởi động lại OpenBot trên máy tính đang chạy agent này.",
  "error.provider.hermesConnectionLost":
    "Hermes mất kết nối trong lúc xử lý tin nhắn này nên không biết công việc đã hoàn tất hay chưa. Hãy kiểm tra agent đã làm gì trước khi gửi lại tin nhắn.",
  "error.provider.hermesModelSwitchFailed":
    "Hermes không thể chuyển sang mô hình đó. Hãy kiểm tra tên mô hình và nhà cung cấp trong tin nhắn của bạn, hoặc chọn mô hình cho agent này trong bộ chọn mô hình.",
  "error.provider.copilotThinkingRejected":
    "GitHub Copilot không thể dùng mô hình này: mô hình không chấp nhận thiết lập suy luận của nó. Hãy chọn mô hình khác cho agent này, rồi gửi lại tin nhắn.",
  "error.provider.copilotAnswerIncomplete":
    "Mô hình đã dừng trước khi câu trả lời hoàn tất. Hãy gửi lại tin nhắn hoặc chọn mô hình khác cho agent này.",
  "error.provider.usageLimitReached": "Tài khoản đã đạt giới hạn sử dụng.",
  "error.provider.claudeContextFull":
    "Cuộc trò chuyện này đã quá dài đối với Claude. OpenBot đã bắt đầu phiên Claude Code mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.claudeCompactionStopped":
    "Claude nén đoạn chat này nhiều lần nhưng nó vẫn quá đầy. Tin nhắn tiếp theo của bạn sẽ mở phiên Claude mới tại đây. Agent có thể quên chi tiết, vì vậy hãy nhắc lại điều quan trọng. Nếu việc này lặp lại và mô hình cho phép, hãy chọn giá trị “Nén gọn đoạn chat ở mức” lớn hơn trong Cài đặt máy chủ → Nhà cung cấp.",
  "error.provider.codexContextFull":
    "Đoạn chat này đã quá dài với {provider}. OpenBot đã bắt đầu phiên {provider} mới với lịch sử chat gần đây. Hãy gửi lại tin nhắn. Nếu thông báo này lại xuất hiện, hãy mở cài đặt agent và bắt đầu đoạn chat mới.",
  "error.provider.codexContextRestarted":
    "Đoạn chat này đã quá dài với {provider}. OpenBot đã bắt đầu phiên {provider} mới với lịch sử chat gần đây và gửi lại tin nhắn của bạn.",
  "error.provider.codexCompactionRefused":
    "{provider} đã từ chối nén đoạn chat này. OpenBot đã mở phiên {provider} mới với lịch sử chat gần đây. Agent có thể quên các chi tiết cũ. Hãy gửi lại tin nhắn. Nếu thông báo này lại xuất hiện, hãy bắt đầu đoạn chat mới.",
  "error.provider.codexCompactionRestarted":
    "{provider} đã từ chối nén đoạn chat này. OpenBot đã mở phiên {provider} mới với lịch sử chat gần đây và gửi lại tin nhắn của bạn. Agent có thể quên các chi tiết cũ.",
  "error.provider.claudeApiKeyNoCredit":
    "Số dư tín dụng của khoá API Anthropic quá thấp. Gói Claude không chi trả cho các yêu cầu dùng khoá API. Hãy nạp thêm tín dụng trong Anthropic Console, hoặc đăng nhập Claude trong Cài đặt và chọn tài khoản Claude trong menu mô hình của agent.",
  "error.provider.claudeAccountNoCredit":
    "Số dư tín dụng của tài khoản Claude quá thấp. Một số yêu cầu, như chế độ nhanh, dùng tín dụng sử dụng ngay cả khi gói Claude của bạn vẫn còn mức sử dụng. Hãy nạp thêm tín dụng sử dụng trong tài khoản Claude, hoặc chọn mô hình khác trong menu mô hình của agent.",
  "error.provider.claudeSpendLimitReached":
    "Tổ chức Claude của bạn đã đặt giới hạn chi tiêu cho tài khoản Claude của bạn và bạn đã đạt giới hạn đó. Hãy nhờ quản trị viên tổ chức Claude nâng giới hạn. Để tiếp tục ngay, bạn có thể chọn mô hình của nhà cung cấp hoặc tài khoản Claude khác trong menu mô hình của agent.",
  "error.provider.claudeEnvTokenRefused":
    "Claude đã từ chối token đăng nhập trong CLAUDE_CODE_OAUTH_TOKEN. Đăng nhập lại không thay được token này. Hãy gỡ hoặc thay biến này trong môi trường hoặc cài đặt Claude Code của máy tính chạy OpenBot, rồi khởi động lại OpenBot.",
  "error.provider.claudeEnvTokenRefusedSetting":
    "Claude đã từ chối token đăng nhập trong CLAUDE_CODE_OAUTH_TOKEN, ở mục Môi trường của cài đặt Claude. Đăng nhập lại không thay được token này. Hãy gỡ hoặc thay biến ở đó, rồi gửi lại tin nhắn.",
  "error.provider.codexWorkspaceNoCredit":
    "Không gian làm việc ChatGPT của bạn đã hết tín dụng. Đây là tín dụng ChatGPT, không phải tín dụng OpenBot. Hãy thêm tín dụng cho không gian làm việc trong tài khoản ChatGPT, hoặc chọn mô hình khác trong menu mô hình của agent.",
  "error.provider.codexWorkspaceMemberNoCredit":
    "Không gian làm việc ChatGPT của bạn đã hết tín dụng. Đây là tín dụng ChatGPT, không phải tín dụng OpenBot. Hãy nhờ chủ sở hữu không gian làm việc ChatGPT thêm tín dụng, hoặc chọn mô hình khác trong menu mô hình của agent.",
  "error.provider.claudeExternalApiKeyRefused":
    "Claude Code đang dùng một khoá API Anthropic không hợp lệ thay cho gói Claude của bạn. Hãy xoá khoá khỏi cài đặt Claude Code hoặc biến môi trường, rồi khởi động lại OpenBot.",
  "error.provider.claudeCustomEndpointBilling":
    "Claude Code gửi yêu cầu tới {host}, không phải tới Anthropic: cài đặt Claude Code hoặc biến môi trường đã đặt địa chỉ API này. {host} từ chối yêu cầu vì số dư tài khoản, không phải do gói Claude của bạn. Hãy nạp tiền vào tài khoản {host} hoặc chọn mô hình khác trong menu mô hình của agent.\n{detail}",
  "error.provider.claudeCustomEndpointAccountBilling":
    "Tài khoản Claude của agent này dùng {host}, và máy chủ đó từ chối yêu cầu vì số dư. Hãy nạp thêm tiền ở đó, hoặc chọn tài khoản Claude khác trong menu mô hình. Thêm tài khoản trong Nhà cung cấp > Claude.\n{detail}",
  "error.provider.claudeServiceBlocked":
    "Dịch vụ của Claude đã chặn yêu cầu này. Đây thường là sự cố ngắn hạn phía Claude, không phải vấn đề của tài khoản bạn. Hãy gửi lại tin nhắn sau vài phút.",
  "error.provider.foreignReasoning":
    "{provider} không chấp nhận phần suy luận trước đó trong cuộc trò chuyện này vì nó do tài khoản hoặc khoá API khác nhận. OpenBot đã bắt đầu phiên {provider} mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.pinnedReasoning":
    "{provider} không gửi được đoạn chat này tới nhà cung cấp mô hình mà cài đặt {provider} của bạn cho phép, vì chỉ nhà cung cấp đã tạo phần suy luận trước đó mới đọc được phần đó. Hãy gửi lại tin nhắn để mở phiên {provider} mới với lịch sử chat.",
  "error.provider.blankHistoryText":
    "Mô hình không chấp nhận cuộc trò chuyện này vì lịch sử đã lưu có một tin nhắn trống. OpenBot đã bắt đầu phiên {provider} mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.duplicateToolResult":
    "Mô hình không chấp nhận đoạn chat này vì lịch sử đã lưu có hai kết quả cho một lần gọi công cụ. OpenBot đã mở phiên {provider} mới với lịch sử chat. Hãy thử lại.",
  "error.provider.codexHistoryItemMissing":
    "Codex không thể tiếp tục cuộc trò chuyện này vì thiếu một mục trong lịch sử đã lưu. OpenBot đã bắt đầu phiên Codex mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.codexHistoryStepIncomplete":
    "Codex không tiếp tục được đoạn chat này vì một bước trong lịch sử đã lưu chưa hoàn tất. Tin nhắn tiếp theo của bạn sẽ vào phiên Codex mới với lịch sử chat. Hãy thử lại.",
  "error.provider.codexRequestRefused":
    "{provider} đã từ chối yêu cầu của cuộc trò chuyện này và không nêu nguyên nhân. Điều này có thể xảy ra trong cuộc trò chuyện dài có nhiều hình ảnh. OpenBot đã bắt đầu phiên {provider} mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.codexSafetyBlocked":
    "{provider} đã chặn tin nhắn này theo quy tắc an toàn của nó: {reason} Hiện agent không thấy tin nhắn này nên nó không chặn các tin nhắn tiếp theo của bạn. Hãy gửi lại yêu cầu với cách diễn đạt khác.",
  "error.provider.codexSafetyBlockedKept":
    "{provider} đã chặn tin nhắn này theo quy tắc an toàn của nó: {reason} Nếu {provider} cũng chặn các tin nhắn tiếp theo của bạn, hãy bắt đầu cuộc trò chuyện mới.",
  "error.provider.codexChatStopped":
    "{provider} đã dừng đoạn chat này để phòng ngừa: {reason} Đổi cách diễn đạt hoặc đổi mô hình có thể không giúp được. Để tiếp tục với cùng agent, hãy bắt đầu đoạn chat mới.",
  "error.provider.codexConversationStopped":
    "{provider} đã dừng cuộc trò chuyện này để phòng ngừa: {reason} Đổi cách diễn đạt hoặc đổi mô hình có thể không giúp được. Để tiếp tục, hãy dùng luồng phụ mới, hoặc bắt đầu cuộc trò chuyện mới trong cài đặt kênh.",
  "error.provider.codexLinkedChatStopped":
    "{provider} đã dừng đoạn chat liên kết này để phòng ngừa: {reason} Đổi cách diễn đạt hoặc đổi mô hình có thể không giúp được. Để tiếp tục tại đây, hãy chọn nhà cung cấp khác cho agent.",
  "error.provider.claudeSafetyBlocked":
    "{provider} đã chặn tin nhắn này theo quy tắc an toàn của nó. Hiện agent không thấy tin nhắn này nên nó không chặn các tin nhắn tiếp theo của bạn. Hãy gửi lại yêu cầu với cách diễn đạt khác.",
  "error.provider.claudeSafetyBlockedKept":
    "{provider} đã chặn tin nhắn này theo quy tắc an toàn của nó. Nếu {provider} cũng chặn các tin nhắn tiếp theo của bạn, hãy bắt đầu cuộc trò chuyện mới.",
  "error.provider.claudeSafetyBlockedDroppedAdvice":
    "{provider} đã chặn tin nhắn này vì quy tắc an toàn. Agent không còn thấy tin nhắn này. Hãy gửi lại yêu cầu với cách diễn đạt khác. Nếu {provider} cũng chặn các tin nhắn tiếp theo, hãy bắt đầu đoạn chat mới.",
  "error.provider.claudeSafetyBlockedKeptAdvice":
    "{provider} đã chặn tin nhắn này vì quy tắc an toàn. Hãy gửi lại yêu cầu với cách diễn đạt khác. Nếu {provider} cũng chặn các tin nhắn tiếp theo, hãy bắt đầu đoạn chat mới.",
  "error.provider.claudeSafetyBlockedThreadAdvice":
    "{provider} đã chặn tin nhắn này vì quy tắc an toàn. Hãy gửi lại yêu cầu với cách diễn đạt khác. Nếu {provider} cũng chặn các tin nhắn tiếp theo, hãy dùng luồng phụ mới, hoặc bắt đầu cuộc trò chuyện mới trong cài đặt kênh.",
  "error.provider.claudeSafetyBlockedLinkedChatAdvice":
    "{provider} đã chặn tin nhắn này vì quy tắc an toàn. Hãy gửi lại yêu cầu với cách diễn đạt khác. Nếu {provider} cũng chặn các tin nhắn tiếp theo, hãy chọn nhà cung cấp khác cho agent.",
  "error.provider.codexAudioRefused":
    "Mô hình này không thể nghe âm thanh nên không chấp nhận âm thanh trong cuộc trò chuyện này. OpenBot đã bắt đầu phiên Codex mới với lịch sử trò chuyện. Để tiếp tục, hãy gửi lại yêu cầu và nhờ agent làm việc mà không cần âm thanh. Để kiểm tra âm thanh, hãy chọn mô hình có thể nghe âm thanh trong menu mô hình của agent.",
  "error.provider.codexAudioUnreadable":
    "Mô hình không đọc được âm thanh trong cuộc trò chuyện này. OpenBot đã mở phiên Codex mới với lịch sử trò chuyện. Hãy thử lại. Nếu bạn gửi tệp âm thanh, hãy gửi tệp khác.",
  "error.provider.codexAccountSettingsUnreadable":
    "Codex không thể tải cài đặt tài khoản ChatGPT của bạn nên agent đã dừng. Hãy thử lại. Nếu vẫn dừng, hãy chọn Kết nối lại cho ChatGPT trong Cài đặt máy chủ → Nhà cung cấp.",
  "error.provider.imageTooSmall":
    "Mô hình không chấp nhận một hình ảnh trong cuộc trò chuyện này vì hình ảnh quá nhỏ. OpenBot đã bắt đầu phiên {provider} mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.imageTooLarge":
    "Mô hình không chấp nhận một hình ảnh trong cuộc trò chuyện này vì hình ảnh quá lớn. OpenBot đã bắt đầu phiên {provider} mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.imageCountLimit":
    "Mô hình không chấp nhận cuộc trò chuyện này vì có quá nhiều hình ảnh. OpenBot đã bắt đầu phiên {provider} mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.imageCountLimitRepeated":
    "Mô hình lại không chấp nhận cuộc trò chuyện này: có quá nhiều hình ảnh. Một tác vụ mở nhiều hình ảnh hơn mức mô hình này chấp nhận nên phiên mới cũng không giúp được gì. Hãy chọn Cuộc trò chuyện mới và nhờ agent mở ít hình ảnh hơn ở mỗi bước, hoặc chọn mô hình chấp nhận nhiều hình ảnh hơn.",
  "error.provider.imageUnreadable":
    "Mô hình không đọc được một hình ảnh trong cuộc trò chuyện này. OpenBot đã bắt đầu phiên {provider} mới với lịch sử trò chuyện. Hãy thử lại. Nếu bạn vừa gửi hình ảnh, hãy gửi hình khác.",
  "error.provider.mediaUnreadable":
    "Mô hình không đọc được một tệp trong đoạn chat này. OpenBot đã mở phiên {provider} mới với lịch sử chat. Hãy thử lại. Nếu bạn đã gửi ảnh hoặc tệp, hãy gửi tệp khác. Nếu vẫn lỗi, hãy chọn mô hình khác.",
  "error.provider.requestTooLarge":
    "Cuộc trò chuyện này đã quá lớn để gửi tới mô hình. Nguyên nhân thường là các hình ảnh trong cuộc trò chuyện. OpenBot đã bắt đầu phiên {provider} mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.opencodeSessionRejected":
    "OpenCode đã từ chối yêu cầu và không nêu nguyên nhân. Điều này có thể xảy ra trong cuộc trò chuyện dài hoặc sau khi đổi mô hình. OpenBot đã bắt đầu phiên OpenCode mới với lịch sử trò chuyện. Hãy thử lại. Nếu lỗi vẫn tiếp diễn, hãy chọn mô hình khác hoặc mức nỗ lực thấp hơn.",
  "error.provider.opencodeRequestRefused":
    "Nhà cung cấp mô hình đã từ chối đoạn chat này. OpenBot đã mở phiên OpenCode mới với lịch sử chat. Nếu lỗi này lại xuất hiện, hãy gửi tin nhắn trong luồng mới, hoặc chọn mô hình khác.\n{detail}",
  "error.provider.opencodeInputRefused":
    "Mô hình đã từ chối nội dung của cuộc trò chuyện này và không nêu nguyên nhân. Có thể do một tệp trong cuộc trò chuyện, chẳng hạn PDF hoặc hình ảnh. OpenBot đã bắt đầu phiên OpenCode mới với lịch sử trò chuyện. Hãy gửi lại tin nhắn mà không kèm tệp, hoặc chọn mô hình khác.",
  "error.provider.opencodeImageRequestCancelled":
    "Nhà cung cấp mô hình đã dừng yêu cầu có ảnh của bạn và không cho biết nguyên nhân. OpenBot tiếp tục đoạn chat này mà không có ảnh. Hãy gửi lại tin nhắn không kèm ảnh, hoặc chọn mô hình đọc được ảnh.",
  "error.provider.opencodeCompactionFailed":
    "Mô hình không thể tóm tắt cuộc trò chuyện dài này để giải phóng chỗ trong cửa sổ ngữ cảnh. OpenBot đã bắt đầu phiên OpenCode mới với lịch sử trò chuyện. Hãy thử lại. Nếu lỗi vẫn tiếp diễn, hãy chọn mô hình mạnh hơn.",
  "error.provider.museMcpStartupFault":
    "Muse Code không thể khởi động một máy chủ MCP và đã chặn MCP trong phiên này. OpenBot đã bắt đầu phiên Muse Code mới với lịch sử trò chuyện. Hãy thử lại. Nếu lỗi vẫn tiếp diễn, hãy tắt Computer Use hoặc máy chủ MCP bị lỗi cho agent này.",
  "error.provider.claudeSessionMissing":
    "Claude Code không tìm thấy phiên đã lưu của cuộc trò chuyện này. OpenBot đã bắt đầu phiên Claude Code mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.claudeMcpHistoryRefused":
    "Mô hình không thể đọc một lệnh gọi công cụ trước đó trong đoạn chat này. OpenBot đã bắt đầu phiên Claude Code mới kèm lịch sử chat. Hãy thử lại. Nếu lỗi vẫn tiếp diễn, hãy chọn mô hình khác.",
  "error.provider.opencodeSessionMissing":
    "OpenCode không tìm thấy phiên đã lưu của cuộc trò chuyện này. OpenBot đã bắt đầu phiên OpenCode mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.sessionTurnLimit":
    "Dịch vụ mô hình chỉ cho phép một số lượt nhất định trong một phiên và cuộc trò chuyện này đã đạt giới hạn đó. OpenBot đã bắt đầu phiên {provider} mới với lịch sử trò chuyện. Hãy thử lại.",
  "error.provider.grokSignIn": "Hãy chạy `grok login` hoặc đặt XAI_API_KEY để dùng Grok.",
  "error.provider.acpSignInNoStart":
    "Nhà cung cấp không khởi động nên không thể bắt đầu đăng nhập. Hãy thử lại hoặc khởi động lại OpenBot.",
  "error.provider.acpSignInTimedOut": "Đăng nhập đã hết thời gian chờ.",
  "error.provider.acpSignInStopped": "Đăng nhập đã dừng trước khi hoàn tất.",
  "error.provider.geminiNoBrowserUseCode":
    "Máy tính này không có trình duyệt để đăng nhập Google. Hãy chọn Đăng nhập bằng mã, mở liên kết trên bất kỳ thiết bị nào, rồi dán mã vào.",
  "error.provider.geminiOtherDeviceUseCode":
    "Gemini chỉ có thể hiển thị trang đăng nhập trên máy tính đang chạy nó. Hãy chọn Đăng nhập bằng mã, mở liên kết trên bất kỳ thiết bị nào, rồi dán mã.",
  "error.provider.geminiOtherDeviceAccount":
    "Gemini chỉ có thể hiển thị trang đăng nhập trên máy tính đang chạy nó. Hãy chọn Thêm tài khoản bằng mã, mở liên kết trên bất kỳ thiết bị nào, rồi dán mã.",
  "error.provider.geminiBrowserUnavailable":
    "Gemini không thể mở trang đăng nhập. Hãy cài đặt trình duyệt và xdg-utils, rồi kết nối từ phiên máy tính để bàn trên máy host này. Máy chủ không có màn hình desktop không thể hoàn tất đăng nhập này.",
  "error.provider.geminiBrowserOpenFailed":
    "Gemini không thể mở trang đăng nhập trong trình duyệt của bạn. Hãy kiểm tra trình duyệt mặc định, rồi kết nối lại.",
  "error.provider.acpSignInFailed": "Đăng nhập chưa hoàn tất.",
  "error.provider.acpSignInFailedReason": "Đăng nhập chưa hoàn tất: {reason}",
  "error.provider.acpSignInNetwork":
    "Đăng nhập không thể kết nối tới máy chủ của nhà cung cấp. Hãy kiểm tra kết nối mạng và cài đặt DNS của máy tính đang chạy OpenBot, rồi thử lại.",
  "error.provider.cursorBrowserOpenFailed":
    "Cursor không mở được trang đăng nhập trong trình duyệt của bạn. Hãy chọn Đăng nhập bằng mã để mở trang từ OpenBot, hoặc kết nối bằng khóa API Cursor.",
  "error.provider.cursorSignInUnfinished":
    "Việc đăng nhập Cursor chưa hoàn tất. Hãy thử lại. Nếu vẫn thất bại, hãy đảm bảo VPN hoặc phần mềm diệt virus không chặn Cursor trên máy tính này.",
  "error.provider.acpSignOutFailed": "Đăng xuất chưa hoàn tất.",
  "error.provider.acpSignOutFailedReason": "Đăng xuất chưa hoàn tất: {reason}",
  "error.provider.acpSignInMethodMissing":
    "Nhà cung cấp này không hỗ trợ cách đăng nhập này trên máy tính này. Hãy cập nhật nhà cung cấp, rồi thử lại.",
  "error.provider.httpsSignInLinkOnly": "Chỉ các liên kết đăng nhập HTTPS mới có thể mở trong trình duyệt.",
  "error.provider.geminiKeyRefused":
    "Gemini đã từ chối khoá API đã lưu. Hãy thay hoặc xoá khoá trong Cài đặt, rồi kết nối lại.",
  "error.provider.geminiKeyRateLimited":
    "Gemini từ chối yêu cầu vì khoá API Gemini đã lưu của bạn đã chạm giới hạn tốc độ hoặc hạn mức. Khoá này được dùng thay cho gói Google của bạn. Hãy chờ vài phút hoặc chọn mô hình khác, rồi thử lại. Để dùng gói Google của bạn, hãy xoá khoá trong Cài đặt.\n{detail}",
  "error.provider.geminiKeyQuotaZero":
    "Khoá API Gemini đã lưu của bạn không có hạn mức cho mô hình này. Khoá này được dùng thay cho gói Google của bạn. Hãy chọn mô hình khác, hoặc xoá khoá trong Cài đặt để dùng gói Google.\n{detail}",
  "error.provider.geminiAccountSettingsUnreadable":
    "Gemini không thể mở tệp cài đặt của tài khoản này nên không thể đăng nhập. Hãy xoá tài khoản này rồi thêm lại.",
  "error.provider.geminiSettingsUnreadable":
    "Gemini không thể mở tệp cài đặt của nó trên máy tính này nên không thể đăng nhập. Hãy thoát các ứng dụng khác đang dùng Gemini, rồi thoát và mở lại OpenBot.",
  "error.provider.geminiAccountDisabled":
    "Google đã vô hiệu hóa tài khoản Google này đối với Gemini. Việc chặn áp dụng cho tài khoản, không phải cho tin nhắn của bạn. Hãy chọn mô hình từ nhà cung cấp khác, hoặc yêu cầu Google bật lại tài khoản: {link}",
  "error.provider.geminiVerificationRequired":
    "Google phải xác minh tài khoản của bạn trước khi Gemini có thể trả lời. Hãy xác minh tài khoản Google trong trình duyệt, rồi gửi lại tin nhắn.",
  "error.provider.geminiSignInVerifyAccount":
    "Google phải xác minh tài khoản Google này trước khi Gemini dùng được. Trong thẻ Antigravity đầu tiên của trình duyệt, hãy nhấn Verify và hoàn tất các bước của Google. Sau đó thử lại.",
  "error.provider.geminiSignInAccountRefused":
    "Google không cho tài khoản Google này dùng Gemini. Thẻ Antigravity đầu tiên trong trình duyệt cho biết lý do. Hãy khắc phục vấn đề trên trang đó, hoặc dùng tài khoản Google khác. Sau đó thử lại.",
  "error.provider.geminiSignInCheckUnreachable":
    "Gemini không kết nối được với Google để kiểm tra đăng nhập. Hãy kiểm tra kết nối mạng của máy tính chạy OpenBot, cùng VPN hoặc proxy nếu có. Sau đó thử lại.",
  "error.provider.geminiSignInGoogleUnreachable":
    "Google đã chấp nhận đăng nhập, nhưng sau đó Gemini không kết nối được với Google. Hãy kiểm tra kết nối mạng của máy tính chạy OpenBot, cùng proxy nếu có. Sau đó thử lại.",
  "error.provider.geminiSignInSetupFailed":
    "Google đã chấp nhận đăng nhập nhưng không thiết lập được Gemini cho tài khoản này. Hãy thử lại sau.",
  "error.provider.keyProviderRefused":
    "{provider} đã từ chối khoá API đã lưu. Hãy thay hoặc xoá khoá trong Cài đặt, rồi thử lại.",
  "error.provider.keyProviderNoBalance":
    "Tài khoản {provider} của khoá API đã lưu đã hết số dư. Hãy nạp thêm tín dụng vào tài khoản, rồi thử lại.",
  "error.provider.keyProviderLowCredit":
    "Tài khoản {provider} của khoá API đã lưu không đủ tín dụng cho một phản hồi từ mô hình này. Hãy nạp thêm tín dụng vào tài khoản hoặc chọn mô hình khác, rồi thử lại.",
  "error.provider.modelServiceRefused":
    "Dịch vụ mô hình đã từ chối yêu cầu. Hãy chọn mô hình khác, hoặc kiểm tra quyền truy cập của bạn vào mô hình này tại dịch vụ.",
  "error.provider.modelServiceRefusedReason":
    "Dịch vụ mô hình đã từ chối yêu cầu: {reason}. Hãy chọn mô hình khác, hoặc kiểm tra quyền truy cập của bạn vào mô hình này tại dịch vụ.",
  "error.provider.openrouterGuardrailBlocked":
    "Bộ lọc chống chèn lệnh của OpenRouter đã chặn yêu cầu này. Khóa của bạn vẫn hoạt động. Trên openrouter.ai, hãy đặt Prompt injection detection thành Flag hoặc Off. Đoạn chat hoặc luồng này vẫn giữ nội dung bị chặn. Nếu bạn không đổi được cài đặt này, hãy tiếp tục trong một đoạn chat hoặc luồng mới.",
  "error.provider.openrouterGuardrailBlockedPatterns":
    "Bộ lọc chống chèn lệnh của OpenRouter đã chặn yêu cầu này. Khóa của bạn vẫn hoạt động. Trên openrouter.ai, hãy đặt Prompt injection detection thành Flag hoặc Off. Đoạn chat hoặc luồng này vẫn giữ nội dung bị chặn. Nếu bạn không đổi được cài đặt này, hãy tiếp tục trong một đoạn chat hoặc luồng mới.\nMẫu trùng khớp: {patterns}",
  "error.provider.messageTooLarge": "OpenBot đã dừng {provider} vì nó gửi một tin nhắn lớn hơn {limit} MB.",
  "error.provider.customAgentIdInvalid":
    "ID agent chỉ gồm chữ thường, chữ số hoặc `-`, và không được trùng ID của nhà cung cấp tích hợp sẵn.",
  "error.provider.customAgentEnvInvalid":
    "Tên biến chỉ gồm chữ cái, chữ số hoặc `_`, và không được bắt đầu bằng chữ số. Mỗi tên chỉ dùng một lần, tối đa 16 tên.",
  "error.provider.customAgentUsagePromptInvalid": "Lệnh mức sử dụng phải là một dòng, tối đa 256 ký tự.",
  "error.provider.customAgentCommandInvalid":
    "Lệnh phải là đường dẫn đầy đủ, đường dẫn bắt đầu bằng ~/, hoặc tên lệnh không có khoảng trắng.",
  "error.provider.customAgentArgsInvalid": "Đối số không được chứa dấu xuống dòng. Dùng tối đa 32 đối số.",
  "error.provider.customAgentWindowsScript":
    "Lệnh .cmd hoặc .bat chỉ nhận chữ cái, chữ số và các ký tự - _ . , : = @ + / \\ trong đối số.",
  "error.provider.customAgentNotFound": "OpenBot không tìm thấy {command}. Hãy nhập đường dẫn đầy đủ của lệnh.",
  "error.provider.customAgentProgramMissing":
    "OpenBot không tìm thấy chương trình của {agent}. Trong Cài đặt máy chủ → Nhà cung cấp, hãy cài lại từ danh mục ACP, hoặc đổi lệnh của agent trong Agent tùy chỉnh.",
  "error.provider.customAgentCheckTimedOut": "Agent không phản hồi trong 20 giây.",
  "error.provider.customAgentCheckStopped": "Agent đã dừng trước khi phản hồi.",
  "error.provider.customAgentProtocolVersion": "Agent dùng ACP phiên bản {version}. OpenBot dùng phiên bản 1.",
  "error.provider.customAgentCheckFailed": "Agent không phản hồi như một agent ACP.",
  "error.provider.customAgentRequestRefused":
    "{agent} không chấp nhận yêu cầu mở phiên từ OpenBot. Hãy cập nhật {agent}, hoặc đổi lệnh của agent trong Agent tùy chỉnh.",
  "error.provider.customAgentRemoveBusy":
    "Hãy chờ lượt đang chạy và hàng đợi hoàn tất trước khi xoá agent tuỳ chỉnh này.",
  "error.provider.customAgentNone": "Chưa lưu agent tuỳ chỉnh nào.",
  "error.provider.customAgentsUnavailable":
    "Máy chủ này không thể thay đổi các agent tuỳ chỉnh của nó. Hãy cập nhật OpenBot trên máy chủ.",
  "error.provider.customAgentMissing": "Hiện agent tuỳ chỉnh này chưa được lưu. Hãy chọn mô hình khác.",
  "error.provider.customAgentSignIn": "Hãy đăng nhập bằng lệnh riêng của agent, rồi thử lại.",
  "error.provider.customAgentsReadOnly":
    "Các agent tuỳ chỉnh đã lưu được ghi bởi phiên bản OpenBot mới hơn, hoặc không thể đọc tệp. Hãy cập nhật OpenBot để thay đổi chúng.",
  "error.provider.customAgentNoSecureStorage":
    "Máy tính này không có kho lưu trữ bảo mật nên không thể lưu giá trị biến môi trường. Hãy xoá chúng và thử lại.",
  "error.provider.customAgentNotSaved": "Agent tuỳ chỉnh này chưa được lưu. Hãy làm mới danh sách và thử lại.",
  "error.provider.customAgentWorkspaceOnly":
    "{reason}. Chế độ chỉ không gian làm việc đã chặn điều này. Hãy thử Toàn quyền truy cập.",
  "error.provider.qoderSessionFolder":
    "Chế độ Chỉ trong workspace đã chặn Qoder lưu phiên. Trong Cài đặt agent > Thư mục > Thêm thư mục…, chỉ chọn hoặc nhập “~/{home}/projects/{folder}”. Chỉ thử Toàn quyền nếu bạn tin cậy Qoder.",
  "error.provider.qoderSessionBlocked":
    "Chế độ Chỉ trong workspace đã chặn Qoder lưu phiên. Trong Cài đặt agent > Thư mục > Thêm thư mục…, chỉ chọn hoặc nhập thư mục của dự án này trong “~/{home}/projects”. Chỉ thử Toàn quyền nếu bạn tin cậy Qoder.",
  "error.provider.customAgentModelsNotListed": "{agent} không liệt kê các mô hình của nó. {reason}",
  "error.provider.customAgentTooMany": "Bạn có thể lưu tối đa {count} agent tuỳ chỉnh.",
  "error.provider.customAgentEnvValueMissing": "Hãy nhập giá trị cho {name}.",
  "error.provider.off": "{provider} đang tắt trong OpenBot. Hãy bật trong cài đặt nhà cung cấp trước.",
  "error.provider.inUse": "Có agent đang dùng {provider}. Hãy đổi mô hình của agent trước khi tắt nhà cung cấp này.",
  "error.provider.useBusy": "Hãy chờ việc kiểm tra hoặc đăng nhập nhà cung cấp hoàn tất, rồi thử lại.",
  "error.provider.useSettingsReadOnly":
    "Không thể đọc cài đặt nhà cung cấp đã lưu. Hãy cập nhật OpenBot trước khi thay đổi.",
  "error.provider.useChangeFailed": "OpenBot không thể thay đổi cài đặt nhà cung cấp.",
  "error.provider.accountsUnsupported": "{provider} chỉ hỗ trợ một tài khoản.",
  "error.provider.accountPoolUnsupported":
    "{provider} không thể chia sẻ agent giữa các tài khoản. Hãy chọn tài khoản cho từng agent.",
  "error.provider.accountNeedsConnection": "Hãy kết nối {provider} trước khi thêm tài khoản khác.",
  "error.provider.usageResetUnsupported": "{provider} không thể đặt lại giới hạn sử dụng.",
  "error.provider.signOutUnsupported": "OpenBot không thể ngắt đăng nhập {provider}.",
  "error.provider.usageResetNotConnected": "Hãy đăng nhập lại tài khoản {provider} này trước khi đặt lại mức sử dụng.",
  "error.provider.accountLimit": "{provider} hỗ trợ tối đa {limit} tài khoản.",
  "error.provider.accountNotFound": "Tài khoản {provider} này không có trên máy tính này. Hãy làm mới và thử lại.",
  "error.provider.accountAlreadyAdded": "Tài khoản {provider} này đã được kết nối.",
  "error.provider.accountAlreadyAddedFromBrowser":
    "Google đã đăng nhập bằng một tài khoản {provider} vốn đã được kết nối. Google dùng tài khoản đang đăng nhập trên trình duyệt web của bạn. Để thêm tài khoản khác, hãy chọn Thêm tài khoản bằng mã rồi chọn tài khoản trên trang Google.",
  "error.provider.accountNeedsSignIn":
    "Tài khoản {provider} này đã có trong danh sách ({account}) nhưng cần đăng nhập lại. Hãy chọn Đăng nhập lại cho tài khoản đó trong Cài đặt máy chủ → Nhà cung cấp.",
  "error.provider.accountNeedsSignInFromBrowser":
    "Google đã đăng nhập bằng một tài khoản {provider} đã có trong danh sách ({account}) nhưng cần đăng nhập lại. Hãy chọn Đăng nhập lại cho tài khoản đó. Để thêm tài khoản khác, hãy chọn Thêm tài khoản bằng mã, rồi chọn tài khoản trên trang của Google.",
  "error.provider.claudeAccountAlreadyAdded":
    "Tài khoản Claude này đã được kết nối. Để thêm tài khoản Claude khác, hãy đăng xuất khỏi trang web Claude trong trình duyệt, rồi thêm lại tài khoản.",
  "error.provider.codexWorkspaceAlreadyAdded":
    "Không gian làm việc {provider} “{workspace}” đã được kết nối. Để thêm không gian làm việc khác, hãy nhấn Thêm tài khoản lần nữa và chọn không gian làm việc kia trên trang đăng nhập. Nếu trang không hỏi không gian làm việc, trước tiên hãy đăng xuất khỏi chatgpt.com trong trình duyệt.",
  "error.provider.codexAccountAlreadyAdded":
    "Tài khoản {provider} này đã được kết nối. Để thêm không gian làm việc khác, hãy nhấn Thêm tài khoản lần nữa và chọn không gian làm việc kia trên trang đăng nhập. Nếu trang không hỏi không gian làm việc, trước tiên hãy đăng xuất khỏi chatgpt.com trong trình duyệt.",
  "error.provider.accountDefault": "Không thể xoá tài khoản {provider} đầu tiên.",
  "error.provider.accountUsesKey":
    "Tài khoản {provider} này dùng khoá API đã lưu và không có đăng nhập. Hãy đổi khoá trong Cài đặt máy chủ → Nhà cung cấp.",
  "error.provider.accountNeedsKey":
    "Tài khoản {provider} sau tài khoản đầu tiên dùng khoá API. Hãy cập nhật OpenBot trên thiết bị này, rồi thử lại.",
  "error.provider.accountKeyRefused": "{provider} không chấp nhận khoá API này. Hãy kiểm tra khoá, rồi thử lại.",
  "error.provider.accountKeyUnreachable":
    "OpenBot không thể kết nối tới {provider} để kiểm tra khoá API. Hãy kiểm tra kết nối internet, rồi thử lại.",
  "error.provider.accountKeySignedOut":
    "{provider} không còn chấp nhận khoá API của tài khoản này. Hãy cấp cho tài khoản một khoá mới.",
  "error.provider.accountInUse": "Một agent trên tài khoản này đang làm việc. Hãy thử lại khi agent dừng.",
  "error.provider.accountsReadOnly":
    "Không thể đọc các tài khoản nhà cung cấp đã lưu. Hãy cập nhật OpenBot trước khi thay đổi.",
  "error.provider.accountSignedOut": "Tài khoản {provider} này đã đăng xuất. Hãy đăng nhập lại.",
  "error.provider.poolSignedOut": "Tài khoản 1 của {provider} đã bị đăng xuất. {reason}",
  "error.provider.poolSignedOutNamed": 'Tài khoản {provider} "{account}" đã bị đăng xuất. {reason}',
  "error.provider.poolLeftOut":
    "Mọi tài khoản khác đều nằm ngoài nhóm gộp. Hãy đăng nhập lại, hoặc đưa một tài khoản trở lại nhóm gộp, trong Cài đặt máy chủ > Nhà cung cấp.",
  "error.provider.poolLimited":
    "Mọi tài khoản khác đều đã đạt hạn mức sử dụng. Hãy đăng nhập lại trong Cài đặt máy chủ > Nhà cung cấp, hoặc chờ một hạn mức đặt lại rồi gửi lại tin nhắn.",
  "error.provider.poolLimitedUntil":
    "Mọi tài khoản khác đều đã đạt hạn mức sử dụng. Hãy đăng nhập lại trong Cài đặt máy chủ > Nhà cung cấp, hoặc gửi lại tin nhắn sau {time}.",
  "error.provider.poolLeftOutOrLimited":
    "Các tài khoản khác nằm ngoài nhóm gộp hoặc đã đạt hạn mức sử dụng. Hãy đăng nhập lại, hoặc đưa một tài khoản trở lại nhóm gộp, trong Cài đặt máy chủ > Nhà cung cấp.",
  "error.provider.poolNoneReady":
    "Không có tài khoản nào khác trong nhóm gộp sẵn sàng. Hãy đăng nhập lại, hoặc kiểm tra các tài khoản, trong Cài đặt máy chủ > Nhà cung cấp.",
  "error.provider.workflowChatClaudeKey":
    "Phiên đăng nhập Claude của bạn đã hết hạn. Hãy đăng nhập lại, hoặc dùng khóa API của bạn: trong Cài đặt máy chủ > Nhà cung cấp, chọn Ngắt kết nối cho tài khoản Claude đã đăng xuất. Khi đó mọi agent dùng tài khoản này sẽ dùng khóa.",
  "error.provider.sessionSettingUnavailable": "Cài đặt này không khả dụng trong phiên nhà cung cấp hiện tại.",
  "error.provider.sessionSettingInvalid": "Giá trị này không khả dụng cho cài đặt.",
  "error.provider.sessionSettingsBusy": "Hãy chờ lượt hiện tại kết thúc trước khi thay đổi cài đặt phiên.",
  "error.provider.sessionSettingsTimedOut": "Phiên của agent không phản hồi kịp thời. Hãy thử lại.",
  "error.provider.piOutdated": "Pi {version} đã quá cũ. Hãy cài Pi 1.1.0 trở lên để hỗ trợ RPC và MCP gốc.",
  "error.provider.nativeMissing": "Chưa cài đặt CLI {provider}. Hãy tải trong Cài đặt.",
  "error.provider.nativeNotStarted":
    "OpenBot đã tìm thấy {provider} mà bạn đã cài nhưng nó không khởi động. Hãy cập nhật hoặc cài lại {provider}, rồi thử lại.",
  "error.provider.nativeManagedNotStarted":
    "{provider} không khởi động trên máy tính đang chạy máy chủ này. Hãy khởi động lại OpenBot trên máy tính đó. Nếu vẫn không khởi động, hãy chọn Trợ giúp > Báo cáo sự cố.",
  "error.provider.nativeVersionUnreadable": "Không thể đọc phiên bản CLI {provider}.",
  "error.provider.piSessionBusy": "Hãy chờ lượt Pi hiện tại kết thúc.",
  "error.provider.acpSessionBusy": "{provider} vẫn đang hoàn tất một lượt đã dừng. Hãy thử lại sau giây lát.",
  "error.provider.acpSettingsConflict":
    "{provider} đã thay đổi cuộc trò chuyện này trong lúc OpenBot áp dụng cài đặt của nó. Hãy thử lại.",
  "error.provider.acpSessionStale":
    "{provider} không thể tải phiên bản mới nhất của cuộc trò chuyện này. Hãy gửi lại tin nhắn.",
  "error.provider.acpModelNotOffered":
    "Hiện {provider} không cung cấp {model}. Hãy chọn mô hình khác cho agent này, rồi thử lại.",
  "error.provider.acpModelNotFound":
    "{provider} không tìm thấy mô hình {model}. Hãy chọn mô hình khác cho agent này rồi gửi lại tin nhắn.\n{detail}",
  "error.provider.acpModelNotFoundUnnamed":
    "{provider} không tìm thấy mô hình của agent này. Hãy chọn mô hình khác cho agent rồi gửi lại tin nhắn.\n{detail}",
  "error.provider.piStopped": "Pi không chạy. Hãy kết nối Pi và thử lại.",
  "error.provider.piStartTimeout": "{provider} khởi động quá lâu. Hãy khởi động lại {provider} để thử lại.",
  "error.provider.piSessionMissing": "Tệp phiên Pi không có trên máy tính này.",
  "error.provider.piResumeCancelled": "Pi đã huỷ việc tiếp tục phiên. Hãy thử lại.",
  "error.provider.piSessionIdentity": "Pi trả về một phiên khác. Phiên đã lưu không bị thay thế.",
  "error.provider.piExtensionFailed":
    "Pi đã dừng vì không thể tải một tiện ích mở rộng. Hãy xoá hoặc cập nhật tiện ích mở rộng này, rồi thử lại. {detail}",
  "error.provider.piWorkspaceOnlyBlocked":
    "Pi đã dừng vì chế độ Chỉ trong workspace chặn một tệp mà Pi dùng. Hãy thử Toàn quyền.",
  "error.provider.piThreadStopped": "Pi đã dừng bất ngờ trước khi hoàn tất lượt này. Hãy gửi tin nhắn để tiếp tục.",
  "error.provider.piSummaryRefused":
    "Mô hình không tóm tắt được đoạn chat này nên đoạn chat không thay đổi. Hãy chọn mô hình khác trong Cài đặt agent, hoặc bắt đầu đoạn chat mới.",
  "error.provider.piModelInvalid": "Hãy chọn mô hình Pi có kèm nhà cung cấp.",
  "error.provider.piNetwork":
    "OpenBot không kết nối được với nhà cung cấp mô hình. Hãy kiểm tra kết nối mạng của máy tính chạy OpenBot rồi thử lại.\n{detail}",
  "error.provider.piToolInvalid": "Công cụ trả về kết quả không hợp lệ.",
  "error.provider.piSignIn": "Hãy dùng /login trong Pi trên máy tính host. Đóng Pi khi đăng nhập xong.",
  "error.provider.piSetup":
    "Pi chưa có mô hình nào. Hãy mở Nhà cung cấp (trên máy chủ là Cài đặt máy chủ > Nhà cung cấp), mở “Nhà cung cấp tùy chỉnh”, nhấn “Thêm” và đặt “Chạy trên” thành Pi. Trên máy chủ, chủ sở hữu hoặc quản trị viên làm việc này trong ứng dụng máy tính hoặc web. Bạn cũng có thể dùng /login trong Pi trên máy host. Hãy đóng Pi khi đăng nhập xong.",
  "error.provider.museBusy": "Phiên Muse Code đang bận.",
  "error.provider.museStopped": "Ứng dụng khách Muse Code không chạy.",
  "error.provider.museUnexpectedProvider": "Muse Code trả về một nhà cung cấp mô hình không mong đợi.",
  "error.provider.museNoActiveTurn": "Muse Code không có lượt nào đang chạy để điều hướng.",
  "error.provider.museInvalidProtocol": "Muse Code trả về phản hồi giao thức không hợp lệ.",
  "error.provider.museNativeWindows": "Muse Code yêu cầu tệp thực thi gốc trên Windows.",
  "error.provider.museStartTimeout": "Khởi tạo Muse Code đã hết thời gian chờ.",
  "error.provider.museStartStopped": "Muse Code đã dừng trong lúc khởi tạo.",
  "error.provider.museProtocolVersion": "Phiên bản giao thức Muse Code không được hỗ trợ.",
  "error.provider.museHistoryRequired": "Muse Code phải giữ lại lịch sử phiên.",
  "error.provider.museRequestUnsupported": "Yêu cầu máy chủ Muse Code không được hỗ trợ.",
  "error.provider.museConnectionFailed":
    "Kết nối Muse Code thất bại. Hãy tiếp tục cuộc trò chuyện để khôi phục lịch sử đã lưu.",
  "error.provider.museChatStopped": "Muse Code đã dừng trong lúc trả lời. Hãy gửi lại tin nhắn của bạn.",
  "error.provider.museSessionInUse":
    "Muse Code vẫn đang giữ đoạn chat này mở từ lần khởi động trước nên hiện chưa tiếp tục được. Hãy chờ một phút rồi gửi lại tin nhắn. Nếu không được, hãy khởi động lại OpenBot trên máy tính chạy agent này.",
  "error.provider.museUnknownSession": "Phiên Muse Code không xác định.",
  "error.provider.museInvalidToolResult": "Kết quả công cụ OpenBot không hợp lệ.",
  "error.provider.museMcpRequired": "Muse Code phải hỗ trợ máy chủ MCP theo phiên.",
  "error.provider.museSessionMismatch": "Muse Code trả về một phiên khác.",
  "error.provider.museCompactRejected": "Muse Code không chấp nhận việc thu gọn.",
  "error.provider.museTurnMismatch": "Muse Code trả về một lượt khác.",
  "error.provider.museHistoryMismatch": "Lịch sử Muse Code bị lẫn giữa các phiên.",
  "error.provider.museRecoveryFailed": "Muse Code không thể khôi phục các sự kiện bị thiếu.",
  "error.provider.museHistoryStalled": "Con trỏ lịch sử Muse Code không tiến lên.",
  "error.provider.museApprovalUnavailable": "Muse Code không cung cấp phản hồi phê duyệt này.",
  "error.provider.museHistoryOwner": "Lịch sử Muse Code thuộc về phiên khác.",
  "error.provider.museHistoryMissing": "Muse Code không trả về lịch sử phiên.",
  "error.provider.museEmptyInput": "Muse Code cần văn bản hoặc hình ảnh.",
  "error.provider.museMethodUnsupported": "Muse Code không hỗ trợ {method}.",
  "error.provider.museTurnFailed": "Lượt Muse Code thất bại.",
  "error.provider.museModelUnavailable":
    "Muse Code không thể dùng mô hình này. Muse Code có thể không khả dụng tại quốc gia nơi agent này chạy, hoặc tài khoản này không có quyền truy cập mô hình. Hãy chọn mô hình khác, rồi thử lại.\n{detail}",
  "error.provider.museSavedKeyFailed":
    "Muse Code không thể hoàn tất yêu cầu này. Muse Code dùng khóa API Meta đã lưu của bạn, không dùng đăng nhập. Hãy thay khóa, hoặc xóa khóa trong Cài đặt để dùng đăng nhập của bạn.\n{detail}",
  "error.provider.museProfileUnsupported":
    "Muse Code không thể tạo hồ sơ khi không có quyền truy cập công cụ bên ngoài. Hãy dùng nhà cung cấp khác để tạo hồ sơ, rồi chọn Muse Code cho agent.",
  "error.provider.museAuthUnverified":
    "Chưa xác minh xác thực Muse. Hãy kết nối trên máy tính host, hoặc đặt khoá API Meta.",
  "error.provider.museSignIn": "Hãy đăng nhập Muse trên máy tính host để tiếp tục.",
  "error.provider.inceptionSignIn": "Hãy thêm khoá API Inception để tiếp tục.",
  "error.provider.deepseekSignIn": "Hãy thêm khoá API DeepSeek để tiếp tục.",
  "error.provider.openrouterKeyLimit":
    "Yêu cầu này vượt giới hạn chi tiêu của khóa API OpenRouter đã lưu. Hãy kiểm tra giới hạn ở trang Keys trong OpenRouter.",
  "error.provider.openrouterInFlightBudget":
    "Các yêu cầu đang chạy của bạn đã chạm giới hạn chi tiêu tạm thời của OpenRouter. Hãy đợi một lát rồi thử lại.",
  "error.provider.openrouterCreditLimit":
    "OpenRouter từ chối yêu cầu này. Trong OpenRouter, hãy kiểm tra giới hạn khóa API ở mục Keys và số dư ở mục Credits. Bạn cũng có thể thử một mô hình rẻ hơn.",
  "error.provider.openrouterSignIn": "Hãy thêm khoá API OpenRouter để tiếp tục.",
  "error.provider.terminalLoginFailed":
    "Không thể mở terminal đăng nhập. Hãy mở CLI của nhà cung cấp trên máy host này và đăng nhập tại đó, rồi làm mới nhà cung cấp.",
  "error.provider.nativeArchiveInvalid": "Bản tải về của nhà cung cấp không chứa bản cài đặt hợp lệ.",
  "error.provider.nativeChecksum": "Bản cài đặt nhà cung cấp không vượt qua kiểm tra toàn vẹn.",
  "error.provider.registryUnavailable": "Registry ACP không khả dụng. Hãy thử lại.",
  "error.provider.registryInvalid": "Registry ACP trả về dữ liệu không hợp lệ.",
  "error.provider.registryMissing": "Agent này không có trong registry ACP.",
  "error.provider.registryBusy": "Đang có một lượt cài đặt cho agent này.",
  "error.provider.registryCancelled": "Việc cài đặt agent đã bị huỷ.",
  "error.provider.registryPrerequisite": "Hãy cài {tool} trên máy host trước khi cài agent này.",
  "error.provider.registryBindingChanged": "Agent tuỳ chỉnh đã thay đổi trong lúc cài đặt. Hãy thử lại.",
  "error.provider.registryInstallFailed": "Cài đặt agent thất bại. Bản cài đặt trước đó không thay đổi.",
  "error.provider.hermesInstallFailed": "Hermes Agent chưa được cài đặt. Hãy thử lại hoặc dùng hướng dẫn cài đặt.",
  "error.provider.hermesNeedsGitCurl": "Hermes Agent cần git và curl. Hãy cài đặt chúng, rồi thử lại.",
  "error.provider.registryRemoveBusy":
    "Hãy chờ việc cài đặt agent và các tác vụ ACP đang chạy hoàn tất trước khi xoá nó.",
} as const satisfies PartialTranslation<typeof source>;
