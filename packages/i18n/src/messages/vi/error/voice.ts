import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/voice";

export const messages = {
  "error.voice.downloadFailed": "Không thể tải xuống mô hình giọng nói. Hãy thử lại.",
  "error.voice.downloadUnreachable":
    "Không kết nối được huggingface.co để tải mô hình giọng nói. Hãy kiểm tra kết nối internet và cài đặt proxy, rồi thử lại.",
  "error.voice.downloadDiskSpace":
    "Không đủ dung lượng đĩa trống cho mô hình giọng nói. Hãy giải phóng bớt dung lượng, rồi thử lại.",
  "error.voice.downloadDamaged": "Bản tải mô hình giọng nói bị hỏng. Hãy thử lại.",
  "error.voice.downloadUnavailable": "huggingface.co hiện không gửi được mô hình giọng nói. Hãy thử lại sau.",
  "error.voice.downloadStopped": "Đã dừng tải xuống mô hình giọng nói.",
  "error.voice.removeBusy": "Hãy đợi quá trình chuyển giọng nói thành văn bản kết thúc rồi mới gỡ mô hình.",
  "error.voice.removeFailed": "Không thể gỡ mô hình giọng nói. Hãy thử lại.",
  "error.voice.runtimeUnavailable": "Tính năng chuyển giọng nói thành văn bản cục bộ không khả dụng trên nền tảng này.",
  "error.voice.modelUnavailable": "Mô hình giọng nói không khả dụng.",
  "error.voice.transcriptionTimedOut": "Quá trình chuyển giọng nói thành văn bản đã quá thời gian chờ.",
  "error.voice.prepareRequired":
    "Tính năng chuyển giọng nói thành văn bản cục bộ không khả dụng. Hãy chạy `bun run voice:prepare` rồi khởi động lại OpenBot.",
  "error.voice.runtimeLoadFailed":
    "Không khởi động được tính năng chuyển giọng nói thành chữ trên máy. Hãy cập nhật OpenBot, hoặc chọn mô hình đọc chính tả trên đám mây hay máy chủ giọng nói trong Cài đặt → Giọng nói.",
  "error.voice.transcriptionFailed": "OpenBot không thể chuyển bản ghi âm này thành văn bản.",
  "error.voice.notUnderstood":
    "OpenBot không hiểu được bản ghi này. Hãy nói lại, hoặc kiểm tra ngôn ngữ và mô hình nhận dạng giọng nói trong Cài đặt → Giọng nói.",
  "error.voice.videoModelMissing":
    "Chưa thiết lập mô hình nhận dạng giọng nói cho bản ghi âm trong Cài đặt → Giọng nói.",
  "error.voice.videoModelMissingServer":
    "Chưa thiết lập mô hình nhận dạng giọng nói trên máy chủ này. Chủ sở hữu hoặc quản trị viên có thể thiết lập mô hình trong cài đặt máy chủ, mục Nhận dạng giọng nói.",
  "error.voice.cloud.keyRequired": "Hãy thêm khóa API {provider} của bạn trong Cài đặt → Giọng nói.",
  "error.voice.cloud.keyRejected": "{provider} không chấp nhận khóa API. Hãy kiểm tra khóa trong Cài đặt → Giọng nói.",
  "error.voice.cloud.quotaExceeded": "Hạn mức {provider} của bạn đã hết.",
  "error.voice.cloud.rateLimited": "{provider} đang bận. Hãy thử lại sau giây lát.",
  "error.voice.cloud.termsRequired":
    "Hãy chấp nhận điều khoản ElevenLabs trong tài khoản ElevenLabs của bạn, rồi thử lại.",
  "error.voice.cloud.streamEnded": "Luồng đọc chính tả đã kết thúc. Hãy ghi âm lại.",
  "error.voice.cloud.tooLong": "Bản ghi âm quá dài.",
  "error.voice.cloud.keySaveFailed": "Không thể lưu khóa API {provider}.",
  "error.voice.speech.runtimeUnavailable": "Tính năng đọc văn bản cục bộ không khả dụng trên nền tảng này.",
  "error.voice.speech.modelRequired": "Hãy tải xuống mô hình giọng đọc trong Cài đặt → Giọng nói.",
  "error.voice.speech.timedOut": "Đọc to câu trả lời đã quá thời gian chờ.",
  "error.voice.speech.failed": "OpenBot không thể đọc to câu trả lời.",
  "error.voice.speech.providerFailed": "{provider} không gửi dữ liệu âm thanh. Hãy thử lại.",
  "error.voice.speech.providerRefused": "{provider} từ chối tạo âm thanh: {reason}",
  "error.voice.speech.providerUnreachable": "Không thể kết nối tới {provider}. Hãy kiểm tra kết nối mạng.",
  "error.voice.recordingNotKept": "OpenBot không thể giữ lại bản ghi âm giọng nói.",
  "error.voice.live.timedOut":
    "Đàm thoại trực tiếp Codex không khởi động kịp thời. Hãy kiểm tra kết nối internet rồi thử lại, hoặc tắt đàm thoại trực tiếp trong Cài đặt để trò chuyện bằng giọng nói.",
  "error.voice.live.failed": "Đàm thoại trực tiếp đã dừng: {reason}",
  "error.voice.live.disconnected": "Đàm thoại trực tiếp đã ngắt kết nối.",
  "error.voice.live.connectionLost": "Đàm thoại trực tiếp bị mất kết nối. Hãy bật lại micro để tiếp tục.",
  "error.voice.live.startFailed":
    "Không thể bắt đầu đàm thoại trực tiếp. Hãy thử lại sau, hoặc tắt đàm thoại trực tiếp trong Cài đặt để trò chuyện bằng giọng nói. Lý do: {reason}",
  "error.voice.live.hostFailed":
    "Máy chủ không thể bắt đầu đàm thoại trực tiếp. Nếu máy chủ đang chạy phiên bản OpenBot cũ, hãy nhờ chủ sở hữu cập nhật OpenBot trên máy tính đó rồi thử lại. Hoặc tắt đàm thoại trực tiếp trong Cài đặt để trò chuyện bằng giọng nói.",
  "error.voice.live.signIn": "Hãy đăng nhập Codex bằng tài khoản ChatGPT của bạn để dùng đàm thoại trực tiếp.",
  "error.voice.live.chooseAccount":
    "Tài khoản ChatGPT này không thể dùng đàm thoại trực tiếp. Trong Cài đặt → Giọng nói, hãy chọn tài khoản có gói cước bao gồm tính năng giọng nói.",
  "error.voice.live.unavailable":
    "OpenAI không thể bắt đầu đàm thoại trực tiếp. Sự cố nằm ở phía OpenAI. Hãy thử lại sau.",
  "error.voice.live.refused":
    "OpenAI đã từ chối bắt đầu đàm thoại trực tiếp. Hãy thử lại sau, hoặc tắt đàm thoại trực tiếp trong Cài đặt để trò chuyện bằng giọng nói.",
  "error.voice.live.signInRefused":
    "Đàm thoại trực tiếp không chấp nhận đăng nhập Codex. Hãy đăng nhập lại Codex và kiểm tra gói ChatGPT có gồm giọng nói, hoặc tắt đàm thoại trực tiếp trong Cài đặt để trò chuyện bằng giọng nói.",
  "error.voice.live.limited":
    "Đàm thoại trực tiếp đã chạm giới hạn. Hãy thử lại sau, hoặc tắt đàm thoại trực tiếp trong Cài đặt để trò chuyện bằng giọng nói.",
  "error.voice.live.off": "Đàm thoại trực tiếp Codex đang tắt. Hãy bật trong Cài đặt → Giọng nói.",
  "error.voice.geminiLive.off": "Đàm thoại trực tiếp Gemini đang tắt. Hãy bật trong Cài đặt → Giọng nói.",
  "error.voice.geminiLive.serverKeyRequired":
    "Máy chủ này chưa có khóa API Gemini. Chủ sở hữu hoặc quản trị viên có thể thêm khóa trong Cài đặt máy chủ → Mặc định agent.",
  "error.voice.geminiLive.serverKeyRejected":
    "Google không chấp nhận khóa API Gemini của máy chủ này. Chủ sở hữu hoặc quản trị viên có thể thay đổi khóa trong Cài đặt máy chủ → Mặc định agent.",
  "error.voice.geminiLive.unavailable": "Khóa API Gemini này không thể dùng Gemini 4 Live.",
  "error.voice.geminiLive.failed": "Không thể bắt đầu đàm thoại trực tiếp Gemini: {reason}",
  "error.voice.geminiLive.badAnswer": "Google đã gửi một phản hồi mà OpenBot không thể đọc. Hãy thử lại.",
  "error.voice.geminiLive.connectionLost":
    "Đàm thoại trực tiếp Gemini bị mất kết nối. Hãy bật lại micro để bắt đầu lại.",
  "error.voice.server.routeOff":
    "Máy chủ giọng nói chưa được thiết lập cho tính năng này. Hãy kiểm tra Cài đặt → Giọng nói.",
  "error.voice.server.keyRefused": "{host} đã từ chối khóa API.",
  "error.voice.server.invalidAnswer": "{host} không gửi phản hồi tương thích với OpenAI.",
  "error.voice.server.invalidAudio":
    "{host} đã gửi âm thanh mà OpenBot không thể phát. Hãy dùng máy chủ gửi định dạng WAV.",
  "error.voice.server.tooLarge": "Phản hồi từ {host} quá lớn.",
  "error.voice.server.modelUnsupported":
    "{host} không thể chuyển giọng nói thành văn bản bằng {model}. Trong Cài đặt → Giọng nói, hãy chọn mô hình đọc chính tả khác cho máy chủ giọng nói.",
  "error.voice.server.speechModelUnsupported":
    "{host} không đọc to câu trả lời được bằng {model}. Trong Cài đặt → Giọng nói, hãy chọn mô hình đọc câu trả lời khác cho máy chủ giọng nói.",
  "error.voice.server.noModels":
    "{host} không có mô hình nào để đọc chính tả hoặc đọc câu trả lời. Hãy kiểm tra địa chỉ.",
  "error.voice.server.httpsRequired": "iOS không cho phép kết nối http:// tới {host}. Hãy dùng địa chỉ https://.",
  "error.voice.host.preparing": "Máy chủ đang tải xuống mô hình nhận dạng giọng nói. Hãy thử lại sau vài phút.",
  "error.voice.host.notSetUp":
    "Nhận dạng giọng nói chưa được thiết lập trên máy chủ này. Hãy nhờ chủ sở hữu thiết lập trong Cài đặt → Giọng nói.",
  "error.voice.host.invalidRecording": "Bản ghi âm không hợp lệ. Hãy ghi âm lại.",
  "error.voice.host.tooLong": "Bản ghi âm quá dài. Hãy nói trong tối đa 2 phút.",
} as const satisfies PartialTranslation<typeof source>;
