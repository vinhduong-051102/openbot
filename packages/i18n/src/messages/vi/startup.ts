import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "OpenBot không thể khởi động",
  "startup.failedBody":
    "{message}\n\nDữ liệu cục bộ của bạn không bị đặt lại hay ghi đè. Xem hướng dẫn khắc phục sự cố để biết các bước khôi phục.",
  "startup.damagedDataBody":
    "Dữ liệu OpenBot trên máy tính này bị hỏng và OpenBot không thể mở được. Dữ liệu cục bộ của bạn không bị đặt lại hay ghi đè.\n\nĐừng xóa thư mục dữ liệu OpenBot. Hãy sao chép một bản trước khi thử lại. Nếu OpenBot vẫn không mở được sau vài lần thử, cửa sổ khôi phục sẽ hiện ra. Tại đó bạn có thể xuất dữ liệu chẩn đoán và gửi tệp kèm theo báo cáo của bạn.",
  "startup.archiveChangedTitle": "Tệp OpenBot đã bị thay đổi",
  "startup.archiveChangedBody":
    "Một chương trình khác đã thay đổi tệp app.asar của OpenBot. OpenBot hiện vẫn chạy nhưng sẽ không mở lại được sau khi bạn thoát.\n\nĐể sửa OpenBot, hãy cài đặt lại. Dữ liệu cục bộ của bạn vẫn được giữ nguyên.",
  "startup.archiveChangedDownload": "Tải xuống OpenBot",
  "startup.filesDamagedBody":
    "Một số tệp của OpenBot bị hỏng hoặc bị thiếu.\n\nĐể sửa OpenBot, hãy cài đặt lại. Dữ liệu cục bộ của bạn vẫn được giữ nguyên.",
  "startup.newerDataUpdatingTitle": "Đang cập nhật OpenBot",
  "startup.newerDataUpdatingBody":
    "Một phiên bản OpenBot mới hơn đã lưu dữ liệu của bạn. OpenBot sẽ cài đặt phiên bản mới nhất rồi mở lại.\n\nDữ liệu cục bộ của bạn không bị đặt lại hay ghi đè.",
  "startup.newerDataTitle": "Cài đặt OpenBot mới nhất",
  "startup.newerDataBody":
    "Một phiên bản OpenBot mới hơn đã lưu dữ liệu của bạn và phiên bản này ({version}) không thể mở dữ liệu đó. Hãy cài đặt phiên bản mới nhất để mở dữ liệu.\n\nDữ liệu cục bộ của bạn không bị đặt lại hay ghi đè.",
  "startup.newerDataDownload": "Tải xuống OpenBot",
  "startup.newerDataGuide": "Mở hướng dẫn",
  "startup.newerDataQuit": "Thoát",
  "startup.newerDataLoopTitle": "Phiên bản OpenBot mới nhất không mở được",
  "startup.newerDataLoopBody":
    "Một phiên bản OpenBot mới hơn đã lưu dữ liệu của bạn và phiên bản này ({version}) không thể mở dữ liệu đó. OpenBot {loopVersion} đã dừng trước khi mở nhiều lần liên tiếp nên không được cài đặt lại.\n\nHãy cài đặt phiên bản mới hơn {loopVersion} khi có sẵn. Để được trợ giúp, hãy mở hướng dẫn.\n\nDữ liệu cục bộ của bạn không bị đặt lại hay ghi đè.",
  "startup.newerDataReleases": "Xem bản phát hành",
  "startup.windowBlockedTitle": "OpenBot không mở được cửa sổ",
  "startup.windowBlockedBody":
    "Có thể phần mềm bảo mật trên máy này đã chặn cửa sổ OpenBot. Hãy cài bản OpenBot mới nhất rồi mở lại. Nếu OpenBot vẫn không mở, hãy thêm OpenBot.exe vào danh sách ứng dụng tin cậy trong phần mềm bảo mật. Smart App Control trong Windows Security không có tùy chọn cho việc này.\n\nDữ liệu trên máy của bạn không bị đặt lại hay ghi đè.",
  "startup.windowBlockedUpdatingBody":
    "Có thể phần mềm bảo mật trên máy này đã chặn cửa sổ OpenBot. OpenBot sẽ cài bản mới nhất rồi tự mở lại.\n\nDữ liệu trên máy của bạn không bị đặt lại hay ghi đè.",
  "startup.recoveryWindowTitle": "Khôi phục OpenBot",
  "startup.recoveryTitle": "OpenBot không mở được",
  "startup.recoveryBody": {
    other:
      "OpenBot {version} đã dừng trước khi mở {count} lần liên tiếp. Dữ liệu cục bộ của bạn không bị đặt lại hay ghi đè.",
  },
  "startup.recoveryHint":
    "Thử lại hoặc cài đặt phiên bản gần nhất đã mở được. Để được trợ giúp, hãy xuất dữ liệu chẩn đoán và gửi tệp kèm theo báo cáo của bạn.",
  "startup.recoveryHintLatest":
    "OpenBot không tìm thấy phiên bản cũ hơn nào có thể mở dữ liệu của bạn. Hãy thử lại hoặc cài đặt phiên bản mới nhất. Để được trợ giúp, hãy xuất dữ liệu chẩn đoán và gửi tệp kèm theo báo cáo của bạn.",
  "startup.recoveryHintDamagedData":
    "Dữ liệu OpenBot trên máy tính này bị hỏng. Phiên bản OpenBot khác cũng không thể mở được. Đừng xóa thư mục dữ liệu: hãy mở thư mục và sao chép một bản. Sau đó xuất dữ liệu chẩn đoán và gửi tệp kèm theo báo cáo của bạn.",
  "startup.recoveryRetry": "Thử lại",
  "startup.recoveryPreviousVersion": "Tải phiên bản trước",
  "startup.recoveryLatestVersion": "Tải phiên bản mới nhất",
  "startup.recoveryExportDiagnostics": "Xuất chẩn đoán",
  "startup.recoveryOpenDataFolder": "Mở thư mục dữ liệu",
  "startup.recoveryQuit": "Thoát",
  "startup.recoveryDiagnosticsSaved": "Đã lưu tệp chẩn đoán.",
  "startup.recoveryActionFailed": "OpenBot không thể thực hiện thao tác này.",
  "startup.databaseCheckTitle": "Đang kiểm tra cơ sở dữ liệu",
  "startup.databaseCheckBody":
    "OpenBot kiểm tra dữ liệu của bạn trước khi mở. Với cơ sở dữ liệu lớn, việc này có thể mất vài phút.",
} as const satisfies PartialTranslation<typeof source>;
