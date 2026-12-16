# Vân Đài 3v3

Dùng Node.js 20.19+, pnpm và Docker Compose cho chế độ đầy đủ. Đã thử trên macOS với pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Mở http://127.0.0.1:5173/ để đấu bot. Lệnh dev khởi động PostgreSQL riêng, NestJS, Colyseus và Vite. Ctrl+C dừng các tiến trình Node. Dùng `docker compose stop db` để dừng database và giữ dữ liệu.

## Tập offline

Khi chưa chạy pnpm dev, chỉ cần `pnpm web` để chạy Vite mà không cần Docker, API hay game server. Các bài tập có máu vô hạn và hồi đổi một giây. Trong sân Combo, hai quái đứng gần nhau và hồi chiêu trong một giây. Chọn đội tại P / Start → Đội của bạn.

- http://127.0.0.1:5173/?practice=combo
- http://127.0.0.1:5173/?practice=combo&team=2

- http://127.0.0.1:5173/?practice=melee
- http://127.0.0.1:5173/?practice=shots

| Thao tác | Tay cầm chuẩn Xbox | Bàn phím |
| --- | --- | --- |
| Di chuyển, ngắm | Cần trái, cần phải | WASD, chuột |
| Khóa giữ, khóa bật/tắt | LT, R3 | Shift, L |
| Nhẹ, nặng (giữ 0,5 giây để tích lực) | X, Y | J, K |
| Chiêu 1 | B | Q |
| Chiêu 2–6 | Giữ RT rồi bấm X, Y, B, RB, LB tương ứng | U, O, Z, C, V |
| Bắn thường | — | H hoặc chuột trái |
| Né, đỡ | A, RB | Space, E |
| Đổi dự bị | D-pad trái/phải hoặc LB + X/Y | 1, 2 |
| Phản công nhanh, mạnh, đặc trưng | Nhấn mới X, Y, B | J, K, I |
| Menu | Start | P hoặc Esc |

X → Y hất tung, X → X → Y phá thủ, X → X → X → Y kết liễu, bốn X liên tiếp đẩy lùi. Các đòn nhẹ có thể nối trong 38 tick. Nhấn né hoặc đỡ để bỏ hàng chờ. Giữ RT trước khi bấm nút chiêu. Sau Perfect Switch, X/Y/B ưu tiên phản công.

Nhấn một nút tay cầm khi tab game đang được chọn. Phòng thủ và đổi chuẩn có cửa sổ 9 tick, né chuẩn 11 tick, phản công sau đổi 30 tick. Mỗi giây mô phỏng có 60 tick. Chế độ tập có thể chỉnh vùng chết và cách di chuyển khi khóa.

## PvP trên máy phát triển

Mở http://127.0.0.1:5173/?practice=online trong hai cửa sổ. Hai client cùng hàng chờ sẽ ghép vào một trận. Mỗi người điều khiển một đội ba con. Rời trận sau khi ghép tính thua. Mở menu không dừng server. Các dịch vụ chỉ nghe trên loopback.

- apps/web dùng React, Vite và PixiJS cho cảnh và nhân vật. Canvas 2D vẽ texture, HUD, hiệu ứng và dự phòng khi WebGL không dùng được.
- apps/game-server chạy Colyseus cổng 2567, nhận input, mô phỏng trận đấu và gửi trạng thái sau mỗi hai tick.
- apps/api chạy NestJS với Fastify tại http://127.0.0.1:3010/api với GET /health, /creatures và /matches.
- packages/battle-core chạy chung offline và PvP. packages/game-data chứa dữ liệu đội. packages/shared-types định nghĩa input. packages/database dùng Drizzle và PostgreSQL 16, cổng máy chủ 5434.
- Đây là bản local. Chưa có đăng nhập, xếp hạng, kết nối lại hoặc dự đoán chuyển động mạng.

## Kiểm thử

- `pnpm test` chạy test điều khiển và combat độc lập.
- `pnpm build` kiểm tra TypeScript toàn workspace và build web vào apps/web/dist.
- `pnpm test:online` cần pnpm dev đang chạy. Hai client tự đấu đến KO và kiểm tra lịch sử qua API. Bài test ghi một kết quả thật vào database local.

### Đấu bot và tập né

Mở http://127.0.0.1:5173/?practice=bot để đấu Ác mộng. Vào menu bằng Start hoặc P, chọn Đối thủ để đổi sang Khó hoặc Thường. Đổi chế độ sẽ bắt đầu trận mới. Khó và Ác mộng dùng luật đấu 3v3 với độ trễ quan sát lần lượt là 12 và 7 tick. Bot chờ thao tác đầu tiên của bạn.

Gạt cần trái và bấm A (Xbox), ✕ (PlayStation) hoặc Space. Có thể chỉnh nhẹ hướng ở cuối cú né và bấm đón trước tối đa 100 ms khi sắp hồi. Vòng xanh báo né chuẩn. Vào http://127.0.0.1:5173/?practice=shots để tập với đạn thẳng.

Chạy `pnpm exec tsx scripts/measure.ts` để so sánh ba mức bot với các kịch bản đứng yên, bắn liên tục và di chuyển ngang khi bắn. Mỗi kịch bản chạy 8 trận, tối đa 60 giây mỗi trận.

Trong đấu bot và tập offline, Perfect Dodge làm đối thủ và đạn địch chậm còn 25% tốc độ rồi trở lại bình thường trong tổng cộng 0,4 giây. Vòng xanh đếm ngược thời gian phản công. Bấm đánh nhẹ, đánh nặng hoặc chiêu đã hồi để ngắt cú né ngay. Hiệu ứng chậm có thời gian hồi riêng 1,5 giây. Né chuẩn liên tiếp vẫn hồi né và cho đòn kế tiếp thêm 20% sát thương. PvP giữ tốc độ cũ.
