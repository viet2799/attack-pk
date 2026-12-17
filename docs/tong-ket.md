# Vân Đài 3v3 · Tổng kết bản chơi thử

**Cập nhật ngày 16/12/2026** · [Hướng dẫn chạy và điều khiển](../README.md) · [Tra cứu 30 combo và 36 kỹ năng](./chien-dau.md)

Vân Đài là game đối kháng thời gian thực trên trình duyệt. Mỗi bên có ba nhân vật, mỗi nhân vật có 100 HP. Một nhân vật ra sân, hai nhân vật dự bị. Người chơi tự di chuyển, ngắm, tấn công, né, đỡ và đổi người. Khi một nhân vật gục, hệ thống đưa thành viên còn sống vào sân. Trận đấu kết thúc khi một đội hết người.

Bản hiện tại có thể chơi ngoại tuyến với bot hoặc đấu hai người qua máy chủ cục bộ. Phần mới nhất là hiệu ứng trúng đòn và hit stop. Tài liệu này mô tả cả thay đổi trong thư mục làm việc sau commit [1668e0d](https://github.com/viet2799/attack-pk/commit/1668e0d). Ở thời điểm viết, phần hit stop chưa được đẩy lên GitHub.

## Chơi thử trong vài phút

Dùng Node.js từ 20.19 và pnpm. Tại thư mục gốc, chạy `pnpm install --frozen-lockfile` lần đầu. Chọn **một** trong hai lệnh dưới đây vì cả hai đều dùng cổng 5173.

| Mục đích | Lệnh | Điều kiện |
| --- | --- | --- |
| Đấu bot và luyện tập | `pnpm web` | Chỉ cần trình duyệt sau khi cài các gói |
| Chạy cả web, PvP, API và lịch sử trận | `pnpm dev` | Docker Compose đang chạy, các cổng ở phần kiến trúc còn trống |

1. Mở [sân Combo đội 1](http://127.0.0.1:5173/?practice=combo) hoặc [đội 2](http://127.0.0.1:5173/?practice=combo&team=2). Chọn tab game và nhấn một nút để nhận tay cầm. Sân này bật máu vô hạn, hồi đổi và hồi chiêu một giây.
2. Thử X, nhấn thả Y, rồi giữ Y khoảng nửa giây trước khi thả. Với bàn phím, thay X và Y bằng J và K. Quan sát độ khựng khi trúng và khi đánh hụt.
3. Nhấn Start hoặc P để xem **Combo 6 nhân vật**. Đóng menu rồi dùng D-pad trái/phải hoặc 1/2 để đổi nhân vật. Sân tập gợi ý nhánh tiếp theo ngay khi bắt đầu chuỗi.
4. Vào [Đạn thẳng](http://127.0.0.1:5173/?practice=shots) để tập né và đổi chuẩn, sau đó vào [Cận chiến](http://127.0.0.1:5173/?practice=melee) để tập đỡ chuẩn.
5. Chuyển sang [Đấu bot](http://127.0.0.1:5173/?practice=bot). Mở Start → Độ khó / Bài tập để chọn mức. Đổi độ khó sẽ bắt đầu trận mới. Trình duyệt ghi nhớ mức đã chọn, mặc định lần đầu là Cực khó.

## Những gì đã hoàn thành

### Điều khiển và di chuyển

- Cần trái điều khiển hướng và tốc độ. Cần phải ngắm. Có thể chỉnh vùng chết để giảm hiện tượng nhân vật tự di chuyển khi thả cần.
- Giữ LT hoặc Shift để khóa mục tiêu, nhấn R3 hoặc L để bật/tắt khóa. Khi khóa có thể chọn di chuyển theo đối thủ hoặc theo màn hình.
- Nhân vật di chuyển tự do trên mặt sân. Bộ hình có tám hướng nhìn. Trình duyệt nội suy vị trí giữa các lần cập nhật để làm mượt chạy, đổi hướng, đạn và né.
- Cú né kéo dài 155 ms, hồi sau 1,15 giây. Có thể chỉnh nhẹ hướng ở đoạn sau và bấm đón trước tối đa 100 ms khi sắp hồi.

### Đánh, nối chuỗi và kỹ năng

Mỗi người có sáu kỹ năng với hồi chiêu riêng. Đổi người giữ lại máu và thời điểm hồi kỹ năng của từng thành viên. Các chiêu gồm đạn thẳng, quạt đạn, lướt chém, quét, vùng nổ, bẫy, tia, giáp, hồi máu, hút máu và tăng tốc.

Mỗi nhân vật có năm cách kết thúc chuỗi. Đòn kế tiếp có thể được bấm trước khi động tác hiện tại kết thúc. Cửa sổ nối đòn là 38 tick, khoảng 633 ms ở tốc độ thường. Giữ Y hoặc K ít nhất 30 tick rồi thả để tăng 10 sát thương cơ bản, phá thủ và kết thúc chuỗi. Né hoặc đỡ sẽ xóa hàng chờ combo.

| Đội | Nhân vật | Chuỗi Xbox sở trường | Điểm khác biệt |
| --- | --- | --- | --- |
| 1 | Hỏa Ly | X X X Y | Đấm, đá, đánh chưởng rồi xoay người đẩy lùi |
| 1 | Lôi Miêu | X X Y X | Hất tung rồi đấm bốn nhịp, có thể bị phản đòn giữa chuỗi |
| 1 | Diệp Linh | X Y X | Kết thúc bằng đòn hút máu |
| 2 | Thủy Giáp | Y X X | Mở bằng đòn nặng, kết thúc bằng sóng đẩy lùi |
| 2 | Thạch Nham | Y X Y | Nện đất phá thủ sau cú lên gối |
| 2 | Nguyệt Long | X Y Y X | Hất tung, móc rồi đấm thẳng phá thủ |

### Phòng thủ và phản công

Game mô phỏng 60 tick mỗi giây. Các mốc dưới đây tính từ lúc game nhận thao tác đến khi đòn chạm. Hit stop làm thời gian thực dài hơn vì mô phỏng tạm dừng.

| Cơ chế | Thao tác Xbox / bàn phím | Cửa sổ | Kết quả khi thành công |
| --- | --- | --- | --- |
| Perfect Dodge | A / Space | 11 tick, khoảng 183 ms | Hồi né ngay. Trong 2 giây, đòn gây sát thương kế tiếp được thưởng 20% trước khi làm tròn |
| Perfect Parry | RB / E | 9 tick, 150 ms | Đỡ cận chiến làm đối thủ choáng 1 giây. Đạn phản lại gây choáng khi trúng |
| Perfect Switch | D-pad trái/phải hoặc LB + X/Y / phím 1 hoặc 2 | 9 tick, 150 ms | Hóa giải đòn và mở 30 tick để chọn phản công |

**Sau đổi chuẩn**, nhấn mới X/J để phản nhanh, Y/K để phản mạnh hoặc B/I để dùng đòn đặc trưng theo vị trí trong đội. Đổi thường hồi sau 8 giây. Đổi chuẩn hồi sau 5 giây nếu bỏ qua phản công, hoặc 6 giây kể từ lúc phản công. Khi đổi quá sớm, người mới có thể trúng đòn trong lúc vào sân. Đổi sau khi chịu sát thương không hoàn lại máu.

**Sau né chuẩn**, trong chế độ offline người chơi có thể ngắt phần lướt còn lại bằng đòn đánh hoặc chiêu đã hồi. Đối thủ và đạn địch chậm còn 25% tốc độ rồi trở lại bình thường trong tổng cộng 0,4 giây. Hiệu ứng chậm hồi riêng sau 1,5 giây. PvP vẫn có thưởng né chuẩn và không làm chậm riêng đối thủ.

### Cảm giác va chạm

Hit stop dừng đồng thời hai bên khi đòn cận chiến trúng. Việc xác định mức khựng dựa vào loại đòn. Một đòn nhẹ kết thúc combo vẫn cho cảm giác nhẹ dù sát thương cao.

| Loại đòn | Dừng mô phỏng | Rung tay cầm dự kiến | Hình ảnh |
| --- | ---: | ---: | --- |
| Giữa loạt đấm | 1 tick ≈ 17 ms | 20 ms | Tia ngắn |
| Nhẹ | 2 tick ≈ 33 ms | 38 ms | Lóe gọn tại điểm chạm |
| Nặng | 6 tick = 100 ms | 108 ms | Vòng xung kích và rung theo hướng đánh |
| Tích lực | 8 tick ≈ 133 ms | 150 ms | Vòng rộng hơn, rung lâu hơn |

Trong lúc khựng, game vẫn đọc lệnh và lưu tối đa bốn lần bấm cho mỗi người. Né, đỡ và đổi người được ưu tiên. Đánh hụt, né thành công hoặc đỡ chuẩn không kích hoạt hit stop. Đạn và kỹ năng có tia va chạm riêng. Độ rung thực tế phụ thuộc trình duyệt và thiết bị.

### Đồ họa và hoạt ảnh

Ba bộ [sprite của Hormelz](../README.md#nhân-vật-8-hướng) có tổng cộng 36 động tác, 3.976 khung hình ở tám hướng. Hai đội dùng lại ba mẫu với màu sắc và thứ tự khác nhau. Một số kỹ năng dùng chung động tác. Người chơi có thể đổi về bộ linh thú gốc trong menu bằng LB/RB. Thay đổi bộ hình không ảnh hưởng luật đấu.

Mốc chạm đòn được khai báo theo khung hình của động tác. Ví dụ, đòn Liên hoàn sét của Lôi Miêu gây sát thương tại tick 6, 10, 14 và 18 của động tác cuối. Đỡ chuẩn cú đầu có thể ngắt các cú còn lại.

### Bot và kết quả mô phỏng

Bot quan sát vị trí, hướng di chuyển, đạn và vùng tấn công với độ trễ. Bot có thể áp sát, giữ khoảng cách, nối chuỗi sở trường, né, đỡ và đổi người. Ba mức dùng chung luật sát thương và hồi chiêu.

| Mức | Độ trễ quan sát | Đứng yên | Đứng bắn | Vừa đi ngang vừa bắn |
| --- | ---: | ---: | ---: | ---: |
| Dễ | 22 tick ≈ 367 ms | 8/8 | 0/8 | 0/8 |
| Khó | 12 tick = 200 ms | 8/8 | 3/8 | 0/8 |
| Cực khó | 7 tick ≈ 117 ms | 8/8 | 8/8 | 8/8 |

Bảng ghi **số trận bot thắng** khi chạy `pnpm exec tsx scripts/measure.ts` ngày 16/12/2026. Mỗi ô gồm tám trận có hạt giống ngẫu nhiên cố định, tối đa 3.600 tick mỗi trận. Kịch bản điều khiển đội 1 và luôn khóa mục tiêu. Bài thử gọi trực tiếp mô phỏng, bỏ qua thời gian khựng ngoài vòng lặp. Kết quả cho thấy mức Khó còn yếu trước cách vừa di chuyển vừa bắn. Cần chơi thử với người thật để đánh giá cân bằng.

## Kiến trúc và dữ liệu

| Thành phần | Trách nhiệm | Điểm vào |
| --- | --- | --- |
| Web · 5173 | React và Vite dựng giao diện. PixiJS và Canvas 2D vẽ sân, nhân vật, hiệu ứng và bảng trạng thái | [Giao diện](../apps/web/src/main.tsx) · [Vòng lặp trận](../apps/web/src/arena.ts) |
| Mô phỏng chung | Xử lý lệnh, thời gian hồi, sát thương, đổi người, phản đòn và kết quả | [Battle core](../packages/battle-core/src/index.ts) · [Va chạm](../packages/battle-core/src/strikes.ts) |
| Dữ liệu | Tên, màu, kỹ năng, động tác và nhánh combo | [Kỹ năng](../packages/game-data/src/index.ts) · [Combo](../packages/game-data/src/combos.ts) |
| PvP · 2567 | Colyseus ghép hai người, nhận lệnh và quyết định trạng thái trận | [Máy chủ trận đấu](../apps/game-server/src/index.ts) |
| HTTP · 3010 | NestJS và Fastify cung cấp dữ liệu nhân vật, tình trạng dịch vụ và lịch sử | [API](../apps/api/src/index.ts) |
| PostgreSQL 16 · 5434 | Drizzle lưu kết quả trận vào bảng `matches` | [Cơ sở dữ liệu](../packages/database/src/index.ts) · [Docker Compose](../docker-compose.yml) |

**Ngoại tuyến** — Trình duyệt đọc lệnh, chạy mô phỏng và vẽ kết quả trên máy. Đấu bot và sân tập hoạt động khi API tắt.

**PvP cục bộ** — Mở [PvP online](http://127.0.0.1:5173/?practice=online) trong hai cửa sổ. Sau khi đủ hai người, phòng khóa lại. Máy chủ bỏ lệnh cũ quá 300 ms và gửi trạng thái sau mỗi hai tick, đồng thời gửi ngay lúc có va chạm hoặc kết thúc trận. Mở menu không dừng phòng. Rời phòng sau khi ghép tính thua.

| API đọc dữ liệu | Kết quả |
| --- | --- |
| [GET /api/health](http://127.0.0.1:3010/api/health) | Kiểm tra kết nối PostgreSQL |
| [GET /api/creatures](http://127.0.0.1:3010/api/creatures) | Sáu nhân vật cùng màu, HP, chiêu và phản công đặc trưng |
| [GET /api/matches](http://127.0.0.1:3010/api/matches) | Tối đa 20 trận gần nhất. Giao diện hiển thị 5 trận mới nhất |

Mỗi bản ghi gồm mã phòng, đội thắng (0 hoặc 1), lý do kết thúc (`ko` hoặc `left`), số tick mô phỏng và thời điểm hoàn tất. Lấy số tick chia 60 cho thời lượng mô phỏng, chưa tính khoảng dừng do hit stop.

## Kiểm thử và giới hạn

| Hạng mục | Trạng thái bản này |
| --- | --- |
| `pnpm test` | Đã qua kiểm tra nút, 36 kỹ năng, 30 chuỗi, thời điểm chạm, đổi người, phòng thủ, bot, sprite và hit stop |
| `pnpm build` | Đã kiểm tra TypeScript toàn workspace và tạo bản web trong `apps/web/dist` |
| Trình duyệt | Đã thử trên Chrome với bàn phím và tay cầm giả lập. Đã kiểm tra ba mức rung và hình ảnh va chạm |
| `pnpm test:online` | Đã chạy ở bản trước. Sau khi thêm hit stop mới kiểm tra mô phỏng hai bên. Chưa xác nhận lại qua mạng và cơ sở dữ liệu |
| Tay cầm thật | Chưa xác nhận độ trễ, độ rung, vùng chết và cảm giác nối đòn trên thiết bị thật |

Để xác nhận PvP, chạy `pnpm dev` khi Docker đang hoạt động rồi chạy `pnpm test:online` ở cửa sổ lệnh khác. Bài thử tạo hai client và ghi một trận vào dữ liệu cục bộ. Để kiểm tra hit stop qua mạng, chơi thêm một trận hai cửa sổ ở cự ly gần, so sánh lúc trúng đòn nặng và lúc đánh hụt, rồi kiểm tra cả hai bên có tiếp tục đúng nhịp.

Dịch vụ hiện chỉ lắng nghe trên máy phát triển. Chưa có tài khoản, xếp hạng, kết nối lại, dự đoán chuyển động qua mạng hoặc triển khai máy chủ công khai. Bản thử có một sân đấu với nhiều chế độ tập.

## Chỗ cần sửa khi tinh chỉnh

- **Nút, khóa mục tiêu và cần analog** — [controls.ts](../apps/web/src/controls.ts), [arena.ts](../apps/web/src/arena.ts) và [lệnh dùng chung](../packages/shared-types/src/index.ts).
- **Độ khó và hành vi bot** — [rival.ts](../packages/battle-core/src/rival.ts). Chạy lại [bài đo bot](../scripts/measure.ts) sau khi đổi nhịp combo hoặc AI.
- **Số tick khựng và hàng chờ** — [hitstop.ts](../packages/battle-core/src/hitstop.ts). **Rung, tia sáng và xung kích** — [impact.ts](../apps/web/src/impact.ts).
- **Hướng nhìn, khung chạm và chuyển động** — [fighters.ts](../apps/web/src/fighters.ts), [motion.ts](../apps/web/src/motion.ts) và [ảnh cùng dữ liệu khung hình](../apps/web/public/fighters/).
- **Kiểm tra hồi quy** — [test.ts](../scripts/test.ts) và [online.ts](../scripts/online.ts). Khi đổi thông số, cập nhật cả [bảng tra cứu](./chien-dau.md).
