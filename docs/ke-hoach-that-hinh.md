# Thất Hình — Kế hoạch làm demo Đêm Hoa Đăng

**Mục tiêu đầu tiên** là để một người chưa đọc truyện cắm tay cầm vào máy Windows, chơi từ đầu đến cuối trong 45–60 phút và muốn biết ai đã giết Thất Kiệt. Bản demo kết thúc sau trận Thiết Diện Lang Quân, trước khi lộ thân phận Minh Thu.

Đây là kế hoạch đề xuất cho nhóm ba người toàn thời gian. Các ô trống là việc cần làm hoặc cần kiểm chứng. Lịch, engine và ngân sách chưa được chốt. Tài liệu có tiết lộ cốt truyện.

## 1. Bắt đầu từ đâu?

| Thời điểm | Người phụ trách | Việc cần làm | Kết quả có thể xem hoặc chơi |
|---|---|---|---|
| Ngày 1 | Lập trình | Chạy bản offline, ghi cấu hình máy, quay lại một trận ngoài rừng và một trận boss | Hai video làm mốc so sánh |
| Ngày 2 | Thiết kế kiêm lập trình | Chọn đoạn chơi thử 5 phút với Cảnh Dương, một nhóm địch và một boss | Sơ đồ đường đi, điểm hồi sinh và điều kiện thắng |
| Ngày 3 | Họa sĩ nhân vật | Chốt tỷ lệ người, chiều kiếm, điểm đặt chân, vẽ thử một nhát chém | Đòn đánh nhìn rõ ở kích thước thật trong game |
| Ngày 3 | Họa sĩ môi trường | Dựng một góc cối xay, phân lớp tiền cảnh, nền và vùng va chạm | Cảnh sáng và tối ở cùng góc máy |
| Ngày 4 | Cả nhóm | Ghép nhân vật vào cảnh, kiểm tra trúng đòn, né và đỡ | Video chậm có hiển thị vùng trúng đòn |
| Ngày 5 | Cả nhóm | Cho ba người mới tự chơi, ghi chỗ họ mắc và thời gian sửa | Danh sách ba vấn đề cần giải quyết trước khi làm tiếp |

### Chạy lại bản hiện có

Tại thư mục gốc chạy lệnh sau.

```sh
./run-project --offline
```

