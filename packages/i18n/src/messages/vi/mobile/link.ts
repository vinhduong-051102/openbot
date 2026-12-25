import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/link";

export const messages = {
  "mobile.link.connectFailed": "OpenBot không thể kết nối. Hãy thử lại.",
  "mobile.link.invite.signInTitle": "Đăng nhập để tham gia máy chủ này",
  "mobile.link.invite.signInDescription":
    "Quét mã QR trong OpenBot trên máy tính của bạn. Sau đó bạn có thể xem lại lời mời.",
  "mobile.link.invite.cancel": "Huỷ lời mời",
  "mobile.link.pairing.title": "Kết nối điện thoại này",
  "mobile.link.pairing.alreadySignedIn":
    "Bạn đã đăng nhập. Hãy đăng xuất trong Cài đặt trước khi kết nối tài khoản khác.",
  "mobile.link.pairing.description":
    "Chỉ tiếp tục nếu bạn đã yêu cầu liên kết Mobile Connect này từ máy tính của mình.",
  "mobile.link.pairing.accountService":
    "Liên kết này kết nối với dịch vụ tài khoản tại {origin}, không phải dịch vụ tài khoản của OpenBot.",
  "mobile.link.pairing.connect": "Kết nối",
  "mobile.link.plugin.title": "Mở trang plugin",
  "mobile.link.plugin.description": "Xem plugin này trên trang web OpenBot.",
  "mobile.link.plugin.openFailed": "Không thể mở trang plugin.",
  "mobile.link.plugin.view": "Xem plugin",
  "mobile.link.email.title": "Mở thư này trên máy tính",
  "mobile.link.email.description":
    "Trang Email nằm trong OpenBot trên máy tính của bạn. Bạn cũng có thể mở thư trong trình duyệt.",
  "mobile.link.email.browser": "Mở trong trình duyệt",
  "mobile.link.email.openFailed": "Không thể mở thư trong trình duyệt.",
  "mobile.link.unavailable.title": "Liên kết không khả dụng",
  "mobile.link.unavailable.description":
    "Liên kết này không hợp lệ, không còn khả dụng hoặc không được hỗ trợ trên thiết bị di động.",
  "mobile.link.unavailable.home": "Về trang chủ",
  "mobile.link.template.signInTitle": "Đăng nhập để thêm agent này",
  "mobile.link.template.signInDescription":
    "Quét mã QR trong OpenBot trên máy tính của bạn. Sau đó bạn có thể xem lại agent trước khi thêm.",
  "mobile.link.template.loading": "Đang tải agent…",
  "mobile.link.template.creator": "Bởi {name}",
  "mobile.link.template.section.instructions": "Hướng dẫn",
  "mobile.link.template.section.skills": "Kỹ năng",
  "mobile.link.template.section.noSkills": "Không có kỹ năng.",
  "mobile.link.template.section.routines": "Tác vụ định kỳ",
  "mobile.link.template.section.noRoutines": "Không có tác vụ định kỳ.",
  "mobile.link.template.skill.local": "Kỹ năng cục bộ (chỉ SKILL.md)",
  "mobile.link.template.skill.marketplace": "Kỹ năng từ Kho tiện ích, phiên bản {version}",
  "mobile.link.template.server.title": "Thêm vào máy chủ",
  "mobile.link.template.server.footer": "Chỉ liệt kê các máy chủ mà bạn là chủ sở hữu hoặc quản trị viên.",
  "mobile.link.template.server.updateRequired": "Hãy cập nhật OpenBot trên máy chủ này để thêm agent được chia sẻ.",
  "mobile.link.template.server.none":
    "Bạn phải là chủ sở hữu hoặc quản trị viên của một máy chủ để thêm agent được chia sẻ.",
  "mobile.link.template.install.action": "Thêm agent",
  "mobile.link.template.install.pending": "Đang thêm…",
  "mobile.link.template.install.failed": "Không thể thêm agent.",
  "mobile.link.template.notFound.title": "Không tìm thấy agent",
  "mobile.link.template.notFound.description": "Agent được chia sẻ này không tồn tại hoặc người tạo đã huỷ xuất bản.",
  "mobile.link.template.error.title": "Không thể tải agent",
  "mobile.link.template.error.loadFailed": "Không thể đọc agent được chia sẻ. Hãy thử lại.",
  "mobile.link.template.error.unsupported":
    "Máy chủ này không thể thêm agent được chia sẻ. Hãy cập nhật OpenBot trên máy tính đang chạy máy chủ.",
  "mobile.link.mcpInstall.signInTitle": "Đăng nhập để thêm máy chủ MCP này",
  "mobile.link.mcpInstall.signInDescription":
    "Hãy quét mã QR trong OpenBot trên máy tính của bạn. Sau đó bạn có thể xem lại máy chủ MCP trước khi thêm.",
  "mobile.link.mcpInstall.description": "Một liên kết bên ngoài yêu cầu thêm máy chủ MCP {name} tại {url}.",
  "mobile.link.mcpInstall.notSaved":
    "OpenBot không lưu gì cho đến khi bạn kiểm tra chi tiết và chạm Thêm ở trang tiếp theo. Chỉ tiếp tục nếu bạn tin cậy liên kết này.",
  "mobile.link.mcpInstall.server.title": "Thêm vào máy chủ",
  "mobile.link.mcpInstall.server.footer": "Chỉ liệt kê các máy chủ mà bạn quản lý được máy chủ MCP.",
  "mobile.link.mcpInstall.server.none":
    "Bạn không thể thêm máy chủ MCP trên các máy chủ của mình. Hãy nhờ chủ sở hữu hoặc quản trị viên, hoặc cập nhật OpenBot trên máy chủ.",
  "mobile.link.mcpInstall.refused.title": "Không thể thêm máy chủ MCP này",
  "mobile.link.mcpInstall.refused.config": "Liên kết này bị hỏng hoặc có định dạng mà OpenBot không đọc được.",
  "mobile.link.mcpInstall.refused.name": "Liên kết này không có tên máy chủ hợp lệ.",
  "mobile.link.mcpInstall.refused.stdio":
    "Liên kết này yêu cầu chạy một lệnh. Liên kết chỉ thêm được máy chủ MCP từ xa (HTTP). Để thêm lệnh, hãy thêm máy chủ thủ công trong cài đặt máy chủ.",
  "mobile.link.mcpInstall.refused.transport":
    "Liên kết này dùng kiểu truyền SSE. Liên kết chỉ thêm được máy chủ MCP dùng Streamable HTTP.",
  "mobile.link.mcpInstall.refused.credentials":
    "Liên kết này chứa header hoặc giá trị môi trường, ví dụ khóa. OpenBot không nhận chúng từ liên kết. Hãy thêm máy chủ thủ công.",
  "mobile.link.mcpInstall.refused.url": "Liên kết này không có địa chỉ máy chủ http hoặc https hợp lệ.",
} as const satisfies PartialTranslation<typeof source>;
