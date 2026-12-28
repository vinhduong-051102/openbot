# Đồng bộ phiên qua GitHub

Bản thử nghiệm cho chủ máy chủ OpenBot trên desktop và web. Hướng dẫn này thay thế bản có danh sách nhiều mốc. Chỉ bản đầy đủ mới nhất có thể khôi phục. Dùng hai máy thử và dữ liệu giả trước khi dùng với dữ liệu thật. Tính năng mặc định tắt.

## Chuẩn bị

1. Dùng riêng một kho GitHub.com **riêng tư**, đã có nhánh mặc định và ít nhất một commit (chẳng hạn README). Kho không được là bản fork hay đã lưu trữ. Dành nhánh `openbot-session-v1` cho OpenBot, không đặt nhánh này làm mặc định. Không tạo sẵn nhánh này. Chỉ tài khoản đồng bộ được phép cập nhật nhánh riêng đó sang một commit độc lập. Nếu quy tắc kho chặn cập nhật này, đồng bộ sẽ dừng. Giữ nguyên bảo vệ nhánh mặc định và các nhánh khác. Không dùng kho mã nguồn hay kho chứa dữ liệu khác. Mã từ chối ghi đè nhánh có lịch sử cũ, sai định dạng hoặc sai khóa. Không có bước chuyển đổi kho phiên cũ.
2. Trên từng máy, mở **Cài đặt máy chủ**, chọn **Chuyển dữ liệu**, tìm thẻ **Kết nối GitHub**. Chỉ chủ máy chủ thấy thẻ này. Máy chủ chạy bản cũ chưa có thẻ này, hãy cập nhật hoặc dùng tệp cấu hình ở phần dưới.
3. Chọn cách kết nối:
   - **Tài khoản GitHub** (nên dùng): tài khoản đã kết nối trong **Kho tiện ích → Ứng dụng → GitHub** của chính máy chủ đó. OpenBot tự gia hạn quyền truy cập. Ứng dụng GitHub của OpenBot phải được cấp quyền vào kho đồng bộ.
   - **Mã truy cập** (dự phòng): dán mã fine-grained chỉ giới hạn trong kho này, có quyền đọc và ghi Contents.
4. Chọn **Kho riêng tư** trong danh sách. Nếu không thấy, bấm **Nhập tên** và gõ `chủ-kho/tên-kho`. Không cần gõ đúng chữ hoa hay chữ thường.
5. Điền **Khóa khôi phục**:
   - Máy đầu tiên: bấm **Tạo khóa mới**, sao chép khóa vào nơi lưu mật khẩu độc lập, rồi đánh dấu **Tôi đã cất khóa này ở nơi an toàn**. Khóa chỉ hiện một lần. Mất khóa sẽ không khôi phục được bản lưu.
   - Các máy sau: dán đúng khóa của máy đầu tiên. Không gửi khóa vào chat hoặc nhật ký.
6. Bấm **Kiểm tra kết nối**. OpenBot kiểm tra kho, đăng nhập, quyền ghi và khóa. Lần kiểm tra gửi một giá trị thử nhỏ đã mã hóa lên kho và không đổi nhánh nào. Sau đó bấm **Lưu**. Việc lưu cũng chạy lại các bước kiểm tra này. Lưu xong đồng bộ vẫn tắt cho đến khi bấm **Bật đồng bộ**.

### Sau khi lưu

- OpenBot mã hóa mã truy cập và khóa trên máy chủ, không hiện lại. Để trống ô khi sửa nghĩa là giữ giá trị đã lưu.
- Khi đồng bộ đã bật, kho và khóa bị khóa. Chỉ đổi được tài khoản hoặc mã truy cập.
- Nếu GitHub không còn chấp nhận kết nối, đồng bộ dừng và thẻ hiện nút **Kết nối lại**. Nếu vẫn lỗi, kết nối lại tài khoản trong **Kho tiện ích → Ứng dụng → GitHub** hoặc nhập mã mới.
- OpenBot chặn agent dùng công cụ GitHub, `git` và quy trình của OpenBot trên kho đồng bộ. Agent dùng `gh` hoặc lấy thẳng một mã truy cập vẫn có thể đọc và sửa kho này. Để an toàn hơn, dùng tài khoản hoặc mã riêng mà agent không có, và chỉ cấp cho nó kho đồng bộ.

