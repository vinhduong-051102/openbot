import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/window";

export const messages = {
  "window.localHostTitle": "Máy host cục bộ OpenBot",
  "window.localClientTitle": "Máy khách cục bộ OpenBot",
  "window.computerUsePermissionTitle": "Bật Điều khiển máy tính",
  "window.rendererStoppedTitle": "OpenBot đã ngừng hoạt động",
  "window.rendererStoppedBody":
    "Cửa sổ đã dừng nhiều lần. Các đoạn chat của bạn đã được lưu và các agent vẫn tiếp tục làm việc.",
  "window.rendererStoppedReload": "Tải lại",
} as const satisfies PartialTranslation<typeof source>;
