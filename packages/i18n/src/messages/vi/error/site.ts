import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/site";

export const messages = {
  "error.site.absolutePath": "Chọn đường dẫn thư mục trang web tuyệt đối.",
  "error.site.rootSymlink": "Không cho phép liên kết tượng trưng (symlink) trong trang web được lưu trữ.",
  "error.site.notDirectory": "Nguồn trang web phải là một thư mục.",
  "error.site.outsideWorkspace": "Trang web phải nằm trong không gian làm việc của agent này hoặc OpenBot Shared.",
  "error.site.packageJsonInvalid": "Tệp package.json của trang web không hợp lệ.",
  "error.site.astroServerOutput": "Astro phải dùng đầu ra tĩnh.",
  "error.site.astroAdapter": "Không cho phép adapter máy chủ Astro và tích hợp React.",
  "error.site.astroApiRoutes": "Không cho phép tuyến API và hành động máy chủ của Astro.",
  "error.site.astroMiddleware": "Không cho phép middleware và mã nguồn máy chủ của Astro.",
  "error.site.astroNotBuilt": "Hãy build dự án Astro trước. Cần có sẵn thư mục dist/ của dự án.",
  "error.site.astroDistNotDirectory": "Thư mục dist/ của Astro phải là thư mục thực.",
  "error.site.astroDistOutside": "Thư mục dist/ của Astro phải nằm trong thư mục dự án.",
  "error.site.directoryOutsideRoot": "Các thư mục trang web phải nằm trong thư mục nguồn gốc.",
  "error.site.siteTooLarge": "Trang web vượt quá giới hạn 2 MB.",
  "error.site.missingIndex": "Thư mục gốc của trang web phải có tệp index.html.",
  "error.site.symlink": "Không cho phép liên kết tượng trưng (symlink): {name}",
  "error.site.unsupportedEntry": "Mục không được hỗ trợ trong trang web: {name}",
  "error.site.tooManyFiles": "Một trang web chứa tối đa {limit} tệp.",
  "error.site.hiddenFile": "Không cho phép tệp ẩn: {path}",
  "error.site.unsafePath": "Đường dẫn tệp này không được phép: {path}",
  "error.site.secretFile": "Không cho phép thông tin xác thực, khóa riêng tư và mã nguồn máy chủ: {path}",
  "error.site.fileType": "Loại tệp này không được phép: {path}",
  "error.site.fileOutsideRoot": "Các tệp trang web phải nằm trong thư mục nguồn gốc: {path}",
  "error.site.fileTooLarge": "Tệp vượt quá giới hạn 1 MB: {path}",
  "error.site.serverLimit": {
    other:
      "Máy chủ này đã đạt giới hạn {count} trang web đang hoạt động. Để xuất bản trang web khác, hãy xóa một trang web hoặc dùng máy chủ đám mây có gói hỗ trợ nhiều trang web hơn.",
  },
  "error.site.sharedLimit":
    "Các máy chủ không có gói trong tài khoản của bạn dùng chung hạn mức trang web đang hoạt động và tất cả đã dùng hết. Để xuất bản trang web tại đây, hãy xóa một trang web trên một trong các máy chủ đó, thêm người dùng vào giấy phép của bạn hoặc dùng máy chủ đám mây có gói hỗ trợ nhiều trang web hơn.",
  "error.site.accountLimit":
    "Tài khoản của bạn đã đạt số lượng trang web đang hoạt động tối đa trên toàn bộ máy chủ: {count}. Để xuất bản trang web khác, hãy xóa một trang web.",
  "error.site.unlinkedLimit": {
    other:
      "Máy tính này không phải là máy chủ và tài khoản đã đạt giới hạn {count} trang web đang hoạt động. Để xuất bản trang web khác, hãy xóa một trang web hoặc dùng máy chủ đám mây có gói hỗ trợ nhiều trang web hơn.",
  },
} as const satisfies PartialTranslation<typeof source>;
