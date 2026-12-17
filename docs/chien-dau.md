# Vân Đài 3v3 · Tra cứu chiến đấu

[Quay lại tổng kết](./tong-ket.md) · [Bảng điều khiển](../README.md#tập-offline) · [Tập đội 1](http://127.0.0.1:5173/?practice=combo) · [Tập đội 2](http://127.0.0.1:5173/?practice=combo&team=2)

**Cách đọc** — Mỗi nhân vật có 5 cách kết thúc chuỗi, kể cả đòn đơn nếu đòn đó kết thúc ngay. Dòng in đậm là chuỗi sở trường. X và Y tương ứng với nhẹ và nặng. Trên PlayStation dùng □ và △. Để nối đòn nặng, nhấn rồi nhả, tránh giữ đến ngưỡng tích lực 0,5 giây.

- **Tổng** là sát thương cơ bản khi mọi đòn đều trúng, không có giáp, đỡ, tích lực hoặc thưởng né chuẩn. Đây không phải lượng máu chắc chắn trừ được trong trận.
- **Chạm** là số tick kể từ khi bắt đầu động tác cuối đến từng lần gây sát thương. **Thời lượng** là số tick của động tác cuối trước khi hết hồi động tác. Mỗi tick dài khoảng 16,7 ms, chưa tính hit stop.
- Bảng chiêu dùng thời gian hồi mặc định. Với đạn hình quạt, số đầu là số đạn, số sau là sát thương mỗi đạn. Giữ RT trước khi bấm nút chiêu 2–6. Trên PlayStation thay RT, RB, LB, X, Y, B bằng R2, R1, L1, □, △, ○.

Nguồn dữ liệu ngày 16/12/2026 — [Bộ chiêu](../packages/game-data/src/index.ts) và [cây combo](../packages/game-data/src/combos.ts).

## Hỏa Ly · Đội 1

| Xbox | Phím | Đòn cuối | Hiệu ứng cuối | Tổng | Chạm (tick) | Thời lượng (tick) |
| --- | --- | --- | --- | ---: | ---: | ---: |
| Y | K | Xoáy lửa | Đẩy lùi | 14 | 9 | 27 |
| X → Y | J → K | Hất tung | Hất tung | 21 | 7 | 24 |
| X → X → Y | J → J → K | Phá thủ | Phá thủ | 32 | 12 | 27 |
| **X → X → X → Y** | J → J → J → K | Kết liễu | Đẩy lùi | 44 | 9 | 27 |
| X → X → X → X | J → J → J → J | Đẩy lùi | Đẩy lùi | 32 | 6 | 20 |

| Chiêu | Xbox | Phím | Tên | Tác dụng | Giá trị cơ bản | Hồi |
| ---: | --- | --- | --- | --- | --- | ---: |
| 1 | B | Q | Hỏa đạn | Bắn thẳng | 12 sát thương | 2 s |
| 2 | RT + X | U | Hỏa ảnh | Lướt chém | 11 sát thương | 5 s |
| 3 | RT + Y | O | Viêm tức | Quét hình quạt | 18 sát thương | 6 s |
| 4 | RT + B | Z | Hỏa ngục | Nổ trễ tại điểm ngắm | 21 sát thương | 9 s |
| 5 | RT + RB | C | Viêm giáp | Giáp hấp thụ | 18 giáp trong 4 s | 12 s |
| 6 | RT + LB | V | Thiên hỏa | Nổ trễ tại điểm ngắm | 37 sát thương | 18 s |

## Lôi Miêu · Đội 1

| Xbox | Phím | Đòn cuối | Hiệu ứng cuối | Tổng | Chạm (tick) | Thời lượng (tick) |
| --- | --- | --- | --- | ---: | ---: | ---: |
| Y | K | Thăng long | Hất tung | 13 | 7 | 25 |
| X → Y | J → K | Giật sét | Phá thủ | 19 | 6 | 21 |
| X → X → X | J → J → J | Chớp kép | Đẩy lùi | 19 | 4 | 17 |
| **X → X → Y → X** | J → J → K → J | Liên hoàn sét | Đẩy lùi | 38 | 6, 10, 14, 18 | 30 |
| X → X → Y → Y | J → J → K → K | Sấm dội | Phá thủ | 36 | 8 | 23 |

| Chiêu | Xbox | Phím | Tên | Tác dụng | Giá trị cơ bản | Hồi |
| ---: | --- | --- | --- | --- | --- | ---: |
| 1 | B | Q | Tia chớp | Bắn thẳng | 9 sát thương | 2 s |
| 2 | RT + X | U | Điện bước | Lướt chém | 8 sát thương | 4 s |
| 3 | RT + Y | O | Lôi trảo | Quét hình quạt | 17 sát thương | 5 s |
| 4 | RT + B | Z | Tĩnh điện | Nổ quanh thân | 12 sát thương | 9 s |
| 5 | RT + RB | C | Quá tải | Tăng tốc chạy | +45% trong 3.9166666666666665 s | 12 s |
| 6 | RT + LB | V | Thiên lôi | Tia xuyên thẳng | 32 sát thương | 16 s |

## Diệp Linh · Đội 1

| Xbox | Phím | Đòn cuối | Hiệu ứng cuối | Tổng | Chạm (tick) | Thời lượng (tick) |
| --- | --- | --- | --- | ---: | ---: | ---: |
| Y | K | Cành gai | Phá thủ | 14 | 12 | 26 |
| X → X → X | J → J → J | Gió cuốn | Hất tung | 24 | 5 | 20 |
| X → X → Y | J → J → K | Mưa gai | Đẩy lùi | 29 | 10 | 23 |
| **X → Y → X** | J → K → J | Hút nhựa | Hút máu | 30 | 5 | 22 |
| X → Y → Y | J → K → K | Tán lá | Phá thủ | 33 | 12 | 26 |

| Chiêu | Xbox | Phím | Tên | Tác dụng | Giá trị cơ bản | Hồi |
| ---: | --- | --- | --- | --- | --- | ---: |
| 1 | B | Q | Phi diệp | Đạn hình quạt | 3 × 6 | 3 s |
| 2 | RT + X | U | Lướt gió | Lướt chém | 10 sát thương | 5 s |
| 3 | RT + Y | O | Gai độc | Bẫy dưới mục tiêu | 16 sát thương | 7 s |
| 4 | RT + B | Z | Dây leo | Nổ trễ tại điểm ngắm | 13 sát thương | 9 s |
| 5 | RT + RB | C | Nảy mầm | Hồi máu | +18 HP | 15 s |
| 6 | RT + LB | V | Bão lá | Đạn hình quạt | 9 × 8 | 15 s |

## Thủy Giáp · Đội 2

| Xbox | Phím | Đòn cuối | Hiệu ứng cuối | Tổng | Chạm (tick) | Thời lượng (tick) |
| --- | --- | --- | --- | ---: | ---: | ---: |
| X → X | J → J | Sóng đôi | Đẩy lùi | 17 | 9 | 20 |
| X → Y | J → K | Nước dâng | Hất tung | 21 | 12 | 23 |
| Y → Y | K → K | Đập đê | Phá thủ | 28 | 13 | 28 |
| **Y → X → X** | K → J → J | Triều cường | Đẩy lùi | 36 | 10 | 25 |
| Y → X → Y | K → J → K | Vòi rồng | Hất tung | 34 | 7 | 21 |

| Chiêu | Xbox | Phím | Tên | Tác dụng | Giá trị cơ bản | Hồi |
| ---: | --- | --- | --- | --- | --- | ---: |
| 1 | B | Q | Thủy đạn | Bắn thẳng | 11 sát thương | 2 s |
| 2 | RT + X | U | Rẽ sóng | Lướt chém | 12 sát thương | 5 s |
| 3 | RT + Y | O | Thủy pháo | Tia xuyên thẳng | 20 sát thương | 7 s |
| 4 | RT + B | Z | Xoáy nước | Nổ trễ tại điểm ngắm | 16 sát thương | 10 s |
| 5 | RT + RB | C | Thủy giáp | Giáp hấp thụ | 23 giáp trong 3.5 s | 12 s |
| 6 | RT + LB | V | Đại hồng thủy | Quét hình quạt | 33 sát thương | 18 s |

## Thạch Nham · Đội 2

| Xbox | Phím | Đòn cuối | Hiệu ứng cuối | Tổng | Chạm (tick) | Thời lượng (tick) |
| --- | --- | --- | --- | ---: | ---: | ---: |
| X → X | J → J | Đá tảng | Đẩy lùi | 19 | 6 | 20 |
| X → Y | J → K | Quét đất | Đẩy lùi | 23 | 11 | 25 |
| Y → Y | K → K | Nện đất | Hất tung | 30 | 14 | 30 |
| Y → X → X | K → J → J | Địa xoáy | Đẩy lùi | 36 | 10 | 25 |
| **Y → X → Y** | K → J → K | Vỡ núi | Phá thủ | 42 | 14 | 31 |

| Chiêu | Xbox | Phím | Tên | Tác dụng | Giá trị cơ bản | Hồi |
| ---: | --- | --- | --- | --- | --- | ---: |
| 1 | B | Q | Đá văng | Đạn hình quạt | 3 × 8 | 3 s |
| 2 | RT + X | U | Húc đá | Lướt chém | 17 sát thương | 6 s |
| 3 | RT + Y | O | Địa chấn | Nổ quanh thân | 20 sát thương | 7 s |
| 4 | RT + B | Z | Thạch lao | Bẫy dưới mục tiêu | 19 sát thương | 10 s |
| 5 | RT + RB | C | Kim cương | Giáp hấp thụ | 30 giáp trong 4.666666666666667 s | 14 s |
| 6 | RT + LB | V | Sơn băng | Nổ trễ tại điểm ngắm | 39 sát thương | 18 s |

## Nguyệt Long · Đội 2

| Xbox | Phím | Đòn cuối | Hiệu ứng cuối | Tổng | Chạm (tick) | Thời lượng (tick) |
| --- | --- | --- | --- | ---: | ---: | ---: |
| Y | K | Long quyền | Đẩy lùi | 16 | 7, 11, 15, 19 | 30 |
| X → X | J → J | Trăng đôi | Đẩy lùi | 16 | 4 | 17 |
| X → Y → X | J → K → J | Đoạt khí | Hút máu | 29 | 6 | 22 |
| **X → Y → Y → X** | J → K → K → J | Xuyên nguyệt | Phá thủ | 41 | 4 | 20 |
| X → Y → Y → Y | J → K → K → K | Rồng bay | Đẩy lùi | 43 | 8 | 25 |

| Chiêu | Xbox | Phím | Tên | Tác dụng | Giá trị cơ bản | Hồi |
| ---: | --- | --- | --- | --- | --- | ---: |
| 1 | B | Q | Trăng khuyết | Bắn thẳng | 11 sát thương | 2 s |
| 2 | RT + X | U | Ảnh bộ | Lướt chém | 9 sát thương | 5 s |
| 3 | RT + Y | O | Hút hồn | Hút máu cận chiến | 17 sát thương | 7 s |
| 4 | RT + B | Z | Nguyệt thực | Nổ quanh thân | 14 sát thương | 10 s |
| 5 | RT + RB | C | Tinh vân | Tăng tốc chạy | +38% trong 5 s | 12 s |
| 6 | RT + LB | V | Ánh trăng | Tia xuyên thẳng | 36 sát thương | 17 s |

