# Thủy Mặc Sa Trường

Cờ tướng và cờ úp 3D cho hai người, mỗi người một máy, hoặc đánh với máy. Mở trang, ấn **Tạo phòng**, gửi link mời cho người kia.

## Sửa và dựng lại

Trang chạy bằng một file duy nhất là `index.html`, được gộp từ `src/`.

```
npm install
node build.js
```

## Mã nguồn

- `src/rules.js`: luật cờ
- `src/engine.js`, `src/engine.worker.js`: máy đánh cờ, 5 cấp độ
- `src/net.js`: phòng chơi, nối hai máy bằng PeerJS
- `src/main.js`, `src/page.html`: ván cờ và giao diện
- `src/view.js`: camera và vòng vẽ
- `src/world.js`: đảo bay, sông, núi
- `src/models.js`, `src/sculpt.js`, `src/art.js`: quân cờ, linh thú, mặt bàn
- `src/mascots.js`: đội linh thú cổ vũ
- `src/fx3d.js`, `src/sound.js`: đòn đánh và âm thanh

Dùng Three.js, PeerJS và các font Yuji Boku, Charm, Be Vietnam Pro.
