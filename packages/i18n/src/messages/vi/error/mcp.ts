import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/mcp";

export const messages = {
  "error.mcp.managementFailed":
    "OpenBot không cập nhật được quyền truy cập MCP. Hãy kiểm tra tên kết nối, quyền và giới hạn, rồi thử lại.",
  "error.mcp.publicAddressUnavailable": "Địa chỉ HTTPS công khai chưa sẵn sàng. Hãy thử lại sau một phút.",
  "error.mcp.linkOwner":
    "Không thể liên kết các máy chủ này. Hãy kiểm tra xem cả hai có được công bố cho cùng một tài khoản chủ sở hữu không.",
  "error.mcp.linkCheckFailed": "OpenBot không kiểm tra được tài khoản của các máy chủ. Hãy thử lại sau.",
  "error.mcp.linkUnavailable":
    "Máy chủ này không liên kết được với máy chủ khác. Hãy đăng nó lên tài khoản của bạn trước.",
  "error.mcp.linkCallNotSent":
    "Lệnh gọi chưa chạy vì máy chủ này không kết nối được với máy chủ đã liên kết. Bạn có thể thử lại an toàn. Nếu tình trạng này kéo dài, hãy kiểm tra xem máy chủ kia có trực tuyến không và “Liên kết máy chủ” có còn hiện là đã liên kết không.",
  "error.mcp.linkCallUnconfirmed":
    "Không nhận được câu trả lời của máy chủ đã liên kết. Có thể thao tác đã hoàn tất. Hãy kiểm tra kết quả trước. Nếu thao tác chưa chạy, hãy gọi lại với cùng requestId.",
  "error.mcp.linkCallUnlinked":
    "Lệnh gọi chưa chạy vì máy chủ kia không còn liên kết với máy chủ này. Một người có thể bật lại liên kết trong “Liên kết máy chủ”.",
  "error.mcp.linkDataTooLarge":
    "Yêu cầu hoặc câu trả lời quá lớn đối với liên kết máy chủ. Hãy gửi hoặc đọc ít dữ liệu hơn trong mỗi lần gọi. Nếu lệnh gọi có thay đổi dữ liệu, hãy kiểm tra kết quả trước.",
  "error.mcp.redirectByName": "Không thể truy cập địa chỉ này theo tên.",
  "error.mcp.redirectNotSignIn": "Địa chỉ này không thuộc phiên đăng nhập.",
  "error.mcp.redirectRefused": "Đăng nhập bị từ chối. Hãy quay lại OpenBot và thử lại.",
  "error.mcp.redirectNoSignIn": "Phiên đăng nhập này không còn hiệu lực. Hãy quay lại OpenBot và đăng nhập lại từ đầu.",
  "error.mcp.redirectNotWaiting":
    "OpenBot trên máy tính này không chờ lượt đăng nhập này. Nếu bạn bắt đầu đăng nhập trên ứng dụng web OpenBot, ứng dụng điện thoại hoặc máy tính khác, hãy sao chép toàn bộ địa chỉ trang này từ thanh địa chỉ rồi dán vào cửa sổ đăng nhập ở thiết bị đó. Nếu bạn bắt đầu trên máy tính này, hãy quay lại OpenBot và đăng nhập lại.",
  "error.mcp.redirectSignedIn": "OpenBot đã đăng nhập. Bạn có thể đóng cửa sổ này.",
  "error.mcp.redirectNotSaved": "Đăng nhập chưa hoàn tất. Hãy quay lại OpenBot để xem nguyên nhân.",
  "error.mcp.signInFileUnreadable": "Không thể đọc tệp đăng nhập MCP.",
  "error.mcp.signInFileTooLarge": "Tệp đăng nhập MCP quá lớn.",
  "error.mcp.unsupported": "Máy chủ này không hỗ trợ máy chủ MCP.",
  "error.mcp.signInOnHost": "Chỉ có thể đăng nhập vào máy chủ MCP trong OpenBot trên máy host.",
  "error.mcp.signInPageOnServer":
    "Trang đăng nhập này chỉ mở được trên máy chủ. Hãy nhờ chủ sở hữu hoặc quản trị viên máy chủ đăng nhập.",
  "error.mcp.signInPageOnServerSwitch":
    "Trang đăng nhập này chỉ mở được trên máy chủ. Hãy chuyển sang máy chủ này rồi chọn Đăng nhập lại.",
  "error.mcp.signInAppUnsupported": "Máy chủ này không hỗ trợ ứng dụng đăng nhập. Hãy cập nhật OpenBot trên máy host.",
  "error.mcp.redirectRelayed": "OpenBot đã gửi thông tin đăng nhập tới máy chủ. Bạn có thể đóng cửa sổ này.",
  "error.mcp.relayEnded": "Phiên đăng nhập này đã kết thúc. Hãy bắt đầu lại.",
  "error.mcp.signInLinkNotReady": "Trang đăng nhập chưa mở. Hãy thử lại sau giây lát.",
  "error.mcp.relayNoState":
    "Trang đăng nhập của máy chủ không bảo vệ địa chỉ quay về nên OpenBot không mở trang đó trên máy tính này.",
  "error.mcp.relayAddressInvalid":
    "Đây không phải là địa chỉ ở bước cuối đăng nhập. Hãy sao chép toàn bộ địa chỉ từ trình duyệt.",
} as const satisfies PartialTranslation<typeof source>;
