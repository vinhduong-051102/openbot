import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/sharedTable";

export const messages = {
  "sharedTable.title": "Bảng dữ liệu",
  "sharedTable.description": "Dữ liệu các agent lưu giữ giữa các tác vụ, kèm theo agent đã khởi tạo từng tập bản ghi",
  "sharedTable.close": "Đóng bảng dữ liệu",
  "sharedTable.loading": "Đang tải bảng dữ liệu…",
  "sharedTable.empty":
    "Chưa có bảng dữ liệu nào. Agent sẽ tự tạo bảng khi tác vụ cần lưu bản ghi giữa các lượt và mọi agent đều có thể sử dụng.",
  "sharedTable.loadFailed": "Không thể tải bảng dữ liệu.",
  "sharedTable.deleteFailed": "Không thể xóa mục này.",
  "sharedTable.madeOutside": "Được tạo bên ngoài OpenBot · bất kỳ agent nào cũng có thể xóa",
  "sharedTable.keptBy": "Lưu bởi {name}",
  "sharedTable.keptByDeleted": "Lưu bởi một agent không còn tồn tại",
  "sharedTable.deleteName": "Xóa {name}",
  "sharedTable.confirmDelete": "Xóa bảng này đối với mọi agent? Không thể khôi phục các bản ghi.",
  "sharedTable.notCounted": "chưa đếm",
  "sharedTable.records": { other: "{count} bản ghi" },
  "sharedTable.openName": "Mở {name}",
  "sharedTable.search": "Tìm bản ghi",
  "sharedTable.loadingRecords": "Đang tải bản ghi…",
  "sharedTable.readFailed": "Không thể tải các bản ghi.",
  "sharedTable.noRecords": "Bảng này chưa có bản ghi nào.",
  "sharedTable.noMatch": "Không có bản ghi nào khớp.",
  "sharedTable.record": "Bản ghi",
  "sharedTable.previousRecord": "Bản ghi trước",
  "sharedTable.nextRecord": "Bản ghi tiếp theo",
  "sharedTable.closeRecord": "Đóng bản ghi",
  "sharedTable.emptyValue": "Trống",
} as const satisfies PartialTranslation<typeof source>;
