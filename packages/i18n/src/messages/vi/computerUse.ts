import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/computerUse";

export const messages = {
  "computerUse.permission.screenRecording.title": "Ghi màn hình",
  "computerUse.permission.screenRecording.description": "Cho phép OpenBot nhìn thấy các cửa sổ ứng dụng.",
  "computerUse.permission.screenRecording.stillMissing":
    "Nếu công tắc đã bật, hãy xóa OpenBot khỏi Screen & System Audio Recording bằng nút −, rồi thêm lại. Sau đó khởi động lại OpenBot.",
  "computerUse.permission.screenRecording.pane": "Ghi màn hình & âm thanh hệ thống",
  "computerUse.permission.accessibility.title": "Trợ năng",
  "computerUse.permission.accessibility.description": "Cho phép OpenBot nhấp chuột và nhập phím.",
  "computerUse.permission.accessibility.stillMissing":
    "Nếu công tắc đã bật, hãy xóa OpenBot khỏi Accessibility bằng nút −, rồi thêm lại.",
  "computerUse.permission.accessibility.pane": "Trợ năng",
  "computerUse.permission.accessibility.newName":
    "Trên macOS 27, Accessibility có tên là “System & App Protection Override”.",
  "computerUse.error.check": "OpenBot không thể kiểm tra Điều khiển máy tính.",
  "computerUse.error.openSettings": "OpenBot không thể mở Cài đặt hệ thống.",
  "computerUse.error.startDriver": "OpenBot không thể khởi động trình điều khiển cho Điều khiển máy tính.",
  "computerUse.checkAgain": "Kiểm tra lại",
  "computerUse.checking": "Đang kiểm tra Điều khiển máy tính",
  "computerUse.unavailable.title": "Điều khiển máy tính chưa khả dụng",
  "computerUse.permissions.title": "Quyền hạn hệ thống",
  "computerUse.permissions.description": "Quyền hạn do macOS quản lý.",
  "computerUse.browserProfileAccess.title": "Dùng hồ sơ trình duyệt đã đăng nhập",
  "computerUse.browserProfileAccess.description":
    "Mọi agent có Điều khiển máy tính trên máy này có thể dùng gỡ lỗi từ xa để truy cập các tài khoản của bạn trong Chrome và các trình duyệt được hỗ trợ khác. Thay đổi cài đặt này sẽ khởi động lại Điều khiển máy tính.",
  "computerUse.ready.title": "Điều khiển máy tính đã sẵn sàng",
  "computerUse.ready.description":
    "OpenBot có thể nhìn thấy và tương tác với các ứng dụng trên máy tính này. Hệ thống không yêu cầu thêm quyền nào.",
  "computerUse.limited.title": "Điều khiển máy tính bị giới hạn trên môi trường này",
  "computerUse.openSettingsFailed.title": "Không thể mở Cài đặt hệ thống",
  "computerUse.restartRequired.title": "Cần khởi động lại",
  "computerUse.restartRequired.description":
    "macOS vẫn chặn thao tác nhấp chuột và nhập phím. Nếu tình trạng này lặp lại sau khi khởi động lại, hãy gỡ OpenBot khỏi mục Trợ năng rồi thêm lại.",
  "computerUse.restartRequired.action": "Khởi động lại OpenBot",
  "computerUse.compact.title": "Bật Điều khiển máy tính",
  "computerUse.compact.description": "Cho phép OpenBot nhìn thấy và tương tác với ứng dụng trên máy tính này.",
  "computerUse.granted": "Đã cấp",
  "computerUse.opening": "Đang mở…",
  "computerUse.manage": "Quản lý",
  "computerUse.grant": "Cấp quyền",
  "computerUse.manageLabel": "Quản lý {permission}",
  "computerUse.grantLabel": "Cấp quyền {permission}",
  "computerUse.help.title": "Bật {permission}",
  "computerUse.help.enabled": "{permission} đã bật",
  "computerUse.help.enableApp": "Bật công tắc cạnh {name}.",
  "computerUse.help.ifMissing": "Nếu không thấy, hãy kéo ứng dụng vào danh sách.",
  "computerUse.help.select": "Nhấn {shortcut} để chọn một vùng.",
  "computerUse.help.reopen": "Nếu macOS hỏi, hãy thoát và mở lại {name}.",
  "computerUse.help.dragLabel": "Kéo {name} vào Cài đặt hệ thống, hoặc nhấn để hiển thị trong Finder",
  "computerUse.help.showInFinder": "Hiển thị trong Finder",
  "computerUse.help.revealFailed": "Không thể hiển thị ứng dụng trong Finder.",
  "computerUse.help.dragFailed": "Không thể kéo ứng dụng.",
  "computerUse.highlight.working": "OpenBot đang làm việc trong {title}",
} as const satisfies PartialTranslation<typeof source>;