### Tệp `session-sync.json` của bản cũ

Tệp này vẫn chạy khi chưa lưu kết nối trên màn hình. Tệp nằm trong thư mục dữ liệu ứng dụng của **máy chủ** (Electron `userData`, cùng cấp với `openbot-session-state.json`). Với máy chủ mặc định đã bị xóa, thư mục tương ứng là `userData/desktop-client`. Tệp chứa mã và khóa ở dạng chữ thường. Trên Unix dùng quyền 0600, trên Windows quản trị viên phải đặt quyền truy cập tệp. Không đặt tệp trong thư mục agent, Shared hay kho Git, và không sao chép tệp trạng thái máy.

Sau khi lưu trên màn hình, OpenBot dùng kết nối mới và bỏ qua tệp cũ. Thẻ hiện nút **Xóa tệp** và hỏi lại trước khi xóa.

Ví dụ về cấu trúc, các giá trị trong ngoặc nhọn chỉ là chỗ giữ chỗ. Khóa là 32 byte ngẫu nhiên mã hóa Base64 chuẩn có dấu đệm. Hai máy cần cùng khóa và cùng kho. Tên kho khác chữ hoa hay chữ thường không còn bị báo nhầm là sai khóa.

```json
{
  "repository": "example/session-test",
  "token": "<mã truy cập của máy chủ>",
  "recoveryKey": "<32 byte ngẫu nhiên ở dạng Base64>"
}
```

## Tệp ở lại trên máy

- **Tệp có thể chứa bí mật**: OpenBot xét từng tệp làm việc, tệp dùng chung, tệp kỹ năng và tệp đính kèm trước khi đóng gói. Tệp có mẫu giống mật khẩu, mã truy cập hay khóa riêng, và tệp có tên như `.env`, không được gửi lên GitHub. Các tệp khác vẫn đồng bộ. Cảnh báo nêu tên tối đa 40 tệp, rồi ghi số tệp còn lại. Bộ lọc xét theo mẫu chữ nên mã nguồn vô hại như `password: string` cũng có thể bị để lại, và bí mật không theo mẫu vẫn có thể lọt qua.
- **Tệp nén** (`.zip`, `.tar`, `.tgz`, `.gz`, `.7z`, `.rar`) không vào được gói phiên. Cảnh báo nêu tên tối đa 20 tệp nén. Thư mục `.git` và `node_modules` luôn bị bỏ qua mà không có cảnh báo.
- **Thư mục không đồng bộ**: trong thẻ đồng bộ, danh sách thư mục cấp đầu của từng agent và của vùng dùng chung có dung lượng ước tính. Tắt một thư mục để nó ở lại trên máy. Làm được trước khi bấm **Bật đồng bộ**. Lựa chọn nằm trong `session-sync-folders.json` tại thư mục dữ liệu của máy chủ, chỉ áp dụng cho vùng dữ liệu đang dùng trên máy đó. Máy khác và vùng dữ liệu mới phải chọn lại. Nếu tệp này hỏng, OpenBot dừng lưu và báo lỗi thay vì gửi cả các thư mục đã tắt.
- **Khi chuyển máy**: máy đích không có các tệp ở lại, và cảnh báo nêu tên chúng. Khôi phục luôn vào vùng dữ liệu trống. OpenBot không xóa hay ghi đè tệp ở lại trong vùng cũ, và cảnh báo nêu đường dẫn vùng cũ. Cần tệp nào thì tự chép tệp đó.
- **Báo lỗi**: nếu phiên vượt 1 GiB, lỗi nêu dung lượng và các thư mục lớn nhất. Nếu một tệp không đọc được hoặc bị từ chối khi gửi, lỗi nêu tên tệp đó. Bản lưu trước vẫn giữ nguyên.