Mở [bản tham quan bốn vùng](http://127.0.0.1:5173/?practice=story&tour=1) hoặc [bảng boss thử nhanh](http://127.0.0.1:5173/?practice=story&tour=1&panel=boss). Dùng [cốt truyện hiện tại](http://127.0.0.1:5173/?practice=story) để kiểm tra tiến trình từ đầu. Bản tham quan dùng vùng lưu riêng. Sao lưu tiến độ trước khi thử chuyển định dạng.

Khi môi trường pnpm đã sẵn sàng, mở terminal khác ở thư mục gốc để chạy kiểm tra.

```sh
pnpm test
pnpm exec tsx scripts/ash-check.ts
pnpm build
```

Ghi lại phiên bản code, hệ điều hành, tay cầm, lệnh và lỗi gặp phải. Những bài kiểm tra này phục vụ bản TypeScript hiện có. Luồng truyện mới sẽ cần bài kiểm tra riêng.

## 2. Tận dụng những gì đang có

| Đã có trong dự án | Dùng làm gì cho demo | Việc còn thiếu |
|---|---|---|
| [Truyện 42 chương](../story.md) | Nguồn chính cho lời thoại, sự kiện và manh mối | Chuyển chương 1–9 thành cảnh chơi, xác định ai biết điều gì ở mỗi cảnh |
| [Lõi chiến đấu](../packages/battle-core/src/) | Đối chiếu combo, né, đỡ, hất tung, hit stop và AI | Ghi lại thời điểm ra đòn và kết quả để so sánh giữa các bản |
| [Làng Tro Tàn](../apps/web/src/adventure/) | Thử di chuyển, camera, tương tác, chuyển cảnh và lưu tiến độ | Làm tuyến Vân Đài riêng, tách dữ liệu nhiệm vụ khỏi bản thử cũ |
| [Hiển thị boss](../apps/web/src/bossSprites.ts) và [hiệu ứng](../apps/web/src/bossFx.ts) | Tham khảo cách đồng bộ hình ảnh với thời điểm gây sát thương | Tạo Thiết Diện Lang Quân với chuyển động và quy luật riêng |
| [Điều khiển](../apps/web/src/controls.ts) và [đổi nút](../apps/web/src/bindings.ts) | Giữ cảm giác tay cầm người chơi đã quen | Kiểm tra giao diện, hướng dẫn, ngắt và cắm lại tay cầm |
| [Ghi công bản đồ cũ](../apps/web/public/ash/credits.html) | Điểm bắt đầu để rà nguồn tài sản | Kiểm kê cả nhân vật, nền, font, âm thanh và nội dung AI trong bản đóng gói |

Giữ bản 3v3, chế độ tập và máy chủ hiện tại làm đối chiếu. Demo mới ưu tiên một người chơi offline. Chưa đưa PvP, tài khoản, tuyển 36 tướng, thế giới mở, lồng tiếng toàn bộ hay phần hai vào lịch sản xuất.

## 3. Chọn engine bằng cùng một đoạn chơi

Trong hai tuần đầu, giữ TypeScript + PixiJS làm mốc. Thử đóng gói Windows bằng Electron. Dành tối đa năm ngày lập trình để dựng một cảnh nhỏ bằng Godot 4 + C# nếu nhóm muốn đánh giá chuyển engine. Dùng chung hình, máy thử và tay cầm. Chỉ chuyển phần cần thiết để so sánh.

- [ ] Chạy qua một đoạn địa hình có vật che, đổi hướng, khóa mục tiêu và đổi mục tiêu.
- [ ] Chém nhẹ, chém nặng, né, đỡ đúng nhịp và thử một đòn hất tung.
- [ ] Dựng một đòn boss có báo trước. Đối chiếu khung hình kiếm chạm và lúc trừ máu.
- [ ] Đo trên cùng máy ở 1080p, chạy ba lượt sau khi tải xong và đo riêng lần mở đầu.
- [ ] Nhờ họa sĩ sửa vị trí vật cản, đổi hiệu ứng và xuất lại bản chơi. Ghi thời gian cần lập trình viên hỗ trợ.

| Chỉ số cần ghi | PixiJS + Electron | Godot + C# |
|---|---|---|
| Máy thử, phiên bản và ngày đo | Chưa đo | Chưa đo |
| FPS trung bình và thời gian khung hình ở phân vị 95 | — | — |
| Số lần khựng trên 50 ms trong 5 phút | — | — |
| Thời gian từ nhấn nút tới chuyển động đầu tiên, đo qua video | — | — |
| Thời gian từ lúc sửa cảnh đến khi chơi lại được | — | — |
| Số ngày ước tính để khôi phục các cơ chế bị thiếu | — | — |

**Quyết định cuối tuần 2.** Ưu tiên giữ PixiJS nếu bản Windows đạt mục tiêu 60 FPS trên máy đã chọn, điều khiển tốt và nhóm tự làm cảnh được. Chỉ chuyển sang Godot khi có lợi ích đo được về làm cảnh hoặc hiệu năng và nhóm chấp nhận lịch chuyển đổi. Nếu chưa đủ dữ liệu, tiếp tục demo trên bản hiện tại. Không duy trì hai bản game đầy đủ.

## 4. Kịch bản chơi 45–60 phút

| Cảnh | Phút | Người chơi làm gì | Điều cần đọng lại |
|---|---:|---|---|
| Bếp Vân Đài | 5–7 | Phát cháo, giúp bà Từ, gặp A Đào, mang trứng cho Hoài Sơn | Hiểu vì sao Cảnh Dương gọi nơi này là nhà |
| Sân luyện kiếm | 8–10 | Tỉ thí, học né và đỡ, bước sang trái che sườn cho Hoài Sơn | Nhớ câu “Tiểu sư đệ, đỡ huynh một kiếm!” |
| Gốc lê | 5–7 | Chôn bảy vò rượu trong hồi ức rằm tháng ba, nghe người trên cành đếm bước | Ghi nhớ con số 17 mà chưa biết nó dùng làm gì |
| Đêm hoa đăng | 8–10 | Trở về rằm tháng tám, buộc vòng cho A Đào, kiểm vé, nghe chuông rồi chạy ngược lên núi | Thấy chiếc vòng xuất hiện ở nơi đáng lẽ không thể có |
| Bến Cỏ Lau và đường về | 8–11 | Gặp Sơ Cửu, tìm người sống sót, nhận ra căn bếp cũ, thử combo ngoài rừng | Cảm nhận sự mất mát qua địa điểm từng đi qua |
| Cối xay | 11–15 | Đọc bước chân, đánh Thiết Diện, nhận mảnh sứ và mở sổ điều tra | Có một câu hỏi cụ thể để tiếp tục phần một |

### Những chi tiết phải giữ đúng

- [ ] Minh Thu xuất hiện trong sinh hoạt chung. Tránh cận cảnh bí hiểm, lời độc thoại tiết lộ thủ phạm hoặc ghi tên hắn trong mục tiêu điều tra.
- [ ] Cho người chơi từng được sáu huynh đệ nhường việc dễ và nhận công đầu. Để dành lời khai của các nạn nhân cho phần hai.
- [ ] Lưu mảnh sứ đầu tiên với đúng ký hiệu **氵** và số **47**. Dùng font hiển thị được chữ này ở mọi cỡ giao diện.
- [ ] Người bỏ qua đoạn phim vẫn nhận manh mối. Khi tải lại sau trận, mảnh sứ chỉ tồn tại một lần.
- [ ] Màn kết cho xem lại mảnh sứ và nghe tiếng bước chân. Không giải câu đố sáu mảnh ngay trong demo.

## 5. Các mốc sản xuất

### Mốc 1 · Tuần 1–2 · Có bản thử trên Windows

- [ ] Hoàn thành phép so sánh ở mục 3 và ghi quyết định engine.
- [ ] Chọn máy Windows yếu nhất nhóm muốn hỗ trợ, lưu cấu hình cụ thể.
- [ ] Tạo bản chạy được trên máy sạch, không yêu cầu cài Node, pnpm hay chạy server riêng.
- [ ] Chốt nguồn mỹ thuật, kích thước nhân vật, tốc độ animation và vị trí chân.

**Đạt khi** người ngoài nhóm tải bản thử, mở được và đánh xong một trận bằng tay cầm.

### Mốc 2 · Tuần 3–6 · Đánh một trận thấy đã tay

- [ ] Làm Cảnh Dương với đứng, chạy, xoay hướng, né, đỡ, trúng đòn, ngã và đứng dậy.
- [ ] Giữ X/Y đánh nhẹ/nặng, A né, RB đỡ, LT khóa và B tương tác. Hướng dẫn lấy nhãn từ cấu hình đổi nút.
- [ ] Thử X → Y, X → X → Y, X → A → X và chuỗi trên không. Dùng cùng quy tắc nhận nút ngoài rừng và trong trận boss.
- [ ] Cho đòn nhẹ hồi nhanh, đòn nặng có nhịp lấy đà và dừng hình rõ hơn. Kiểm tra ở tốc độ thường và quay chậm.
- [ ] Khi hết nộ, báo rõ vì sao không né hoặc tung chiêu được. Vẫn cho đánh thường và đỡ.
- [ ] Chỉ bật đổi đồng đội khi cảnh có đồng đội điều khiển được. Luôn có cách kết thúc Air Combo khi đi một mình.
- [ ] Thiết Diện có ít nhất hai kiểu tấn công phân biệt được bằng tư thế. Đủ 17 bước thì bổ búa về cửa cối xay, để lộ khớp gối. Thử đổi nhịp ở nửa sau mà không phá quy luật.
- [ ] Tạo checkpoint trước boss, chơi lại nhanh và bỏ qua cảnh đã xem.

**Đạt khi** ít nhất 4/5 người mới tự thực hiện được một combo và nhận ra cách tránh đòn bổ búa sau tối đa ba lần thử. Ghi riêng kết quả của người chơi bàn phím.

### Mốc 3 · Tuần 7–10 · Chơi liền mạch từ bếp đến cối xay

- [ ] Dựng sáu cảnh ở mục 4 bằng hình tạm đã rõ nguồn. Tái dùng bếp trước và sau thảm sát.
- [ ] Mỗi cảnh có điều kiện vào, mục tiêu, sự kiện hoàn tất, điểm lưu và vị trí trở lại khi tải game.
- [ ] Tách thoại, tên người nói, điều kiện và mã câu khỏi phần hiển thị. Kiểm tra dấu tiếng Việt, xuống dòng và cỡ chữ.
- [ ] Làm sổ manh mối, menu tạm dừng, chỉnh âm lượng, đổi nút, bật tắt rung và giảm chớp sáng.
- [ ] Tách save demo khỏi hai vùng lưu cũ. Ghi phiên bản save, giữ bản dự phòng và thử thoát giữa lúc chuyển cảnh.
- [ ] Chạy thử từ đầu với tay cầm, sau đó chạy lại bằng bàn phím, bỏ qua mọi đoạn phim.

**Đạt khi** chơi hết từ bản cài mới, thoát rồi vào lại đúng tiến độ, không dùng lệnh debug và không cần backend.

### Mốc 4 · Tuần 11–14 · Hoàn thiện hình ảnh và âm thanh

- [ ] Khóa thiết kế Cảnh Dương, sáu huynh đệ, Minh Thu, bà Từ, A Đào, Sơ Cửu và Thiết Diện. Nhân vật chỉ xuất hiện trong thoại có thể dùng chân dung và ít tư thế.
- [ ] Dùng ánh sáng, bóng chân và vật che để định chiều sâu. Không để mái nhà, cây hay hiệu ứng che động tác báo đòn.
- [ ] Làm riêng tiếng kiếm nhẹ, nặng, va chạm khi đỡ, tiếng chuông và bước chân Thiết Diện. Kiểm tra trận boss cả khi tắt tiếng.
- [ ] Dọn khỏi gói phát hành các asset tạm, bảng chọn tướng cũ, phím bỏ qua boss và đường dẫn thử nội bộ.
- [ ] Mời 10–15 người chưa đọc truyện chơi kín. Không giải thích trước ai đáng nghi.

**Đạt khi** phần lớn người thử kể được vì sao Cảnh Dương quay về núi, nhớ một huynh đệ và biết mảnh sứ là đầu mối. Nếu nhiều người đoán đúng Minh Thu ngay, hỏi chi tiết nào làm lộ rồi sửa cảnh đó.

### Mốc 5 · Tuần 15–20 · Chuẩn bị demo Steam

- [ ] Hoàn thành checklist phát hành ở mục 7. Bắt đầu thủ tục tài khoản và kiểm kê quyền sử dụng từ tuần đầu.
- [ ] Chạy liên tục ít nhất một giờ trên máy mục tiêu. Thử mất kết nối tay cầm, đổi cửa sổ, tạm dừng khi boss ra đòn và chơi lại sau khi chết.
- [ ] Chốt một bản ứng viên, lưu mã phiên bản, cách quay lại bản ổn định và danh sách lỗi còn biết.
- [ ] Kiểm tra từ tài khoản thử trên máy sạch, tải qua Steam, chơi offline sau cài đặt và cập nhật mà vẫn giữ save.
- [ ] Công bố sau khi trang và bản phát hành đã qua các bước xét duyệt áp dụng. Theo dõi lỗi và phản hồi trong 72 giờ đầu.

**Điều kiện phát hành nội bộ** là không còn lỗi đã biết gây mất save, văng game lặp lại, kẹt nhiệm vụ hoặc buộc dùng chuột giữa luồng tay cầm. Nếu trễ lịch, cắt cảnh phụ và hiệu ứng trang trí trước.

## 6. Ai làm gì và tốn bao nhiêu?

| Vai trò | Trách nhiệm chính | Bàn giao mỗi tuần |
|---|---|---|
| Chủ dự án kiêm thiết kế và lập trình | Chốt phạm vi, điều khiển, chiến đấu, quest, lưu game, bản Windows | Bản chơi được và danh sách quyết định |
| Họa sĩ nhân vật kiêm diễn hoạt | Tư thế, vũ khí, khung ra đòn, chân dung | Bộ động tác xem được trong game và tệp nguồn |
| Họa sĩ môi trường kiêm kỹ thuật hình ảnh | Cảnh, ánh sáng, vật che, VFX và tối ưu | Cảnh chơi được trên máy mục tiêu |
| Cộng tác viên theo đợt | Nhạc, âm thanh, kiểm thử máy khác, dịch thuật, trailer | Tệp gốc, bản xuất và điều khoản sử dụng |

Nếu chỉ tuyển được một người, ưu tiên họa sĩ diễn hoạt chiến đấu. Nếu người phụ trách lập trình bị quá tải, giảm số cảnh tương tác hoặc bổ sung lập trình viên trước khi nhận thêm tính năng.

### Ngân sách sơ bộ

- **Demo** dự trù 15–20 tuần với ba người toàn thời gian, tương đương 45–60 tuần công. Nếu chuyển toàn bộ combat sang Godot, lập dự toán riêng sau phép thử. Lịch trên giả định tái sử dụng được phần lớn công việc cũ.
- **Phần một** tạm định hướng 14–20 giờ chơi trong 18–30 tháng với nhóm ba người. Chỉ lập lịch chi tiết sau khi đo thời gian làm xong một boss và một khu vực hoàn chỉnh.
- **AI văn bản và code** tạm giữ khoảng 10–25 triệu token cho demo và 50–150 triệu cho toàn phần một, đã gồm demo. Đây là khoảng dự trù từ buổi trao đổi, chưa có số đo sử dụng thực tế. Không cộng hai khoảng. Tách riêng chi phí ảnh, video, nhạc và giọng nói.
- **Tiền mặt** tính theo số tháng làm việc nhân chi phí nhân sự mỗi tháng, cộng thuê ngoài, công cụ, tài sản, thiết bị thử và phí nền tảng. Nếu tự làm, vẫn ghi số giờ công để biết có đủ thời gian.

| Khoản cần theo dõi | Dự toán | Thực tế | Cách kiểm tra |
|---|---:|---:|---|
| Công lập trình, mỹ thuật, sản xuất | — | — | Ngày công theo vai trò |
| Token đầu vào, đầu ra, cache nếu có | — | — | Báo cáo sử dụng theo model hoặc gói dịch vụ |
| Tạo hình, nhạc, âm thanh, dịch thuật | — | — | Chi phí cho mỗi sản phẩm dùng được |
| Máy thử, phần mềm, giấy phép và Steam | — | — | Hóa đơn và điều khoản |

Sau hai tuần, tính lại từng nhóm việc bằng số lượng còn lại nhân chi phí trung bình đã đo. Ghi cả công sửa lại. Nếu công cụ không hiển thị token, dùng chi phí thực trả và thời gian hoàn thành thay cho số đo suy đoán.

## 7. Checklist Steam và quyền sử dụng

- [ ] Xác định người hoặc đơn vị đứng tên phát hành, chuẩn bị thông tin nhận tiền, thuế và xác minh theo [Steam Direct](https://partner.steamgames.com/steamdirect). Kiểm tra phí và lịch chờ khi đăng ký.
- [ ] Lập bảng cho từng tài sản với đường dẫn, tác giả, nguồn, giấy phép, phạm vi thương mại, quyền sửa, yêu cầu ghi công và bằng chứng. Kiểm tra cả nội dung chưa dùng nhưng vẫn được sao chép vào thư mục build.
- [ ] Thay hoặc loại mọi tài sản chưa xác minh quyền phát hành, đặc biệt sprite Pokémon và các gói tải lại thiếu nguồn. Kiểm tra điều kiện của asset mua trên cửa hàng khi dùng với engine đã chọn.
- [ ] Lưu danh sách phần hình ảnh, âm thanh và văn bản có AI hỗ trợ được người chơi tiếp nhận. Khai báo đúng nội dung thực tế, bạo lực và chủ đề nhạy cảm theo [Steam Content Survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey).
- [ ] Chuẩn bị tên, mô tả ngắn, ảnh bìa, ảnh chụp thật trong game, trailer gameplay, cấu hình đã kiểm tra, ngôn ngữ và kênh nhận lỗi.
- [ ] Tạo ứng dụng demo, liên kết App ID demo với game chính và thử nút tải từ trang Coming Soon theo [hướng dẫn Steam Demos](https://partner.steamgames.com/doc/store/application/demos).
- [ ] Gửi trang và bản build để xét duyệt theo [quy trình Steamworks](https://partner.steamgames.com/doc/store/review_process). Chừa thời gian sửa trước khi thông báo ngày mở demo.
- [ ] Chỉ quảng bá Steam Cloud, achievement, Steam Deck hay ngôn ngữ bổ sung sau khi kiểm thử tương ứng. Quyết định và thông báo rõ save demo có được chuyển sang bản chính hay không.

## 8. Sau khi có phản hồi

| Câu hỏi | Dữ liệu cần ghi | Cách xử lý |
|---|---|---|
| Người chơi dừng ở đâu? | Cảnh cuối, phút chơi và lý do tự kể | Sửa đoạn gây mắc trước khi thêm bản đồ |
| Có đọc được đòn không? | Đòn gây chết, số lượt thử, cảm nhận về cửa sổ né | So lại video, tư thế báo đòn và thời điểm va chạm |
| Họ nhớ ai nhất? | Tên hoặc hành động họ tự nhắc tới | Viết thêm tương tác cho huynh đệ còn mờ nhạt |
| Họ muốn điều tra tiếp điều gì? | Câu hỏi đầu tiên sau màn kết | Chỉnh cách trao manh mối và nhịp kết |
| Nhóm có làm tiếp được không? | Tuần công, chi phí và số lượt sửa cho mỗi cảnh | Chốt lại số boss, khu vực và lịch sản xuất |

### Thứ tự mở rộng phần một

1. **Chương 10–14** — Bốn cuộc điều tra còn lại và hang Tàng Phong. Dựng hệ thống đồng hành của Minh Thu.
2. **Chương 15–19** — Năm trận với người thân. Mỗi trận cần một ký ức đời thường, một cơ chế riêng và một hành động cho thấy người cũ vẫn còn bên trong.
3. **Chương 20–23** — Trận hợp sức, đại sư huynh sau màn, chưởng môn và khoảng lặng khi dựng lại bếp.
4. **Chương 24–27** — Quay lại hiện trường, ghép sáu mảnh sứ, đấu Minh Thu và kết thúc ở bữa cơm. Thử với người chưa đọc truyện để kiểm tra tính công bằng của câu đố.

Giữ chương 28–42 cho phần hai. Nếu muốn thử hướng phim, dùng cảnh bảy vò rượu để dựng một đoạn thử 60–90 giây từ hình và âm thanh đã hoàn thiện. Đánh giá riêng công diễn hoạt và chi phí trước khi sản xuất một tập dài.

## 9. Mẫu ghi sau mỗi buổi thử

| Ngày / bản build | Máy / tay cầm | Cảnh | Thao tác và kết quả mong đợi | Thực tế / video | Người sửa | Đã thử lại |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — |

Cuối mỗi tuần, chọn ba lỗi ảnh hưởng nhiều nhất đến người chơi, một việc có thể bỏ và một đoạn chơi phải bàn giao vào tuần sau.
