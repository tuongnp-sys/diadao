# Địa Đạo (diadao) — Beta

Minigame H5 giáo dục + giải trí, lấy cảm hứng từ lịch sử địa đạo Củ Chi (có yếu tố hư cấu phục vụ gameplay).

**Stack:** Phaser 3 · TypeScript · Vite

## Chơi thử (beta)

Sau khi deploy Vercel, mở link production và chia sẻ cho bạn bè test.

- Desktop: WASD / mũi tên · Shift đổi tư thế · E tương tác · Esc menu
- Mobile / tablet: cần điều khiển ảo + nút hành động

## Nội dung beta hiện có

| Chế độ | Mô tả |
|--------|--------|
| **Mô phỏng** | 3 đoạn khám phá địa đạo Củ Chi (~15 phút) |
| **Play** | Mê cung Arcade (S/M/L, level vô hạn) + trận kịch bản ngắn |
| **Lịch sử** | Panel cuộn giấy da — đọc VI/EN đối chiếu trong panel |
| **i18n** | Toggle VI \| EN trên menu (panel lịch sử có toggle riêng) |

## Chạy local

```bash
npm install
npm run dev
```

Mở `http://localhost:5173`

## Build production

```bash
npm run build
npm run preview
```

## Góp ý beta

Khi test, ghi giúp:

1. Thiết bị (desktop / điện thoại / tablet)
2. Chế độ đã chơi (Mô phỏng / Mê cung / Play)
3. Bug hoặc chỗ khó hiểu
4. Gợi ý cải thiện (UI, độ khó, nội dung lịch sử)

Gửi qua issue GitHub hoặc nhắn trực tiếp người gửi link.

## Deploy Vercel

1. Import repo GitHub trên [vercel.com](https://vercel.com)
2. Framework: **Vite** (tự nhận từ `vercel.json`)
3. Deploy — mỗi push `main` sẽ build lại tự động

## Disclaimer

*Lấy cảm hứng từ lịch sử địa đạo Củ Chi, có yếu tố hư cấu phục vụ trải nghiệm. Không mô tả một trận lịch sử cụ thể trong chế độ Play.*

## Tài liệu

- `LICH_SU_CU_CHI.md` — tư liệu lịch sử tham khảo
- `.cursor/rules/diadao-gdd.mdc` — game design document

---

*v0.2.0-beta — feedback welcome*