## Chuyển A → B → A

1. Ở A, mở **Cài đặt máy chủ**, chọn mục xuất nhập dữ liệu, kiểm tra đúng kho và bấm **Bật đồng bộ**. Cần ít nhất một agent. Có thể lưu thủ công hoặc tạm dừng tự lưu. Sau mỗi lượt trả lời hoàn tất và mỗi 5 phút, chế độ tự động đối chiếu bản xuất với bản đã lưu, chỉ công bố phiên mới khi có thay đổi.
2. Trước khi chuyển, dừng việc chỉnh sửa trên A, chờ tác vụ xong và chọn **Lưu và chuyển máy chủ**. Lịch tạm dừng. Máy xuất lại để đối chiếu, rồi tải về từ GitHub và kiểm tra toàn bộ các phần, kể cả phần cũ được dùng lại, trước khi nhường quyền. Nếu một phần hỏng hoặc thiếu, máy giữ quyền ghi và bản lưu trước, báo lỗi, và lần thử lại sẽ gửi lại phần đó. Chỉ chuyển khi màn hình báo GitHub đã xác nhận và đã nhường quyền. Xem các cảnh báo về mục bị loại. Mất mạng thì giữ máy chạy và chờ lần thử lại hoặc bấm thử lại.
3. Trên B, mở menu của máy đích và chọn **Khôi phục từ GitHub**. Cũng có thể vào mục xuất nhập dữ liệu. Chọn **Tải bản lưu mới nhất**, sau đó chọn **Kiểm tra bản lưu**. Nếu B đang có agent, kênh, hồ sơ, tệp dùng chung hoặc kỹ năng dùng chung, hãy xác nhận dùng vùng dữ liệu mới, khởi động lại máy chủ rồi kiểm tra lại bản lưu. Thư mục cũ được giữ nguyên. Cài đặt cấp máy vẫn dùng chung giữa vùng cũ và vùng mới.
4. Kiểm tra số lượng, thời gian và cảnh báo, gồm các cài đặt chưa gửi của máy này sẽ được giữ lại, số mục có chữ bị che, và các mô hình mà máy này không có của agent, lịch hoặc hội thoại. Bấm **Khôi phục từ GitHub** rồi xác nhận. B nhập và đối chiếu dữ liệu khi lịch vẫn tạm dừng và chưa nhận quyền ghi. Đối chiếu agent, bộ nhớ, hồ sơ và tài khoản, kỹ năng, kênh, hội thoại, tệp, lịch chạy và múi giờ. Chỉ bấm **Xác nhận và bật lịch** khi dữ liệu đúng. Khi đó B kiểm tra lại phiên và quyền ghi trước khi chạy lịch. Đăng nhập lại và điền các bí mật còn thiếu ở máy đích. Tránh chỉnh sửa dữ liệu trong khi chờ xác nhận. Lặp lại quy trình từ B khi quay về A. OpenBot không gộp hai lịch sử. Giữ riêng các thay đổi trên máy đích chưa được đồng bộ.
5. Nếu có lỗi nhập, không bật lịch. Chọn lại bản lưu và vùng dữ liệu mới nếu đã nhập dở. Nếu máy giữ quyền bị mất, máy còn lại chỉ kiểm tra được bản lưu, không tự giành khóa. Cần quy trình phục hồi riêng để bảo đảm máy cũ không còn chạy lịch.

## Khi máy đích không nhập được bản đã chuyển

Dùng cách này khi A đã chuyển quyền, B báo lỗi khi nhập bản lưu, và dữ liệu gốc vẫn còn ở A. Ví dụ là bản lưu do bản thử nghiệm 4 tạo.

