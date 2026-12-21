# Vân Đài 3v3

[Tổng kết tính năng, kiến trúc và kiểm thử](docs/tong-ket.md) · [Sổ tay 36 tướng, combo và tất sát](docs/so-tay-tuong.md)

## Bản đồ bốn vùng

Chạy `./run-project --offline` rồi mở [bản chơi thử](http://127.0.0.1:5173/?practice=story&tour=1). Lần đầu vào thử sẽ đứng ở Rừng Cổ Đại với cả năm điểm dịch chuyển đã mở. Tiến độ thử lưu ở `vandai.ash.tour`, tách biệt với [cốt truyện chính](http://127.0.0.1:5173/?practice=story) ở `vandai.ash.1`.

- Bấm M, Tab hoặc Select để bật/tắt bản đồ. Dùng ↑ ↓ hoặc D-pad chọn đèn, Enter hoặc nút tương tác (mặc định B) để dịch chuyển ngoài giao tranh. Nếu M được gán cho đòn đánh, dùng Tab.
- Trong cốt truyện, đèn làng mở sẵn. Đi tới từng đèn còn lại và bấm tương tác để lưu điểm dịch chuyển. Từ làng đi về đông tới Rừng Cổ Đại, về nam tới Thủy Trấn, về đông nam tới Hắc Lâm. Tam giác đỏ đánh dấu trại còn tinh anh.
- Thế giới 16.384 × 16.384 có 99 quái, trong đó có 16 tinh anh ở 16 trại mới. Camera vẽ các ô địa hình 1.024 × 1.024 quanh người chơi, lưu tối đa 25 ô. Sprite dùng chung được nạp lúc vào game. AI ở xa tạm dừng. Bản đồ gốc 4.096 × 4.096 được giữ làm lớp nền cho làng và phản chiếu mặt sông.

## Cấp đội, trang bị và Boss vùng

[Mở thẳng bảng Boss trong bản thử](http://127.0.0.1:5173/?practice=story&tour=1&panel=boss). Bản thử có sẵn Kiếm tro, Áo da và Ngọc lửa. Chọn đồ để mặc trước khi đấu. Bản chính dùng tiến độ riêng và tự quy đổi quái đã hạ, kể cả Sơn Vương, thành EXP và phần thưởng.

Nhấn Select, M hoặc Tab rồi dùng trái/phải đổi trang, lên/xuống chọn dòng, B hoặc Enter xác nhận. Các thao tác mặc đồ, dịch chuyển và đấu Boss cần thực hiện ngoài giao tranh. Mỗi đội có ba ô dùng chung gồm vũ khí, giáp và bùa. Chọn lại món đang dùng để tháo. Chỉ số có hiệu lực khi đi rừng và đấu Boss, không áp dụng cho PvP hay luyện tập.

- Quái thường cho 20 EXP, tinh anh 75 và Hắc Kiếm 100. Mốc lên cấp bằng cấp hiện tại nhân 50. Mỗi cấp thêm 2% công và giảm 1% sát thương nhận vào.
- Ba và sáu lần hạ quái mở Kiếm tro và Áo da. Một và ba lần hạ tinh anh mở Ngọc lửa và Đao tinh anh.
- Trong cốt truyện, Sơn Vương cần đèn cầu, sáu quái và Hắc Kiếm. Ba Boss còn lại cần thắp đèn và diệt ít nhất một tinh anh tại vùng tương ứng. Chọn **Boss vùng** để khiêu chiến. Mỗi Boss có ba giai đoạn và chỉ thưởng 250 EXP cùng trang bị một lần.

| Boss | Cách đánh | Thưởng |
|---|---|---|
| Sơn Vương | Áp sát, phá thủ bằng Chấn sơn và đâm thẳng bằng Liệt nham | Giáp sơn thạch |
| Mộc Thần | Đặt Gai cổ thụ, hút máu bằng Rễ đoạt sinh | Ấn trường sinh |
| Thủy Long | Thả diều bằng Thủy quang và đẩy lùi bằng Triều dâng | Long thương |
| Hắc Lang | Đánh sườn bằng Ảnh tập và hút máu bằng Nanh nguyệt | Nanh hắc nguyệt |

### Hình ảnh Boss

Bốn Boss dùng chân dung và sprite riêng trong `apps/web/public/bosses`. Các số 0 đến 3 lần lượt ứng với Sơn Vương, Mộc Thần, Thủy Long và Hắc Lang. Mỗi tệp `*-sheet.png` chứa 16 tư thế. `bossSprites.ts` định vị khung hình, hướng nhìn và nhịp tấn công. Mỗi giai đoạn dùng một bộ sprite và hai chiêu đặc trưng riêng. Trận đấu tạm dừng 2,1 giây khi Boss biến hình. Trong bản thử có `tour=1`, sau đếm ngược bấm **N** hoặc **View** để thử dạng tiếp theo. Bỏ qua giai đoạn sẽ tắt thưởng trận đó. `bossFx.ts` vẽ hiệu ứng dựa trên thời điểm và phạm vi chiêu trong battle-core. Kích thước hiển thị không thay đổi va chạm.

## Làng Tro Tàn

Mỹ thuật bản đồ sử dụng các bộ LPC (CC BY-SA 3.0) và Idylwild’s Foliage Pack (CC0). [Tác giả, nguồn và giấy phép](apps/web/public/ash/credits.html) cũng có trong menu tạm dừng. Giữ các tệp ghi công kèm ảnh khi phân phối.

Mở [Cốt truyện](http://127.0.0.1:5173/?practice=story) sau khi chạy project. Chế độ này dùng web offline, lưu tiến độ trong trình duyệt hiện tại. Chọn P hoặc Start để tạm dừng và đổi nút. Nút **Chơi lại từ đầu** trong menu làng sẽ hỏi trước khi xóa tiến độ.

- Dùng cần trái hoặc WASD để di chuyển. Giữ RT hoặc Ctrl trái để chạy. B hoặc Enter để nói chuyện, mở rương, hồi máu và đi qua cổng. Nếu đã đổi nút, xem chỉ dẫn bên dưới map.
- X/Y hoặc J/K đánh nhẹ/nặng. A hoặc Space né, RB hoặc E đỡ. Giữ LT hoặc Shift để khóa mục tiêu, gạt cần phải để chọn hướng khóa. D-pad trái/phải hoặc 1/2 đổi đồng đội.
- Khi đánh quái, nhấn X → Y hoặc X → X → Y rồi dừng. Nếu đòn cuối trúng, tướng tự tung chiêu riêng. Nhấn tiếp đúng nhánh để nối combo dài hơn. Đánh trúng liên tiếp X X X Y Y Y hoặc Y Y Y X X X để tung tất sát.
- Trong rừng và các trận Boss, đội dùng chung 100 nộ. Chiêu kết combo tốn 25, tất sát tốn 50. Sau 2 giây không dùng chiêu, nộ tự hồi 10 mỗi giây. Né miễn phí khi còn nộ. Khi cạn vẫn đánh thường, đỡ và đổi tướng được.
- Trong rừng và đấu trường, dùng X trúng → A → X để hủy động tác thu đòn và nối đòn (Dash Cancel). Để cần trái ở giữa nếu muốn bám mục tiêu.
- X → X → Y hất tung quái còn sống. Bấm A lúc hiện “Hất tung” để đuổi theo, rồi X → Y trên không (Air Combo). Bấm D-pad trái/phải đổi sang đồng đội còn sống rồi Y để đập đất (Switch Combo). Trên bàn phím dùng J J K → Space → J K → 1 hoặc 2 → K. Nếu bỏ qua A, chiêu kết dưới đất vẫn tốn nộ như thường.
- Ngoài rừng, đòn hất tung cận chiến bắt mọi quái trong cung chém. Đạn hất tung bắt cả nhóm quanh điểm trúng. Theo dõi số mục tiêu cạnh tên combo. Cú đập đất gây 16 sát thương cơ bản cho mỗi quái bị đập và 10 cho quái khác trong bán kính 205 đơn vị. Mỗi quái chỉ nhận một lần sát thương từ cú đập.
- Đi về phía bắc, hạ ít nhất sáu yêu binh, qua cầu và thắp đèn. Hạ Hắc Kiếm để lấy chìa khóa rồi tương tác tại cổng Vạn Linh. Hai nhánh đường phụ có rương hồi máu và tăng sát thương trong rừng.
- Cả đội hồi đầy máu và nộ khi vào đấu trường. Đánh bại Sơn Vương qua ba giai đoạn.
- Chạy `pnpm exec tsx scripts/ash-check.ts` để kiểm tra riêng luồng khám phá.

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

## Tập combo trên không

Vào [sân Combo](http://127.0.0.1:5173/?practice=combo). Bia đứng yên, máu vô hạn và thời gian hồi đổi tướng là 1 giây. Nhấn thả từng nút, theo gợi ý và thanh thời gian trên màn hình.

| Thao tác | Tay cầm Xbox | Bàn phím |
| --- | --- | --- |
| Hất tung khi đòn cuối trúng sạch | X X Y | J J K |
| Lướt đuổi theo khi thấy HẤT TUNG | A | Space |
| Nối hai đòn trên không | X Y | J K |
| Đổi sang đồng đội còn sống khi đổi tướng đã hồi | D-pad trái hoặc phải | 1 hoặc 2 |
| Đập đối thủ xuống đất | Y | K |

Nếu bỏ qua bước đuổi theo, chuỗi cũ vẫn có thể ra chiêu kết thúc. Lướt đuổi theo là thao tác tấn công, không cho khung né hoàn hảo. Mỗi lần hất tung chỉ nối được một lần đổi. Đổi nối đòn dùng chung thời gian hồi với đổi thường.

Để tập **Dash Cancel** trên mặt đất, bấm X, chờ đánh trúng, bấm A ngay lúc khựng rồi bấm X tiếp (J, Space, J). Khi né đã hồi, thao tác này hủy phần thu đòn và giữ nhánh XX. Không gạt cần để tự dừng gần mục tiêu hoặc gạt cần chọn hướng. Đánh hụt hoặc bị đỡ sẽ mất chuỗi. Hủy đòn cũng ngắt tiến độ tích tất sát.

### Học đòn từng bước

Mở [Học đòn](http://127.0.0.1:5173/?practice=basics) để tập X, Y, XY, XXY, YX và YYX. Trên bàn phím dùng J và K. Bấm lần lượt theo hướng dẫn, có thể bấm đón một đòn tiếp theo. Nếu sai, game lặp lại bài vừa tập.

Để chuyển bài, nhấn Start rồi dùng D-pad trái/phải hoặc nhấn P và chọn bài trong menu. Các bài [Né đòn](http://127.0.0.1:5173/?practice=dodge), [Đỡ phản đòn](http://127.0.0.1:5173/?practice=parry) và [Phòng thủ hỗn hợp](http://127.0.0.1:5173/?practice=defense) cho một lần thử mỗi lượt. Bot thay đổi lúc ra đòn và đòn nhẹ/nặng. Dùng A hoặc Space để né, RB hoặc E để đỡ. Bấm RB trong menu để hiện thanh timing.

### Tập nối đòn

Trong **Học đòn**, bấm Start hoặc P rồi chọn bài. Dùng D-pad trái/phải trong menu để chuyển nhanh. Các nút dưới đây là mặc định trên tay cầm Xbox.

| Bài | Chuỗi | Mốc cần nhìn |
| --- | --- | --- |
| [Air Combo](http://127.0.0.1:5173/?practice=air) | X → X → Y → A → X → Y | Đợi Y hất tung rồi bấm A đuổi theo. |
| [Dash Cancel](http://127.0.0.1:5173/?practice=cancel) | X → A → X | Bấm A ngay khi đòn đầu chạm, rồi bấm X khi đang lướt. |
| [Switch Combo](http://127.0.0.1:5173/?practice=switch) | X → X → Y → A → X → Y → (← hoặc →) → Y | Chọn một đồng đội rồi đợi tướng mới vào sân để đập xuống. |

Ô vàng báo chờ, ô xanh báo có thể bấm. Thanh xanh cho biết thời gian còn lại, tính theo nhịp mô phỏng và dừng trong lúc hit stop. Nút đầu tiên không giới hạn thời gian. Bài tập tự căn hướng, nhận đòn nặng dưới dạng nhấn nhanh và tự lặp sau mỗi lượt.

Mở **Start / P → Đổi nút tay cầm và bàn phím** để gán lại các nút chiến đấu. Chọn một nút đang dùng sẽ hoán đổi hai thao tác. Trình duyệt lưu cấu hình chung cho hai tay cầm. Các nút menu và chọn tướng giữ nguyên. Dùng **Khôi phục nút mặc định** để đặt lại.

### Tập canh né và phản công

Mở [Air Clash](http://127.0.0.1:5173/?practice=clash) hoặc [chỉ tập Air Recovery](http://127.0.0.1:5173/?practice=recovery). Bot đổi nhịp giữa các đòn, thời điểm đuổi theo và tốc độ ra đòn trên không ở mỗi lượt. Bài tập khóa di chuyển và đánh trước khi bị hất lên, dùng máu vô hạn, rồi tự đặt lại vị trí sau mỗi lượt.

Mặc định thanh timing và lời nhắc né được ẩn. Mở menu bằng Start hoặc P, nhấn RB / R1 hoặc chọn ô **Hiện thanh timing và gợi ý phòng thủ**. Lựa chọn được lưu trên trình duyệt và không làm mất chuỗi tập. Kết quả vẫn hiện sau va chạm.

Bấm A (Space) trong 200 ms cuối trước khi đòn chạm (vùng xanh nếu bật thanh timing), sau đó bấm Y (K) để phản công. Trong bài Air Clash, bot luôn né lại đòn phản công để tạo va chạm. Trong bài Air Recovery, bot để bạn đánh trúng. Kết quả hiển thị theo nhịp mô phỏng 60 Hz, mỗi nhịp khoảng 16,7 ms.

Nhấn Start để tạm dừng, D-pad trái/phải đổi bài, Start để tiếp tục. Đổi bài hoặc nhấn R sẽ đặt lại thống kê.

### Thoát combo trên không

Trong [đấu máy Cực khó](http://127.0.0.1:5173/?practice=bot&difficulty=expert) hoặc khi đấu hai người, bấm A (Xbox), ✕ (PlayStation) hoặc Space đúng lúc đòn trên không sắp chạm. Mỗi lần bị hất tung chỉ được thử một lần, kể cả khi đối thủ thay tướng. Hồi né dưới đất được tính riêng. Bấm từ lúc đối thủ lấy đà để bật ra (vàng), hoặc trong 200 ms cuối để đảo thế (xanh). Game nhận cả cú bấm đón tối đa 100 ms trước lúc lấy đà. Bấm sớm hơn sẽ mất lượt. Có thể chờ đến cú đập cuối.

Sau **Perfect Air Recovery**, có khoảng nửa giây để quyết định. X (J) phản công nhanh rồi nối Y (K). Y (K) đập thẳng xuống. A (Space) kèm hướng để rút lui. D-pad trái/phải (1/2) đổi đồng đội còn sống nếu đã hồi đổi, sau đó Y để đập xuống.

Nếu bên kia cũng né hoàn hảo đòn phản công trong cùng pha trên không thì **Air Clash** đẩy cả hai ra, không tính sát thương của đòn va chạm. Bot Dễ, Khó và Cực khó lần lượt có 10%, 40% và 75% khả năng thử thoát. Timing vẫn quyết định kết quả.

## Chọn đội 3v3 trên cùng máy

Chạy `./run-project --offline` và mở [Đấu máy](http://127.0.0.1:5173/?practice=bot) hoặc [2 tay cầm](http://127.0.0.1:5173/?practice=local). Chọn ba tướng khác nhau trong mỗi đội. Hai bên có thể chọn cùng một tướng. Tướng chọn đầu tiên sẽ xuất trận.

- Khi đấu máy, chọn bằng chuột hoặc phím mũi tên và Space, rồi nhấn Enter. Máy bốc ngẫu nhiên ba tướng khi vào trận.
- Khi chơi hai người, nhấn một nút trên mỗi tay cầm để trình duyệt nhận thiết bị. P1 màu vàng, P2 màu xanh. Dùng cần trái hoặc D-pad để di chuyển, A chọn hoặc bỏ, B hoàn tác lựa chọn cuối. Nhấn Start khi cả hai đã chọn đủ. Nếu mất kết nối, trận sẽ tạm dừng. Cắm lại và nhấn Start.
- Khi chọn sân, dùng cần trái hoặc D-pad trái/phải để xem trước, A hoặc Start để chốt, Y để chọn ngẫu nhiên và B để hủy. Trên bàn phím dùng ←/→, Enter, Y và Esc.
- Khi chơi hai người, mỗi bên chốt một sân. Nếu chọn khác nhau, trò chơi bốc thăm với xác suất 50% cho mỗi bên. Sau màn VS, hai đội chờ đếm ngược 3 giây. Khi hiện “ĐẤU!”, trận bắt đầu ngay cả khi chưa gạt cần. Hiệu ứng môi trường chỉ dùng để trang trí.
- Sau trận, A đấu lại với hai đội và sân cũ, B trở về chọn đội. Khi đang đấu có thể nhấn Start rồi B để chọn lại.
- Mũi tên dưới chân biểu thị hướng ngắm thực tế.
- Đấu hai người dùng luật PvP, có hit stop chung và tắt làm chậm sau né hoàn hảo. Các bài tập và phòng online vẫn dùng đội hình gốc.

### Tướng và tất sát

Cả 36 tướng dùng hai nút đánh. L là nhẹ (X hoặc J), H là nặng (Y hoặc K). Mỗi tướng có 18 chuỗi cơ bản và một chuỗi sở trường. Bấm nhẹ 1–3 lần rồi nặng 1–3 lần hoặc ngược lại. Ví dụ LH, LLH, HHLL.

- Mỗi tướng có 6 chiêu gốc và 12 biến thể cho 18 combo cơ bản. Nếu chuỗi sở trường nằm ngoài bảng này, tướng có thêm một biến thể. Không cần bấm nút chiêu riêng.
- Với Hồng Liên, bấm J K rồi dừng để bắn Hỏa tiễn khi đòn cuối trúng. Nếu bấm thêm K trong lúc nối đòn, chỉ biến thể Liên kích được tung. Né, đỡ hoặc đổi người trước lúc tung chiêu sẽ hủy chiêu đang chờ.
- Tất sát tự nối sau khi trúng đủ **LLLHHH** hoặc **HHHLLL** trên cùng một đối thủ. Đòn nhiều nhịp chỉ tính một lần. Tất sát gây thêm tối đa 30 sát thương, có thể bị đỡ, né hoặc ngắt.
- Đánh hụt, bị chặn, bị đánh trúng, đổi tướng, đổi mục tiêu, né, đỡ hoặc tích lực làm mất chuỗi. Có thể bấm đón một đòn trong lúc chờ hồi động tác. Xem các phím còn lại bên dưới thanh máu.
- Khi một tướng bị hạ, game chọn ngẫu nhiên một trong bảy hiệu ứng gồm lửa nổ, khói, băng vỡ, xoáy tím, điểm ảnh tan, tia sáng và cánh hoa. Hiệu ứng tiếp tục khi đồng đội vào thay.

## Tập offline

Khi chưa chạy pnpm dev, chỉ cần `pnpm web` để chạy Vite mà không cần Docker, API hay game server. Các bài tập có máu vô hạn và hồi đổi một giây. Trong sân Combo, hai quái đứng gần nhau. Chọn đội tại P / Start → Đội của bạn.

- http://127.0.0.1:5173/?practice=combo
- http://127.0.0.1:5173/?practice=combo&team=2

- http://127.0.0.1:5173/?practice=melee
- http://127.0.0.1:5173/?practice=shots

| Thao tác | Tay cầm chuẩn Xbox | Bàn phím |
| --- | --- | --- |
| Di chuyển, ngắm | Cần trái, cần phải | WASD, chuột |
| Khóa giữ, khóa bật/tắt | LT, R3 | Shift, L |
| Nhẹ, nặng (giữ 0,5 giây để tích lực) | X, Y | J, K |
| Né, đỡ | A, RB | Space, E |
| Đổi dự bị | D-pad trái/phải | 1, 2 |
| Phản công nhanh, mạnh | Nhấn mới X, Y | J, K |
| Menu | Start | P hoặc Esc |

Mỗi nhân vật có nhiều nhánh kết thúc chuỗi. Nhấn X để đánh nhẹ, nhấn rồi nhả Y để đánh nặng. Trên bàn phím dùng J và K, trên PlayStation dùng □ và △. Giữ Y ít nhất 0,5 giây để tích lực và kết thúc chuỗi. Cửa sổ nối đòn tối đa 38 tick. Khi đòn cuối đã trúng và còn nhánh dài hơn, hãy bấm tiếp trong lúc đánh hoặc trong 8 tick sau động tác để nối tiếp. Mở P / Start → Combo 36 nhân vật để xem đầy đủ. Sân Combo hiện tên chiêu sắp tung khi dừng nối đòn.

| Nhân vật | Chuỗi sở trường | Động tác trước chiêu kết |
| --- | --- | --- |
| Hồng Liên | X X X Y | Sen lửa nở |
| Thiên Kiếm | X X Y X | Kim quang nhất trảm |
| Mộc Linh | X Y X | Hoa ăn hồn |
| Hải Nguyệt | Y X X | Triều rút |
| Thiết Trảo | Y X Y | Vồ mồi |
| Huyết Ảnh | X Y Y X | Đoạt phách |
| Phong Kiếm | X X Y | Phong lôi đoạn |
| Nhật Thương | Y Y | Xuyên nhật |
| Tinh Cơ | X X X | Liên tinh |

Nhấn né hoặc đỡ để bỏ hàng chờ. Sau Perfect Switch, X/Y ưu tiên phản công.

Nhấn một nút tay cầm khi tab game đang được chọn. Né, đỡ và thoát trên không đạt mức hoàn hảo khi bấm từ 12 tick trước đến lúc chạm. Đổi chuẩn có cửa sổ 9 tick, phản công sau đổi 30 tick. Mỗi giây mô phỏng có 60 tick. Chế độ tập có thể chỉnh vùng chết và cách di chuyển khi khóa.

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
| Dễ | 22 tick | Di chuyển chậm, ít đỡ, ngắm thẳng |
| Khó | 12 tick | Giữ khoảng cách, nối combo và đổi quái khi yếu |
| Cực khó | 7 tick | Ưu tiên lướt hủy đòn sau khi đánh trúng, hất tung và đổi tướng giữa combo |

Mở [đấu máy Cực khó](http://127.0.0.1:5173/?practice=bot&difficulty=expert) để thử ngay. Bot ưu tiên chuỗi X X Y khi có thể đổi tướng. Khi Y hất tung thành công, máy lướt theo, đánh X Y, chọn đồng đội còn nhiều máu nhất và dùng Y đập xuống. Dễ và Khó cũng dùng chuỗi này nhưng chậm và ít thường xuyên hơn. Nhãn dưới thanh máu máy cho biết bước hiện tại.

Cả ba mức dùng chung luật sát thương và hồi chiêu. Bot Thường cũ nằm trong bài Tập hỗn hợp.

Gạt cần trái và bấm A (Xbox), ✕ (PlayStation) hoặc Space. Có thể chỉnh nhẹ hướng ở cuối cú né và bấm đón trước tối đa 100 ms khi sắp hồi. Vòng xanh báo né chuẩn. Vào http://127.0.0.1:5173/?practice=shots để tập với đạn thẳng.

Chạy `pnpm exec tsx scripts/measure.ts` để so sánh ba mức bot với các kịch bản đứng yên, đánh nhẹ liên tục và di chuyển ngang khi đánh nhẹ. Mỗi kịch bản chạy 8 trận, tối đa 60 giây mỗi trận.

Trong đấu bot và tập offline, Perfect Dodge làm đối thủ và đạn địch chậm còn 25% tốc độ rồi trở lại bình thường trong tổng cộng 0,4 giây. Vòng xanh đếm ngược thời gian phản công. Bấm đánh nhẹ hoặc đánh nặng để ngắt cú né ngay. Hiệu ứng chậm có thời gian hồi riêng 1,5 giây. Né chuẩn liên tiếp vẫn hồi né và cho đòn kế tiếp thêm 20% sát thương. PvP giữ tốc độ cũ.

## Hoạt ảnh nhân vật

Cả 36 tướng dùng ảnh WebP từ bộ Animated 2D Characters v1.0. Mỗi tướng có một ảnh chân dung và một bảng 80 khung tại `apps/web/public/fighters/legends`. Hình nhân vật quay trái hoặc phải theo hướng ngắm. Di chuyển và vùng trúng đòn dùng góc thực tế.

Tra [sổ tay tướng](docs/so-tay-tuong.md) để xem chiêu kết, sát thương và tất sát. Chạy `pnpm exec tsx scripts/guide.ts` để cập nhật sổ tay sau khi sửa dữ liệu.

### Hiệu ứng trúng đòn và hit stop

Trong [sân Combo](http://127.0.0.1:5173/?practice=combo), thử X, nhấn thả Y, rồi giữ Y ít nhất 0,5 giây và thả. Bàn phím dùng J và K. So sánh khi đứng trong tầm đánh và khi đánh hụt.

| Đòn trúng | Thời gian khựng ở 60 Hz | Phản hồi |
| --- | --- | --- |
| Cú giữa chuỗi đấm liên hoàn | 1 tick · 17 ms | Tia ngắn, rung nhẹ |
| Nhẹ | 2 tick · 33 ms | Lóe nhỏ, rung nhanh |
| Nặng | 6 tick · 100 ms | Vòng xung kích, rung mạnh theo hướng đánh |
| Tích lực | 8 tick · 133 ms | Vòng rộng hơn, rung lâu hơn |

Khi khựng, cả hai bên cùng dừng, thời gian hồi chiêu và cửa sổ combo được giữ nguyên. Game vẫn đọc lệnh, lưu tối đa 4 lần bấm và ưu tiên né, đỡ hoặc đổi nhân vật. Đánh hụt, né thành công và đỡ chuẩn không kích hoạt hit stop. Đạn và kỹ năng có hiệu ứng va chạm riêng, không làm dừng trận. Rung phụ thuộc tay cầm và trình duyệt.

### Thử hoạt ảnh combo

Bấm X → Y và X → X → Y (J → K và J → J → K) theo nhịp. Dừng ở nút cuối để ra chiêu khi đánh trúng và đủ 25 nộ. Nếu hất tung, chờ hết khoảng nối Air Combo. Vệt vũ khí và ánh phép vẫn hiện khi đánh hụt. Thiên Kiếm, Hồng Liên và Mộc Linh có thêm 16 khung hình mỗi tướng. Các chuỗi phối hợp động tác lấy đà, ra đòn và hiệu ứng vũ khí riêng trong `partyMoves.ts`.

[Mở điểm tập trong rừng](http://127.0.0.1:5173/?practice=story&dojo=1). Dùng 1 / 2 hoặc D-pad trái / phải để đổi tướng. Mục tiêu đứng yên, hồi máu khi bắt đầu chuỗi mới. Nộ tự hồi sau chuỗi. Buổi tập không ghi tiến độ. Thử JJK để hất tung, KKJ để đổi nhánh, JJJKKK hoặc KKKJJJ để ra tất sát khi trúng đủ sáu đòn và còn ít nhất 50 nộ. Dòng màu vàng có dấu + hiển thị nút đang chờ. Đỡ, đổi tướng hoặc bị ngắt đòn sẽ xóa chuỗi.
