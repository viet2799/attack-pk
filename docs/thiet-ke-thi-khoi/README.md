# Thi Khôi · Thiết kế nhân vật 2D cho Thất Hình

Bản thiết kế dùng ảnh `01_Character_Master.png` trong gói Thi Khôi làm mẫu chính. Ảnh số 02 quyết định hình dáng và vật liệu của cặp bút giá xoa. Hai ảnh Elektra trong gói tham chiếu tư thế tay. Dáng cầm thuận và ngược tiếp nối bản Tiểu Mãn đã trao đổi. Hồ sơ dùng tên **Thi Khôi** trong gói. Vị trí của nhân vật trong cốt truyện Thất Hình vẫn để mở.

## Tạo hình ở góc nhìn gameplay

| Thành phần | Quy cách |
|---|---|
| Dáng | Nữ trưởng thành, dáng mảnh, đứng trụ chân thấp, hai tay tách khỏi thân. Camera trực giao chéo từ trên xuống khoảng 35° là lựa chọn thử cho ảnh duyệt đầu. |
| Khuôn mặt | Da tro lạnh, mắt đỏ sẫm, hình xăm đen một bên mặt. Tóc đen dài, gom thành vài lọn lớn để bóng dáng rõ khi thu nhỏ. |
| Áo quần | Áo quấn xanh ngọc tối rách bất đối xứng, đai tối có tua đỏ, quần và ủng vải đen. Các vạt áo giữ mảng màu lớn để đọc được trên nền rừng. |
| Đường khâu | Sáu đường nối tay, mỗi bên ở vai, khuỷu và cổ tay. Mũi chỉ đỏ dạng chữ X thô, lệch và thưa. Thêm vết khâu ngang cổ theo chỉnh sửa trong cuộc trao đổi. Quần và ủng không có chỉ đỏ. |
| Hoại tử | Chốt **cẳng tay trái của nhân vật**, ở bên phải ảnh khi nhìn chính diện. Mảng da tím đen khô nứt, tập trung khoảng một phần ba cánh tay. Dùng cùng bên ở mọi hướng. |
| Vũ khí | Hai cây sai thép đen, cán quấn đen đan vòng vàng, mỗi cây có một mũi giữa thẳng và hai ngạnh cong. Tay phải cầm thuận. Tay trái cầm ngược, mũi dài chạy phía ngoài cẳng tay. |

## Phân lớp để dựng Spine

- Dùng `root` ở sàn giữa hai chân. Tách hông, thân, cổ, đầu, chân và ba đoạn tay để xoay đúng khớp.
- Tách bên trái và phải. Giữ màu hoại tử trên texture cẳng tay trái, chỉ đỏ trên lớp phủ riêng từng khớp. Chừa phần da và vải chồng nhau ở mép nối để khi gập tay không hở nền.
- Tách tóc trước, tóc sau, hai vạt áo và tua đai. Dùng mesh và trọng số cho tóc và vải. Hai cây sai dùng slot cứng riêng gắn với từng bàn tay. Chuẩn bị hình bàn tay thuận và ngược để kiểm tra lúc đổi tư thế.
- Thử chuyển động và tầm nhìn trước bằng một góc chéo. Sau khi duyệt, thử thêm góc đối diện bằng hình riêng để kiểm tra cẳng tay trái và hình xăm. Số hướng cuối phụ thuộc camera và cách quay nhân vật.

## Thử chuyển động theo thứ tự

1. **Idle, quay hướng và bước đi.** Đầu khựng nhẹ rồi vai và hông mới theo. Tóc và vạt áo chậm hơn thân để tạo cảm giác cơ thể đang bị kéo.
2. **Một nhánh ba đòn.** Huyết Trảm mở nhịp, Song Nha tạo đường chéo đối nhau, Luân Thi dùng vòng xoay làm đòn kết. Kiểm tra từng pose báo đòn và thu đòn trước khi làm VFX.
3. **Dash và đòn nặng.** Dash cần dáng chuẩn bị thấp, hướng di chuyển dễ đọc. Đòn nặng cần khoảng lấy đà rõ để người chơi có thời gian né hoặc đỡ.
4. **Trúng đòn, mất thăng bằng, gục và dựng dậy.** Giữ khác biệt giữa cơ thể bị giật lùi và cơ thể ngừng nhận lệnh. Các chiêu đặc biệt, tất sát và xuất hiện làm sau.
5. **Gắn sự kiện trong Unity.** Đặt mốc `footstep`, `hit`, `vfx`, `recover`. Dùng hiệu ứng mực tách riêng để chiều dài vệt và thời điểm trúng có thể chỉnh trong game.