1. Chắc chắn không máy nào khác đang giữ quyền ghi hay đang chạy lịch. Bước 3 bỏ khóa ghi, nên làm khi máy khác còn chạy sẽ khiến hai máy cùng chạy lịch.
2. Cài cùng một bản OpenBot mới trên cả hai máy. Giữ nguyên kho đang dùng. Khi đồng bộ đã bật, OpenBot không cho đổi sang kho khác.
3. Trên GitHub, xóa nhánh `openbot-session-v1` của kho đồng bộ. Bản lưu trên GitHub mất theo nhánh này, nên chỉ xóa khi A mở được và còn đủ dữ liệu.
4. Ở A, bấm **Bật đồng bộ** để gửi bản mới, kiểm tra cảnh báo, rồi chuyển lại sang B vào vùng dữ liệu mới.

Không xóa tệp `openbot-session-state.json`. Tệp này ghi A đang dùng vùng dữ liệu nào. Nếu A mới lưu mà chưa chuyển quyền thì không cần các bước trên, chỉ cần lưu lại bằng bản mới.

## Máy đích tải những gì?

- Luôn đọc lại danh mục mã hóa từ nhánh hiện hành. Máy trắng lấy đủ các phần của bản mới nhất. Máy đã có dữ liệu xuất tạm vùng hiện tại để đối chiếu với danh mục. Bộ nhớ đệm tại `session-block-cache-v1` nằm ngoài thư mục làm việc, dùng mã hóa riêng cho bản sao cục bộ. Mỗi lần dùng lại đều xác thực, kiểm tra kích thước và SHA-256. Chỉ tải phần còn thiếu, thay đổi hoặc hỏng mà không có bản sao hợp lệ khác. Mất kết nối thì kiểm tra lại để dùng tiếp các phần đã tải đủ.
- So sánh theo phần dữ liệu. Tách riêng nội dung của tối đa 256 tệp đầu tiên đủ điều kiện, gồm tệp làm việc, tệp đính kèm hoặc tệp từ 64 KiB, có mục tiếp theo trong ZIP. Những phần chứa nhiều tệp có thể đổi khi một tệp bên trong đổi. Các phần không đổi có thể được dùng lại cả khi đã bỏ lỡ nhiều lần lưu. Khi lưu thường, máy gửi chỉ tải lại và kiểm tra danh mục cùng các phần mới gửi. Với phần dùng lại, máy gửi kiểm tra đường dẫn và mã Git trong [cây tệp trả về](https://docs.github.com/en/rest/git/trees#get-a-tree), không tải nội dung. Nếu GitHub trả cả kích thước, máy đối chiếu thêm số byte. Thiếu mục, sai mã hoặc sai kích thước thì dừng trước khi đổi nhánh. Nếu nội dung từ xa hỏng nhưng thông tin trong cây vẫn khớp, lần kiểm toàn bộ trước khi chuyển máy mới phát hiện được. Lượng tải về của một lần sửa nhỏ vì vậy theo kích thước các phần đã đổi, cộng danh mục (khoảng 350 byte mỗi phần, tối đa 768 phần). Trước khi chuyển máy, máy gửi vẫn tải và kiểm tra toàn bộ.
- Nếu vùng đích có dữ liệu và khác lần đã lưu hoặc chưa có mốc đối chiếu, OpenBot cảnh báo có thể còn thay đổi chưa gửi. Chỉ có thể nhập vào vùng trống. Thay đổi phát sinh sau lúc kiểm tra làm mất hiệu lực xác nhận. Vùng cũ vẫn giữ bản làm việc riêng. Thư viện kỹ năng nằm riêng trong vùng mới. Các thiết lập cấp máy được đối chiếu theo từng mục, xem phần dưới. Trước khi đổi vùng hoặc nhập, OpenBot lưu riêng phần cài đặt xuất được của máy đích trong `session-local-preferences` tại thư mục dữ liệu máy chủ. Đây là bản JSON cục bộ đã qua bộ lọc xuất, không mã hóa, dùng để đối chiếu thủ công. Bảo vệ quyền truy cập thư mục.
- Với cài đặt cấp máy (múi giờ, hướng dẫn chung, giới hạn, cảnh báo máy, thông báo...), OpenBot so sánh ba giá trị: giá trị đã gửi hoặc nhận lần trước, giá trị hiện tại và giá trị trong bản lưu. Mục chưa đổi trên máy này nhận giá trị trong bản lưu. Mục đã đổi mà chưa gửi được **giữ nguyên**, và cảnh báo nêu rõ mục đó ngay ở bước **Kiểm tra bản lưu**, trước khi xác nhận nhập. Khi có mục được giữ hoặc sẽ bị thay, cảnh báo nêu cả đường dẫn thư mục chứa bản sao cài đặt hiện tại. Khi chưa có mốc lần trước, giá trị khác mặc định được coi là chưa gửi. Giá trị trùng mặc định không thể nhận ra là lựa chọn riêng nên sẽ theo bản lưu. Cài đặt đổi sau bước kiểm tra làm mất hiệu lực xác nhận. Lần lưu sau khi máy này nhận quyền sẽ gửi giá trị đã giữ. Tên và biểu trưng máy chủ đích, người phụ trách cảnh báo máy luôn được giữ. Đối chiếu theo cả mục, không gộp từng trường bên trong một mục. Tệp trạng thái chỉ lưu mã băm của mốc cài đặt, không lưu nội dung.
- Sau khi nhập, OpenBot xuất lại và đối chiếu nội dung tin nhắn, cảm xúc tin nhắn, bộ nhớ, tên và mô tả agent, từng lịch (lệnh, giờ chạy, bật hay tắt), kênh, luồng con, hồ sơ mô hình (cả thứ tự các mô hình bên trong), nội dung kỹ năng chung, kích thước và mã kiểm tra ZIP của tệp làm việc, tệp đính kèm và tệp dùng chung. Mỗi tệp và tin nhắn được so cùng với agent, kênh hoặc luồng sở hữu nó, tệp đính kèm so cả tên. Mô hình và mức suy luận của từng agent cũng được so. Mức suy luận mà máy đích không có thì dùng mặc định và được cảnh báo từ bước kiểm tra. Mô hình máy đích không có vẫn được thay kèm cảnh báo, không chặn việc nhập. Từng cài đặt cấp máy cũng được đọc lại. Cài đặt nào không ghi được, chẳng hạn múi giờ, sẽ được nêu tên trong cảnh báo. Nếu đối chiếu thất bại, máy không nhận quyền ghi và lịch vẫn dừng. Khi đó các cài đặt không xung đột có thể đã được áp dụng, dùng bản sao cài đặt nêu ở cảnh báo để so lại. Chưa đối chiếu mô hình chọn riêng cho từng hội thoại hoặc lịch, tên hội thoại, lịch sử các lần chạy, quyền truy cập và trạng thái ẩn của agent, bố cục thanh bên, màu ảnh đại diện và thứ tự từng tin. Khi chủ máy xác nhận, máy đích kiểm tra lại dữ liệu cục bộ và chỉ nhận quyền ghi nếu nhánh chưa đổi. Nếu mất phản hồi sau khi nhận quyền, bấm xác nhận lại để đối chiếu.
- Cần dung lượng cục bộ cho bộ nhớ đệm, gói tạm, vùng mới và vùng cũ được giữ lại. Các phần đệm cũ được dọn sau khi xác minh xong gói. Nếu hết chỗ, thao tác có thể dừng. Dùng cùng bản phần mềm trên hai máy.

## Phạm vi và giới hạn

- Dùng nội dung mà chức năng xuất toàn máy chủ hỗ trợ, bổ sung hồ sơ mô hình, tham chiếu tài khoản, biểu cảm tin nhắn và luồng con của kênh. Dữ liệu phát sinh sau lần lưu thành công gần nhất chưa được bảo vệ. Lượt đang viết được nhập như lượt gián đoạn. Các định danh nội bộ được tạo lại khi nhập.
- Không chuyển kho mật khẩu, thông tin đăng nhập và mã truy cập của dịch vụ. Bộ lọc bỏ qua một số đường dẫn riêng tư, che mẫu bí mật nhận diện được trong dữ liệu có cấu trúc và để lại trên máy các tệp có mẫu đáng ngờ (xem **Tệp ở lại trên máy**). Chữ bị che đổi thành `[redacted]`, có thể gồm cả chữ vô hại như `token = getToken(user)`. Trong tin dài, chỉ khối chứa phần giống bí mật bị che, phần chữ trước và sau vẫn còn. Nếu khối đó thiếu dấu đóng, chữ từ khối đó đến hết tin bị che. Sau mỗi lần lưu và ở bước **Kiểm tra bản lưu**, cảnh báo nêu số mục vừa bị che, không tính chữ `[redacted]` có sẵn. Chữ gốc chỉ còn ở vùng dữ liệu đã viết ra nó, không trở lại khi chuyển B → A, và các bản lưu tiếp theo từ B có cảnh báo riêng về việc này. Tên tệp bị che vẫn giữ phần mở rộng. Số này không tính nội dung bên trong tệp, vì tệp không bị che. Tệp nhị phân, nội dung tùy ý và hội thoại có thể chứa bí mật không nhận diện được. Rà soát trước khi bật. Tệp tạm dạng rõ nằm trong `session-staging` trong lúc xử lý và có thể còn sót nếu tiến trình bị dừng đột ngột.
- Tối đa 1 GiB cho một lần xuất. Gói ZIP lưu nguyên nội dung rồi được chia thành các phần tối đa 4 MiB. Từng phần được nén deflate trước khi mã hóa AES-256-GCM. Bản nén chỉ được dùng khi nhỏ hơn, nên ảnh, video và tệp đã nén gần như giữ nguyên dung lượng. Việc quét bí mật và mã SHA-256 tính trên nội dung gốc. Danh mục ghi kiểu nén, kích thước nén và kích thước gốc. Khi tải về, dữ liệu được xác thực, giải nén không vượt quá kích thước gốc đã ghi, rồi kiểm tra kích thước và SHA-256. Sai ở bước nào cũng bị từ chối. Các giới hạn dung lượng vẫn tính theo kích thước gốc. Người xem được kho có thể thấy kích thước sau nén của từng phần, không thấy nội dung. Danh mục cũng mã hóa. Tái sử dụng phần đã có cùng nội dung. Mỗi lần kiểm tra vẫn phải đọc lại dữ liệu nguồn. Không dùng Git LFS. Danh mục có số định dạng 3. Bản này vẫn đọc được danh mục định dạng 2 (chưa nén) và giữ lại các phần cũ không đổi, nên phần cũ chỉ được nén khi nội dung đổi. Bản thử nghiệm cũ gặp định dạng 3 sẽ dừng với lỗi kiểm tra khóa và tính toàn vẹn, không nhập dữ liệu. Hãy cài cùng bản mới trên cả hai máy. Khi nội dung đầu tệp ZIP thay đổi, vị trí các phần sau có thể dịch chuyển và phải tải lên lại.
- Quyền ghi áp dụng cho nhánh đồng bộ và bộ hẹn giờ chạy lịch của OpenBot. Mỗi cập nhật tạo một commit không có cha. Sau khi đọc lại danh mục và kiểm tra các phần như trên, OpenBot dùng [updateRefs](https://docs.github.com/en/graphql/reference/git#updaterefs) để thay duy nhất nhánh đồng bộ nếu mã commit cũ còn khớp. Bản lưu và quyền ghi thay đổi cùng lúc. Nếu mất phản hồi sau khi GitHub đã nhận, tải lại để đối chiếu mã bản lưu. Khi chưa xác nhận, máy gửi vẫn tạm dừng lịch. Tránh sao chép mã máy, sửa thủ công nhánh, dùng webhook ngoài hoặc tiếp tục làm việc thủ công trên máy cũ. Chưa khóa mọi thao tác cục bộ, chưa có cơ chế tiếp quản cưỡng bức. Vùng mới nằm tại `session-workspaces/<id>`. Không xóa bản cũ khi chưa xác minh xong.
- Cảnh báo có giới hạn. Kiểm tra số lượng không thay thế việc mở tệp, kiểm tra từng lịch và gửi tin nhắn thử. Giữ bản sao độc lập trước chuyển máy thật.

## Dung lượng và giới hạn vận hành

- Nhánh đồng bộ chỉ trỏ đến một commit độc lập, gồm danh mục mã hóa và tối đa 768 phần. Mỗi phần có thêm 28 byte khi mã hóa, tính sau khi nén. Gói ZIP tối đa 1 GiB, tính cả cấu trúc của gói. Các giới hạn sẵn có của chức năng chuyển dữ liệu vẫn áp dụng.
- GitHub [chặn tệp lớn hơn 100 MiB và khuyến nghị kho dưới 1 GB, rất nên dưới 5 GB](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github). [Các bản cũ có thể còn trong bộ nhớ đệm](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). Dữ liệu đã gửi trước khi mất mạng cũng có thể còn trên GitHub. Không có cam kết dung lượng thực bằng một bản hoặc thời điểm thu hồi dữ liệu cũ.
- [Giới hạn tạo nội dung](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#about-secondary-rate-limits) thường là 80 yêu cầu/phút và 500 yêu cầu/giờ, có thể thấp hơn. Mỗi phần mới cần một yêu cầu ghi, ngoài danh mục, cây, commit và cập nhật nhánh. Bản lớn có thể bị giới hạn trước mốc 1 GiB. Chưa đo tốc độ hay dung lượng bằng kho thật.
- Nếu không xác minh được quyền ghi, lịch tự động có thể tạm dừng. Kiểm tra lại kết nối và trạng thái máy chủ. Không bật song song hai lịch bằng tay.

## Kiểm thử cục bộ

Các bài thử dưới đây dùng máy chủ và tài khoản giả. Không cần mã GitHub thật.

```powershell
# Chạy từ thư mục gốc của bản mã thử trên ổ C, đã cài các thư viện của dự án.
bun scripts/instance-transfer-everything-e2e.ts --session-only
bun --preload ./scripts/team-api-routes-e2e-electron.mjs scripts/team-api-routes-e2e.ts --session-only
bun run typecheck:node
bun run typecheck:renderer
bun run typecheck:contracts
bun run typecheck:i18n
bun run test:instance-transfer
```

Báo cáo hai lệnh đầu nằm trong `.openbot-build/instance-transfer-everything-e2e/session-report.json` và `.openbot-build/team-api-routes-e2e/session-report.json`. Tệp `.openbot-build/instance-transfer-everything-e2e/session-metrics.json` ghi riêng dung lượng các khối mã hóa hiện hành, lượng tải về và tổng dung lượng khối mà mô phỏng còn giữ. Số byte được tính sau khi giải mã Base64, trước giải mã AES. Không bao gồm giao thức mạng, cây hay commit Git. Trước phát hành, cần thử hai tiến trình độc lập, lịch đến hạn thực tế, ngắt mạng giữa lúc gửi, mở lại sau sự cố, vùng dữ liệu sau khởi động lại và quyền đọc ghi với kho thử riêng tư đã được cho phép.
