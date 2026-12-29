import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/skill";

export const messages = {
  "error.skill.symlinks": "Gói kỹ năng không được chứa liên kết tượng trưng (symlink).",
  "error.skill.expandedTooLarge": "Kỹ năng sau khi giải nén phải nhỏ hơn {limit} MB.",
  "error.skill.irregularEntry": "Gói kỹ năng chỉ được chứa các tệp và thư mục thông thường.",
  "error.skill.packageTooLarge": "Gói kỹ năng phải nhỏ hơn {limit} MB.",
  "error.skill.missingSkillFile": "Gói kỹ năng phải có tệp SKILL.md ở thư mục gốc.",
  "error.skill.frontmatterMissing": "SKILL.md phải bắt đầu bằng phần mở đầu YAML (frontmatter).",
  "error.skill.metadataInvalid": "Siêu dữ liệu trong SKILL.md không hợp lệ.",
  "error.skill.nameAndDescriptionRequired": "SKILL.md cần có tên và mô tả hợp lệ.",
  "error.skill.zipInvalid": "Tệp ZIP đã chọn không hợp lệ.",
  "error.skill.fileCountInvalid": "Gói kỹ năng có số lượng tệp không hợp lệ.",
  "error.skill.slugInvalid": "Tên kỹ năng không thể tạo thành slug hợp lệ.",
  "error.skill.tooManyFiles": "Một kỹ năng chứa tối đa {limit} tệp.",
  "error.skill.unsafeFile": "Gói kỹ năng chứa tệp không an toàn: {name}",
  "error.skill.markdownTooLarge": "SKILL.md lớn hơn 256 KB.",
  "error.skill.markdownUnreadable": "Không thể đọc tệp SKILL.md.",
  "error.skill.frontmatterInvalid": "Phần mở đầu (frontmatter) của SKILL.md không phải YAML hợp lệ.",
  "error.skill.descriptionLength": "SKILL.md cần có mô tả dài từ 1 đến {limit} ký tự.",
  "error.skill.nameMismatch": 'SKILL.md cần có "name: {slug}", trùng với tên thư mục của kỹ năng.',
  "error.skill.localHasNoVersion": "Kỹ năng cục bộ chưa có phiên bản đã xuất bản.",
  "error.skill.publishLocalFirst": "Hãy xuất bản riêng các kỹ năng cục bộ trước khi xuất bản agent này.",
  "error.skill.bundleMismatch": "Kỹ năng tải xuống không khớp với bản ghi danh mục đã ký.",
  "error.skill.metadataMismatch": "Siêu dữ liệu kỹ năng tải xuống không khớp với danh mục.",
  "error.skill.folderTaken": "Một kỹ năng đã cài đặt khác đang dùng tên thư mục này.",
  "error.skill.replaceModified": "Kỹ năng này có thay đổi cục bộ. Hãy xác nhận thay thế để tiếp tục.",
  "error.skill.removeModified": "Kỹ năng này có thay đổi cục bộ. Hãy xác nhận gỡ bỏ để xóa các thay đổi đó.",
  "error.skill.notFound": "Không tìm thấy kỹ năng.",
  "error.skill.folderSkillToggle":
    "OpenBot không cài skill này nên không thể bật hoặc tắt. Hãy sửa hoặc xóa skill trong {location}.",
  "error.skill.disableModified":
    "Kỹ năng này có thay đổi cục bộ. Hãy lưu hoặc đồng bộ cả hai bản sao của nhà cung cấp trước khi tắt.",
  "error.skill.disableDifferentChanges":
    "Kỹ năng này đã bị thay đổi theo hai cách khác nhau. Hãy yêu cầu agent chỉ giữ một phiên bản, rồi tắt lại kỹ năng.",
  "error.skill.disableNeedsRepair": "Cần sửa chữa kỹ năng này trước khi có thể tắt.",
  "error.skill.enableNeedsRepair": "Cần sửa chữa kỹ năng này trước khi có thể bật.",
  "error.skill.providerFolderOccupied":
    "Thư mục nhà cung cấp của kỹ năng này đang có tệp khác. Hãy di chuyển hoặc đồng bộ các tệp trước khi bật.",
  "error.skill.chooseLocalAgent": "Hãy chọn một agent cục bộ trước.",
  "error.skill.localLibraryUnavailable": "Thư viện kỹ năng cục bộ không khả dụng.",
  "error.skill.lockInvalid": "Bản ghi kỹ năng đã cài đặt không hợp lệ và được giữ nguyên.",
  "error.skill.recordDamaged": "Bản ghi cài đặt của kỹ năng này bị hỏng. Hãy sửa hoặc gỡ kỹ năng.",
  "error.skill.installPathSymlink": "Đường dẫn cài đặt kỹ năng không được chứa liên kết tượng trưng (symlink).",
  "error.skill.duplicateSlug": 'Có hai kỹ năng cùng mang tên "{slug}". Hãy đổi tên một trong hai trước khi xuất bản.',
  "error.skill.publishNeedsRepair": "{name} có thay đổi cục bộ hoặc cần sửa chữa trước khi xuất bản.",
  "error.skill.publishUntracked":
    "{name} được cài đặt trước khi có tính năng theo dõi phiên bản chính xác. Hãy cập nhật hoặc sửa chữa kỹ năng trước khi xuất bản.",
  "error.skill.tooManySkills": "Một agent có thể có tối đa {limit} kỹ năng.",
  "error.skill.ownSkillExists":
    "Agent này đã có kỹ năng riêng mang tên {slug}. Hãy yêu cầu agent đổi tên hoặc xóa kỹ năng đó, rồi thêm lại kỹ năng này.",
  "error.skill.ownCopyOlder":
    "Skill {slug} riêng của agent này là bản sửa đổi cũ hơn của skill này. Hãy thay các tệp của nó bằng bản này, rồi thêm lại skill.",
  "error.skill.managedSlug": "OpenBot cấp riêng cho mỗi agent kỹ năng {slug}. Hãy đặt tên khác cho kỹ năng này.",
  "error.skill.templateMarkdownTooLarge": "{name}: SKILL.md lớn hơn 64 KB. Hãy rút gọn tệp trước khi xuất bản.",
  "error.skill.localNoRevisions": "Kỹ năng cục bộ chưa có bản sửa đổi nào được xuất bản.",
  "error.skill.localNotFound": "Kỹ năng cục bộ này không tồn tại. Hãy kiểm tra ID trong danh sách kỹ năng cục bộ.",
  "error.skill.localRevisionNotFound":
    "Kỹ năng cục bộ này không có bản sửa đổi {revision}. Bản sửa đổi mới nhất là {latest}.",
  "error.skill.localRevisionDamaged":
    "Bản sửa đổi {revision} của skill này bị hỏng. Hãy lưu lại skill từ thư mục của nó. Nếu không được, hãy sao chép thư mục, gỡ skill, rồi tạo lại từ bản sao.",
  "error.skill.localRevisionAhead":
    "Bản sửa đổi {revision} của kỹ năng này chưa tồn tại. Bản sửa đổi mới nhất là {latest}. Hãy đặt expectedRevision thành {latest}.",
  "error.skill.localRevisionChanged":
    "Kỹ năng này đã thay đổi sau bản sửa đổi {revision}. Bản sửa đổi mới nhất là {latest}. Hãy đọc nó trước khi sửa đổi.",
  "error.skill.localNameTaken": "Đã có kỹ năng cục bộ mang tên này. Hãy cập nhật bản sửa đổi cho kỹ năng đó.",
  "error.skill.localNameClash":
    'Tên này và kỹ năng cục bộ "{name}" đều tạo ra slug "{slug}". Để sửa kỹ năng đó, hãy cập nhật bản sửa đổi. Để thêm kỹ năng mới, hãy đổi các chữ cái Latin hoặc chữ số trong tên này.',
  "error.skill.localKeepName": "Hãy giữ nguyên tên kỹ năng khi cập nhật bản sửa đổi.",
  "error.skill.localRelativeFolder":
    "Hãy dùng đường dẫn thư mục kỹ năng tương đối bên trong không gian làm việc của agent hiện tại.",
  "error.skill.localSourceOutside": "Nguồn kỹ năng phải nằm trong không gian làm việc của agent.",
  "error.skill.localSourceNotFolder": "Nguồn kỹ năng phải là một thư mục.",
  "error.skill.localMissingSkillFile": "Thư mục kỹ năng cần có tệp SKILL.md ở thư mục gốc.",
  "error.skill.pathSymlink": "Đường dẫn kỹ năng không được chứa liên kết tượng trưng (symlink).",
  "error.skill.folderNotRead": "{provider} không đọc {folder}. Hãy sao chép thư mục này sang {target}.",
  "error.skill.githubLinkInvalid": "Hãy dán liên kết đến kho mã nguồn hoặc thư mục trên GitHub.",
  "error.skill.githubNotFound": "OpenBot không thể mở {repository}. Kho mã nguồn ở chế độ riêng tư hoặc không tồn tại.",
  "error.skill.githubNoSkills": "Không có tệp SKILL.md trong {folder}.",
  "error.skill.githubUnavailable": "Hiện tại OpenBot không thể đọc dữ liệu từ GitHub. Hãy thử lại sau.",
  "error.skill.githubRateLimited":
    "GitHub giới hạn tần suất OpenBot có thể đọc dữ liệu khi không dùng tài khoản. Hãy thử lại sau một giờ.",
  "error.skill.githubTooLarge": "OpenBot không thể đọc toàn bộ tệp của {repository}. Kho mã nguồn quá lớn.",
  "error.skill.githubHostTooOld": "Hãy cập nhật máy chủ này để thêm kỹ năng từ GitHub.",
  "error.skill.publishGithub": "{name} được lấy từ GitHub. Bạn chỉ có thể xuất bản những kỹ năng do chính bạn tạo.",
} as const satisfies PartialTranslation<typeof source>;
