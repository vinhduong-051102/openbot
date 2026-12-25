import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/marketplace";

export const messages = {
  "marketplace.category.coding": "Lập trình",
  "marketplace.category.design": "Thiết kế",
  "marketplace.category.dataAnalytics": "Dữ liệu & Phân tích",
  "marketplace.category.documents": "Tài liệu",
  "marketplace.category.productivity": "Năng suất",
  "marketplace.category.research": "Nghiên cứu",
  "marketplace.category.automation": "Tự động hóa",
  "marketplace.category.other": "Khác",
  "marketplace.loadFailed": "Không thể tải Kho tiện ích.",
  "marketplace.loading.skills": "Đang tải kỹ năng",
  "marketplace.loading.agents": "Đang tải agent",
  "marketplace.noMatch.skills": "Không có kỹ năng nào khớp tìm kiếm này.",
  "marketplace.noMatch.agents": "Không có agent nào khớp tìm kiếm này.",
  "marketplace.loadMore": "Tải thêm",
  "marketplace.version": "Phiên bản {version}",

  "marketplace.title": "Kho tiện ích",
  "marketplace.kinds": "Loại nội dung trong Kho tiện ích",
  "marketplace.tab.agents": "Agent",
  "marketplace.tab.skills": "Kỹ năng",
  "marketplace.description.apps": "Kết nối các công cụ và dịch vụ mà agent của bạn làm việc cùng.",
  "marketplace.description.agents": "Các agent dựng sẵn với hướng dẫn và kỹ năng riêng.",
  "marketplace.description.skills": "Các hướng dẫn dạy cho agent thực hiện một tác vụ hoặc dùng một công cụ.",

  "marketplace.plugins.missing": "Plugin này không có trong danh mục OpenBot.",

  "marketplace.agents.loadingDetail": "Đang tải chi tiết agent…",
  "marketplace.agents.skills": "Kỹ năng",
  "marketplace.agents.routines": "Tác vụ lặp",
  "marketplace.agents.routineInactive": "Tạm tắt",
  "marketplace.agents.by": "bởi {name}",
  "marketplace.agents.routineCount": { other: "{count} tác vụ định kỳ" },
  "marketplace.agents.yours": "Agent của bạn",
  "marketplace.agents.all": "Tất cả agent",
  "marketplace.agents.missing": "Agent này không có trong Kho tiện ích.",
  "marketplace.agents.trust.reviewed": "Do một người dùng OpenBot khác tạo. OpenBot đã xét duyệt trước khi phát hành.",
  "marketplace.agents.trust.reviewedBeforeAdd":
    "Do một người dùng OpenBot khác tạo. OpenBot đã xét duyệt trước khi phát hành. Agent này có thể thay mặt bạn hành động sau khi được thêm.",
  "marketplace.agents.trust.pending": "Được người tạo chia sẻ trước khi OpenBot xét duyệt.",
  "marketplace.agents.trust.pendingBeforeAdd":
    "Được người tạo chia sẻ trước khi OpenBot xét duyệt. Agent này có thể thay mặt bạn hành động sau khi được thêm.",
  "marketplace.agents.source.pending": "Chưa xét duyệt",

  "marketplace.skill.loading": "Đang tải kỹ năng",
  "marketplace.try.readFailed": "OpenBot không thể đọc các kỹ năng của agent này. Hãy thử lại.",
  "marketplace.try.enable": "Hãy bật kỹ năng này trong cài đặt agent để dùng thử.",
  "marketplace.try.repair": "Hãy sửa kỹ năng này trong cài đặt agent để dùng thử.",
  "marketplace.try.update": "Hãy cập nhật kỹ năng này để dùng thử phiên bản này.",
  "marketplace.try.composerUnavailable": "Khung nhập của agent hiện không khả dụng.",

  "marketplace.open": "Mở {name}",
  "marketplace.tab.apps": "Ứng dụng",
  "marketplace.crumbs.label": "Vị trí",
  "marketplace.search.label": "Tìm kiếm trong Kho tiện ích",
  "marketplace.search.placeholder": "Tìm kiếm",
  "marketplace.installs": { other: "{installs} lượt cài" },
  "marketplace.filter.clear": "Xóa bộ lọc",
  "marketplace.noMatch.apps": "Không có ứng dụng nào khớp tìm kiếm này.",
  "marketplace.noMatch.filters": "Không có mục nào khớp bộ lọc.",
  "marketplace.noMatch.showAgents": { other: "Hiện {count} agent" },
  "marketplace.noMatch.showApps": { other: "Hiện {count} ứng dụng" },
  "marketplace.noMatch.showSkills": { other: "Hiện {count} kỹ năng" },
  "marketplace.empty.agents": "Chưa có agent nào trong Kho tiện ích.",
  "marketplace.empty.apps": "Chưa có ứng dụng nào trong Kho tiện ích.",
  "marketplace.empty.skills": "Chưa có kỹ năng nào trong Kho tiện ích.",
  "marketplace.properties.creator": "Người tạo",
  "marketplace.properties.category": "Danh mục",
  "marketplace.properties.version": "Phiên bản",
  "marketplace.properties.updated": "Cập nhật",
  "marketplace.properties.installs": "Lượt cài",

  "marketplace.agent.add": "Thêm",
  "marketplace.agent.addNamed": "Thêm {name}",
  "marketplace.agent.addAgent": "Thêm agent",
  "marketplace.agent.added": "Đã thêm",
  "marketplace.agent.updateAvailable": "Có bản cập nhật",
  "marketplace.agent.update": "Cập nhật",
  "marketplace.agent.openChat": "Mở chat",

  "marketplace.agentUpdate.title": "Cập nhật {name}?",
  "marketplace.agentUpdate.body": {
    other: "{count} kỹ năng có thay đổi cục bộ. Chúng sẽ giữ nguyên trừ khi bạn chọn Thay thế.",
  },
  "marketplace.agentUpdate.listLabel": "Kỹ năng có thay đổi cục bộ",
  "marketplace.agentUpdate.keep": "Giữ nguyên thay đổi của bạn",
  "marketplace.agentUpdate.lost": "Thay đổi của bạn sẽ bị mất",
  "marketplace.agentUpdate.choiceLabel": "Giữ hay thay thế {name}",
  "marketplace.agentUpdate.keepOption": "Giữ",
  "marketplace.agentUpdate.replace": "Thay thế",
  "marketplace.agentUpdate.others": { other: "{count} kỹ năng khác cũng được cập nhật." },
  "marketplace.agentUpdate.confirm": "Cập nhật agent",

  "marketplace.app.connect": "Kết nối",
  "marketplace.app.reconnect": "Kết nối lại",
  "marketplace.app.connectNamed": "Kết nối {name}",
  "marketplace.app.reconnectNamed": "Kết nối lại {name}",
  "marketplace.app.addAgent": "Thêm agent",
  "marketplace.app.addAgentNamed": "Thêm agent cho {name}",
  "marketplace.app.connected": "Đã kết nối",
  "marketplace.app.attention": "Cần chú ý",
  "marketplace.app.partialTitle": "{name} chưa hoàn tất",
  "marketplace.app.partialDescription":
    "Một số ứng dụng hoặc kỹ năng của tiện ích này chưa được cài. Kết nối lại để cài đặt chúng.",
  "marketplace.app.pausedTitle": "{name} đang tắt",
  "marketplace.app.pausedDescription": "Các agent không nhận được công cụ của {name}. Kết nối lại để bật lên.",
  "marketplace.app.notConnected": "Chưa kết nối",
  "marketplace.app.paused": "Tạm dừng",
  "marketplace.app.custom": "Máy chủ MCP",
  "marketplace.app.githubTagline": "Kho mã nguồn, issue và pull request",
  "marketplace.app.onePasswordTagline": "Đăng nhập vào trang web bằng thông tin đăng nhập bạn chia sẻ",
  "marketplace.app.slackTagline": "Lượt nhắc và tin nhắn trực tiếp trên Slack",
  "marketplace.app.discordTagline": "Lượt nhắc và tin nhắn trực tiếp trên Discord",
  "marketplace.app.telegramTagline": "Nhóm và đoạn chat trực tiếp trên Telegram",
  "marketplace.app.whatsappTagline": "Đoạn chat của riêng bạn và những người bạn cho phép trên WhatsApp",
  "marketplace.app.bitwardenTagline": "Đăng nhập vào trang web bằng thông tin đăng nhập từ thư mục chia sẻ",
  "marketplace.app.protonPassTagline": "Đăng nhập vào trang web bằng thông tin đăng nhập từ kho bảo mật chia sẻ",
  "marketplace.xApp.title": "X",
  "marketplace.xApp.tagline": "Trả lời bài đăng trên X kèm @openbot_, và agent sẽ thực hiện công việc",
  "marketplace.xApp.description":
    "X thêm một agent, cũng có tên là X, vào máy chủ này. Trên X, hãy trả lời bất kỳ bài đăng nào và nhắc @openbot_ kèm yêu cầu của bạn: tóm tắt, dịch, soạn câu trả lời, lưu ghi chú hoặc đặt lời nhắc. Tiện ích mở rộng OpenBot cho Chrome đọc bài đăng và gửi tới agent X, còn X đăng câu trả lời của bạn như bình thường. Kết quả sẽ chờ sẵn trong đoạn chat X trên OpenBot. Agent X không bao giờ đăng bài, thích, theo dõi hay gửi tin nhắn trên X.",
  "marketplace.xApp.developer": "OpenBot",
  "marketplace.xApp.notSetUp": "Chưa thiết lập",
  "marketplace.xApp.setUp": "Thiết lập",
  "marketplace.xApp.howTitle": "Cách hoạt động",
  "marketplace.xApp.howReplyTitle": "Trả lời trên X.",
  "marketplace.xApp.howReply":
    "Trả lời bất kỳ bài đăng nào và nhắc @openbot_ kèm yêu cầu của bạn, ví dụ “@openbot_ tóm tắt bài này”.",
  "marketplace.xApp.howSendTitle": "Tiện ích mở rộng gửi bài đi.",
  "marketplace.xApp.howSend":
    "OpenBot cho Chrome đọc bài đăng cùng các bài phía trên rồi gửi tới agent X. X vẫn đăng câu trả lời của bạn như bình thường.",
  "marketplace.xApp.howWorkTitle": "X xử lý yêu cầu.",
  "marketplace.xApp.howWork":
    "Kết quả chờ sẵn trong đoạn chat X trên OpenBot. Không có nội dung nào từ OpenBot hiển thị trên X.",
  "marketplace.xApp.agentTitle": "Agent",
  "marketplace.xApp.agentDescription": "X trả lời từng bài đăng bạn gửi từ X trong đoạn chat riêng của nó.",
  "marketplace.xApp.extensionTitle": "Trong Chrome",
  "marketplace.xApp.extensionDescription": "X chỉ hoạt động thông qua tiện ích mở rộng OpenBot cho Chrome.",
  "marketplace.xApp.extensionName": "OpenBot cho Chrome",
  "marketplace.xApp.extensionNote":
    "Mở bảng điều khiển bên của tiện ích và đăng nhập vào máy chủ này. Tiện ích chỉ đọc bài đăng khi bạn trả lời kèm @openbot_.",
  "marketplace.xApp.getExtension": "Tải tiện ích mở rộng",
  "marketplace.xApp.stepExtension": "Tiện ích mở rộng",
  "marketplace.xApp.stepAgent": "Agent",
  "marketplace.xApp.next": "Tiếp",
  "marketplace.xApp.extensionStepTitle": "Thêm OpenBot vào Chrome",
  "marketplace.xApp.extensionStepDescription":
    "Tiện ích mở rộng đọc bài đăng trên X khi bạn trả lời kèm @openbot_ và gửi về máy chủ này.",
  "marketplace.xApp.extensionStepStore": "Mở trang OpenBot trên Chrome Web Store",
  "marketplace.xApp.extensionStepAdd": "Nhấp Thêm vào Chrome",
  "marketplace.xApp.extensionStepSignIn": "Mở bảng điều khiển bên của OpenBot và đăng nhập vào máy chủ này",
  "marketplace.xApp.agentStepTitle": "Thêm agent X",
  "marketplace.xApp.agentStepDescription":
    "X nhận các bài đăng bạn gửi từ X. OpenBot sẽ thêm agent này vào máy chủ này.",
  "marketplace.xApp.agentDoesReceive": "Nhận từng bài đăng mà bạn trả lời trên X kèm @openbot_",
  "marketplace.xApp.agentDoesWork": "Tóm tắt, dịch, soạn câu trả lời, lưu ghi chú và đặt lời nhắc",
  "marketplace.xApp.agentDoesNoPost": "Không bao giờ đăng lên X: kết quả chờ trong đoạn chat riêng",
  "marketplace.xApp.addAgent": "Thêm agent",
  "marketplace.xApp.doneTitle": "X đã sẵn sàng",
  "marketplace.xApp.doneDescription":
    "Hãy trả lời một bài đăng trên X và nhắc @openbot_. Kết quả sẽ chờ trong đoạn chat X.",
  "marketplace.app.onePasswordCategory": "Quản lý đăng nhập và thông tin xác thực",
  "marketplace.app.yourApps": "Ứng dụng của bạn",
  "marketplace.app.off": "Tắt",
  "marketplace.app.addCustom": "Thêm tùy chỉnh",
  "marketplace.app.server": "Máy chủ",
  "marketplace.app.command": "Lệnh",
  "marketplace.app.address": "Địa chỉ",
  "marketplace.app.disconnect.title": "Ngắt kết nối {name}",
  "marketplace.app.disconnect.description":
    "Gỡ {name} và các kỹ năng liên quan khỏi máy tính này. Bạn có thể kết nối lại sau.",
  "marketplace.app.disconnect.action": "Ngắt kết nối",
  "marketplace.app.remove.title": "Gỡ máy chủ",
  "marketplace.app.remove.description":
    "Các agent của bạn sẽ không thể dùng máy chủ này nữa. Cài đặt của máy chủ sẽ bị xóa.",
  "marketplace.app.remove.action": "Gỡ",
  "marketplace.app.remove.confirmTitle": "Gỡ {name}?",
  "marketplace.app.remove.keep": "Giữ",
  "marketplace.app.replace.title": "Thay thế {server}?",
  "marketplace.app.replace.description":
    "Bạn đã có một máy chủ tên là {server}, nhưng đó không phải {name}. Thay thế bằng {name}? Địa chỉ và các khóa đã lưu của máy chủ cũ sẽ bị xóa.",
  "marketplace.app.replace.action": "Thay thế",
  "marketplace.app.connection": "Kết nối",
  "marketplace.app.access.use": "Được dùng",
  "marketplace.app.access.noAgents": "Không có agent",
  "marketplace.app.access.agentsOf": "Các agent được dùng {name}",
  "marketplace.app.access.chooseAgents": "{name}: {summary}. Chọn agent",
  "marketplace.app.access.level": "Quyền truy cập của {role} vào {name}",
  "marketplace.app.setup.account": "Đăng nhập bằng tài khoản {name} của bạn trong trình duyệt.",
  "marketplace.app.setup.key": "Cần khóa API từ tài khoản {name} của bạn.",
  "marketplace.app.setup.keySaved": "Đã lưu {field} trên {host}.",
  "marketplace.app.account.removeDescription": "OpenBot sẽ xóa thông tin đăng nhập của tài khoản này trên {host}.",
  "marketplace.app.setup.desktop": "Chạy trong ứng dụng máy tính {name} tại {address}.",
  "marketplace.app.setup.desktopConnected": "Đã kết nối tới {address}.",
  "marketplace.app.setup.open": "Không cần đăng nhập hay khóa.",
  "marketplace.app.blocked.update":
    "{host} đang chạy phiên bản OpenBot cũ không thể kết nối ứng dụng. Hãy cập nhật OpenBot trên {host} hoặc nhờ chủ sở hữu máy đó cập nhật.",
  "marketplace.app.blocked.member":
    "Chỉ chủ sở hữu hoặc quản trị viên của {host} mới có thể kết nối ứng dụng tại đó. Hãy nhờ họ kết nối {name}, hoặc cập nhật OpenBot trên {host} để thành viên có thể kết nối ứng dụng.",
  "marketplace.app.blocked.mac": "{name} chỉ hoạt động trên máy Mac chạy OpenBot.",
  "marketplace.app.connectAgain": "Kết nối lại",
  "marketplace.app.automation.askOnInstall": "Yêu cầu macOS cấp quyền khi cài đặt",
  "marketplace.app.automation.title": "Quyền truy cập ứng dụng Apple",
  "marketplace.app.automation.description":
    "macOS hiển thị một hộp thoại prompt cho từng ứng dụng. Ứng dụng đang đóng sẽ mở lên trong giây lát rồi thoát.",
  "marketplace.app.automation.request": "Yêu cầu quyền truy cập",
  "marketplace.app.automation.allowed": "OpenBot hiện có thể điều khiển tất cả các ứng dụng Apple.",
  "marketplace.app.automation.refused":
    "macOS chưa cấp quyền truy cập vào {apps}. Hãy cho phép OpenBot trong System Settings › Privacy & Security › Automation.",
  "marketplace.app.automation.failed": "OpenBot không thể hỏi quyền macOS cho {apps}. Hãy thử lại.",
  "marketplace.app.automation.app.calendar": "Calendar",
  "marketplace.app.automation.app.contacts": "Contacts",
  "marketplace.app.automation.app.mail": "Mail",
  "marketplace.app.automation.app.notes": "Notes",
  "marketplace.app.automation.app.reminders": "Reminders",
  "marketplace.app.automation.app.messages": "Messages",
  "marketplace.app.automation.app.safari": "Safari",
  "marketplace.app.signInTitle": "Đăng nhập lại vào {name}",
  "marketplace.app.signInDescription":
    "{name} đã từ chối thông tin đăng nhập đã lưu. Các agent của bạn không thể sử dụng cho đến khi bạn đăng nhập lại.",

  "marketplace.plugin.aave.tagline": "Dữ liệu và giao dịch Aave",
  "marketplace.plugin.aave.description":
    "Aave giúp người dùng khám phá thị trường Aave V3 và V4 trực tiếp, xem vị thế ví và quản trị DAO, mô phỏng các thao tác cho vay và chuẩn bị giao dịch phi lưu ký. Mọi giao dịch đều được trả về ở dạng chưa ký: plugin đọc thị trường và tạo lệnh gọi, còn ví vẫn thuộc quyền kiểm soát của người dùng.",
  "marketplace.plugin.aave.app":
    "Thị trường V3 và V4 trực tiếp, vị thế ví, quản trị DAO và giao dịch chuẩn bị sẵn qua một máy chủ MCP.",
  "marketplace.plugin.aave.prompt.stablecoinYield":
    "Hiện tại tôi có thể nhận lợi suất stablecoin cao nhất ở đâu trên Aave?",
  "marketplace.plugin.aave.prompt.usdcRates": "Hiện tại bên nào trả lãi USDC cao hơn trên Ethereum, Aave V3 hay V4?",
  "marketplace.plugin.aave.prompt.healthFactor":
    "Hệ số an toàn của ví 0x0a42b2f3a0d54157dbd7cc346335a4f1909fc02c là bao nhiêu và còn cách ngưỡng thanh lý bao xa?",
  "marketplace.plugin.t3Code.tagline": "Bắt đầu và theo dõi các luồng T3 Code",
  "marketplace.plugin.t3Code.description":
    "Cho phép agent bắt đầu luồng T3 Code trong dự án của bạn, chờ và đọc kết quả. T3 Code quyết định OpenBot được làm gì: Chỉ đọc, Có giám sát hoặc Toàn quyền.",
  "marketplace.plugin.t3Code.app": "Các luồng, dự án và mô hình của một môi trường T3 Code.",
  "marketplace.plugin.t3Code.prompt.launch": "Bắt đầu một luồng T3 Code trong dự án của tôi để sửa bài test đang lỗi.",
  "marketplace.plugin.t3Code.prompt.wait":
    "Chờ các luồng T3 Code của tôi hoàn thành và cho tôi biết luồng nào cần phản hồi.",
  "marketplace.plugin.t3Code.prompt.list": "Những luồng T3 Code nào đang chạy?",
  "marketplace.t3Code.steps": "Các bước",
  "marketplace.t3Code.step.where": "Chạy ở đâu",
  "marketplace.t3Code.step.signIn": "Đăng nhập",
  "marketplace.t3Code.step.agents": "Agent",
  "marketplace.t3Code.where.title": "T3 Code chạy ở đâu?",
  "marketplace.t3Code.where.description": "OpenBot kết nối với máy chủ MCP của T3 Code đó.",
  "marketplace.t3Code.where.choice": "Nơi chạy T3 Code",
  "marketplace.t3Code.where.here": "Máy tính này",
  "marketplace.t3Code.where.server": "Máy chủ {name}",
  "marketplace.t3Code.where.found": "Đã tìm thấy",
  "marketplace.t3Code.where.looking": "Đang tìm",
  "marketplace.t3Code.where.notRunning": "Chưa chạy",
  "marketplace.t3Code.where.foundHint": "{address} · phiên bản {version}",
  "marketplace.t3Code.where.notRunningHint": "Mở T3 Code trên máy tính này để dùng ở đây.",
  "marketplace.t3Code.where.notRunningServerHint": "Khởi động T3 Code trên {name} để dùng ở đó.",
  "marketplace.t3Code.where.other": "Máy tính khác",
  "marketplace.t3Code.where.otherHint": "Dùng URL MCP của máy đó trong T3 Code › Settings › Sharing & access.",
  "marketplace.t3Code.where.address": "URL MCP",
  "marketplace.t3Code.where.invalid": "Dán URL MCP mà T3 Code hiển thị.",
  "marketplace.t3Code.where.notSecure":
    "Đăng nhập cần địa chỉ https. Bật T3 Connect trong T3 Code và dùng URL MCP của nó.",
  "marketplace.t3Code.agents.title": "Chọn các agent dùng T3 Code",
  "marketplace.t3Code.agents.description": "Chỉ các agent này mới có công cụ T3 Code. Bạn có thể đổi sau ở trang này.",
  "marketplace.t3Code.agents.label": "Các agent có thể dùng T3 Code",
  "marketplace.plugin.canva.tagline": "Thiết kế, tài nguyên và xuất bản",
  "marketplace.plugin.canva.description":
    "Canva cho phép người dùng tạo và chỉnh sửa thiết kế bằng lời nói, tìm kiếm thư viện thiết kế cá nhân, tải lên và sắp xếp tài nguyên, xuất đúng định dạng kênh cần dùng và để lại nhận xét ngay tại nơi làm việc. Mỗi người dùng đăng nhập vào tài khoản Canva riêng và agent có thể thực hiện những gì tài khoản đó được phép.",
  "marketplace.plugin.canva.app":
    "Tạo và sửa thiết kế, tìm kiếm thư viện, quản lý tài nguyên và thương hiệu, xuất tệp và nhận xét qua một máy chủ MCP.",
  "marketplace.plugin.canva.prompt.recentDesign": "Cho tôi xem thiết kế Canva tôi vừa chỉnh sửa gần nhất.",
  "marketplace.plugin.canva.prompt.socialResize":
    "Đổi kích thước áp phích ra mắt của tôi cho Instagram và xuất cả hai sang PNG.",
  "marketplace.plugin.canva.prompt.deckFromNotes":
    "Chuyển ghi chú phát hành này thành bài thuyết trình Canva gồm sáu trang.",
  "marketplace.plugin.linear.tagline": "Quản lý issue và phân loại dự án",
  "marketplace.plugin.linear.description":
    "Linear cho phép agent liệt kê các issue được giao, phân loại backlog, cập nhật trạng thái và soạn issue mới trong không gian làm việc của tài khoản đã đăng nhập. Mỗi người dùng đăng nhập vào tài khoản Linear riêng qua trình duyệt.",
  "marketplace.plugin.linear.app":
    "Tìm kiếm issue, phân loại, cập nhật trạng thái và tạo issue qua máy chủ MCP của Linear với đăng nhập trình duyệt.",
  "marketplace.plugin.linear.prompt.myWeek": "Tuần này tôi được giao những việc gì?",
  "marketplace.plugin.linear.prompt.backlog":
    "Phân loại backlog: mục nào bị tồn đọng lâu, bị chặn hoặc chưa có người phụ trách?",
  "marketplace.plugin.linear.prompt.newIssue":
    "Tạo một issue cho lỗi sập trong hàng đợi đồng bộ kèm các bước tái hiện.",
  "marketplace.plugin.notion.tagline": "Tài liệu và cơ sở tri thức",
  "marketplace.plugin.notion.description":
    "Notion cho phép agent đọc và ghi trang, tìm kiếm trong không gian làm việc, đồng thời lưu biên bản cuộc họp và tài liệu đặc tả ngay nơi nhóm đang làm việc. Mỗi người dùng đăng nhập vào tài khoản Notion riêng qua trình duyệt.",
  "marketplace.plugin.notion.app":
    "Tìm kiếm, đọc, ghi trang và điều hướng không gian làm việc qua máy chủ MCP của Notion với đăng nhập trình duyệt.",
  "marketplace.plugin.notion.prompt.findSpec": "Tìm tài liệu đặc tả ra mắt hiện tại và tóm tắt các câu hỏi còn bỏ ngỏ.",
  "marketplace.plugin.notion.prompt.meetingNotes":
    "Chuyển các gạch đầu dòng này thành biên bản cuộc họp có cấu trúc trong không gian nhóm của tôi.",
  "marketplace.plugin.notion.prompt.updateDoc":
    "Cập nhật tài liệu hướng dẫn nhập môn với danh sách kiểm tra phát hành mới.",
  "marketplace.plugin.cobrain.tagline": "Bộ nhớ dùng chung cho các agent AI",
  "marketplace.plugin.cobrain.description":
    "Cobrain là bộ nhớ Markdown mà mọi AI bạn kết nối đều có thể đọc và ghi. Agent tải ngữ cảnh của khách hàng hoặc dự án trước khi làm việc, tìm kiếm ghi chú và quyết định trước đây, rồi lưu lại những gì học được để luồng tiếp theo bắt đầu ngay từ nơi luồng trước kết thúc. Mỗi người dùng đăng nhập vào tài khoản Cobrain riêng.",
  "marketplace.plugin.cobrain.app": "Đọc, tìm kiếm và ghi chú trong bộ nhớ Cobrain của bạn qua một máy chủ MCP.",
  "marketplace.plugin.cobrain.prompt.startSession":
    "Tải ngữ cảnh Cobrain của tôi cho dự án này trước khi chúng ta bắt đầu.",
  "marketplace.plugin.cobrain.prompt.searchDecision":
    "Tìm trong ghi chú Cobrain xem chúng ta đã quyết định gì về mức giá.",
  "marketplace.plugin.cobrain.prompt.saveNote":
    "Lưu ghi chú vào Cobrain về những gì chúng ta đã làm hôm nay và những việc còn lại.",
  "marketplace.plugin.honcho.tagline": "Bộ nhớ xuyên suốt các công cụ AI",
  "marketplace.plugin.honcho.description":
    "Honcho của Plastic Labs mang lại cho agent bộ nhớ dài hạn về bạn mà các công cụ AI khác bạn kết nối có thể dùng chung. Agent lưu lại những gì học được và Honcho suy luận trên đó để xây dựng mô hình về sở thích, mục tiêu cùng phong cách làm việc của bạn. Agent sẽ hỏi Honcho trước khi bắt đầu. Các agent OpenBot cũng giữ bộ nhớ riêng; còn Honcho là bộ nhớ đi theo bạn sang các công cụ khác. Tin nhắn mà agent lưu sẽ được gửi vào tài khoản Honcho của bạn.",
  "marketplace.plugin.honcho.app":
    "Lưu và truy vấn bộ nhớ dài hạn trong các không gian làm việc Honcho qua một máy chủ MCP.",
  "marketplace.plugin.honcho.prompt.recall":
    "Hỏi Honcho xem nó biết gì về phong cách làm việc của tôi trước khi bắt đầu.",
  "marketplace.plugin.honcho.prompt.save": "Lưu các quyết định từ luồng này vào Honcho.",
  "marketplace.plugin.honcho.prompt.preferences": "Honcho nói gì về văn phong của tôi? Hãy áp dụng cho bản nháp này.",
  "marketplace.plugin.honcho.hint.apiKey": "Tạo khóa tại app.honcho.dev.",
  "marketplace.plugin.hindsight.tagline": "Bộ nhớ học hỏi theo thời gian",
  "marketplace.plugin.hindsight.description":
    "Hindsight của Vectorize cung cấp cho agent bộ nhớ dài hạn trên Hindsight Cloud. Agent lưu giữ sự kiện và thông tin, truy xuất theo ý nghĩa, thời gian và thực thể, đồng thời suy ngẫm để hình thành mô hình tư duy. Ký ức được lưu trong các ngân hàng bộ nhớ, và agent có thể tạo ngân hàng riêng cho từng dự án hoặc từng người. Các agent OpenBot cũng giữ bộ nhớ riêng; còn Hindsight là bộ nhớ mà các công cụ AI khác bạn kết nối có thể dùng chung. Những gì agent lưu giữ sẽ được chuyển vào tài khoản Hindsight Cloud của bạn.",
  "marketplace.plugin.hindsight.app":
    "Lưu giữ, truy xuất và suy ngẫm trên bộ nhớ trong các ngân hàng Hindsight Cloud qua một máy chủ MCP.",
  "marketplace.plugin.hindsight.prompt.recall":
    "Truy xuất từ Hindsight những gì chúng ta biết về dự án này trước khi bắt đầu.",
  "marketplace.plugin.hindsight.prompt.retain":
    "Lưu giữ các quyết định và câu hỏi còn bỏ ngỏ từ luồng này vào Hindsight.",
  "marketplace.plugin.hindsight.prompt.reflect":
    "Phân tích ký ức Hindsight của tôi: bạn thấy quy luật nào trong công việc tháng vừa qua của tôi?",
  "marketplace.plugin.hindsight.hint.apiKey": "Tạo khóa trên trang Connect của Hindsight Cloud.",
  "marketplace.plugin.figma.tagline": "Thiết kế và nguyên mẫu",
  "marketplace.plugin.figma.description":
    "Figma cho phép agent đọc tệp thiết kế, kiểm tra thành phần, kiểu dáng và biến, đồng thời bàn giao thông số kỹ thuật cho kỹ sư. Tiện ích kết nối tới máy chủ MCP trong ứng dụng Figma trên máy tính này. Hiện tại máy chủ chỉ hỗ trợ đọc thiết kế; tính năng ghi đang được phát triển.",
  "marketplace.plugin.figma.app":
    "Ngữ cảnh thiết kế, siêu dữ liệu, biến và ảnh chụp màn hình qua máy chủ MCP trong ứng dụng Figma trên máy tính. Hiện chỉ hỗ trợ đọc.",
  "marketplace.plugin.figma.prompt.handoff": "Bàn giao tệp thanh toán: liệt kê các màn hình, thành phần và kiểu dáng.",
  "marketplace.plugin.figma.prompt.audit": "Kiểm tra tệp này để tìm các khoảng cách và cách dùng màu chưa nhất quán.",
  "marketplace.plugin.figma.prompt.assets": "Trích xuất bộ biểu tượng tiếp thị ở tỷ lệ 2x cho gói ứng dụng.",
  "marketplace.plugin.paper.tagline": "Dùng Paper Desktop",
  "marketplace.plugin.paper.description":
    "Paper cho phép agent đọc và ghi tệp thiết kế đang mở trong Paper Desktop: kiểm tra artboard, vùng chọn, kiểu đã tính toán, JSX và token, cũng như tạo hoặc sửa khung, văn bản và kiểu dáng. Hãy cài đặt Paper Desktop, mở ứng dụng một lần và mở sẵn một tệp trước khi bắt đầu. OpenBot sẽ khởi chạy Paper CLI do Paper Desktop cài đặt. Paper không cần khóa. Các công cụ ghi sẽ thay đổi tệp đang mở, vì vậy hãy xem kỹ từng thao tác ghi trước khi phê duyệt.",
  "marketplace.plugin.paper.app":
    "Đọc và ghi tệp Paper Desktop đang mở qua máy chủ MCP cục bộ do Paper CLI chuyển tiếp. Cần mở sẵn tệp trong Paper Desktop.",
  "marketplace.plugin.paper.prompt.implement":
    "Triển khai khung Paper đang chọn vào kho mã này theo đúng quy ước mã nguồn của chúng ta.",
  "marketplace.plugin.paper.prompt.codeToDesign":
    "Sử dụng các kiểu dáng trong kho mã này để thiết kế trang cài đặt trong Paper.",
  "marketplace.plugin.paper.prompt.tokens":
    "Liệt kê các design token trong tệp Paper đang mở và đối chiếu với giao diện của chúng ta.",
  "marketplace.plugin.paperCloud.tagline": "Không cần Paper Desktop",
  "marketplace.plugin.paperCloud.description":
    "Paper cho phép agent đọc và ghi các tệp thiết kế Paper của bạn: xem bảng vẽ, vùng chọn, kiểu đã tính, JSX và token, cũng như tạo hoặc thay đổi khung, văn bản và kiểu dáng. Hãy đăng nhập bằng tài khoản Paper. OpenBot kết nối tới máy chủ MCP từ xa của Paper nên bạn không cần Paper Desktop, kể cả khi agent chạy trên máy chủ. Paper gọi máy chủ này là bản truy cập sớm. Công cụ ghi sẽ thay đổi tệp của bạn, vì vậy hãy xem kỹ từng lần ghi trước khi duyệt.",
  "marketplace.plugin.paperCloud.app":
    "Đọc và ghi các tệp Paper của bạn qua máy chủ MCP từ xa của Paper. Mỗi người dùng đăng nhập bằng tài khoản Paper riêng.",
  "marketplace.plugin.paperCloud.prompt.tokens":
    "Liệt kê các token thiết kế trong tệp Paper của tôi và so sánh với giao diện của chúng tôi.",
  "marketplace.plugin.higgsfield.tagline": "Hình ảnh, video và âm thanh AI",
  "marketplace.plugin.higgsfield.description":
    "Higgsfield cho phép agent tạo hình ảnh, video, nhân vật và âm thanh bằng các mô hình Higgsfield như Seedance, Kling, Veo và MiniMax Hailuo, kiểm tra số dư tín dụng và duyệt Thư viện tài nguyên. Kết quả được lưu vào mục Assets trên Higgsfield của người dùng. Mỗi người dùng đăng nhập vào tài khoản Higgsfield riêng qua trình duyệt. Mỗi lần tạo sẽ dùng tín dụng của tài khoản đó theo mức phí tiêu chuẩn, kể cả với gói không giới hạn.",
  "marketplace.plugin.higgsfield.app":
    "Tạo hình ảnh, video và âm thanh, nhân vật, quản lý tín dụng và tài nguyên qua máy chủ MCP của Higgsfield với đăng nhập trình duyệt.",
  "marketplace.plugin.higgsfield.prompt.credits": "Tôi còn bao nhiêu tín dụng Higgsfield?",
  "marketplace.plugin.higgsfield.prompt.productShot":
    "Tạo ảnh sản phẩm bằng Higgsfield chụp chiếc cốc gốm trên bàn gỗ.",
  "marketplace.plugin.higgsfield.prompt.clip": "Tạo video Higgsfield dài 5 giây quay cảnh sóng biển lúc hoàng hôn.",
  "marketplace.plugin.sunra.tagline": "Hình ảnh, video, âm thanh và 3D bằng AI",
  "marketplace.plugin.sunra.description":
    "Sunra cho phép agent tạo hình ảnh, video, âm thanh và mô hình 3D với các mô hình như GPT Image, Nano Banana, Seedream, FLUX, Seedance, Kling và Veo, kiểm tra số dư tín dụng và đọc kết quả. Kết quả được lưu vào một dự án trong tài khoản Sunra của người dùng. Mỗi người dùng đăng nhập vào tài khoản Sunra riêng qua trình duyệt. Sunra sẽ báo giá chi phí từng lần tạo trước và chỉ trừ tín dụng của tài khoản sau khi được xác nhận.",
  "marketplace.plugin.sunra.app":
    "Tạo hình ảnh, video, âm thanh và 3D, quản lý tín dụng và kết quả qua máy chủ MCP của Sunra với đăng nhập trình duyệt.",
  "marketplace.plugin.sunra.prompt.balance": "Tôi còn bao nhiêu tín dụng Sunra?",
  "marketplace.plugin.sunra.prompt.poster": "Tạo áp phích bằng Sunra vẽ cảnh chợ đêm dưới mưa theo khổ dọc.",
  "marketplace.plugin.sunra.prompt.clip":
    "Tạo video Sunra dài 5 giây quay chiếc thuyền giấy trên sông. Hãy báo chi phí cho tôi trước.",
  "marketplace.plugin.elevenlabs.tagline": "Giọng đọc, giọng nói và agent thoại",
  "marketplace.plugin.elevenlabs.description":
    "ElevenLabs cho phép agent chuyển văn bản thành giọng nói, làm việc với các giọng đọc, cũng như tạo, thử nghiệm và xem lại các agent thoại ElevenLabs cùng cuộc trò chuyện của chúng. Âm thanh tạo ra được trả về dưới dạng liên kết tải xuống ngắn hạn. Mỗi người dùng đăng nhập vào tài khoản ElevenLabs riêng qua trình duyệt và mỗi lần tạo sẽ dùng tín dụng của tài khoản đó.",
  "marketplace.plugin.elevenlabs.app":
    "Chuyển văn bản thành giọng nói, quản lý giọng đọc và agent thoại qua máy chủ MCP của ElevenLabs với đăng nhập trình duyệt.",
  "marketplace.plugin.elevenlabs.prompt.speech":
    "Đọc to đoạn văn này bằng giọng ElevenLabs trầm tĩnh và gửi tệp âm thanh cho tôi.",
  "marketplace.plugin.elevenlabs.prompt.agents":
    "Liệt kê các agent thoại ElevenLabs của tôi và giọng nói mà mỗi agent sử dụng.",
  "marketplace.plugin.elevenlabs.prompt.conversations":
    "Tóm tắt mười cuộc trò chuyện gần nhất của agent thoại hỗ trợ khách hàng của tôi.",
  "marketplace.plugin.appleApps.tagline": "Mail, Calendar và nhiều ứng dụng khác trên máy Mac",
  "marketplace.plugin.appleApps.description":
    "Ứng dụng Apple cho phép agent sử dụng Mail, Calendar, Contacts, Reminders, Notes, Messages và Safari trên máy Mac này. Tiện ích chỉ hoạt động trên macOS. OpenBot khởi chạy mcp-icloud, một máy chủ cộng đồng không do Apple hay OpenBot phát triển. Máy chủ điều khiển ứng dụng thông qua AppleScript ngay trên máy tính này mà không cần tài khoản hay khóa. Khi cài đặt, OpenBot có thể hỏi quyền macOS để truy cập tất cả các ứng dụng này cùng lúc, với một hộp thoại prompt cho mỗi ứng dụng. Nếu bạn bỏ qua, macOS sẽ hỏi trong lần đầu tiên agent dùng ứng dụng. Để thay đổi sau này, hãy mở System Settings › Privacy & Security › Automation. Agent có thể gửi email và iMessages, cũng như sửa hoặc xóa sự kiện, liên hệ và lời nhắc, vì vậy hãy xem kỹ từng thao tác ghi trước khi phê duyệt. Nội dung công cụ đọc được, chẳng hạn văn bản email, sẽ được gửi tới nhà cung cấp mô hình của agent.",
  "marketplace.plugin.appleApps.app":
    "Mail, Calendar, Contacts, Reminders, Notes, Messages và Safari qua máy chủ cục bộ mcp-icloud. Cần macOS và quyền Automation.",
  "marketplace.plugin.appleApps.prompt.unread": "Tóm tắt các email chưa đọc hôm nay trong Apple Mail của tôi.",
  "marketplace.plugin.appleApps.prompt.today": "Lịch Apple Calendar của tôi hôm nay và ngày mai có gì?",
  "marketplace.plugin.appleApps.prompt.schedule":
    "Tìm email mới nhất về cuộc họp dự án và thêm cuộc họp đó vào lịch của tôi.",
  "marketplace.plugin.sentry.tagline": "Lỗi và phân loại sự cố sập ứng dụng",
  "marketplace.plugin.sentry.description":
    "Sentry cho phép agent tìm kiếm lỗi gần đây, kiểm tra stack trace cùng các bản phát hành bị ảnh hưởng và tóm tắt những gì gặp sự cố sau khi triển khai. Mỗi người dùng đăng nhập vào tài khoản Sentry riêng qua trình duyệt.",
  "marketplace.plugin.sentry.app":
    "Tìm kiếm lỗi, kiểm tra sự cố và theo dõi sức khỏe bản phát hành qua máy chủ MCP của Sentry với đăng nhập trình duyệt.",
  "marketplace.plugin.sentry.prompt.newErrors": "Có những lỗi mới nào xuất hiện kể từ đợt triển khai hôm qua?",
  "marketplace.plugin.sentry.prompt.topCrash":
    "Giải thích lỗi sập phổ biến nhất trong dự án di động và nguyên nhân khả dĩ.",
  "marketplace.plugin.sentry.prompt.releaseHealth":
    "Độ ổn định của bản phát hành hiện tại so với bản trước như thế nào?",
  "marketplace.plugin.gitlab.tagline": "Issue, merge request và pipeline",
  "marketplace.plugin.gitlab.description":
    "GitLab cho phép agent tìm kiếm dự án, đọc và tạo issue, xem xét và cập nhật merge request, đọc tệp và commit trong kho mã, cũng như kiểm tra CI pipeline và job trên GitLab.com. Mỗi người dùng đăng nhập vào tài khoản GitLab riêng qua trình duyệt. Agent có cùng quyền hạn như người dùng: có thể đẩy commit, sửa issue và merge request, cũng như gộp chúng. Với GitLab tự lưu trữ, hãy thêm máy chủ MCP bằng địa chỉ GitLab của bạn nối thêm /api/v4/mcp trong phần cài đặt máy chủ MCP rồi đăng nhập tại đó.",
  "marketplace.plugin.gitlab.app":
    "Dự án, issue, merge request, kho mã và CI pipeline qua máy chủ MCP của GitLab với đăng nhập trình duyệt.",
  "marketplace.plugin.gitlab.prompt.reviewQueue": "Những merge request nào đang chờ tôi duyệt?",
  "marketplace.plugin.gitlab.prompt.failedPipeline": "Vì sao pipeline gần nhất trên nhánh mặc định bị thất bại?",
  "marketplace.plugin.gitlab.prompt.newIssue":
    "Tạo một issue cho lỗi sập trong hàng đợi đồng bộ kèm các bước tái hiện.",
  "marketplace.plugin.vercel.tagline": "Triển khai, nhật ký build và dự án",
  "marketplace.plugin.vercel.description":
    "Vercel cho phép agent liệt kê dự án và các đợt triển khai gần đây, đọc nhật ký build và runtime, cũng như tìm nguyên nhân khiến bản build thất bại. Mỗi người dùng đăng nhập vào tài khoản Vercel riêng qua trình duyệt và chọn các nhóm mà agent được phép sử dụng. Trong các nhóm đó, agent có cùng quyền hạn như tài khoản người dùng. Chúng cũng có thể thay đổi biến môi trường, tên miền, bản ghi DNS, đợt triển khai và mua tên miền.",
  "marketplace.plugin.vercel.app":
    "Dự án, đợt triển khai, nhật ký build và nhật ký runtime qua máy chủ MCP của Vercel với đăng nhập trình duyệt.",
  "marketplace.plugin.vercel.prompt.failedBuild": "Vì sao đợt triển khai production gần nhất bị thất bại?",
  "marketplace.plugin.vercel.prompt.recentDeployments": "Liệt kê các đợt triển khai hôm nay và trạng thái của chúng.",
  "marketplace.plugin.vercel.prompt.runtimeErrors": "Những đường dẫn nào gặp lỗi runtime trong giờ qua?",
  "marketplace.plugin.cloudflare.tagline": "Workers, DNS, lưu trữ và nhật ký",
  "marketplace.plugin.cloudflare.description":
    "Cloudflare cho phép agent liệt kê và quản lý Workers, bản ghi DNS, R2, D1 và KV thông qua Cloudflare API, truy vấn nhật ký Workers và tìm kiếm tài liệu Cloudflare. Mỗi người dùng đăng nhập vào tài khoản Cloudflare riêng qua trình duyệt. Trên trang cấp quyền của Cloudflare, hãy chọn Read only: mức mặc định Minimal không cho phép agent xem Workers, nhật ký hoặc bản ghi DNS. Nếu có quyền ghi, agent có thể triển khai và xóa Workers, sửa bản ghi DNS cũng như thay đổi các cài đặt tài khoản khác.",
  "marketplace.plugin.cloudflare.app":
    "Workers, DNS, lưu trữ và nhật ký qua máy chủ API MCP của Cloudflare với đăng nhập trình duyệt.",
  "marketplace.plugin.cloudflare.prompt.workers":
    "Những Workers nào đang được triển khai trong tài khoản Cloudflare của tôi?",
  "marketplace.plugin.cloudflare.prompt.errors": "Những Cloudflare Workers nào đã ghi nhận lỗi trong giờ qua?",
  "marketplace.plugin.cloudflare.prompt.dns":
    "Liệt kê các bản ghi DNS của từng zone trong tài khoản Cloudflare của tôi.",
  "marketplace.plugin.supabase.tagline": "Cơ sở dữ liệu, nhật ký và edge function",
  "marketplace.plugin.supabase.description":
    "Supabase cho phép agent liệt kê dự án, chạy SQL, đọc lược đồ bảng và nhật ký, kiểm tra cố vấn bảo mật và hiệu năng, quản lý edge function và nhánh, cũng như tìm kiếm tài liệu Supabase. Mỗi người dùng đăng nhập vào tài khoản Supabase riêng qua trình duyệt và chọn một tổ chức. Agent có toàn quyền truy cập: có thể chạy SQL làm thay đổi hoặc xóa dữ liệu, áp dụng migration, triển khai edge function và tạo hoặc tạm dừng dự án.",
  "marketplace.plugin.supabase.app":
    "Cơ sở dữ liệu, nhật ký và edge function qua máy chủ MCP của Supabase với đăng nhập trình duyệt.",
  "marketplace.plugin.supabase.prompt.projects": "Có những dự án nào trong tổ chức Supabase của tôi?",
  "marketplace.plugin.supabase.prompt.tables": "Liệt kê các bảng và cột trong cơ sở dữ liệu Supabase của tôi.",
  "marketplace.plugin.supabase.prompt.errors": "Dự án Supabase của tôi đã ghi nhận những lỗi nào trong giờ qua?",
  "marketplace.plugin.context7.tagline": "Tài liệu thư viện cập nhật mới nhất",
  "marketplace.plugin.context7.description":
    "Context7 truy xuất tài liệu và tham chiếu API mới nhất của các thư viện và framework, giúp câu trả lời khớp đúng phiên bản mà dự án đang thực sự chạy. Không cần tài khoản hay khóa.",
  "marketplace.plugin.context7.app":
    "Tra cứu tài liệu thư viện mới nhất qua máy chủ MCP Context7 mà không cần đăng nhập.",
  "marketplace.plugin.context7.prompt.apiCheck": "API hiện tại cho danh sách ảo hóa trong framework này là gì?",
  "marketplace.plugin.context7.prompt.migrate": "Có gì thay đổi giữa bản v2 và v3 của bộ định tuyến này?",
  "marketplace.plugin.context7.prompt.example": "Cho xem ví dụ mới nhất về tải tệp lên có xác thực.",
  "marketplace.plugin.stripe.tagline": "Tra cứu thanh toán và hóa đơn",
  "marketplace.plugin.stripe.description":
    "Stripe cho phép agent tra cứu khoản thanh toán, khách hàng và hóa đơn, cũng như tạo nháp liên kết thanh toán trong tài khoản mà người dùng đăng nhập có quyền truy cập. Mỗi người dùng đăng nhập vào tài khoản Stripe riêng qua trình duyệt.",
  "marketplace.plugin.stripe.app":
    "Tra cứu thanh toán, khách hàng và hóa đơn qua máy chủ MCP của Stripe với đăng nhập trình duyệt.",
  "marketplace.plugin.stripe.prompt.payment": "Tra cứu khoản thanh toán này và giải thích vì sao giao dịch thất bại.",
  "marketplace.plugin.stripe.prompt.customer": "Tóm tắt các hóa đơn và số dư còn nợ của khách hàng này.",
  "marketplace.plugin.stripe.prompt.link": "Tạo nháp liên kết thanh toán cho gói Pro với mức 49 mỗi tháng.",
  "marketplace.plugin.revenuecat.tagline": "Gói thuê bao, sản phẩm và paywall",
  "marketplace.plugin.revenuecat.description":
    "RevenueCat cho phép agent đọc và thay đổi thiết lập thuê bao trong ứng dụng của bạn: ứng dụng, sản phẩm, quyền lợi, gói chào bán, gói sản phẩm, paywall và thử nghiệm. Agent cũng có thể tra cứu khách hàng cùng giao dịch mua của họ, và đọc biểu đồ, chỉ số. Khóa API bí mật của RevenueCat được truyền vào một header Authorization và chỉ truy cập một dự án. Với khóa chỉ đọc, agent chỉ có thể xem dữ liệu. Với khóa ghi, agent có thể gửi sản phẩm lên App Store để xét duyệt, cấp quyền lợi cho khách hàng và xóa gói sản phẩm, quy tắc nhắm mục tiêu cũng như webhook.",
  "marketplace.plugin.revenuecat.app":
    "Sản phẩm, quyền lợi, gói chào bán, paywall và chỉ số qua máy chủ MCP của RevenueCat với khóa API bí mật.",
  "marketplace.plugin.revenuecat.prompt.offerings":
    "Dự án RevenueCat của tôi có những gói chào bán và gói sản phẩm nào?",
  "marketplace.plugin.revenuecat.prompt.revenue":
    "Doanh thu và lượng thuê bao đang hoạt động trên RevenueCat của tôi thay đổi thế nào trong tháng này?",
  "marketplace.plugin.revenuecat.prompt.customer":
    "Khách hàng RevenueCat này đang có những quyền lợi nào và khi nào hết hạn?",
  "marketplace.plugin.revenuecat.hint.apiKey":
    "Trong bảng điều khiển RevenueCat, mở mục API keys trong dự án của bạn và tạo một khóa API bí mật. Khóa chỉ đọc là đủ để xem dữ liệu.",
  "marketplace.plugin.posthog.tagline": "Phân tích sản phẩm và cờ tính năng",
  "marketplace.plugin.posthog.description":
    "PostHog cho phép agent truy vấn sự kiện và phễu chuyển đổi, kiểm tra cờ tính năng và tóm tắt những thay đổi sau một đợt phát hành. Khóa API cá nhân từ phần cài đặt dự án được truyền vào một header Authorization.",
  "marketplace.plugin.posthog.app":
    "Truy cập sự kiện, phễu và cờ tính năng qua máy chủ MCP của PostHog với khóa API cá nhân.",
  "marketplace.plugin.posthog.prompt.funnel": "Phễu đăng ký trong 14 ngày qua diễn biến như thế nào?",
  "marketplace.plugin.posthog.prompt.flag": "Những cờ tính năng nào đang bật cho người dùng này?",
  "marketplace.plugin.posthog.prompt.release": "Tỷ lệ kích hoạt có thay đổi sau bản phát hành tuần trước không?",
  "marketplace.plugin.airtable.tagline": "Cơ sở dữ liệu và bản ghi",
  "marketplace.plugin.airtable.description":
    "Airtable cho phép agent liệt kê các base, đọc và cập nhật bản ghi, cũng như tóm tắt nội dung bảng. Khóa API từ trang tài khoản được truyền cho máy chủ cục bộ dưới dạng một biến môi trường.",
  "marketplace.plugin.airtable.app": "Liệt kê base và truy cập bản ghi qua máy chủ MCP cục bộ với khóa API Airtable.",
  "marketplace.plugin.airtable.prompt.bases": "Tôi có quyền truy cập vào những base nào?",
  "marketplace.plugin.airtable.prompt.records": "Tóm tắt bảng theo dõi ra mắt sản phẩm.",
  "marketplace.plugin.airtable.prompt.update": "Đánh dấu các tính năng đã phát hành là hoàn thành trong base lộ trình.",
  "marketplace.plugin.firecrawl.tagline": "Trích xuất và tìm kiếm web",
  "marketplace.plugin.firecrawl.description":
    "Firecrawl cho phép agent thu thập nội dung trang, trích xuất dữ liệu có cấu trúc và tìm kiếm trên web qua một API duy nhất. Khóa API từ bảng điều khiển Firecrawl được truyền cho máy chủ cục bộ dưới dạng một biến môi trường.",
  "marketplace.plugin.firecrawl.app":
    "Thu thập trang, trích xuất dữ liệu và tìm kiếm web qua máy chủ MCP cục bộ với khóa API Firecrawl.",
  "marketplace.plugin.firecrawl.prompt.scrape": "Trích xuất bảng giá từ trang này dưới dạng dữ liệu có cấu trúc.",
  "marketplace.plugin.firecrawl.prompt.research": "Nghiên cứu bảng giá của đối thủ và trích dẫn từng trang nguồn.",
  "marketplace.plugin.firecrawl.prompt.monitor": "Trang nhật ký thay đổi của chúng ta có gì mới trong tháng này?",
  "marketplace.plugin.braveSearch.tagline": "Tìm kiếm web riêng tư",
  "marketplace.plugin.braveSearch.description":
    "Brave Search cho phép agent tìm kiếm trên web và kết quả địa phương mà không bị theo dõi. Khóa API từ bảng điều khiển Brave Search API được truyền cho máy chủ cục bộ dưới dạng một biến môi trường.",
  "marketplace.plugin.braveSearch.app": "Tìm kiếm web và địa phương qua máy chủ MCP cục bộ với khóa API Brave.",
  "marketplace.plugin.braveSearch.prompt.search": "Giới đánh giá đang nhận xét gì về phiên bản framework này?",
  "marketplace.plugin.braveSearch.prompt.news": "Tìm các thông báo hôm nay trong mảng sản phẩm này.",
  "marketplace.plugin.braveSearch.prompt.compare": "So sánh hai nhà cung cấp này kèm theo nguồn trích dẫn.",
  "marketplace.plugin.obsidian.tagline": "Ghi chú trong kho lưu trữ của bạn",
  "marketplace.plugin.obsidian.description":
    "Obsidian cho phép agent tìm kiếm, đọc và ghi các ghi chú trong kho của bạn để dùng kho đó làm bộ nhớ. Máy chủ cục bộ kết nối với plugin Local REST API trong ứng dụng Obsidian trên máy tính này. Khóa API của plugin được truyền cho máy chủ cục bộ dưới dạng một biến môi trường. Hãy giữ Obsidian mở trong khi agent sử dụng.",
  "marketplace.plugin.obsidian.app":
    "Tìm kiếm, đọc và sửa ghi chú qua máy chủ MCP cục bộ với khóa của plugin Local REST API.",
  "marketplace.plugin.obsidian.prompt.recall": "Ghi chú của tôi nói gì về các quyết định trong dự án này?",
  "marketplace.plugin.obsidian.prompt.save": "Lưu quyết định này thành một ghi chú mới trong kho của tôi.",
  "marketplace.plugin.obsidian.prompt.log": "Thêm bản tóm tắt công việc hôm nay vào ghi chú Nhật ký công việc của tôi.",
  "marketplace.plugin.obsidian.hint.apiKey":
    'Trong Obsidian, mở Settings > Community plugins > Browse, rồi cài và bật "Local REST API with MCP" của Adam Coddington. Sao chép khóa API trong phần cài đặt của plugin.',
  "marketplace.plugin.resend.tagline": "Email giao dịch",
  "marketplace.plugin.resend.description":
    "Resend cho phép agent gửi email giao dịch và kiểm tra trạng thái gửi qua một API duy nhất. Khóa API từ bảng điều khiển Resend được truyền cho máy chủ cục bộ dưới dạng một biến môi trường.",
  "marketplace.plugin.resend.app": "Gửi email và kiểm tra trạng thái gửi qua máy chủ MCP cục bộ với khóa API Resend.",
  "marketplace.plugin.resend.prompt.send": "Gửi bản nháp thông báo ra mắt tới danh sách người dùng beta.",
  "marketplace.plugin.resend.prompt.status": "Email hóa đơn đã gửi tới khách hàng chưa?",
  "marketplace.plugin.resend.prompt.template": "Soạn nháp email đặt lại mật khẩu cho luồng mới.",
  "marketplace.plugin.omnisend.tagline": "Tiếp thị qua email và SMS",
  "marketplace.plugin.omnisend.description":
    "Omnisend cho phép agent đọc báo cáo chiến dịch và biểu mẫu, tìm liên hệ và phân khúc, cũng như tạo và chỉnh sửa chiến dịch, tự động hóa, mẫu email, biểu mẫu và sản phẩm. Mỗi người dùng kết nối bằng khóa API từ tài khoản Omnisend riêng. Agent có thể thực hiện mọi thao tác mà khóa cho phép, bao gồm cả gửi chiến dịch và xóa dữ liệu.",
  "marketplace.plugin.omnisend.app":
    "Chiến dịch, tự động hóa, liên hệ, phân khúc, biểu mẫu và báo cáo qua máy chủ MCP của Omnisend với khóa API.",
  "marketplace.plugin.omnisend.prompt.lastCampaign":
    "Các chiến dịch tuần trước đạt hiệu quả thế nào so với tuần trước đó?",
  "marketplace.plugin.omnisend.prompt.segment":
    "Phân khúc VIP hiện có bao nhiêu liên hệ và biến động thế nào trong tháng này?",
  "marketplace.plugin.omnisend.prompt.draftCampaign": "Soạn nháp một chiến dịch cho bộ sưu tập mới nhưng đừng gửi đi.",
  "marketplace.plugin.postiz.tagline": "Lên lịch đăng mạng xã hội",
  "marketplace.plugin.omnisend.hint.apiKey": "Trong Omnisend, mở Store settings > API keys và tạo một khóa.",
  "marketplace.plugin.postiz.description":
    "Postiz cho phép agent liệt kê các kênh mạng xã hội của bạn, cũng như soạn nháp, lên lịch và đăng bài trên hơn 30 nền tảng như X, LinkedIn, Instagram và TikTok. Agent cũng có thể tải tệp phương tiện lên và tạo ảnh, video AI. Hãy đăng nhập vào tài khoản Postiz qua trình duyệt hoặc dán khóa API từ Settings › Developers trong Postiz. Mọi gói đám mây của Postiz đều bao gồm quyền truy cập API. Agent có thể đăng bài ngay lập tức, vì vậy hãy kiểm tra từng bài trước khi phê duyệt.",
  "marketplace.plugin.postiz.app":
    "Kênh, bản nháp, bài hẹn giờ và tệp phương tiện qua máy chủ MCP của Postiz với đăng nhập trình duyệt hoặc khóa API.",
  "marketplace.plugin.postiz.prompt.channels": "Những kênh mạng xã hội nào đang kết nối với Postiz?",
  "marketplace.plugin.postiz.prompt.week": "Những bài viết nào đã được lên lịch cho tuần sau?",
  "marketplace.plugin.postiz.prompt.draft":
    "Soạn nháp một bài đăng LinkedIn về bản phát hành mới của chúng ta nhưng đừng lên lịch.",
  "marketplace.plugin.trypost.tagline": "Lên lịch đăng mạng xã hội",
  "marketplace.plugin.trypost.description":
    "TryPost cho phép agent liệt kê các kênh đã kết nối, cũng như soạn nháp, lên lịch, đưa vào hàng đợi và đăng bài trên X, LinkedIn, Instagram, Facebook, TikTok, YouTube, Threads, Bluesky, Mastodon, Pinterest và nhiều nền tảng khác. Agent cũng có thể đọc số liệu phân tích, quản lý ý tưởng và phê duyệt, cũng như đặt khung giờ đăng. Hãy đăng nhập vào tài khoản TryPost qua trình duyệt và chọn một không gian làm việc. Agent có thể đăng bài ngay lập tức, vì vậy hãy kiểm tra từng bài trước khi phê duyệt.",
  "marketplace.plugin.trypost.app":
    "Kênh, bài đăng, hàng đợi, ý tưởng và phân tích qua máy chủ MCP của TryPost với đăng nhập trình duyệt.",
  "marketplace.plugin.trypost.prompt.week": "Những bài viết nào đã được lên lịch cho tuần này?",
  "marketplace.plugin.trypost.prompt.draft":
    "Soạn nháp một bài đăng LinkedIn về bản phát hành mới của chúng ta nhưng đừng lên lịch.",
  "marketplace.plugin.trypost.prompt.analytics": "Bài đăng nào của tôi trong tháng trước có lượt tương tác cao nhất?",
  "marketplace.plugin.composio.tagline": "Gmail, Slack, GitHub và hơn 1.000 ứng dụng khác",
  "marketplace.plugin.composio.description":
    "Composio kết nối các agent của bạn với Gmail, Slack, GitHub và hơn 1.000 ứng dụng khác qua một máy chủ MCP duy nhất. Hãy đăng nhập bằng tài khoản Composio của bạn. Khi cần dùng ứng dụng nào, agent sẽ yêu cầu bạn kết nối ứng dụng đó.",
  "marketplace.plugin.composio.app":
    "Các ứng dụng bạn kết nối trong tài khoản Composio. Agent sẽ yêu cầu bạn kết nối ứng dụng khi cần dùng.",
  "marketplace.plugin.composio.prompt.inbox":
    "Tóm tắt các email chưa đọc của tôi và soạn nháp câu trả lời cho những thư khẩn cấp.",
  "marketplace.plugin.composio.prompt.handoff": "Đăng bản tóm tắt của pull request này vào kênh nhóm của chúng ta.",
  "marketplace.plugin.composio.prompt.apps": "Bạn có thể dùng những ứng dụng và thao tác nào thông qua Composio?",
  "marketplace.plugin.composio.hint.apiKey":
    "Hãy dùng khóa Composio Connect bắt đầu bằng ck_. Bạn có thể tìm thấy khóa này trong tài khoản Composio tại Settings > Sessions & API Key. Khóa dự án bắt đầu bằng ak_ không hoạt động tại đây vì cần địa chỉ phiên riêng.",
  "marketplace.plugin.neon.tagline": "Dự án, nhánh và migration Postgres",
  "marketplace.plugin.neon.description":
    "Neon cho phép agent liệt kê dự án và nhánh, chạy SQL, đọc lược đồ bảng, thử nghiệm thay đổi lược đồ trên nhánh tạm, tìm truy vấn chậm và tra cứu tài liệu Neon. Mỗi người dùng đăng nhập vào tài khoản Neon riêng qua trình duyệt và có thể chọn quyền chỉ đọc khi cấp phép. Với toàn quyền truy cập, agent có thể chạy SQL làm thay đổi hoặc xóa dữ liệu, cũng như tạo, đặt lại hoặc xóa nhánh, cơ sở dữ liệu và dự án. Neon khuyến nghị dùng máy chủ MCP này cho phát triển và kiểm thử, không dùng cho cơ sở dữ liệu sản xuất.",
  "marketplace.plugin.neon.app":
    "Dự án, nhánh, SQL và migration Postgres qua máy chủ MCP của Neon với đăng nhập trình duyệt.",
  "marketplace.plugin.neon.prompt.projects": "Có những dự án và nhánh nào trong tài khoản Neon của tôi?",
  "marketplace.plugin.neon.prompt.slowQueries":
    "Những truy vấn nào chạy chậm nhất trên cơ sở dữ liệu Neon của tôi và vì sao?",
  "marketplace.plugin.neon.prompt.migration":
    "Thêm chỉ mục vào bảng orders trên một nhánh tạm và cho tôi xem kết quả trước khi áp dụng.",
  "marketplace.plugin.prisma.tagline": "Cơ sở dữ liệu Postgres, bản sao lưu và ứng dụng Compute",
  "marketplace.plugin.prisma.description":
    "Prisma cho phép agent liệt kê và tạo cơ sở dữ liệu Prisma Postgres, đọc lược đồ, chạy SQL, liệt kê bản sao lưu và khôi phục sang cơ sở dữ liệu mới, quản lý bucket Object Storage, đọc bản dựng cùng nhật ký Compute và tìm kiếm tài liệu Prisma. Mỗi người dùng đăng nhập vào tài khoản Prisma riêng qua trình duyệt và chọn một không gian làm việc. Agent có toàn quyền truy cập: có thể chạy SQL làm thay đổi hoặc xóa dữ liệu, cập nhật lược đồ, xóa cơ sở dữ liệu cùng bucket, và dừng, khôi phục hoặc xóa các bản triển khai Compute.",
  "marketplace.plugin.prisma.app":
    "Cơ sở dữ liệu, SQL, bản sao lưu và ứng dụng Compute qua máy chủ MCP của Prisma với đăng nhập trình duyệt.",
  "marketplace.plugin.prisma.prompt.databases": "Có những cơ sở dữ liệu nào trong không gian làm việc Prisma của tôi?",
  "marketplace.plugin.prisma.prompt.backups": "Cho tôi xem tất cả bản sao lưu hiện có của cơ sở dữ liệu.",
  "marketplace.plugin.prisma.prompt.logs": "Hiển thị nhật ký chạy của bản triển khai Compute mới nhất.",
  "marketplace.plugin.netlify.tagline": "Dự án, đợt triển khai và nhật ký yêu cầu",
  "marketplace.plugin.netlify.description":
    "Netlify cho phép agent liệt kê dự án và đợt triển khai, đọc nhật ký yêu cầu tại edge, tạo dự án và triển khai mã lên dự án có sẵn. Mỗi người dùng đăng nhập vào tài khoản Netlify riêng qua trình duyệt. Agent có cùng quyền truy cập như tài khoản người dùng: có thể thay đổi biến môi trường, biểu mẫu và quyền truy cập của khách, cài đặt hoặc gỡ tiện ích mở rộng, cũng như xóa dữ liệu biểu mẫu đã gửi và biến môi trường.",
  "marketplace.plugin.netlify.app":
    "Dự án, đợt triển khai, nhật ký yêu cầu và cài đặt trang qua máy chủ MCP của Netlify với đăng nhập trình duyệt.",
  "marketplace.plugin.netlify.prompt.latestDeploy":
    "Trạng thái triển khai mới nhất của từng dự án Netlify của tôi là gì?",
  "marketplace.plugin.netlify.prompt.errors": "Những URL nào trên trang của tôi trả về lỗi máy chủ trong ngày qua?",
  "marketplace.plugin.netlify.prompt.deploy": "Triển khai thư mục này lên dự án Netlify hiện có của tôi.",
  "marketplace.plugin.railway.tagline": "Dự án, dịch vụ và triển khai",
  "marketplace.plugin.railway.description":
    "Railway cho phép agent liệt kê dự án và dịch vụ, tạo dự án, triển khai lại dịch vụ và quản lý cờ tính năng. Agent cũng có thể giao các tác vụ nhiều bước cho Railway Agent để đọc nhật ký, tìm nguyên nhân triển khai lỗi, tạo dịch vụ và đặt biến môi trường. Mỗi người dùng đăng nhập vào tài khoản Railway riêng qua trình duyệt và chọn không gian làm việc cùng dự án mà agent được phép dùng. Agent có toàn quyền trong các dự án đó: có thể triển khai thay đổi đã chuẩn bị, xóa cờ tính năng và thay đổi dịch vụ, biến môi trường, cơ sở dữ liệu cùng cấu hình mạng thông qua Railway Agent.",
  "marketplace.plugin.railway.app":
    "Dự án, dịch vụ và triển khai qua máy chủ MCP của Railway với đăng nhập trình duyệt.",
  "marketplace.plugin.railway.prompt.projects":
    "Có những dự án và dịch vụ nào trong không gian làm việc Railway của tôi?",
  "marketplace.plugin.railway.prompt.crash": "Vì sao dịch vụ backend trên Railway của tôi bị sập khi triển khai?",
  "marketplace.plugin.railway.prompt.redeploy": "Triển khai lại dịch vụ API trong dự án Railway của tôi.",
  "marketplace.plugin.render.tagline": "Dịch vụ, đợt triển khai và nhật ký",
  "marketplace.plugin.render.description":
    "Render cho phép agent liệt kê không gian làm việc và dịch vụ, đọc nhật ký, sự kiện và chỉ số, xem lịch sử triển khai, kích hoạt triển khai và chạy SQL chỉ đọc trên Render Postgres. Khóa API của Render được truyền vào một header Authorization và truy cập mọi không gian làm việc trong tài khoản Render. Agent có thể tạo dịch vụ web, trang tĩnh, cron job, cơ sở dữ liệu Postgres và dịch vụ Key Value (có thể phát sinh chi phí), đồng thời thay thế biến môi trường của dịch vụ. Máy chủ không thể xóa tài nguyên.",
  "marketplace.plugin.render.app":
    "Dịch vụ, đợt triển khai, nhật ký và chỉ số qua máy chủ MCP của Render với khóa API.",
  "marketplace.plugin.render.prompt.services": "Có những dịch vụ nào trong không gian làm việc Render của tôi?",
  "marketplace.plugin.render.prompt.logs": "Dịch vụ web trên Render của tôi đã ghi nhận những lỗi nào trong giờ qua?",
  "marketplace.plugin.render.prompt.deploy": "Vì sao đợt triển khai gần nhất của dịch vụ Render bị thất bại?",
  "marketplace.plugin.atlassian.tagline": "Hạng mục công việc Jira và trang Confluence",
  "marketplace.plugin.atlassian.description":
    "Atlassian cho phép agent tìm kiếm và đọc hạng mục công việc Jira, trang Confluence cùng pull request Bitbucket, đồng thời tạo hoặc cập nhật hạng mục công việc, trang và bình luận. Mỗi người dùng đăng nhập vào tài khoản Atlassian riêng qua trình duyệt và phê duyệt quyền truy cập trên màn hình xác nhận. Agent có cùng quyền hạn như người dùng: có thể sửa hạng mục công việc và trang, đổi quyền truy cập trang và hợp nhất pull request. Các công cụ xóa dữ liệu Jira luôn tắt cho đến khi quản trị viên tổ chức bật lên. Mỗi lệnh gọi công cụ sẽ tiêu tốn tín dụng Rovo.",
  "marketplace.plugin.atlassian.app":
    "Jira, Confluence và Bitbucket qua máy chủ MCP của Atlassian với đăng nhập trình duyệt.",
  "marketplace.plugin.atlassian.prompt.assigned": "Những hạng mục công việc Jira đang mở nào được giao cho tôi?",
  "marketplace.plugin.atlassian.prompt.releasePage":
    "Tìm trang Confluence về quy trình phát hành của chúng ta và tóm tắt nội dung.",
  "marketplace.plugin.atlassian.prompt.newItem":
    "Tạo một hạng mục công việc Jira cho lỗi đăng nhập kèm các bước tái hiện.",
  "marketplace.plugin.todoist.tagline": "Công việc, dự án và lời nhắc",
  "marketplace.plugin.todoist.description":
    "Todoist cho phép agent tìm công việc theo ngày, nội dung, nhãn hoặc bộ lọc, thêm và dời lịch công việc, cũng như quản lý dự án, mục, nhãn, bình luận và lời nhắc. Mỗi người dùng đăng nhập vào tài khoản Todoist riêng qua trình duyệt. Agent có quyền đọc và ghi: có thể sửa, hoàn thành và xóa công việc, dự án cùng các mục khác.",
  "marketplace.plugin.todoist.app":
    "Công việc, dự án và lời nhắc qua máy chủ MCP của Todoist với đăng nhập trình duyệt.",
  "marketplace.plugin.todoist.prompt.today": "Những công việc Todoist nào đến hạn hôm nay?",
  "marketplace.plugin.todoist.prompt.capture": "Thêm các đầu việc này vào Hộp thư đến Todoist của tôi.",
  "marketplace.plugin.todoist.prompt.overdue": "Dời các công việc Todoist quá hạn của tôi sang ngày mai.",
  "marketplace.plugin.ticktick.tagline": "Công việc, danh sách, thói quen và tập trung",
  "marketplace.plugin.ticktick.description":
    "TickTick cho phép agent tìm kiếm và lọc công việc, thêm và cập nhật công việc, cũng như quản lý danh sách, mục, thư mục, thẻ và bình luận. Agent cũng có thể đọc và thay đổi thói quen cùng bản ghi phiên tập trung, và đọc sự kiện từ các lịch kết nối với TickTick. Mỗi người dùng đăng nhập vào tài khoản TickTick riêng qua trình duyệt. Agent có quyền đọc và ghi: có thể hoàn thành, di chuyển và xóa công việc, cũng như xóa thẻ và bản ghi phiên tập trung.",
  "marketplace.plugin.ticktick.app":
    "Công việc, danh sách, thói quen và bản ghi tập trung qua máy chủ MCP của TickTick với đăng nhập trình duyệt.",
  "marketplace.plugin.ticktick.prompt.today": "Những công việc TickTick nào đến hạn hôm nay?",
  "marketplace.plugin.ticktick.prompt.capture": "Thêm các đầu việc này vào Hộp thư đến TickTick của tôi.",
  "marketplace.plugin.ticktick.prompt.week": "Tuần trước tôi đã hoàn thành những công việc TickTick nào?",
  "marketplace.plugin.trello.tagline": "Bảng, danh sách và thẻ",
  "marketplace.plugin.trello.description":
    "Trello cho phép agent tìm kiếm và đọc bảng, danh sách, thẻ, danh sách kiểm tra và bình luận, tạo bảng và thẻ, di chuyển danh sách và thẻ, đánh dấu hoàn thành thẻ, cũng như thêm danh sách kiểm tra, bình luận và nhãn. Agent cũng có thể đọc và thêm thẻ trong Hộp thư đến Trello của người dùng, đồng thời đọc sự kiện Planner từ lịch Google hoặc Outlook đã kết nối. Mỗi người dùng đăng nhập vào tài khoản Trello riêng qua trình duyệt và chọn không gian làm việc trên màn hình xác nhận. Agent có cùng quyền hạn như người dùng trong các không gian làm việc đó. Agent có thể lưu trữ thẻ và danh sách nhưng máy chủ không thể xóa vĩnh viễn bất kỳ dữ liệu nào.",
  "marketplace.plugin.trello.app": "Bảng, danh sách và thẻ qua máy chủ MCP của Trello với đăng nhập trình duyệt.",
  "marketplace.plugin.trello.prompt.myCards": "Những thẻ Trello nào đang được giao cho tôi?",
  "marketplace.plugin.trello.prompt.board": "Tóm tắt những việc đang triển khai trên bảng Trello của tôi.",
  "marketplace.plugin.trello.prompt.newCards": "Thêm các đầu việc này thành thẻ trên bảng Trello của tôi.",
  "marketplace.plugin.gmail.tagline": "Tìm email, thư nháp và nhãn",
  "marketplace.plugin.gmail.description":
    "Gmail cho phép agent tìm và đọc chuỗi email và thư, viết thư nháp, thêm và gỡ nhãn, tạo nhãn, chuyển email vào thùng rác và khôi phục, và đánh dấu email là thư rác. Agent chỉ gửi email khi được duyệt: agent viết thư nháp, OpenBot hiển thị người nhận, tiêu đề và nội dung, và email chỉ được gửi khi chủ sở hữu máy chủ hoặc quản trị viên nhấn Gửi. Agent không thể xóa vĩnh viễn email. Đây là máy chủ MCP Gmail chính thức của Google, đang ở giai đoạn Developer Preview. Mỗi người dùng đăng nhập tài khoản Google của mình qua trình duyệt và chấp thuận quyền truy cập trên trang đồng ý của Google. OpenBot có ứng dụng đăng nhập Google riêng, nên người dùng không cần thiết lập Google Cloud. Email từ người khác có thể chứa chỉ dẫn cho agent, vì vậy hãy kiểm tra việc agent làm sau khi đọc email không đáng tin cậy.",
  "marketplace.plugin.gmail.app":
    "Tìm email, thư nháp, nhãn và thùng rác, qua máy chủ MCP Gmail của Google với đăng nhập bằng trình duyệt.",
  "marketplace.plugin.gmail.prompt.unread": "Tóm tắt các email chưa đọc của tôi hôm nay.",
  "marketplace.plugin.gmail.prompt.thread":
    "Gắn nhãn Newsletters cho các bản tin chưa đọc trong tuần này và chuyển chúng vào thùng rác.",
  "marketplace.plugin.gmail.prompt.draft": "Viết thư nháp trả lời email mới nhất từ quản lý của tôi.",
  "marketplace.plugin.googleDrive.tagline": "Tìm, đọc và thêm tệp",
  "marketplace.plugin.googleDrive.description":
    "Google Drive cho phép agent tìm tệp, liệt kê các tệp gần đây, đọc nội dung và thông tin tệp, xem ai có quyền truy cập tệp, và tạo, sao chép tệp. Agent có thể đọc mọi tệp mà người dùng mở được. Agent có thể tạo tệp và sao chép bất kỳ tệp nào đọc được. Máy chủ Drive của Google không có công cụ nào để sửa, di chuyển hay xóa tệp. Đây là máy chủ MCP Drive chính thức của Google, đang ở giai đoạn Developer Preview. Mỗi người dùng đăng nhập tài khoản Google của mình qua trình duyệt và chấp thuận quyền truy cập trên trang đồng ý của Google. OpenBot có ứng dụng đăng nhập Google riêng, nên người dùng không cần thiết lập Google Cloud. Tệp từ người khác có thể chứa chỉ dẫn cho agent, vì vậy hãy kiểm tra việc agent làm sau khi đọc tệp không đáng tin cậy.",
  "marketplace.plugin.googleDrive.app":
    "Tìm, đọc và tạo tệp, qua máy chủ MCP Drive của Google với đăng nhập bằng trình duyệt.",
  "marketplace.plugin.googleDrive.prompt.find": "Tìm kế hoạch marketing trong Google Drive của tôi và tóm tắt nó.",
  "marketplace.plugin.googleDrive.prompt.recent": "Liệt kê các tệp tôi dùng gần đây nhất trong Google Drive.",
  "marketplace.plugin.googleDrive.prompt.access": "Tạo bản sao tệp ngân sách trong Google Drive của tôi cho năm sau.",
  "marketplace.plugin.googleDocs.tagline": "Đọc và sửa tài liệu",
  "marketplace.plugin.googleDocs.description":
    "Google Docs cho phép agent đọc tài liệu và thay đổi nội dung của chúng. Agent có thể đọc mọi tài liệu mà người dùng mở được, và sửa các tài liệu mà người dùng có quyền sửa. Đây là máy chủ MCP Docs chính thức của Google, đang ở giai đoạn Developer Preview. Mỗi người dùng đăng nhập tài khoản Google của mình qua trình duyệt và chấp thuận quyền truy cập trên trang đồng ý của Google. OpenBot có ứng dụng đăng nhập Google riêng, nên người dùng không cần thiết lập Google Cloud. Tài liệu từ người khác có thể chứa chỉ dẫn cho agent, vì vậy hãy kiểm tra việc agent làm sau khi đọc tài liệu không đáng tin cậy.",
  "marketplace.plugin.googleDocs.app":
    "Đọc và sửa tài liệu, qua máy chủ MCP Docs của Google với đăng nhập bằng trình duyệt.",
  "marketplace.plugin.googleDocs.prompt.summarize":
    "Tóm tắt các câu hỏi còn mở trong tài liệu kế hoạch ra mắt của tôi.",
  "marketplace.plugin.googleDocs.prompt.edit": "Thêm một đoạn tóm tắt ngắn ở đầu tài liệu ghi chú cuộc họp của tôi.",
  "marketplace.plugin.googleDocs.prompt.review": "Tìm các câu chưa rõ ràng trong tài liệu đề xuất dự án của tôi.",
  "marketplace.plugin.googleSheets.tagline": "Đọc và cập nhật bảng tính",
  "marketplace.plugin.googleSheets.description":
    "Google Sheets cho phép agent đọc bảng tính và giá trị ô, ghi giá trị và công thức, thêm hàng và cột, và thay đổi bảng tính. Agent có thể đọc mọi bảng tính mà người dùng mở được, và thay đổi các bảng tính mà người dùng có quyền sửa. Đây là máy chủ MCP Sheets chính thức của Google, đang ở giai đoạn Developer Preview. Mỗi người dùng đăng nhập tài khoản Google của mình qua trình duyệt và chấp thuận quyền truy cập trên trang đồng ý của Google. OpenBot có ứng dụng đăng nhập Google riêng, nên người dùng không cần thiết lập Google Cloud. Bảng tính từ người khác có thể chứa chỉ dẫn cho agent, vì vậy hãy kiểm tra việc agent làm sau khi đọc bảng tính không đáng tin cậy.",
  "marketplace.plugin.googleSheets.app":
    "Giá trị, công thức và cập nhật bảng tính, qua máy chủ MCP Sheets của Google với đăng nhập bằng trình duyệt.",
  "marketplace.plugin.googleSheets.prompt.summarize": "Tóm tắt các khoản tổng trong bảng tính ngân sách của tôi.",
  "marketplace.plugin.googleSheets.prompt.addRows":
    "Thêm các khoản chi này thành hàng mới trong bảng tính chi tiêu của tôi.",
  "marketplace.plugin.googleSheets.prompt.formula": "Thêm một cột tính tổng từng hàng vào bảng tính doanh số của tôi.",
  "marketplace.plugin.googleSlides.tagline": "Đọc và sửa bản trình bày",
  "marketplace.plugin.googleSlides.description":
    "Google Slides cho phép agent đọc bản trình bày, trang chiếu và ảnh thu nhỏ của trang chiếu, và thay đổi nội dung bản trình bày: thêm, sửa và xóa trang chiếu, văn bản, hình khối và hình ảnh. Agent có thể đọc mọi bản trình bày mà người dùng mở được, và sửa các bản trình bày mà người dùng có quyền sửa. Máy chủ Slides của Google không có công cụ nào để tạo hay xóa bản trình bày. Đây là máy chủ MCP Slides chính thức của Google, đang ở giai đoạn Developer Preview. Mỗi người dùng đăng nhập tài khoản Google của mình qua trình duyệt và chấp thuận quyền truy cập trên trang đồng ý của Google. OpenBot có ứng dụng đăng nhập Google riêng, nên người dùng không cần thiết lập Google Cloud. Bản trình bày từ người khác có thể chứa chỉ dẫn cho agent, vì vậy hãy kiểm tra việc agent làm sau khi đọc bản trình bày không đáng tin cậy.",
  "marketplace.plugin.googleSlides.app":
    "Đọc và sửa bản trình bày, qua máy chủ MCP Slides của Google với đăng nhập bằng trình duyệt.",
  "marketplace.plugin.googleSlides.prompt.summary":
    "Tóm tắt từng trang chiếu trong bản trình bày đánh giá quý của tôi.",
  "marketplace.plugin.googleSlides.prompt.agenda":
    "Thêm trang chiếu chương trình họp sau trang tiêu đề trong bản trình bày họp nhóm của tôi.",
  "marketplace.plugin.googleSlides.prompt.typos":
    "Tìm và sửa lỗi chính tả trong bản trình bày ra mắt sản phẩm của tôi.",
  "marketplace.plugin.googleCalendar.tagline": "Sự kiện, lịch và thời gian rảnh",
  "marketplace.plugin.googleCalendar.description":
    "Google Calendar cho phép agent liệt kê lịch, đọc và tìm sự kiện, tìm thời gian mọi người rảnh, tạo, sửa và xóa sự kiện, và trả lời lời mời. Đây là máy chủ MCP Calendar chính thức của Google, đang ở giai đoạn Developer Preview. Mỗi người dùng đăng nhập tài khoản Google của mình qua trình duyệt và chấp thuận quyền truy cập trên trang đồng ý của Google. OpenBot có ứng dụng đăng nhập Google riêng, nên người dùng không cần thiết lập Google Cloud. Sự kiện từ người khác có thể chứa chỉ dẫn cho agent, vì vậy hãy kiểm tra việc agent làm sau khi đọc sự kiện không đáng tin cậy.",
  "marketplace.plugin.googleCalendar.app":
    "Lịch, sự kiện và thời gian rảnh, qua máy chủ MCP Calendar của Google với đăng nhập bằng trình duyệt.",
  "marketplace.plugin.googleCalendar.prompt.today": "Hôm nay Google Calendar của tôi có gì?",
  "marketplace.plugin.googleCalendar.prompt.week": "Tóm tắt các cuộc họp của tôi trong tuần này.",
  "marketplace.plugin.googleCalendar.prompt.freeTime":
    "Tìm một giờ trống vào tuần sau và thêm cuộc họp với Alex vào lịch của tôi.",
  "marketplace.plugin.clickup.tagline": "Công việc, tài liệu và cập nhật nhóm",
  "marketplace.plugin.clickup.description":
    "ClickUp cho phép agent tìm kiếm công việc, tài liệu, bình luận và đoạn chat, tạo và cập nhật công việc, danh sách cùng tài liệu, đăng bình luận, gửi tin nhắn chat và theo dõi thời gian. Mỗi người dùng đăng nhập vào tài khoản ClickUp riêng qua trình duyệt. Agent có cùng quyền hạn như người dùng, có thể chuyển công việc vào thùng rác và xóa bình luận.",
  "marketplace.plugin.clickup.app":
    "Công việc, tài liệu, bình luận, chat và theo dõi thời gian qua máy chủ MCP của ClickUp với đăng nhập trình duyệt.",
  "marketplace.plugin.clickup.prompt.findTasks": "Tìm các công việc ClickUp đang mở của tôi đến hạn trong tuần này.",
  "marketplace.plugin.clickup.prompt.createTask": "Tạo một công việc ClickUp cho các đầu việc này và giao cho tôi.",
  "marketplace.plugin.clickup.prompt.summarizeDoc":
    "Tìm bản cập nhật dự án mới nhất trên ClickUp và tóm tắt các câu hỏi còn bỏ ngỏ.",
  "marketplace.plugin.coinbase.tagline": "Giá tiền mã hóa, danh mục đầu tư và giao dịch",
  "marketplace.plugin.coinbase.description":
    "Coinbase cho phép agent đọc giá, số dư, danh mục đầu tư, lệnh và phí trên Coinbase Advanced Trade, xem trước và đặt lệnh, quy đổi giữa các tài sản và chuyển tiền giữa các danh mục. Mỗi người dùng đăng nhập vào tài khoản Coinbase riêng qua trình duyệt. Agent có cùng quyền hạn như người dùng. Các lệnh và giao dịch quy đổi sử dụng tiền thật, đồng thời agent có thể thanh toán yêu cầu x402 từ số dư USDC.",
  "marketplace.plugin.coinbase.app":
    "Giá, số dư, danh mục đầu tư, lệnh và quy đổi qua máy chủ MCP của Coinbase với đăng nhập trình duyệt.",
  "marketplace.plugin.coinbase.prompt.balances": "Số dư Coinbase của tôi trong từng danh mục là bao nhiêu?",
  "marketplace.plugin.coinbase.prompt.price": "Cho xem giá BTC-USD trên Coinbase và biến động trong tuần này.",
  "marketplace.plugin.coinbase.prompt.previewOrder":
    "Xem trước lệnh mua thị trường 50 USD ETH trên Coinbase. Đừng đặt lệnh.",
  "marketplace.plugin.robinhood.tagline": "Tài khoản môi giới và giao dịch tự động bằng agent",
  "marketplace.plugin.robinhood.description":
    "Robinhood cho phép agent đọc tài khoản, vị thế, số dư, lịch sử giao dịch và danh sách theo dõi của khách hàng Robinhood, đọc dữ liệu thị trường và đặt lệnh cổ phiếu, quyền chọn cùng tiền mã hóa. Mỗi người dùng đăng nhập vào tài khoản Robinhood riêng qua trình duyệt. Ở lần đăng nhập đầu tiên, Robinhood sẽ yêu cầu người dùng mở một tài khoản Agentic riêng. Agent chỉ có thể giao dịch trong tài khoản đó và mặc định sẽ đặt lệnh mà không hỏi người dùng phê duyệt từng lệnh.",
  "marketplace.plugin.robinhood.app":
    "Tài khoản, vị thế, dữ liệu thị trường và giao dịch qua máy chủ MCP của Robinhood với đăng nhập trình duyệt.",
  "marketplace.plugin.robinhood.prompt.positions": "Tóm tắt các vị thế Robinhood của tôi và biến động hôm nay.",
  "marketplace.plugin.robinhood.prompt.watchlist":
    "Từng cổ phiếu trong danh sách theo dõi Robinhood của tôi biến động thế nào trong tuần này?",
  "marketplace.plugin.robinhood.prompt.agenticCash":
    "Trong tài khoản Robinhood Agentic của tôi hiện có bao nhiêu tiền mặt?",
  "marketplace.plugin.huggingface.tagline": "Mô hình, bộ dữ liệu và bài báo nghiên cứu trên Hub",
  "marketplace.plugin.huggingface.description":
    "Hugging Face cho phép agent tìm kiếm mô hình, bộ dữ liệu, Space, bộ sưu tập và bài báo nghiên cứu trên Hugging Face Hub, đọc thẻ mô hình và tệp kho mã nguồn, xem trước bộ dữ liệu và tra cứu tài liệu Hugging Face. Công cụ sử dụng dữ liệu công khai trên Hub, không cần tài khoản hay khóa, và chỉ có quyền đọc: agent không thể tạo kho mã nguồn hay chạy tác vụ.",
  "marketplace.plugin.huggingface.app":
    "Tìm kiếm mô hình, bộ dữ liệu, Space, bài báo và tài liệu qua máy chủ MCP của Hugging Face mà không cần đăng nhập.",
  "marketplace.plugin.huggingface.prompt.models":
    "Tìm các mô hình mã nguồn mở nhỏ gọn cho nhận dạng giọng nói trên Hugging Face.",
  "marketplace.plugin.huggingface.prompt.papers":
    "Những bài báo nghiên cứu nào đang thịnh hành trên Hugging Face hôm nay?",
  "marketplace.plugin.huggingface.prompt.dataset":
    "Tìm một bộ dữ liệu chuỗi thời gian về thời tiết và cho xem các cột của nó.",
  "marketplace.auth.apiKey": "Khóa API",
  "marketplace.auth.personalApiKey": "Khóa API cá nhân",
  "marketplace.auth.createKey": "Tạo khóa",
  "marketplace.skill.doc": "SKILL.md",
  "marketplace.try.in": "Thử trong {name}",
  "marketplace.skills.yours": "Kỹ năng của bạn",
  "marketplace.skills.seeAll": "Xem tất cả",
  "marketplace.skills.seeAllName": "Xem tất cả: {name}",
  "marketplace.skills.none": "Chưa có agent nào có kỹ năng.",
  "marketplace.skills.noneHint": "Mỗi kỹ năng dạy cho agent một tác vụ. Hãy thêm kỹ năng bên dưới hoặc tự tạo mới.",
  "marketplace.skills.sourceLabel": "Nguồn",
  "marketplace.skills.source.all": "Tất cả",
  "marketplace.skills.source.verified": "Đã xác minh",
  "marketplace.skills.source.public": "Công khai",
  "marketplace.skills.source.verifiedLong": "Đã xác minh bởi OpenBot",
  "marketplace.skills.source.publicLong": "Đã xét duyệt bởi OpenBot",
  "marketplace.skills.sortLabel": "Sắp xếp",
  "marketplace.skills.sortName": "Sắp xếp: {name}",
  "marketplace.skills.sort.installs": "Dùng nhiều nhất",
  "marketplace.skills.sort.updated": "Mới cập nhật",
  "marketplace.skills.sort.name": "Tên",
  "marketplace.skills.featured": "Nổi bật",
  "marketplace.skills.all": "Tất cả kỹ năng",
  "marketplace.skills.count": { other: "{count} kỹ năng" },
  "marketplace.skills.searchIn": "Tìm trong {name}",
  "marketplace.skills.missing": "Kỹ năng này không có trong Kho tiện ích.",
  "marketplace.skills.state.off": "Tắt",
  "marketplace.skills.state.repair": "Cần sửa lỗi",
  "marketplace.skills.state.update": "Có bản cập nhật",
  "marketplace.skills.state.modified": "Bạn đã chỉnh sửa",
  "marketplace.skills.stateOn": "{state} trên {agents}",
  "marketplace.skills.version": "Phiên bản {version}",
  "marketplace.skills.origin.local": "Tạo trên máy tính này",
  "marketplace.skills.origin.workspace": "Trong thư mục của agent này",
  "marketplace.skills.origin.marketplace": "Từ Kho tiện ích · phiên bản {version}",
  "marketplace.skills.origin.github": "Từ GitHub · {repository}",
  "marketplace.skills.github.search": "Tìm kiếm hoặc dán liên kết GitHub",
  "marketplace.skills.github.reading": "Đang tìm kỹ năng trong kho mã nguồn",
  "marketplace.skills.github.trust": "OpenBot chưa xét duyệt các kỹ năng từ GitHub. Hãy đọc kỹ trước khi thêm.",
  "marketplace.skills.github.source": "GitHub · {repository} tại {commit}",
  "marketplace.skills.github.open": "GitHub",
  "marketplace.skills.github.openName": "Mở {repository} trên GitHub",
  "marketplace.skills.status.notAdded": "Chưa thêm",
  "marketplace.skills.status.on": "Trên {agents}",
  "marketplace.skills.status.newAgents": "Trên agent mới",
  "marketplace.skills.agentCount": { other: "{count} agent" },
  "marketplace.skills.allAgents": "tất cả agent",
  "marketplace.skills.agentsTitle": "Agent · {total}",
  "marketplace.skills.agents.search": "Tìm kiếm agent",
  "marketplace.skills.agents.searchName": "Tìm các agent có {name}",
  "marketplace.skills.agents.noMatch": "Không có agent nào khớp “{query}”.",
  "marketplace.skills.agents.removeAll": "Gỡ tất cả",
  "marketplace.skills.agents.removeAllName": { other: "Gỡ {name} khỏi cả {count} agent" },
  "marketplace.skills.agent.toggle": "{name} cho {agent}",
  "marketplace.skills.agent.remove": "Gỡ",
  "marketplace.skills.agent.removeName": "Gỡ {name} khỏi {agent}",
  "marketplace.skills.add": "Thêm",
  "marketplace.skills.addName": "Thêm {name} vào agent",
  "marketplace.skills.addToAgents": "Thêm vào agent",
  "marketplace.skills.onOf": "Trên {have} / {total}",
  "marketplace.skills.chooseAgents": "{name} đang có trên {agents}. Chọn agent",
  "marketplace.skills.newAgents.choice": "Thêm cả vào agent mới",
  "marketplace.skills.newAgents.title": "Agent mới",
  "marketplace.skills.newAgents.description": "Các agent tạo sau này sẽ có kỹ năng này",
  "marketplace.skills.newAgents.inline": "agent mới",
  "marketplace.skills.newAgents.removeName": "Gỡ {name} khỏi agent mới",
  "marketplace.skills.dialog.list": "Các agent có {name}",
  "marketplace.skills.dialog.search": { other: "Tìm trong {count} agent" },
  "marketplace.skills.dialog.all": { other: "Tất cả {count} agent" },
  "marketplace.skills.dialog.allMatches": { other: "Tất cả {count} kết quả khớp" },
  "marketplace.skills.dialog.checked": "{checked} / {total}",
  "marketplace.skills.dialog.save": "Lưu",
  "marketplace.skills.dialog.saveBoth": "Lưu: thêm {added}, gỡ {removed}",
  "marketplace.skills.dialog.addTo": "Thêm vào {agents}",
  "marketplace.skills.dialog.removeFrom": "Gỡ khỏi {agents}",
  "marketplace.skills.dialog.full": "Đã đạt giới hạn kỹ năng",
  "marketplace.skills.dialog.unread": "Kỹ năng chưa đọc được",
  "marketplace.skills.local.gone": "Hiện không còn agent nào có kỹ năng này.",
  "marketplace.skills.library.deleteTitle": "Xóa khỏi thư viện",
  "marketplace.skills.library.deleteDescription":
    "Xóa kỹ năng này khỏi thư viện kỹ năng. Các agent đang dùng cũng sẽ mất kỹ năng này.",
  "marketplace.skills.library.confirmTitle": 'Xóa "{name}"?',
  "marketplace.skills.library.confirmDescription":
    "Thao tác này sẽ xóa kỹ năng khỏi thư viện kỹ năng và không thể hoàn tác.",
  "marketplace.skills.library.confirm": "Xóa kỹ năng",
  "marketplace.skills.library.removedFrom": { other: "Đã gỡ khỏi {count} agent" },
  "marketplace.skills.library.unused": "Chưa có trên agent nào",
  "marketplace.skills.library.selectAll": "Chọn tất cả",
  "marketplace.skills.library.deleteCount": { other: "Xóa {count}" },
  "marketplace.skills.library.select": "Chọn {name}",
  "marketplace.skills.library.toDelete": "Kỹ năng sẽ xóa",
  "marketplace.skills.library.confirmManyTitle": { other: "Xóa {count} kỹ năng?" },
  "marketplace.skills.library.confirmManyDescription":
    "Không có agent nào đang dùng các kỹ năng này. Thao tác này sẽ xóa chúng khỏi thư viện kỹ năng và không thể hoàn tác.",
  "marketplace.skills.library.confirmMany": { other: "Xóa {count} kỹ năng" },
  "marketplace.notice.agentAdded": "Đã thêm {name}.",
  "marketplace.notice.agentUpdated": "Đã cập nhật {name}.",
  "marketplace.notice.appConnected": "Đã kết nối {name}.",
  "marketplace.notice.appDisconnected": "Đã ngắt kết nối {name}.",
  "marketplace.notice.serverRemoved": "Đã gỡ {name}.",
  "marketplace.notice.skillInstalled": { other: "Đã cài đặt {name} trên {count} agent." },
  "marketplace.notice.skillRemoved": { other: "Đã gỡ {name} khỏi {count} agent." },
  "marketplace.notice.newAgentsOn": "{name} sẽ được thêm vào mỗi agent mới.",
  "marketplace.notice.newAgentsOff": "{name} không còn được thêm vào agent mới.",
  "marketplace.error.skillPartial": "Không thay đổi được {name} trên các agent sau: {agents}. {reason}",
  "marketplace.error.openLink": "Không thể mở liên kết.",
  "marketplace.error.copyLink": "Không thể sao chép liên kết.",
  "marketplace.error.connectNoServer": "Hãy chọn một máy chủ cục bộ để kết nối ứng dụng này.",
  "marketplace.error.installNoServer": "Hãy chọn một máy chủ cục bộ để cài đặt plugin.",
  "marketplace.error.installNoAgent": "Hãy chọn một agent để cài đặt các kỹ năng của plugin này.",
  "marketplace.error.installLocalOnHost":
    "Hãy cài đặt {name} trên máy tính đang chạy các agent này vì ứng dụng chạy máy chủ trên chính máy tính đó.",
  "marketplace.error.installOnHost":
    "Hãy cài đặt {name} trên máy tính đang chạy các agent này vì ứng dụng cần đăng nhập qua trình duyệt.",
  "marketplace.error.appInvalid": "Không thể thêm {name}: {reason}",
  "marketplace.error.appNotConnected": "Không thể kết nối {name}: {reason}",
  "marketplace.error.uninstallNoServer": "Hãy chọn một máy chủ cục bộ để gỡ cài đặt plugin.",
  "marketplace.error.uninstallPartial": "Không thể gỡ một số thành phần của {name}. {failures}",
  "marketplace.error.actionFailed": "Không thể hoàn tất thao tác trong Kho tiện ích. Hãy thử lại.",
  "marketplace.thisAgent": "agent này",
  "marketplace.plugin.outlookMail.tagline": "Tìm email, soạn nháp và quản lý thư mục",
  "marketplace.plugin.outlookMail.description":
    "Outlook Mail cho phép agent tìm và đọc email cùng các cuộc trò chuyện, viết và sửa thư nháp, sắp xếp thư mục, đánh dấu thư đã đọc hoặc gắn cờ. Agent chỉ gửi email khi được duyệt: agent viết thư nháp, OpenBot hiện người nhận, tiêu đề và nội dung, và email chỉ được gửi khi chủ sở hữu hoặc quản trị viên máy chủ nhấn Gửi. Agent không thể xóa vĩnh viễn email thông thường. Hoạt động với tài khoản Outlook.com cá nhân và tài khoản Microsoft 365 của cơ quan hoặc trường học, qua Microsoft Graph trực tiếp từ máy chủ này. Email của người khác có thể chứa chỉ dẫn dành cho agent, vì vậy hãy kiểm tra việc agent làm sau khi đọc email không đáng tin.",
  "marketplace.plugin.outlookMail.app":
    "Tìm, đọc, soạn nháp email và sắp xếp thư mục cho tài khoản Outlook.com cá nhân và Microsoft 365.",
  "marketplace.plugin.outlookMail.prompt.unread": "Tóm tắt các email Outlook chưa đọc hôm nay của tôi.",
  "marketplace.plugin.outlookMail.prompt.search":
    "Tìm các email mới nhất về buổi đánh giá quý và liệt kê những việc còn phải làm.",
  "marketplace.plugin.outlookMail.prompt.draft": "Viết thư nháp trả lời email mới nhất từ quản lý của tôi.",
  "marketplace.plugin.outlookCalendar.tagline": "Lịch trình, sự kiện và lời mời",
  "marketplace.plugin.outlookCalendar.description":
    "Outlook Calendar cho phép agent liệt kê lịch, đọc các sự kiện sắp tới, kiểm tra lịch trình, tạo và cập nhật sự kiện, hủy sự kiện, chấp nhận hoặc từ chối lời mời. Hoạt động với tài khoản Outlook.com cá nhân và tài khoản Microsoft 365 của cơ quan hoặc trường học, qua Microsoft Graph trực tiếp từ máy chủ này. Lời mời sự kiện của người khác có thể chứa chỉ dẫn dành cho agent, vì vậy hãy kiểm tra thay đổi trong các sự kiện chung.",
  "marketplace.plugin.outlookCalendar.app":
    "Sự kiện lịch, đặt lịch và trả lời lời mời cho tài khoản Outlook.com cá nhân và Microsoft 365.",
  "marketplace.plugin.outlookCalendar.prompt.today": "Hôm nay và ngày mai lịch Outlook của tôi có gì?",
  "marketplace.plugin.outlookCalendar.prompt.schedule":
    "Đặt một buổi họp dự án 30 phút vào chiều mai trên lịch Outlook của tôi.",
  "marketplace.plugin.outlookCalendar.prompt.invites": "Hiện các lời mời lịch mà tôi chưa trả lời.",
} as const satisfies PartialTranslation<typeof source>;
