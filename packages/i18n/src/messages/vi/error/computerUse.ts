import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/computerUse";

export const messages = {
  "error.computerUse.noAppToDrag": "Bản dựng OpenBot này không có ứng dụng để kéo.",
  "error.computerUse.helpWindowChanged": "Cửa sổ trợ giúp quyền hạn đã thay đổi trước khi bắt đầu kéo.",
  "error.computerUse.noAppToShow": "Bản dựng OpenBot này không có ứng dụng để hiển thị.",
  "error.computerUse.noDriver": "Máy tính này không có trình điều khiển Điều khiển máy tính.",
  "error.computerUse.socketPathTooLong":
    "Đường dẫn socket Điều khiển máy tính dài {length} ký tự, trong khi hệ thống này cho phép tối đa {limit} ký tự.",
  "error.computerUse.socketDirectoryNotDirectory": "Thư mục socket Điều khiển máy tính {path} không phải là thư mục.",
  "error.computerUse.socketDirectoryOtherOwner": "Thư mục socket Điều khiển máy tính {path} thuộc về người dùng khác.",
  "error.computerUse.socketDirectoryShared":
    "Thư mục socket Điều khiển máy tính {path} đang mở cho người dùng khác truy cập.",
  "error.computerUse.socketNotReady": "Không chấp nhận kết nối sau {seconds} giây. {reason}",
  "error.computerUse.stoppedByUser":
    "Người dùng đã dừng Điều khiển máy tính cho agent này. Không dùng lại Điều khiển máy tính trong lượt này.",
  "error.computerUse.pressUnconfirmed":
    "{detail}. Ứng dụng không xác nhận lần nhấn này, nên có thể nó đã có hiệu lực. Trước khi nhấn lại, hãy đọc cửa sổ và kiểm tra kết quả, ví dụ hàng đợi in.",
} as const satisfies PartialTranslation<typeof source>;
