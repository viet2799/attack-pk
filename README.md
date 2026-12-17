# Vân Đài 3v3

[Tổng kết tính năng, kiến trúc và kiểm thử](docs/tong-ket.md) · [Tra cứu 30 combo và 36 kỹ năng](docs/chien-dau.md)

## Chạy project

Mở Terminal ở thư mục gốc của project, nơi có file `run-project`. Trên máy Mac hiện tại, chạy hai dòng sau.

```sh
cd /Users/vietphenikaax/Documents/code/pokemon
./run-project
```

Khi thấy **Vân Đài đã sẵn sàng**, mở [game trên trình duyệt](http://127.0.0.1:5173/). Giữ Terminal mở trong lúc chơi. Script cài các thư viện đúng phiên bản trong `pnpm-lock.yaml`, đợi PostgreSQL sẵn sàng rồi khởi động API, game server và web. Nếu web của chính thư mục này đã chạy, script dùng lại phiên đó.

**Chỉ đấu máy, tập combo hoặc chơi hai tay cầm** thì chạy lệnh dưới đây. Chế độ này chỉ cần web, có thể chơi khi Docker đang tắt. PvP online và lịch sử trận cần backend.

```sh
./run-project --offline
```

### Chuẩn bị trên máy mới

- Dùng macOS, Linux hoặc WSL với Node.js 20.19 trở lên và npm. Kiểm tra bằng `node -v` và `npm -v`. Khi máy chưa có pnpm, `./run-project` dùng lại thư viện đã cài nếu khớp với lockfile. Nếu cần cài, script tự gọi pnpm 10.34.10 qua npm, không yêu cầu cài pnpm toàn máy.
- Để chạy đầy đủ, cài Docker có Compose hỗ trợ `up --wait`. Kiểm tra bằng `docker compose version` và `docker info`. Trên macOS, script tự mở Docker Desktop nếu ứng dụng nằm trong `/Applications`. Trên Linux, bật Docker trước khi chạy.
- Lần đầu cần mạng để tải các thư viện và image PostgreSQL còn thiếu. Cấu hình mặc định dùng database cục bộ và tự tạo bảng lịch sử. Không cần tạo file `.env`. Nếu shell đã đặt `DATABASE_URL`, backend sẽ dùng giá trị đó. Chạy `unset DATABASE_URL` để trở về database cục bộ.

### Kiểm tra các dịch vụ

| Dịch vụ | Địa chỉ | Cách kiểm tra |
| --- | --- | --- |
| Web Vite | [Mở game](http://127.0.0.1:5173/) | Hiện màn hình chọn đội |
| API NestJS | [Kiểm tra kết nối](http://127.0.0.1:3010/api/health) | Trả về `{"status":"ok","database":"postgres"}` |
| Colyseus | `ws://127.0.0.1:2567` | Mở [PvP online](http://127.0.0.1:5173/?practice=online) ở hai tab để ghép trận |
| PostgreSQL | `127.0.0.1:5434` | Chạy `docker compose ps` và kiểm tra trạng thái `healthy` |

### Dừng và chạy lại

Nhấn **Ctrl+C** trong Terminal để dừng các tiến trình Node do lệnh vừa mở. Web đã chạy từ trước vẫn hoạt động. PostgreSQL chạy nền và lưu dữ liệu trong volume. Để dừng cả database mà vẫn giữ lịch sử, chạy thêm lệnh sau.

```sh
docker compose stop db
```

Chạy lại bằng `./run-project`. Để xem các tùy chọn, dùng `./run-project --help`.

### Xử lý lỗi thường gặp

| Hiện tượng | Cách xử lý |
| --- | --- |
| `Permission denied` | Chạy `chmod +x run-project` rồi thử lại |
| Docker chưa sẵn sàng | Mở Docker Desktop, đợi `docker info` chạy được hoặc dùng `./run-project --offline` |
| Cổng bị chiếm | Kiểm tra phiên trước bằng `lsof -nP -iTCP:3010 -sTCP:LISTEN`, thay 3010 bằng cổng ghi trong lỗi. Nếu đúng là phiên game trước, dùng luôn phiên đó hoặc nhấn Ctrl+C tại Terminal cũ |
| Thiếu thư viện hoặc lỗi tải gói | Kiểm tra kết nối mạng rồi chạy `npm exec --yes --package=pnpm@10.34.10 -- pnpm install --frozen-lockfile` để xem lỗi cụ thể |

Nếu đã cài pnpm và thư viện, có thể chạy thủ công bằng `pnpm dev` cho toàn bộ hệ thống hoặc `pnpm web` cho riêng frontend. Dùng `pnpm test` để kiểm tra gameplay và `pnpm build` để kiểm tra TypeScript và đóng gói web.

## Chọn đội 3v3 trên cùng máy

Chạy `./run-project --offline` và mở [Đấu máy](http://127.0.0.1:5173/?practice=bot) hoặc [2 tay cầm](http://127.0.0.1:5173/?practice=local). Chọn ba tướng khác nhau trong mỗi đội. Hai bên có thể chọn cùng một tướng. Tướng chọn đầu tiên sẽ xuất trận.

- Khi đấu máy, chọn bằng chuột hoặc phím mũi tên và Space, rồi nhấn Enter. Máy bốc ngẫu nhiên ba tướng khi vào trận.
- Khi chơi hai người, nhấn một nút trên mỗi tay cầm để trình duyệt nhận thiết bị. P1 màu vàng, P2 màu xanh. Dùng cần trái hoặc D-pad để di chuyển, A chọn hoặc bỏ, B hoàn tác lựa chọn cuối. Nhấn Start khi cả hai đã chọn đủ. Nếu mất kết nối, trận sẽ tạm dừng. Cắm lại và nhấn Start.
- Sau trận, A đấu lại với hai đội cũ, B trở về chọn đội. Khi đang đấu có thể nhấn Start rồi B để chọn lại.
- Vịt Kiếm, Vịt Dao và Vịt Súng có combo riêng, dùng lần lượt bộ kỹ năng của Lôi Miêu, Thạch Nham và Thủy Giáp. Ảnh DuckWarriorPack chỉ có góc ngang. Mũi tên dưới chân biểu thị hướng ngắm thực tế.
- Đấu hai người dùng luật PvP, có hit stop chung và tắt làm chậm sau né hoàn hảo. Các bài tập và phòng online vẫn dùng đội hình gốc.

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

Mỗi nhân vật có 5 cách kết thúc chuỗi. Nhấn X để đánh nhẹ, nhấn rồi nhả Y để đánh nặng. Trên bàn phím dùng J và K, trên PlayStation dùng □ và △. Giữ Y ít nhất 0,5 giây để tích lực và kết thúc chuỗi. Mỗi lần ra đòn có 38 tick để nối tiếp. Mở P / Start → Combo 6 nhân vật để xem đầy đủ. Sân Combo hiển thị hai lựa chọn tiếp theo khi đang nối đòn.

| Nhân vật | Chuỗi sở trường | Đòn cuối |
| --- | --- | --- |
| Hỏa Ly | X X X Y | Xoay người đẩy lùi |
| Lôi Miêu | X X Y X | Hất tung rồi đấm liên hoàn 4 lần |
| Diệp Linh | X Y X | Hút máu |
| Thủy Giáp | Y X X | Đẩy lùi bằng sóng tầm xa |
| Thạch Nham | Y X Y | Nện đất phá thủ |
| Nguyệt Long | X Y Y X | Đấm thẳng phá thủ |

Nhấn né hoặc đỡ để bỏ hàng chờ. Giữ RT trước khi bấm nút chiêu. Sau Perfect Switch, X/Y/B ưu tiên phản công.

Nhấn một nút tay cầm khi tab game đang được chọn. Phòng thủ và đổi chuẩn có cửa sổ 9 tick, né chuẩn 11 tick, phản công sau đổi 30 tick. Mỗi giây mô phỏng có 60 tick. Chế độ tập có thể chỉnh vùng chết và cách di chuyển khi khóa.

## PvP trên máy phát triển

Mở http://127.0.0.1:5173/?practice=online trong hai cửa sổ. Hai client cùng hàng chờ sẽ ghép vào một trận. Mỗi người điều khiển một đội ba con. Rời trận sau khi ghép tính thua. Mở menu không dừng server. Các dịch vụ chỉ nghe trên loopback.

- apps/web dùng React, Vite và PixiJS cho cảnh và nhân vật. Canvas 2D vẽ texture, HUD, hiệu ứng và dự phòng khi WebGL không dùng được.
- apps/game-server chạy Colyseus cổng 2567, nhận input, mô phỏng trận đấu và gửi trạng thái sau mỗi hai tick và ngay khi có va chạm hoặc kết thúc trận.
- apps/api chạy NestJS với Fastify tại http://127.0.0.1:3010/api với GET /health, /creatures và /matches.
- packages/battle-core chạy chung offline và PvP. packages/game-data chứa dữ liệu đội. packages/shared-types định nghĩa input. packages/database dùng Drizzle và PostgreSQL 16, cổng máy chủ 5434.
- Đây là bản local. Chưa có đăng nhập, xếp hạng, kết nối lại hoặc dự đoán chuyển động mạng.

## Kiểm thử

- `pnpm test` chạy test điều khiển và combat độc lập.
- `pnpm build` kiểm tra TypeScript toàn workspace và build web vào apps/web/dist.
- `pnpm test:online` cần pnpm dev đang chạy. Hai client tự đấu đến KO và kiểm tra lịch sử qua API. Bài test ghi một kết quả thật vào database local.

### Đấu bot và tập né

Mở [Đấu bot](http://127.0.0.1:5173/?practice=bot), nhấn Start hoặc P và chọn **Độ khó / Bài tập**. Khi menu mở, D-pad trái/phải chuyển giữa ba mức. Đổi mức bắt đầu trận mới. Trình duyệt ghi nhớ lựa chọn, mặc định là Cực khó. Chuyển từ bài tập sang đấu bot sẽ tắt máu vô hạn và hồi nhanh.

| Mức | Trễ quan sát | Cách đánh |
| --- | --- | --- |
| Dễ | 22 tick | Di chuyển chậm, ít đỡ, ngắm thẳng, chờ ít nhất 10 giây trước khi dùng chiêu 6 |
| Khó | 12 tick | Bắn đón đầu, nối combo và đổi quái khi yếu |
| Cực khó | 7 tick | Phòng thủ thường xuyên, ép sát sau cú né và canh đổi phản công |

Cả ba mức dùng chung luật sát thương và hồi chiêu. Bot Thường cũ nằm trong bài Tập hỗn hợp.

Gạt cần trái và bấm A (Xbox), ✕ (PlayStation) hoặc Space. Có thể chỉnh nhẹ hướng ở cuối cú né và bấm đón trước tối đa 100 ms khi sắp hồi. Vòng xanh báo né chuẩn. Vào http://127.0.0.1:5173/?practice=shots để tập với đạn thẳng.

Chạy `pnpm exec tsx scripts/measure.ts` để so sánh ba mức bot với các kịch bản đứng yên, bắn liên tục và di chuyển ngang khi bắn. Mỗi kịch bản chạy 8 trận, tối đa 60 giây mỗi trận.

Trong đấu bot và tập offline, Perfect Dodge làm đối thủ và đạn địch chậm còn 25% tốc độ rồi trở lại bình thường trong tổng cộng 0,4 giây. Vòng xanh đếm ngược thời gian phản công. Bấm đánh nhẹ, đánh nặng hoặc chiêu đã hồi để ngắt cú né ngay. Hiệu ứng chậm có thời gian hồi riêng 1,5 giây. Né chuẩn liên tiếp vẫn hồi né và cho đòn kế tiếp thêm 20% sát thương. PvP giữ tốc độ cũ.

## Nhân vật 8 hướng

Mở [sân Combo](http://127.0.0.1:5173/?practice=combo) để thử các động tác. Trong menu P / Start, mục Nhân vật cho phép đổi giữa Võ đài 8 hướng và Linh thú gốc ngay trong trận. Nhấn LB hoặc RB khi menu đang mở để đổi bộ hình. Lựa chọn được lưu trên trình duyệt và chỉ ảnh hưởng phần hiển thị.

| Mẫu | Đội 1 | Đội 2 (đổi màu) | Né |
| --- | --- | --- | --- |
| Hiệp sĩ | Hỏa Ly | Thạch Nham | Trượt |
| Võ sĩ | Lôi Miêu | Nguyệt Long | Lăn |
| Pháp sư | Diệp Linh | Thủy Giáp | Lăn |

Dùng chung một số động tác cho các chiêu khác nhau. Pháp sư phối hợp đòn quét và tung phép theo từng chuỗi. Võ sĩ dùng cú móc tay khi bắn chiêu. Hiệp sĩ có bộ bước ngang và lùi riêng. Hai mẫu còn lại dùng chuyển động chạy theo hướng nhìn khi khóa mục tiêu.

Ba bộ miễn phí của [Hormelz](https://hormelz.itch.io/) theo [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) được đóng gói tại `apps/web/public/fighters`. Không cần tải thêm khi chạy game.

- [8 Directional Knight](https://hormelz.itch.io/8-directional-knight) — Knight-Only, Basic, Advanced Combat và Extra Movement.
- [8 Directional Businessman](https://hormelz.itch.io/8-directional-2d-businessman-character).
- [8 Directional 2DHD Character](https://hormelz.itch.io/8-directional-char).

Mỗi tệp JSON ánh xạ tên động tác sang 8 dãy khung, bắt đầu từ phải và quay theo chiều kim đồng hồ. Mỗi khung lưu [x, y, rộng, cao, lệch X, lệch Y] trong ảnh PNG cùng tên, tính độ lệch từ điểm đặt chân.

### Hiệu ứng trúng đòn và hit stop

Trong [sân Combo](http://127.0.0.1:5173/?practice=combo), thử X, nhấn thả Y, rồi giữ Y ít nhất 0,5 giây và thả. Bàn phím dùng J và K. So sánh khi đứng trong tầm đánh và khi đánh hụt.

| Đòn trúng | Thời gian khựng ở 60 Hz | Phản hồi |
| --- | --- | --- |
| Cú giữa chuỗi đấm liên hoàn | 1 tick · 17 ms | Tia ngắn, rung nhẹ |
| Nhẹ | 2 tick · 33 ms | Lóe nhỏ, rung nhanh |
| Nặng | 6 tick · 100 ms | Vòng xung kích, rung mạnh theo hướng đánh |
| Tích lực | 8 tick · 133 ms | Vòng rộng hơn, rung lâu hơn |

Khi khựng, cả hai bên cùng dừng, thời gian hồi chiêu và cửa sổ combo được giữ nguyên. Game vẫn đọc lệnh, lưu tối đa 4 lần bấm và ưu tiên né, đỡ hoặc đổi nhân vật. Đánh hụt, né thành công và đỡ chuẩn không kích hoạt hit stop. Đạn và kỹ năng có hiệu ứng va chạm riêng, không làm dừng trận. Rung phụ thuộc tay cầm và trình duyệt.
