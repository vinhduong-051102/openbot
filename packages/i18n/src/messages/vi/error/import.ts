import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/import";

export const messages = {
  "error.import.sessionAccount": "Kiểm tra tài khoản cho {name}",
  "error.import.sessionEffort": "{name}: máy này không có mức suy luận {effort} nên dùng mức mặc định.",
  "error.import.sessionExcluded": "Số tệp riêng tư đã loại trừ là {count}",
  "error.import.sessionFileLeftOut": "Để lại trên máy đã lưu phiên này vì có thể chứa mật khẩu hoặc khóa: {name}",
  "error.import.sessionFileRefused": "Không đồng bộ vì phiên không chứa được tệp nén: {name}",
  "error.import.sessionFolderLeftOut": "Không đồng bộ theo lựa chọn của bạn trên máy đã lưu phiên này: {name}",
  "error.import.sessionMoreLeftOut": "Số mục khác để lại trên máy đã lưu phiên này là {count}",
  "error.import.sessionFilesStay":
    "Một số tệp không nằm trong dữ liệu đồng bộ. OpenBot không thay đổi các tệp đó. Chúng vẫn ở trên máy này tại {path}",
  "error.import.sessionFileMissing":
    "Không tìm thấy tệp đính kèm {name}. Hãy xóa tệp khỏi cuộc trò chuyện hoặc khôi phục tệp.",
  "error.import.sessionSecretFound": "Mục này có thể chứa mật khẩu hoặc khóa nên chưa gửi dữ liệu nào: {name}",
  "error.import.sessionOverLimit":
    "Phiên có dung lượng {size}, giới hạn là {limit}. Hãy tắt đồng bộ một thư mục lớn. Lớn nhất: {items}",
  "error.import.sessionFoldersDamaged":
    "Không đọc được danh sách thư mục không đồng bộ nên chưa gửi dữ liệu nào. Hãy sửa hoặc xóa {name} trong thư mục dữ liệu của OpenBot.",
  "error.import.sessionFoldersFailed": "Không đọc được các thư mục của phiên này. Hãy thử lại.",
  "error.import.sessionMasked":
    "Số mục có chữ bị che trong bản lưu là {count}. OpenBot thay phần giống mật khẩu hoặc khóa bằng [redacted]. Bản lưu không có chữ gốc, nên hãy giữ vùng dữ liệu gốc nếu còn cần.",
  "error.import.sessionMaskedBefore":
    "Bản lưu này tiếp nối một bản đã có chữ bị che. Chữ gốc chỉ còn ở vùng dữ liệu đã viết ra nó, nên hãy giữ vùng đó nếu còn cần.",
  "error.import.sessionConflict":
    "Có thể có thay đổi chưa gửi. Để tránh xung đột, OpenBot giữ riêng vùng dữ liệu hiện tại. Hãy kiểm tra cài đặt chung của máy chủ trước khi khôi phục.",
  "error.import.sessionSignIn": "Đăng nhập lại {name}",
  "error.import.sessionTimezoneKept":
    "Giữ múi giờ chưa gửi của máy này là {local}, không đổi thành {remote} theo bản lưu.",
  "error.import.sessionSettingKept": "Giữ cài đặt chưa gửi của máy này: {detail}",
  "error.import.sessionSettingNotApplied":
    "Cài đặt chưa được áp dụng đúng theo bản lưu nên lần nhập này không được nhận: {detail}",
  "error.import.sessionSettingsCopy": "Trước khi nhập, OpenBot lưu bản sao cài đặt hiện tại của máy này tại {path}",
  "error.import.sessionIdentityKept": "Giữ tên và biểu trưng riêng của máy này.",
  "error.import.sessionSetting.timezone": "Múi giờ",
  "error.import.sessionSetting.personality": "Phong cách trả lời",
  "error.import.sessionSetting.sharedInstructions": "Hướng dẫn chung",
  "error.import.sessionSetting.busyMessageMode": "Tin nhắn khi agent đang làm việc",
  "error.import.sessionSetting.agentDefaults": "Mặc định của agent",
  "error.import.sessionSetting.memoryLimit": "Giới hạn ghi nhớ",
  "error.import.sessionSetting.skillLimit": "Giới hạn kỹ năng",
  "error.import.sessionSetting.memoryReview": "Rà soát ghi nhớ",
  "error.import.sessionSetting.skillLearning": "Học kỹ năng",
  "error.import.sessionSetting.promptCacheTtl": "Bộ nhớ đệm câu lệnh",
  "error.import.sessionSetting.ownerNotificationLevel": "Thông báo của chủ máy chủ",
  "error.import.sessionSetting.browsingMemory": "Ghi nhớ duyệt web",
  "error.import.sessionSetting.claudeUserSetup": "Thiết lập Claude của người dùng",
  "error.import.sessionSetting.cacheExpiryCompaction": "Rút gọn trước khi bộ nhớ đệm hết hạn",
  "error.import.sessionSetting.backgroundCompaction": "Rút gọn trong nền",
  "error.import.sessionSetting.appStudio": "App Studio",
  "error.import.sessionSetting.promptSuggestions": "Gợi ý câu lệnh",
  "error.import.sessionSetting.mediaApprovalCredits": "Tín dụng cần duyệt cho ảnh và video",
  "error.import.sessionSetting.claudeCompactWindow": "Kích thước ngữ cảnh Claude",
  "error.import.sessionSetting.contextCompactionSizes": "Kích thước ngữ cảnh",
  "error.import.sessionSetting.machineAlerts": "Cảnh báo máy tính",
  "error.import.sessionSetting.modelVisibility": "Mô hình bị ẩn",
  "error.import.sessionSetting.turnLimits": "Giới hạn công việc",
  "error.import.sessionSetting.googleAppsUsage": "Giới hạn tín dụng ứng dụng Google",
  "error.import.sessionSetting.memberNotifications": "Thông báo của thành viên",

  "error.import.manifestNotJson": "{manifest} không phải là JSON hợp lệ.",
  "error.import.notAgentExport": "{manifest} không phải là bản xuất agent của OpenBot.",
  "error.import.newerExportSkill": "Bản xuất này được tạo bằng kỹ năng xuất mới hơn. Hãy cập nhật OpenBot rồi thử lại.",
  "error.import.noAgents": "Bản xuất không chứa agent nào.",
  "error.import.tooManyAgents": "Bản xuất chứa nhiều hơn {limit} agent.",
  "error.import.tooManyChannels": "Bản xuất chứa nhiều hơn {limit} kênh.",
  "error.import.channelSkipped": "{name}: bỏ qua kênh vì không có agent nào của kênh nằm trong bản xuất.",
  "error.import.membersLeftOut": "{name}: các thành viên không phải là agent trong bản xuất này đã bị lược bỏ.",
  "error.import.leadNotMember": "{name}: trưởng nhóm không phải là thành viên nên kênh không có trưởng nhóm.",
  "error.import.routineLimit": "{name}: chỉ nhập {limit} tác vụ định kỳ đầu tiên.",
  "error.import.routineInvalid":
    '{name}: bỏ qua tác vụ định kỳ "{routine}" vì tên, nội dung hoặc lịch chạy không hợp lệ.',
  "error.import.memoriesSkipped": { other: "{name}: bỏ qua {count} ghi nhớ vì trống hoặc dài hơn {limit} ký tự." },
  "error.import.memoryLimit": "{name}: chỉ nhập {limit} ghi nhớ đầu tiên.",
  "error.import.memoryInclusionReset":
    "{name}: OpenBot không khôi phục được những ghi nhớ dùng trong mọi đoạn chat, nên đã chọn lại.",
  "error.import.manifestMissing": "Bản xuất phải chứa {manifest}.",
  "error.import.skillFolderMissing": "{name}: thư mục kỹ năng {skill} không có SKILL.md.",
  "error.import.avatarSkipped": "{name}: bỏ qua ảnh đại diện vì không phải tệp PNG, JPEG hoặc WebP dưới 512 KB.",
  "error.import.exportClosed": "Bản xuất không còn mở. Hãy chọn lại.",
  "error.import.agentNotInExport": "Lựa chọn có nêu một agent không nằm trong bản xuất.",
  "error.import.channelNotInExport": "Lựa chọn có nêu một kênh không nằm trong bản xuất.",
  "error.import.serverAgentLimit": "Một máy chủ chỉ có thể có tối đa {limit} agent.",
  "error.import.exportChanged": "Bản xuất đã thay đổi sau khi kiểm tra. Hãy chọn lại.",
  "error.import.noMembersImported": "Không có agent nào của mục này được nhập.",
  "error.import.leadNotImported": "{name}: trưởng nhóm không được nhập nên kênh không có trưởng nhóm.",
  "error.import.routineSkipped": '{name}: bỏ qua tác vụ định kỳ "{routine}". {reason}',
  "error.import.fileRenamed": "{name}: {file} đã tồn tại nên bản sao này được lưu thành {saved}.",
  "error.import.fileSkipped": "{name}: bỏ qua tệp {file}. {reason}",
  "error.import.chooseZip": "Hãy chọn tệp .zip.",
  "error.import.unsafeFile": "Bản xuất chứa tệp không an toàn: {name}",
  "error.import.tooManyFiles": "Bản xuất chỉ được có tối đa {limit} tệp.",
  "error.import.diskSpace":
    "{name}: các tệp cần {size} GB dung lượng ổ đĩa trống trong khi chỉ còn {free} GB trống. Hãy giải phóng dung lượng rồi nhập lại agent.",
  "error.import.remoteExpandedTooLarge": "Bản xuất sau khi giải nén phải dưới 500 MB và không quá {limit} tệp.",
  "error.import.zipInvalid":
    "Tệp đã chọn không phải là tệp .zip hợp lệ. Nếu Grok Bot vẫn đang lưu tệp, hãy đợi rồi chọn lại.",
  "error.import.entryDamaged": "Tệp trong bản xuất bị hỏng.",
  "error.import.foldersSkipped": {
    other: "Đã bỏ qua {count} tệp trong thư mục .git và node_modules. Công cụ có thể tạo lại các tệp này.",
  },
  "error.import.fullPathsSkipped": {
    other: "Đã bỏ qua {count} tệp vì tên của chúng là đường dẫn đầy đủ trên máy tính.",
  },
  "error.import.fullPathSkillsSkipped": {
    other: "{name}: đã bỏ qua {count} kỹ năng vì tên thư mục của chúng là đường dẫn đầy đủ trên máy tính.",
  },
  "error.import.onlyFullPaths":
    "Mọi tên tệp trong bản xuất đều là đường dẫn đầy đủ trên máy tính nên không nhập được gì. Hãy tạo lại bản xuất bằng agent xuất của OpenBot.",
  "error.import.transferChannelThreadsLeftOut": "Các luồng của {name} không được chuyển. Đoạn chat chính thì có.",
  "error.import.transferFoldersLeftOut":
    "Các thư mục như node_modules, .venv và .git không nằm trong tệp không gian làm việc.",
  "error.import.empty": "Bản xuất trống.",
  "error.import.remoteZipTooLarge": "Để nhập vào máy chủ đã tham gia, bản xuất phải là tệp .zip dưới 100 MB.",
  "error.import.hostBusy": "Máy chủ đang đọc các bản xuất khác. Hãy thử lại sau vài phút.",
  "error.import.uploadDiskSpace":
    "Bản xuất cần {size} GB dung lượng ổ đĩa trống trên máy chủ trong khi chỉ còn {free} GB trống. Hãy giải phóng dung lượng trên máy chủ rồi chọn lại bản xuất.",
  "error.import.remoteZipTooLargeOldHost":
    "Máy chủ này chỉ chấp nhận bản xuất tối đa 100 MB. Hãy cập nhật OpenBot trên máy chủ để nhập bản xuất lớn hơn.",
  "error.import.skillKept":
    '{name}: máy chủ đã có kỹ năng "{skill}" nên agent sẽ dùng kỹ năng đó. Hãy nhờ quản trị viên cập nhật nếu cần.',
  "error.import.skillRenamed":
    '{name}: tên kỹ năng "{skill}" quá giống với tên một kỹ năng khác nên được lưu thành "{renamed}".',
  "error.import.hermesNoProfiles":
    "Thư mục này không có hồ sơ Hermes nào. Hãy chọn thư mục Hermes có chứa config.yaml hoặc SOUL.md.",
  "error.import.hermesClosed": "Các hồ sơ Hermes không còn mở. Hãy đọc lại.",
  "error.import.hermesProfileMissing": "Lựa chọn có nêu một hồ sơ Hermes chưa được đọc.",
  "error.import.hermesSoulLong":
    "{name}: SOUL.md dài hơn {limit} ký tự nên chỉ dẫn chỉ giữ lại phần đầu. Toàn bộ tệp nằm tại imported/hermes/SOUL.md.",
  "error.import.hermesSkillSkipped": '{name}: bỏ qua kỹ năng "{skill}". {reason}',
  "error.import.hermesSkillCodeAdded": "Kỹ năng này có mã chưa xuất hiện lúc đọc hồ sơ. Hãy đọc lại hồ sơ để cho phép.",
  "error.import.hermesLinkNotSaved":
    "{name}: OpenBot không lưu được agent nào được tạo từ hồ sơ này nên lần nhập sau sẽ thêm thành agent mới.",
  "error.import.transferRemoteTooLarge":
    "Tệp chuyển dữ liệu cho máy chủ đã tham gia phải dưới 100 MB. Hãy tắt tệp không gian làm việc hoặc xuất ít agent hơn.",
  "error.import.transferNotFile": "Tệp này không phải là tệp chuyển dữ liệu của OpenBot.",
  "error.import.transferNewer": "Tệp này được tạo bởi phiên bản OpenBot mới hơn. Hãy cập nhật OpenBot rồi thử lại.",
  "error.import.transferEmpty": "Tệp không chứa agent hay cài đặt nào.",
  "error.import.transferTooLarge":
    "Tệp chuyển dữ liệu phải dưới 2 GB và 50.000 tệp. Hãy tắt tệp không gian làm việc hoặc xuất ít agent hơn.",
  "error.import.transferOverLimit":
    "Tệp chuyển dữ liệu phải dưới 64 GB và 500.000 tệp. Hãy tắt tệp không gian làm việc hoặc xuất ít agent hơn.",
  "error.import.transferHostUpdate":
    "Máy chủ này chỉ nhận tệp chuyển dữ liệu dưới 2 GB và 50.000 tệp. Hãy cập nhật máy chủ để gửi tệp lớn hơn.",
  "error.import.transferAgentInvalid": "Agent {number} trong tệp không hợp lệ nên đã bị bỏ qua.",
  "error.import.transferSettingsInvalid": "Cài đặt ứng dụng trong tệp không hợp lệ nên không được nhập.",
  "error.import.transferModelMissing":
    '{name}: mô hình "{model}" hiện chưa khả dụng tại đây nên agent dùng mô hình mặc định. Hãy chọn lại mô hình khi nhà cung cấp sẵn sàng.',
  "error.import.transferModelWaits":
    '{name}: agent giữ nguyên mô hình "{model}". Hãy kết nối {provider} để dùng agent.',
  "error.import.transferAgentSettingSkipped": "{name}: một cài đặt của agent chưa được áp dụng. {reason}",
  "error.import.transferChannelInstructionsCut":
    "{name}: tệp chỉ giữ {limit} ký tự đầu của chỉ dẫn kênh vì kênh mới chỉ cho phép tối đa {limit} ký tự.",
  "error.import.transferSettingSkipped": "{name} không được nhập. {reason}",
  "error.import.transferRoutineModelMissing":
    '{name}: mô hình "{model}" của tác vụ định kỳ "{routine}" chưa có ở đây, nên tác vụ dùng mô hình của agent.',
  "error.import.transferRunsSkipped": "{name}: lịch sử chạy của tác vụ định kỳ “{routine}” không được nhập.",
  "error.import.transferSharedSkillsSkipped": "Không thể đọc các kỹ năng dùng chung nên chúng không có trong tệp.",
  "error.import.transferThreadModelMissing":
    '{name}: mô hình "{model}" của luồng "{thread}" chưa có ở đây, nên luồng dùng mô hình của agent.',
  "error.import.transferSharedSkillsNotAdded": "Không thể thêm các kỹ năng dùng chung trong tệp vào máy chủ này.",
  "error.import.transferMemberPreferencesSkipped": { other: "Không thể lưu tùy chọn của {count} thành viên." },
  "error.import.transferSharedSkillExists":
    "Đã có một kỹ năng dùng chung trùng tên này kèm các tệp khác trên máy chủ này.",
  "error.import.transferServerPreferencesUnsaved": {
    other: "Không lưu được {count} tùy chọn máy chủ trong tệp vào máy chủ này.",
  },
  "error.import.transferServerPreferencesSkipped": {
    other: "{count} tùy chọn máy chủ trong tệp không hợp lệ tại đây nên không được nhập.",
  },
  "error.import.transferRoutineFlowSkipped": "Quá trình nhập đã bỏ qua một luồng tác vụ định kỳ. {reason}",
  "error.import.transferCustomAgentCommand":
    '{name}: không nhập các agent tùy chỉnh vì chúng chạy lệnh hệ thống. Hãy kiểm tra lệnh "{command}" và thêm lại agent trong Cài đặt.',
  "error.import.transferOlderSkillLimit": "Phiên bản OpenBot cũ hơn chỉ nhập {limit} kỹ năng đầu tiên của mỗi agent.",
  "error.import.transferSkillLimit":
    "{name}: tệp chỉ giữ {limit} trên tổng số {total} kỹ năng đầu tiên vì mỗi agent chỉ có tối đa {limit} kỹ năng.",
  "error.import.transferFilesGone": { other: "{count} tệp đã bị xóa trong lúc xuất nên không có trong tệp." },
  "error.import.transferFileBusy":
    "Một chương trình khác đang dùng “{item}” nên không đọc được để xuất. Hãy đóng chương trình đó rồi thử lại.",
  "error.import.transferFileNoAccess": "OpenBot không có quyền đọc “{item}”. Hãy đổi quyền rồi thử lại.",
  "error.import.transferFilePathLong":
    "Đường dẫn của “{item}” quá dài nên không đọc được để xuất. Hãy di chuyển hoặc đổi tên để đường dẫn ngắn hơn, rồi thử lại.",
  "error.import.transferFileUnreadable":
    "Không đọc được “{item}” để xuất. Hãy đóng các chương trình đang dùng mục này, hoặc chuyển nó ra khỏi thư mục, rồi thử lại.",
  "error.import.transferProviderKey": "{name}: hãy nhập lại khóa API trong Cài đặt.",
  "error.import.transferAgentEnv": "{name}: hãy nhập lại giá trị của {names} trong Cài đặt.",
  "error.import.transferMcpValues":
    "{name}: máy chủ MCP được thêm ở trạng thái tắt. Hãy kiểm tra lệnh, nhập lại các giá trị cùng địa chỉ đầy đủ rồi bật trong Kho tiện ích, mục Ứng dụng.",
  "error.import.transferMcpSignIn":
    "{name}: ứng dụng được thêm ở trạng thái tắt. Hãy kết nối lại rồi bật trong Kho tiện ích, mục Ứng dụng.",
  "error.import.transferValuesCleared":
    "{name}: các giá trị có thể chứa bí mật đã bị xóa khỏi đối số hoặc địa chỉ. Hãy nhập lại trong Cài đặt.",
  "error.import.transferSharedKept": {
    other: "{count} tệp trong thư mục Dùng chung đã có sẵn tại đây nên được giữ nguyên.",
  },
  "error.import.transferPartSkipped":
    "Một số phần của tệp không thể nhập được. Các phần còn lại đã có trên máy chủ này nên đừng nhập lại tệp.",
  "error.import.transferChannelInvalid": "Kênh {number} trong tệp không hợp lệ nên đã bị bỏ qua.",
  "error.import.transferChannelLimit": "Tệp chỉ giữ {limit} kênh đầu tiên.",
  "error.import.transferWorkflowInvalid": "Một quy trình trong tệp không hợp lệ nên đã bị bỏ qua.",
  "error.import.transferRoutineWebhook":
    "{name}: tác vụ định kỳ “{routine}” có địa chỉ webhook mới. Hãy mở tác vụ, tạo mã bí mật mới rồi cung cấp cả hai cho bên gửi.",
  "error.import.transferWorkflowWebhook":
    "{name}: quy trình cần địa chỉ webhook mới. Hãy mở quy trình, tạo lại địa chỉ rồi cung cấp cho bên gửi.",
  "error.import.transferWorkflowConnection":
    "{name}: hãy chọn lại kết nối Slack, Discord hoặc Telegram của quy trình sau khi bạn kết nối tại đây.",
  "error.import.transferWorkflowNewer":
    "{name}: một số bước cần phiên bản OpenBot mới hơn. Chúng được giữ dưới dạng ghi chú khóa.",
  "error.import.transferWorkflowNewerSettings":
    "{name}: một số cài đặt cần phiên bản OpenBot mới hơn. Hãy mở quy trình và kiểm tra các bước.",
  "error.import.transferWorkflowPaused":
    "Các quy trình đã nhập đang tạm dừng. Hãy kiểm tra từng quy trình rồi tiếp tục chạy.",
  "error.import.transferHistorySkipped": "{name}: lịch sử trò chuyện trong tệp không hợp lệ nên không được nhập.",
  "error.import.transferChatsSkipped": { other: "{name}: {count} đoạn chat không được nhập." },
  "error.import.transferLocalScripts":
    "{name}: tùy chọn “Tập lệnh cục bộ” trước đó được bật cho agent này. Hãy bật lại trong cài đặt của agent nếu bạn tin cậy tệp này.",
  "error.import.transferAgentNewChats":
    "{name}: tùy chọn “Agent tự mở đoạn chat mới” trước đó được bật cho agent này. Hãy bật lại trong cài đặt của agent nếu bạn tin cậy tệp này.",
  "error.import.transferAlwaysAllow":
    "{name}: trước đó bạn luôn cho phép agent này trên máy tính kia. Tại đây agent sẽ hỏi trước cho đến khi bạn cấp quyền lại.",
  "error.import.transferFolders": {
    other:
      "{name}: agent đã dùng {count} thư mục ngoài không gian làm việc. Hãy thêm lại trong cài đặt của agent, mục Thư mục.",
  },
  "error.import.transferPartsClosed": "Quá trình chuyển dữ liệu với máy chủ đã dừng. Hãy thử lại.",
  "error.import.transferPartInvalid": "Một phần của tệp chuyển dữ liệu chưa được truyền đúng cách. Hãy thử lại.",
  "error.import.transferStalled": "Việc tải lên đã dừng vì máy chủ không trả lời. Hãy kiểm tra kết nối rồi thử lại.",
  "error.import.transferStepFailed": "Máy chủ này chưa lưu được mục đó.",
  "error.import.transferNoSpace": "Máy chủ không đủ dung lượng ổ đĩa trống cho tệp chuyển dữ liệu này.",
  "error.import.transferDiskFull":
    "Máy chủ không đủ dung lượng ổ đĩa trống cho tệp chuyển. Hãy giải phóng dung lượng trên máy chủ rồi thử lại.",
  "error.import.transferQuotaReached":
    "Máy chủ đã chạm giới hạn lưu trữ nên không lưu được tệp chuyển. Hãy giải phóng dung lượng trên máy chủ rồi thử lại.",
  "error.import.transferStillPreparing":
    "Máy chủ vẫn đang chuẩn bị tệp. Hãy đợi vài phút rồi thử lại với cùng các lựa chọn.",
} as const satisfies PartialTranslation<typeof source>;
