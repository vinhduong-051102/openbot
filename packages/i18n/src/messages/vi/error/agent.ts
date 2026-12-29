import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/agent";

export const messages = {
  "error.agent.followUpsChange": "Không thể thay đổi Chủ động. Hãy kiểm tra quyền truy cập rồi thử lại.",
  "error.agent.followUpsStale": "Chủ động đã được thay đổi trên thiết bị khác. Hãy tải lại.",
  "error.agent.followUpsRead": "Không thể tải Chủ động.",
  "error.agent.historyUnavailable":
    "Không có lịch sử cho yêu cầu này. Hãy đọc lại lịch sử gần đây hoặc dùng channel_history khi làm việc trên kênh.",
  "error.agent.historyArgumentsInvalid":
    "Tham số lịch sử không đúng: {detail} Hãy sửa tham số và thử lại. Xem schema qua openbot.tool_describe.",
  "error.agent.toolRequestInvalid":
    "Tham số tìm kiếm công cụ không hợp lệ. Hãy dùng đúng schema đã khai báo và tên công cụ đầy đủ gốc.",
  "error.agent.mcpTaskToolsOff":
    "Công cụ đã không chạy. Công cụ của OpenBot bị tắt trong tác vụ do máy chủ hoặc ứng dụng khác gửi. Chỉ việc giao việc được chạy, khi quyền truy cập của bên gửi cho phép. Đừng thử các công cụ OpenBot khác trong tác vụ này. Hãy trả lời bằng văn bản.",
  "error.agent.toolCallArgumentsNotObject":
    "Công cụ chưa chạy. Trong tool_call, arguments phải là đối tượng JSON chứ không phải văn bản. Hãy gửi lại lệnh gọi với arguments là một đối tượng.",
  "error.agent.toolCallDiscoveryTool":
    "Công cụ chưa chạy. tool_call không thể chạy openbot.tool_search hoặc openbot.tool_describe. Hãy gọi trực tiếp chúng với cùng các tham số.",
  "error.agent.toolCallEnvelopeKeys":
    "Công cụ chưa chạy. tool_call chỉ nhận name và arguments. Hãy đặt các tham số của công cụ vào arguments dưới dạng đối tượng rồi gửi lại lệnh gọi.",
  "error.agent.toolCallMissingName":
    "Công cụ chưa chạy. Lệnh tool_call thiếu trường name. Hãy đặt tên đầy đủ do tool_search trả về vào name, ví dụ openbot.history_read, rồi gửi lại lệnh gọi.",
  "error.agent.toolCallUnknownTool":
    "Công cụ chưa chạy. tool_call không tìm thấy công cụ nào có tên này. Hãy dùng đúng tên đầy đủ do tool_search trả về, ví dụ openbot_browser.snapshot.",
  "error.agent.toolCallUnknownToolSuggest":
    "Công cụ chưa chạy. tool_call không tìm thấy công cụ nào có tên này. Tên đầy đủ có thể là {name}. Nếu đúng, hãy gửi lại lệnh gọi với tên đó.",
  "error.agent.toolCallNullValue":
    "Công cụ chưa chạy. {name} cần một đối tượng hoặc danh sách tại {paths}, nhưng các phần tử danh sách này lại là null. Hãy gửi lại lệnh gọi và truyền mỗi phần tử dưới dạng chuỗi chứa JSON của nó.",
  "error.agent.toolDescribeUnknownNames":
    "tool_describe không tìm thấy công cụ OpenBot nào tên {names}. Công cụ này chỉ mô tả các công cụ OpenBot và trình duyệt có trong danh sách của openbot.tool_search, không bao gồm công cụ MCP.",
  "error.agent.toolDescribeDiscoveryNames":
    "Hãy gọi trực tiếp {names}. tool_describe không mô tả các công cụ tìm kiếm công cụ.",
  "error.agent.routineScheduleArgumentsInvalid":
    "Lịch tác vụ định kỳ không hợp lệ: {detail} Hãy sửa lịch và thử lại. Xem schema qua openbot.tool_describe.",
  "error.agent.approvalWhileDeleting": "Không thể cấp quyền phê duyệt khi agent đang bị xóa.",
  "error.agent.accessLocalOnly": "Chỉ có thể thay đổi quyền truy cập của agent trên máy tính chạy agent đó.",
  "error.agent.duplicateCleanupFailed": "Nhân bản agent thất bại và không thể gỡ bỏ bản sao chưa hoàn chỉnh.",
  "error.agent.commitEffectsFailed": "Giao dịch đã hoàn tất nhưng các tác vụ đi kèm đã lưu bị lỗi.",
  "error.agent.settingsLocalOnly": "Chỉ có thể thay đổi cài đặt agent trên máy tính chạy agent đó.",
  "error.agent.skillsLocalOnly": "Chỉ có thể thay đổi kỹ năng trên máy tính chạy agent đó.",
  "error.agent.addLocalOnly": "Chỉ có thể thêm agent trên máy tính chạy chúng.",
  "error.agent.joinedServerUpdate": "Không thể cập nhật agent trên máy chủ đã tham gia từ đây.",
  "error.agent.searchQueryRequired": "Cần nhập từ khóa tìm kiếm.",
  "error.agent.searchTimedOut": "Tìm kiếm mất quá nhiều thời gian. Hãy dùng từ khóa cụ thể hơn và thử lại.",
  "error.agent.searchBusy": "Đang có quá nhiều lượt tìm kiếm chạy cùng lúc. Hãy thử lại sau ít phút.",
  "error.agent.messageTooLong": "Tin nhắn quá dài.",
  "error.agent.messageOrAttachmentRequired": "Cần có tin nhắn hoặc tệp đính kèm.",
  "error.agent.promptAnswersTooLong": "Câu trả lời cho prompt quá dài.",
  "error.agent.gone": "Agent này không còn tồn tại.",
  "error.agent.instructionsTooLarge":
    "Tệp chỉ dẫn quá lớn để mở tại đây. Hãy rút gọn tệp trong trình soạn thảo văn bản.",
  "error.agent.instructionsOutside":
    "Tệp chỉ dẫn liên kết tới vị trí nằm ngoài không gian làm việc của agent nên OpenBot không mở tệp này.",
  "error.agent.instructionsReadFailed": "Không thể đọc tệp chỉ dẫn.",
  "error.agent.instructionsSaveFailed": "Không thể lưu tệp chỉ dẫn.",
  "error.agent.profileGenerationBusy": "Đang bận tạo hồ sơ. Hãy thử lại sau giây lát.",
  "error.agent.instructionsHiddenSecrets":
    "Chỉ dẫn có chứa bí mật mà script không thể thấy. Hãy sửa trong cài đặt agent trong OpenBot.",
  "error.agent.routineHiddenText":
    "Tác vụ định kỳ này có những phần mà script không thấy được, như địa chỉ email hoặc khóa, và lần cập nhật này sẽ xóa chúng. Hãy gửi văn bản với giá trị thật, hoặc sửa tác vụ định kỳ trong OpenBot.",
  "error.agent.instructionsChanged":
    "Agent đã thay đổi tệp chỉ dẫn. Thay đổi vừa rồi của bạn chưa được lưu. Hãy thực hiện lại.",
  "error.agent.initialMessageRequired": "Cần có tin nhắn mở đầu.",
  "error.agent.initialMessageTooLong": "Tin nhắn mở đầu quá dài.",
  "error.agent.setupCleanupFailed": "Thiết lập agent thất bại và không thể gỡ bỏ agent chưa hoàn chỉnh.",
  "error.agent.modelUnavailable": "Mô hình đã chọn cho agent hiện không khả dụng.",
  "error.agent.modelProviderNotConnected":
    'Mô hình agent đã chọn "{model}" không khả dụng: {provider} chưa được kết nối.',
  "error.agent.modelProviderFailed": 'Mô hình agent đã chọn "{model}" không khả dụng. {provider} gặp lỗi: {detail}',
  "error.agent.modelProviderFailedCheck":
    'Mô hình agent đã chọn "{model}" không khả dụng. Hãy kiểm tra {provider} trong Cài đặt máy chủ > Nhà cung cấp rồi thử lại. Lỗi gần nhất: {detail}',
  "error.agent.modelProviderSignInRequired":
    'Mô hình agent đã chọn "{model}" không khả dụng: {provider} cần đăng nhập. Hãy đăng nhập vào {provider} rồi thử lại.',
  "error.agent.modelProviderNotInstalled":
    'Mô hình agent đã chọn "{model}" không khả dụng: {provider} chưa được cài đặt.',
  "error.agent.modelProviderOutdated": 'Mô hình agent đã chọn "{model}" không khả dụng: {provider} cần được cập nhật.',
  "error.agent.modelListEmpty":
    'Mô hình agent đã chọn "{model}" không khả dụng: {provider} không trả về mô hình nào. Lỗi gần nhất: {detail}',
  "error.agent.modelListEmptyNoError":
    'Mô hình agent đã chọn "{model}" không khả dụng: {provider} không trả về mô hình nào.',
  "error.agent.modelNotInProviderList":
    'Mô hình agent đã chọn "{model}" không khả dụng: không có trong danh sách của {provider}.',
  "error.agent.modelVariantNotListed":
    'Mô hình agent đã chọn "{model}" không khả dụng: không có trong danh sách của {provider}. Hãy dùng một trong các giá trị mà {provider} liệt kê cho mô hình này: {models}.',
  "error.agent.modelProviderMismatch": "Mô hình đã chọn không thuộc nhà cung cấp đó.",
  "error.agent.modelNotListed": 'Mô hình "{model}" không khả dụng. Các mô hình khả dụng: {models}.',
  "error.agent.modelEndpointLoading": 'Mô hình "{model}" chưa khả dụng. {reason} Sau đó hãy thử lại.',
  "error.agent.endpointLoading": "{runner} sẽ đọc thay đổi gần nhất của điểm cuối này sau khi tác vụ hiện tại dừng.",
  "error.agent.endpointWaitsForAgents":
    "{runner} vẫn còn việc chạy nền (một lệnh nền hoặc agent con) trong các đoạn chat của {agents}. {runner} sẽ đọc thay đổi gần nhất của điểm cuối này khi việc đó dừng, chậm nhất 30 phút sau khi không còn hoạt động. Khởi động lại {runner} trong {settings} sẽ đọc ngay và dừng việc đó.",
  "error.agent.endpointWaitsForWork":
    "{runner} vẫn còn việc chạy nền (một lệnh nền hoặc agent con) trong các đoạn chat của nó. {runner} sẽ đọc thay đổi gần nhất của điểm cuối này khi việc đó dừng, chậm nhất 30 phút sau khi không còn hoạt động. Khởi động lại {runner} trong {settings} sẽ đọc ngay và dừng việc đó.",
  "error.agent.providerNotListed":
    "Hiện không có mô hình {provider} nào khả dụng. Hãy gọi list_models để xem các mô hình khả dụng.",
  "error.agent.providerNotReady":
    "{provider} hiện không thể chạy: {reason} Người dùng có thể khắc phục trong {settings}.",
  "error.agent.providerOff": "{provider} đang tắt. Người dùng có thể bật lại trong {settings}.",
  "error.agent.creatorModelNotListed":
    'Mô hình "{model}" của bạn hiện không có trong danh sách mô hình nên agent mới không thể khởi chạy bằng mô hình đó. Hãy thử lại sau vài giây, hoặc đặt provider và model thành một mô hình có trong list_models.',
  "error.agent.reasoningEffortUnsupported":
    'Mô hình "{model}" không hỗ trợ mức suy luận "{effort}". Các mức hỗ trợ: {efforts}.',
  "error.agent.reasoningEffortNotConfigurable":
    'Mô hình "{model}" không có cài đặt mức suy luận nên bạn không thể thay đổi mức này.',
  "error.agent.reasoningEffortsPending":
    'OpenBot chưa đọc được các mức suy luận của mô hình "{model}". Hãy đặt mô hình ngay mà không kèm mức suy luận, rồi đặt lại mức suy luận sau vài phút.',
  "error.agent.providerNotConnected": "{provider} chưa được kết nối. Hãy kết nối trong Cài đặt máy chủ → Nhà cung cấp.",
  "error.agent.noStartingModelInSettings":
    "{provider} không có mô hình khả dụng và cũng không có nhà cung cấp đã đăng nhập nào khác có mô hình. Hãy đăng nhập vào một nhà cung cấp hoặc đổi nhà cung cấp mặc định trong Cài đặt máy chủ → Nhà cung cấp.",
  "error.agent.noStartingModel":
    "{provider} không có mô hình khả dụng và cũng không có nhà cung cấp đã đăng nhập nào khác có mô hình. Hãy đăng nhập vào một nhà cung cấp hoặc đổi nhà cung cấp mặc định trong Nhà cung cấp & quyền hạn.",
  "error.agent.waitBeforeProviderChange":
    "Hãy đợi lượt xử lý hiện tại và hàng đợi hoàn tất trước khi đổi nhà cung cấp.",
  "error.agent.waitForTasksBeforeProviderChange":
    "Các tác vụ của agent này đang chạy. Hãy đợi chúng hoàn tất hoặc dừng chúng trước khi đổi nhà cung cấp.",
  "error.agent.waitBeforeClearContext":
    "Hãy đợi lượt xử lý hiện tại và hàng đợi hoàn tất trước khi bắt đầu đoạn chat mới.",
  "error.agent.stopBeforeClearContext":
    "Agent đang làm việc hoặc có tin nhắn đang chờ trong hàng đợi. Hãy dừng agent và gỡ các tin nhắn đang chờ, hoặc chờ agent làm xong. Sau đó hãy bắt đầu đoạn chat mới.",
  "error.agent.waitBeforeCompactContext": "Hãy đợi lượt xử lý hiện tại và hàng đợi hoàn tất trước khi nén ngữ cảnh.",
  "error.agent.waitBeforeDeleteHistory": "Hãy đợi lượt xử lý hiện tại và hàng đợi hoàn tất trước khi xóa lịch sử.",
  "error.agent.compactContextUnavailable": "Agent này hiện không thể nén ngữ cảnh.",
  "error.agent.unknown": "Agent không xác định: {id}",
  "error.agent.onlyUserWidensSettings":
    "Chỉ người dùng mới có thể cấp Toàn quyền hoặc bật Điều khiển máy tính cho agent. Hãy nhờ người dùng thay đổi trong cài đặt của agent.",
  "error.agent.queuedMessageCreateFailed": "Không thể tạo tin nhắn trong hàng đợi.",
  "error.agent.messageUnavailable": "Tin nhắn không còn khả dụng.",
  "error.agent.hostLimit": "Mỗi máy host có thể có tối đa {limit} agent.",
  "error.agent.changedWhileDuplicating": "Agent đã thay đổi trong khi đang nhân bản. Hãy thử lại.",
  "error.agent.duplicatedAgentGone": "Agent được nhân bản không còn tồn tại.",
  "error.agent.stateCorrupt": "Trạng thái agent bị hỏng hoặc thuộc phiên bản OpenBot mới hơn; từ chối ghi đè.",
  "error.agent.oldRoleField":
    "Hồ sơ agent đã lưu dùng trường role cũ; hãy cập nhật dữ liệu trước khi khởi động OpenBot.",
  "error.agent.duplicateIds": "Trạng thái agent chứa ID agent trùng lặp; từ chối ghi đè.",
  "error.agent.copyNameFailed": "OpenBot không thể tạo tên bản sao duy nhất cho agent.",
  "error.agent.endpointRemoved": "Điểm cuối mà agent này sử dụng đã bị gỡ. Hãy chọn mô hình khác cho agent.",
  "error.agent.turnStalled":
    "{provider} đã ngừng phản hồi nên OpenBot đã kết thúc lượt này. Hãy gửi lại tin nhắn hoặc chọn mô hình khác.",
  "error.agent.endpointUnreachable":
    "Máy tính chạy agent này không kết nối được với {provider} nên OpenBot đã kết thúc lượt này. Hãy đảm bảo {provider} đang chạy và máy tính này truy cập được, hoặc chọn mô hình khác.",
  "error.agent.stepStalled":
    'Bước "{detail}" không có tiến triển trong thời gian dài nên OpenBot đã kết thúc lượt này. Hãy gửi lại tin nhắn.',
  "error.agent.promptCancelled": "{provider} đã hủy tin nhắn này trước khi bắt đầu. Hãy gửi lại tin nhắn.",
  "error.agent.toolLoopStopped":
    "{provider} lặp lại một bước lỗi quá nhiều lần nên OpenBot đã dừng lượt này. Hãy gửi lại tin nhắn hoặc chọn mô hình khác.",
  "error.agent.repeatedStepStopped":
    "{provider} lặp lại cùng một bước quá nhiều lần nên OpenBot đã dừng lượt này. Hãy gửi lại tin nhắn hoặc chọn mô hình khác.",
  "error.agent.repetitionStopped":
    "{provider} viết lặp đi lặp lại cùng một nội dung nên OpenBot đã dừng lượt này. Hãy gửi lại tin nhắn hoặc chọn mô hình khác.",
  "error.agent.answerCutOff":
    "Agent đã dừng trước khi trả lời xong nên câu trả lời chưa hoàn chỉnh. Hãy gửi lại tin nhắn.",
  "error.agent.routineProviderStopped":
    "Tác vụ định kỳ này đã dừng vì {provider} dừng đột ngột. Công việc có thể chưa hoàn tất. Hãy yêu cầu agent làm nốt, hoặc chạy lại tác vụ định kỳ.",
  "error.agent.routineRestarted":
    "Tác vụ định kỳ này đã dừng vì OpenBot khởi động lại. Công việc có thể chưa hoàn tất. Hãy yêu cầu agent làm nốt, hoặc chạy lại tác vụ định kỳ.",
  "error.agent.compactionConnectionLost":
    "Mất kết nối khi agent đang nén ngữ cảnh nên tác vụ đã dừng. Hãy kiểm tra kết nối mạng rồi gửi tin nhắn để tiếp tục.",
  "error.agent.compactionConnectionLostAddress":
    "Mất kết nối khi agent đang nén ngữ cảnh nên tác vụ đã dừng. Hãy kiểm tra kết nối mạng. Đồng thời đảm bảo rằng {variable} trong mục Biến của cài đặt {provider} là địa chỉ API của dịch vụ mô hình, thường kết thúc bằng /v1. Sau đó hãy gửi tin nhắn.",
  "error.agent.compactionLoopStopped":
    "{provider} đã nén ngữ cảnh lặp đi lặp lại nhưng ngữ cảnh vẫn quá đầy để tiếp tục, nên OpenBot đã dừng lượt này. Hãy chọn mô hình có cửa sổ ngữ cảnh lớn hơn. Nếu bạn hoặc agent đã thay đổi thời điểm {provider} nén ngữ cảnh, hãy hoàn tác thay đổi đó.",
  "error.agent.compactionLoopFreshSession":
    "{provider} đã nén ngữ cảnh lặp đi lặp lại nhưng ngữ cảnh vẫn quá đầy để tiếp tục, nên OpenBot đã dừng lượt này. Tin nhắn tiếp theo của bạn sẽ bắt đầu một phiên {provider} mới trong đoạn chat này. Agent có thể quên một số chi tiết công việc trước đó, vì vậy hãy nhắc lại những thông tin quan trọng.",
  "error.agent.compactionRepeatStopped":
    "{provider} đã phải rút gọn đoạn chat này nhiều lần trong cùng một lượt vì một tệp hoặc kết quả công cụ vượt quá cửa sổ ngữ cảnh của mô hình. OpenBot đã dừng lượt này. Hãy yêu cầu agent đọc phần nhỏ hơn của tệp hoặc chọn mô hình có cửa sổ ngữ cảnh lớn hơn.",
  "error.agent.selectedGone": "Agent đã chọn không còn tồn tại.",
  "error.agent.profileEndpointsChanged": "Các điểm cuối tùy chỉnh đã thay đổi trong lúc đang tạo hồ sơ. Hãy thử lại.",
  "error.agent.profileInvalid": "Nhà cung cấp trả về hồ sơ không hợp lệ. Hãy thử sửa lại prompt.",
  "error.agent.profileSectionUnavailable": "Mục được tạo không khả dụng. Hãy thử lại hoặc chọn mục thủ công.",
  "error.agent.profileTimedOut": "Quá thời gian tạo hồ sơ. Hãy thử lại.",
  "error.agent.profileDisconnected": "Nhà cung cấp bị ngắt kết nối khi đang tạo hồ sơ.",
  "error.agent.profileToolUse": "Nhà cung cấp đã cố sử dụng công cụ. Hãy thử sửa lại prompt.",
  "error.agent.profileFailed": "Nhà cung cấp không thể tạo hồ sơ. Hãy thử lại.",
  "error.agent.profileTooLarge": "Hồ sơ được tạo quá lớn. Hãy thử prompt ngắn hơn.",
  "error.agent.profileNotStarted": "Nhà cung cấp không thể bắt đầu tạo hồ sơ.",
  "error.agent.deletionBusy": "Đang xóa agent rồi.",
  "error.agent.stopBeforeDelete": "Hãy dừng agent và hủy các tin nhắn trong hàng đợi trước khi xóa.",
  "error.agent.setupGuideProtected": "Bạn có thể ẩn hoặc di chuyển agent OpenBot, nhưng không thể xóa.",
  "error.agent.deleteIncomplete": "Không thể gỡ bỏ hoàn toàn dữ liệu của agent. Hãy thử xóa lại agent.",
  "error.agent.deleteDataDamaged":
    "Dữ liệu OpenBot trên máy tính chạy agent này bị hỏng nên không thể xóa agent. Thử lại cũng không có tác dụng. Một số tệp của agent này có thể đã mất. Hãy giữ một bản sao thư mục dữ liệu OpenBot trên máy tính đó.",
  "error.agent.deleteRepairLater":
    "Dữ liệu OpenBot trên máy tính chạy agent này bị hỏng và hiện OpenBot chưa sửa được. Agent chưa bị xóa, nhưng một số tệp của agent có thể đã mất. Hãy đảm bảo máy tính còn dung lượng trống và không bận, rồi thử xóa agent sau.",
  "error.agent.deleteFolderInUse":
    "Công việc của một agent khác vẫn đang sử dụng thư mục của agent này. Hãy xóa lại agent này khi công việc đó kết thúc hoặc sau khi khởi động lại OpenBot.",
  "error.agent.deleteFolderLocked":
    "Một chương trình khác vẫn đang sử dụng thư mục của agent này, ví dụ chương trình do agent khởi chạy. Hãy đóng chương trình đó hoặc khởi động lại máy tính chạy agent này, sau đó xóa lại agent.",
  "error.agent.deleteFolderNoPermission":
    "OpenBot không có quyền xóa một số tệp trong thư mục của agent này. Hãy nhờ quản trị viên của máy tính chạy agent này xóa chúng, sau đó xóa lại agent.",
  "error.agent.deletedFolderHeld":
    "Một chương trình khác vẫn đang dùng thư mục của agent đã xóa. Hãy đóng chương trình đó, OpenBot sẽ tự xóa thư mục.",
  "error.agent.deletedFolderRefused":
    "Windows từ chối xóa một số tệp của agent đã xóa. Hãy đóng các chương trình mà agent đã khởi động, hoặc khởi động lại máy tính của agent, OpenBot sẽ tự xóa các tệp. Nếu tệp vẫn còn trong thư mục Agents của OpenBot, hãy nhờ quản trị viên xóa.",
  "error.agent.deleteWhenFolderFree":
    "Công việc khác trong OpenBot vẫn đang dùng thư mục của agent này. OpenBot sẽ xóa agent này khi công việc đó kết thúc. Nếu OpenBot đóng hoặc khởi động lại trước đó, hãy xóa agent này lần nữa.",
  "error.agent.duplicationBusy": "Agent này đang được nhân bản rồi.",
  "error.agent.waitBeforeDuplicate": "Hãy đợi agent hoàn tất và dọn sạch hàng đợi trước khi nhân bản.",
  "error.agent.saveOtherAgent": "Bản lưu này thuộc về một agent khác.",
  "error.agent.savedGone": "Agent đã lưu không còn tồn tại.",
  "error.agent.storedProfileUnreadable":
    'Một hồ sơ agent đã lưu có giá trị "{field}" không đọc được; hãy cập nhật dữ liệu trước khi khởi động OpenBot.',
  "error.agent.storedProfileUnreadableId":
    'Hồ sơ agent đã lưu {id} có giá trị "{field}" không đọc được; hãy cập nhật dữ liệu trước khi khởi động OpenBot.',
  "error.agent.queueEditRejected": "Chỉnh sửa hàng đợi bị từ chối: {reason}",
  "error.agent.computerUseLocalOnly": "Chỉ có thể thay đổi Điều khiển máy tính trên máy tính chạy agent.",
  "error.agent.automationLocalOnly": "Chỉ có thể cho phép script cục bộ trên máy tính chạy agent.",
  "error.agent.newChatLocalOnly": "Chỉ máy tính chạy agent mới có thể cho phép agent bắt đầu đoạn chat mới.",
  "error.agent.quickAcknowledgementLocalOnly": "Chỉ máy tính chạy agent mới có thể thay đổi cài đặt này.",
  "error.agent.sideQuestionBusy": "Đang có quá nhiều câu hỏi phụ chạy cùng lúc. Hãy thử lại sau giây lát.",
  "error.agent.sideQuestionFailed": "Agent không thể trả lời câu hỏi phụ. Hãy thử lại.",
  "error.agent.webSearchSignIn": "Tìm kiếm web cần đăng nhập Codex bằng tài khoản ChatGPT.",
  "error.agent.webSearchBusy":
    "Đang có quá nhiều lượt tìm kiếm và câu hỏi phụ chạy cùng lúc. Hãy thử lại sau giây lát.",
  "error.agent.webSearchFailed": "Tìm kiếm web chưa hoàn tất. Hãy thử lại.",
  "error.agent.webSearchAccount":
    "Tài khoản {provider} này không dùng được tìm kiếm web. Hãy kiểm tra gói của tài khoản, hoặc đăng nhập {provider} bằng tài khoản khác.",
  "error.agent.webSearchRefused":
    "{provider} đã từ chối tìm kiếm web. Dịch vụ có thể chặn mạng này: một số dịch vụ chặn VPN, proxy hoặc một số quốc gia. Tài khoản cũng có thể không được phép tìm kiếm. Hãy tắt VPN hoặc dùng mạng khác, rồi tìm lại. Nếu vẫn thất bại, hãy kiểm tra tài khoản {provider}.",
  "error.agent.webSearchProviderBusy": "{provider} đang bận. Hãy chờ vài phút rồi tìm lại.",
  "error.agent.webSearchOffline":
    "OpenBot không kết nối được với {provider} để tìm kiếm web. Hãy kiểm tra kết nối internet rồi tìm lại.",
  "error.agent.webSearchUnavailable": "{provider} không thể tìm kiếm web.",
  "error.agent.busyMessageModeLocalOnly":
    "Cách xử lý tin nhắn khi agent đang làm việc chỉ có thể được đặt trên máy tính chạy agent.",
  "error.agent.backupModelsLocalOnly": "Mô hình dự phòng chỉ có thể được đặt trên máy tính chạy agent.",
  "error.agent.backupModelsAtLimit":
    "Hiện không có mô hình dự phòng nào có thể tiếp quản: mỗi mô hình đều đã chạm giới hạn sử dụng hoặc vừa gặp lỗi. Các mô hình thuộc cùng một tài khoản có thể dùng chung một hạn mức. Để tiếp tục ngay, hãy thêm mô hình dự phòng từ nhà cung cấp khác hoặc tài khoản khác, hoặc đợi hạn mức được đặt lại.",
  "error.agent.backupModelsWorkspaceOnly":
    "Hiện không có mô hình dự phòng nào có thể tiếp quản: trên Windows và Linux, các mô hình dự phòng của agent này không hoạt động với chế độ Chỉ trong workspace. Để tiếp tục ngay, hãy đổi Quyền hạn thành Toàn quyền trong cài đặt agent, thêm mô hình dự phòng từ Claude hoặc ChatGPT, hoặc đợi hạn mức được đặt lại.",
  "error.agent.backupModelsProviderPaused":
    "Hiện không có mô hình dự phòng nào thay thế được: nhà cung cấp của một mô hình dự phòng không khởi động được nhiều lần liên tiếp. OpenBot đang thử khởi động lại. Khi đã khởi động, hãy gửi lại tin nhắn. Nếu không khởi động được, hãy làm mới nhà cung cấp hoặc chờ hạn mức đặt lại.",
  "error.agent.backupNoteAtLimit":
    "{detail}\n\nKhông mô hình dự phòng nào tiếp quản: mô hình nào cũng đã chạm hạn mức hoặc vừa gặp lỗi. Hãy thêm một mô hình từ nhà cung cấp khác trong cài đặt agent.",
  "error.agent.backupNoteWorkspaceOnly":
    "{detail}\n\nKhông mô hình dự phòng nào tiếp quản: ở đây mô hình dự phòng không hoạt động với chế độ Chỉ trong workspace. Hãy thêm một mô hình từ Claude hoặc ChatGPT trong cài đặt agent.",
  "error.agent.backupNoteProviderPaused":
    "{detail}\n\nKhông mô hình dự phòng nào tiếp quản: nhà cung cấp của một mô hình dự phòng đã không khởi động được nhiều lần liên tiếp. OpenBot sẽ thử khởi động lại.",
  "error.agent.backupNoteStarting":
    "{detail}\n\nKhông mô hình dự phòng nào tiếp quản: nhà cung cấp của một mô hình dự phòng vẫn đang khởi động. Hãy thử lại sau giây lát.",
  "error.agent.backupNoteSignIn":
    "{detail}\n\nKhông mô hình dự phòng nào tiếp quản: bạn cần đăng nhập vào nhà cung cấp của một mô hình dự phòng. Hãy đăng nhập rồi thử lại.",
  "error.agent.backupNoteShort": "{detail}\n\nKhông có mô hình dự phòng nào sẵn sàng.",
  "error.agent.backupNoteUnavailable":
    "{detail}\n\nKhông mô hình dự phòng nào tiếp quản: hiện không có mô hình nào khả dụng. Hãy kiểm tra Mô hình dự phòng trong cài đặt agent.",
  "error.agent.taskLimitLocalOnly": "Giới hạn tác vụ chỉ có thể được đặt trên máy tính chạy agent.",
  "error.agent.localScriptsOff": "Agent này không cho phép chạy script cục bộ.",
  "error.agent.localScriptsRateLimited":
    "Script cục bộ đã gửi cho agent này {limit} yêu cầu tin nhắn hoặc tác vụ định kỳ trong giờ qua. Hãy thử lại sau.",
  "error.agent.automationOff": "Agent này không cho phép script cục bộ chạy tác vụ định kỳ của mình.",
  "error.agent.automationPayloadTooLong": "Dữ liệu gửi đi dài hơn {limit} ký tự.",
  "error.agent.automationRateLimited":
    "Script cục bộ đã chạy tác vụ định kỳ của agent này {limit} lần trong giờ qua. Hãy thử lại sau.",
  "error.agent.workspaceOnlyMacOnly":
    "Chế độ Chỉ trong workspace chỉ khả dụng cho nhà cung cấp này trên macOS. Hãy chọn Toàn quyền trong cài đặt agent.",
  "error.agent.lowMemory":
    "Máy chủ này sắp hết bộ nhớ. Tin nhắn của bạn đang chờ trong hàng đợi và sẽ bắt đầu khi có bộ nhớ trống. Nâng cấp lên gói lớn hơn sẽ giúp máy chủ có thêm bộ nhớ.",
  "error.agent.lowMemoryServer":
    "Máy chủ này sắp hết bộ nhớ. Tin nhắn của bạn đang chờ trong hàng đợi và sẽ bắt đầu khi có bộ nhớ trống.",
  "error.agent.lowMemoryComputer":
    "Máy tính này sắp hết bộ nhớ. Tin nhắn của bạn chờ trong hàng đợi và sẽ bắt đầu khi có bộ nhớ trống. Hãy đóng các ứng dụng không dùng để giải phóng bộ nhớ.",
  "error.agent.workspaceOnlyToolMissing":
    "Chế độ Chỉ trong workspace cần {tool}, nhưng OpenBot không tìm thấy. Hãy cài đặt công cụ đó hoặc chọn Toàn quyền trong cài đặt agent.",
  "error.agent.codexSandboxUnavailable":
    "Chế độ Chỉ trong workspace cần sandbox của Codex, nhưng Codex không thể khởi chạy sandbox trên máy tính này nên các lệnh của agent bị lỗi. Hãy chọn Hỏi trước hoặc Toàn quyền trong cài đặt agent.",
  "error.agent.codexSandboxFolderRefused":
    'Chế độ Chỉ trong workspace không dùng được thư mục "{folder}": Windows không cho Codex bảo vệ thư mục này. OpenBot đã bỏ thư mục đó ra, vì vậy hãy gửi lại tin nhắn. Để agent thay đổi được tệp ở đó, hãy chọn Hỏi trước hoặc Toàn quyền trong cài đặt agent.',
  "error.agent.codexSandboxFoldersFailed":
    "Chế độ Chỉ trong workspace không chuẩn bị được các thư mục của agent này nên lệnh của agent bị lỗi. Trong cài đặt agent, hãy gỡ các thư mục không nằm trên ổ đĩa của máy tính này, hoặc chọn Hỏi trước hay Toàn quyền.",
  "error.agent.codexSandboxLinkRefused":
    "Chế độ Chỉ trong workspace không thể dùng một trong các thư mục của agent này vì đường dẫn đi qua một liên kết mà agent Chỉ trong workspace có thể thay đổi. Hãy gỡ liên kết đó, hoặc chọn Hỏi trước hay Toàn quyền trong cài đặt agent.",
  "error.agent.claudeSandboxUnavailable":
    "Chế độ Chỉ trong workspace cần sandbox của Claude, nhưng Claude không thể khởi chạy sandbox trên máy tính này: {reason}. Hãy chọn Toàn quyền hoặc nhà cung cấp khác trong cài đặt agent.",
  "error.agent.claudeNoSandbox":
    "Claude không thể dùng sandbox trên máy tính này nên chế độ Chỉ trong workspace không hoạt động. Hãy chọn Toàn quyền hoặc nhà cung cấp khác trong cài đặt agent.",
  "error.agent.claudeSandboxBlocked":
    "Chế độ Chỉ trong workspace cần sandbox của Claude, nhưng Claude không thể khởi chạy sandbox trên máy tính này nên các lệnh của agent bị lỗi. Hãy chọn Toàn quyền hoặc nhà cung cấp khác trong cài đặt agent.",
  "error.agent.claudeSandboxConnectionBlocked":
    "Một lệnh không kết nối được tới máy tính khác. Ở chế độ Chỉ trong workspace, sandbox của Claude không cho lệnh kết nối trực tiếp tới máy tính khác, ví dụ bằng ssh hoặc tới cơ sở dữ liệu. Để cho phép, hãy chọn Toàn quyền hoặc nhà cung cấp khác trong cài đặt agent.",
  "error.agent.claudeModelRestricted": "Tổ chức của bạn không cho phép {requested}, nên Claude dùng {effective}.",
  "error.agent.claudeSkillsBlocked":
    "Cài đặt Claude của tổ chức bạn không cho agent này dùng kỹ năng trên máy tính này. Agent vẫn có thể chat và dùng các công cụ khác.",
  "error.agent.screenCaptureOff":
    "Chụp màn hình đang tắt đối với agent này. Người dùng có thể bật Điều khiển máy tính trong cài đặt agent.",
  "error.agent.screenCaptureUnavailable": "Chụp màn hình không khả dụng trên máy tính này.",
  "error.agent.screenCaptureShared":
    "Chụp màn hình không hoạt động trong cuộc trò chuyện Slack, Discord hoặc Telegram vì người khác sẽ nhận được tệp chụp.",
  "error.agent.screenCaptureDeclined": "Người dùng không cho phép chụp màn hình lần này. Không có gì được chụp.",
  "error.agent.creditMediaDeclined": "Người dùng không cho phép lượt tạo này. Không tốn tín dụng nào.",
  "error.agent.creditMediaNotSaved": "Đã tạo tệp nhưng OpenBot không thể lưu vào đoạn chat.",
  "error.agent.cardDiskFull":
    "Thẻ không hiện vì ổ đĩa của máy tính chạy OpenBot đã đầy. Chưa có gì được thực hiện. Hãy báo người dùng giải phóng dung lượng ổ đĩa, rồi hỏi lại.",
  "error.agent.cardNotSaved": "Thẻ không hiện vì OpenBot không lưu được. Chưa có gì được thực hiện. Hãy thử lại.",
  "error.agent.mcpServerDeclined": "Người dùng không cho phép thay đổi máy chủ MCP này. Không có gì thay đổi.",
  "error.agent.mcpToolDeclined": "Người dùng không cho phép gọi công cụ MCP này. Công cụ chưa chạy.",
  "error.agent.mcpServerNotForAgent":
    "Ứng dụng {name} chưa bật cho agent này. Người dùng có thể chọn các agent được dùng ứng dụng này trong Kho tiện ích, Ứng dụng, {name}, Agent.",
  "error.agent.mcpServerNotSaved": "Máy chủ MCP không phản hồi nên chưa được lưu. {error}",
  "error.agent.mcpServerKeysMove":
    "Máy chủ MCP {name} đang giữ khóa cho máy chủ hiện tại. Hãy nhờ người dùng đổi địa chỉ, lệnh, tham số hoặc phương thức truyền trong Kho tiện ích, Ứng dụng, {name}.",
  "error.agent.mcpServerHeadersNeedHttp":
    "Máy chủ MCP {name} chạy lệnh cục bộ nên không nhận header. Hãy nhờ người dùng nhập khóa trong Kho tiện ích, Ứng dụng, {name}.",
  "error.agent.mcpServerHeadersNeedPerson":
    "Chỉ người dùng của OpenBot này, trong đoạn chat với bạn, mới có thể cung cấp khóa của máy chủ MCP {name}. Hãy nhờ người dùng nhập khóa trong Kho tiện ích, Ứng dụng, {name}.",
  "error.agent.mcpServerBuiltIn":
    "{name} là thành phần tích hợp sẵn của OpenBot nên các công cụ MCP không thể kiểm tra, bật, tắt hoặc gỡ bỏ nó. Người dùng điều khiển tính năng này trên máy tính chạy OpenBot: kết nối GitHub trong Kho tiện ích, Ứng dụng, GitHub và Điều khiển máy tính trong Cài đặt, Điều khiển máy tính.",
  "error.agent.mcpServerUnknown": "Không có máy chủ MCP nào tên {name}. Hãy gọi list_mcp_servers để xem danh sách tên.",
  "error.agent.screenCaptureWindowMissing":
    "Cửa sổ đó hiện không mở. Hãy gọi list_capture_sources để lấy ID các cửa sổ hiện tại.",
  "error.agent.screenCaptureDisplayMissing":
    "Màn hình đó hiện không được kết nối. Hãy gọi list_capture_sources để lấy ID các màn hình hiện tại.",
  "error.agent.screenCaptureRegionOutside":
    "Vùng chọn không nằm trọn trong một màn hình. Hãy dùng tọa độ màn hình nằm trong phạm vi của một màn hình từ list_capture_sources.",
  "error.agent.screenCapturePermissionMissing":
    "OpenBot chưa có quyền Ghi màn hình. Hãy nhờ người dùng mở System Settings > Privacy & Security > Screen & System Audio Recording, bật OpenBot, sau đó thoát và mở lại OpenBot.",
  "error.agent.screenCaptureListPermission":
    "OpenBot chưa có quyền Ghi màn hình nên không thể liệt kê các cửa sổ. Để chụp một màn hình, hãy gọi capture_screen với target là screen. Người dùng chấp thuận lượt chụp trước, sau đó macOS mới hỏi cấp quyền.",
  "error.agent.screenCaptureEmptyWindows":
    "Windows trả về ảnh trống. Hãy nhờ người dùng mở khóa máy tính và đóng nội dung được bảo vệ. Chính sách của tổ chức cũng có thể chặn chụp màn hình.",
  "error.agent.screenCaptureFailed": "Chụp màn hình thất bại. Hãy thử lại.",
  "error.agent.screenCaptureDenied":
    "Máy tính của bạn không cho OpenBot chụp màn hình. Hãy cho phép chụp màn hình cho OpenBot trong cài đặt quyền riêng tư của máy, rồi thử lại.",
  "error.agent.screenCaptureMonitorUnknown":
    "OpenBot không xác định được hệ thống đã chụp màn hình nào. Thay vào đó, hãy đính kèm ảnh chụp màn hình vào đoạn chat.",
  "error.agent.terminalNoAgent": "Thư mục của agent này không nằm trên máy tính này.",
  "error.agent.terminalFailed": "Không thể khởi động terminal.",
  "error.agent.retryUnavailable": "Hiện không thể thử lại lượt này.",
  "error.agent.retryModelUnavailable": "Mô hình này hiện không khả dụng cho agent này.",
  "error.agent.memorySourceAccount": "Trước tiên hãy đăng nhập ứng dụng bộ nhớ cho agent này.",
} as const satisfies PartialTranslation<typeof source>;