Gói gửi kèm có ảnh mẫu và tài liệu hướng dẫn. Gói gốc không chứa rig Spine. Phiên bản Spine của m chưa được xác nhận. Ảnh duyệt dáng là một tệp PNG phẳng. Bộ lớp và rig dựng từ thiết kế đã duyệt được ghi ở mục dưới.

## Rig thử nghiệm đã dựng

- [Xem sáu động tác](thi-khoi-animation-preview.gif) dưới dạng GIF, dựng từ cùng bộ xương và keyframe dùng trong Unity.
- `rig/ThiKhoi.spine.json` là dữ liệu nhập Spine 4.2. Giữ thư mục `rig/images/` cạnh file JSON. Trong Spine 4.2 chọn **Import Data**, chọn file JSON, trỏ mục Images về `images` nếu cần, sau đó lưu thành project `.spine`. Tệp này dùng rig cutout với các ảnh nối theo khớp. Chưa mở và lưu được trong Spine Editor trên máy này.
- Bản Unity nằm ở `Assets/ThiKhoi/Generated` trong project trên ổ Data. Mở scene `ThiKhoiPreview` rồi bấm Play. Giữ A/D, phím mũi tên hoặc cần trái để xem Walk tại chỗ. Space/A để Dash, J/X để Huyết Trảm, K/Y để Song Nha, H/RB để thử trúng đòn. Các chữ cái sau dấu gạch chéo là nút tay cầm Xbox.
- Thư mục `rig-source` có hai sheet lớp rời và script tạo JSON. Bản Unity dùng SpriteRenderer và AnimationClip qua Playables. Unity đã kiểm tra vị trí và chuyển động hông khi đọc mẫu của cả sáu clip.
- Bản này có một góc nhìn, 19 xương và 17 lớp gắn vào rig. Có thêm một lớp tua đai rời trong bộ PNG để thay thế phần đã vẽ trên áo. Các chuyển động mới ở mức pose thử. Chưa có mesh weights, IK, hitbox điều khiển chiến đấu hay trọn bộ 17 action.

## Bản sau khi duyệt tạo hình

Bản đang dùng trong Unity lấy `thi-khoi-base-duyet-v2.png` làm mẫu. Các lớp mới giữ vai và tay thon, vạt áo ít lớp hơn, hoại tử hữu cơ ở tay trái và cặp sai cầm một thuận, một ngược. Đường khâu khuỷu được tách riêng để đi cùng khớp.

- [GIF duyệt chuyển động](thi-khoi-animation-approved.gif) chạy 17 clip theo thứ tự trong rig.
- [Dữ liệu nhập Spine 4.2](rig-approved/ThiKhoi.spine.json) đi cùng thư mục [các PNG tách lớp](rig-approved/images/).
- Trong Unity mở `Assets/ThiKhoi/Generated/ThiKhoiPreview.unity` và bấm **Play**. Dùng **[**, **]** hoặc **D-pad trái/phải** để duyệt 17 clip, **Enter** hoặc **Start** để xem lại, **Esc** hoặc **B** để về điều khiển thử. Các động tác di chuyển chạy tại chỗ để thử rig. Scene có thể cần mở lại nếu Unity đang hiển thị phiên bản cũ.
- Sáu clip cũ giữ tên. Mười một clip nháp bổ sung gồm chạy, quay người, Luân Thi, đòn nặng, đột kích, Ấn Chỉ, Thi Khôi Loạn Vũ, choáng, gục, đứng dậy và xuất hiện.
- Để dựng lại dữ liệu với Python và Pillow, dùng lệnh dưới đây từ thư mục này.

```sh
python3 rig-source/build_rig.py rig-source/approved-upper.png rig-source/approved-lower.png rig-approved --details rig-source/approved-grips-and-seams.png
python3 rig-source/render_preview.py rig-approved thi-khoi-animation-approved.gif
```

Bản hiện tại dùng cutout cứng ở một góc nhìn. Chưa có mesh weights, IK, hitbox, VFX nối với gameplay hay quản lý layer theo hướng. Tệp JSON chưa được xác minh trong Spine Editor và chưa lưu thành project `.spine`.
