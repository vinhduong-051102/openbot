import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/marketplace";

export const messages = {
  "error.marketplace.timezoneInvalid": "Múi giờ cục bộ không hợp lệ.",
  "error.marketplace.installedAgentMissing": "Agent đã cài đặt không còn tồn tại.",
  "error.marketplace.differentListing": "Agent cục bộ này được cài đặt từ một agent khác trên Kho tiện ích.",
  "error.marketplace.marketplaceAvatarInvalid": "Ảnh đại diện của agent trên Kho tiện ích không hợp lệ.",
  "error.marketplace.shareCardInvalid": "Thẻ chia sẻ không hợp lệ.",
  "error.marketplace.cannotPublish": "Không thể xuất bản agent này.",
  "error.marketplace.templateName": { other: "Hãy đặt tên cho agent này từ 1 đến {count} ký tự." },
  "error.marketplace.templateRole": { other: "Vai trò dài hơn {count} ký tự. Hãy rút ngắn lại." },
  "error.marketplace.templateNoInstructions": "Hãy thêm chỉ dẫn cho agent này trước khi xuất bản.",
  "error.marketplace.templateInstructions": { other: "Chỉ dẫn dài hơn {count} ký tự. Hãy rút ngắn lại." },
  "error.marketplace.templateAvatar": "Ảnh đại diện của agent này không hợp lệ. Hãy chọn lại trong cài đặt agent.",
  "error.marketplace.templateSkills": { other: "Một agent chỉ có thể xuất bản tối đa {count} kỹ năng. Hãy gỡ bớt." },
  "error.marketplace.templateLocalSkills": {
    other: "Một agent chỉ có thể xuất bản tối đa {count} kỹ năng cục bộ. Hãy gỡ bớt.",
  },
  "error.marketplace.templateSkill": 'Không thể xuất bản kỹ năng "{name}". Hãy kiểm tra tên kỹ năng và tệp SKILL.md.',
  "error.marketplace.templateRoutines": {
    other: "Một agent chỉ có thể xuất bản tối đa {count} tác vụ định kỳ. Hãy gỡ bớt.",
  },
  "error.marketplace.templateRoutine": {
    other: 'Tác vụ định kỳ "{name}" cần có tên tối đa {count} ký tự và một chỉ dẫn.',
  },
  "error.marketplace.templateRoutineNoName": "chưa có tên",
  "error.marketplace.templateTooLarge":
    "Agent này quá lớn để xuất bản. Hãy rút ngắn chỉ dẫn, kỹ năng hoặc tác vụ định kỳ.",
  "error.marketplace.linkInvalid": "Liên kết agent không hợp lệ.",
  "error.marketplace.changedSinceOpened":
    "Agent này đã thay đổi sau khi bạn mở. Hãy mở lại liên kết để xem phiên bản mới.",
  "error.marketplace.avatarInvalid": "Ảnh đại diện của agent không hợp lệ.",
  "error.marketplace.secretInName": "Hãy xóa thông tin bí mật hoặc địa chỉ email khỏi tên trước khi xuất bản.",
  "error.marketplace.secretInTitle": "Hãy xóa thông tin bí mật hoặc địa chỉ email khỏi tiêu đề trước khi xuất bản.",
  "error.marketplace.secretInInstructions":
    "Hãy xóa thông tin bí mật hoặc địa chỉ email khỏi chỉ dẫn trước khi xuất bản.",
  "error.marketplace.secretInRoutine":
    'Hãy xóa thông tin bí mật hoặc địa chỉ email khỏi tác vụ định kỳ "{name}" trước khi xuất bản.',
  "error.marketplace.secretInSkill":
    'Hãy xóa thông tin bí mật hoặc địa chỉ email khỏi kỹ năng "{name}" trước khi xuất bản.',
  "error.marketplace.savedSecretInName":
    "Một từ trong tên là, hoặc chứa, mật khẩu hay bí mật khác mà OpenBot đang lưu. Hãy đổi từ đó hoặc bí mật đó, rồi xuất bản lại.",
  "error.marketplace.savedSecretInTitle":
    "Một từ trong tiêu đề là, hoặc chứa, mật khẩu hay bí mật khác mà OpenBot đang lưu. Hãy đổi từ đó hoặc bí mật đó, rồi xuất bản lại.",
  "error.marketplace.savedSecretInInstructions":
    "Một từ trong phần hướng dẫn là, hoặc chứa, mật khẩu hay bí mật khác mà OpenBot đang lưu. Hãy đổi từ đó hoặc bí mật đó, rồi xuất bản lại.",
  "error.marketplace.savedSecretInRoutine":
    'Một từ trong tác vụ định kỳ "{name}" là, hoặc chứa, mật khẩu hay bí mật khác mà OpenBot đang lưu. Hãy đổi từ đó hoặc bí mật đó, rồi xuất bản lại.',
  "error.marketplace.savedSecretInSkill":
    'Một từ trong kỹ năng "{name}" là, hoặc chứa, mật khẩu hay bí mật khác mà OpenBot đang lưu. Hãy đổi từ đó hoặc bí mật đó, rồi xuất bản lại.',
  "error.marketplace.catalogLoadFailed": "Không thể tải Kho tiện ích. Hãy thử lại.",
  "error.marketplace.templateUnreadable": "Không thể đọc agent được chia sẻ này. Có thể chủ sở hữu đã gỡ bỏ.",
} as const satisfies PartialTranslation<typeof source>;
