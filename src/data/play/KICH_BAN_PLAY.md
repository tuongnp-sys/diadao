# PLAY — Kịch bản trận đánh (hư cấu)

> **Disclaimer:** Kịch bản hư cấo phục vụ trải nghiệm. Không mô tả một trận lịch sử cụ thể.  
> **Củ Chi** là chỉ mục tò mò — Play là đêm trong hầm, không phải bài giảng.

---

## Triết lý thiết kế

| Trụ | Nội dung |
|-----|----------|
| **Oracle một lần** | Nút 「Nhờ Lan」— mỗi **một lần chơi trận**, Lan chỉ đúng nhánh ~7 giây, vẽ thêm phấn |
| **Đọc dấu vết** | Ngôn ngữ ký hiệu **cố định** (||| = sống, \|\| = mồi); **vị trí** đổi theo seed (trận 1) |
| **Hậu quả cứng có telegraph** | Pháo / mìn / lính / sập — luôn có 2–3 giây báo hiệu |
| **Tiến trình tâm lý** | Random dạy luật → Fixed để làm chủ → Twist buộc tin quan sát |

**Progression:** `b1-1` random skeleton → `b1-2` fixed + mưa → `b1-3` fixed + Lan chỉ nhầm

---

## Ngôn ngữ ký hiệu (sổ tay Tab)

| Ký hiệu | Nghĩa |
|---------|--------|
| `\|\|\|` phấn ngang | Nhánh **sống** |
| `\|\|` phấn | Nhánh **mồi** (thường → pháo) |
| Đinh xiên ↙ | Hướng rẽ đúng |
| Lá tam giác | Gần hatch / cửa |
| Gỗ mốc trên nền | Mìn / đất yếu |
| Vết cào thấp | Trần thấp — **bò** |

---

# TRẬN 1 — 「NHÁNH BA」 (random mỗi lần Play)

**Thời lượng:** ~12 phút · **Map:** hoán vị nhánh trên skeleton · **Oracle:** có

## Logline
Minh lạc sau nổ. Lan biết đường nhưng chỉ dám chỉ **một lần**. Còn lại: phấn, đinh, và trực giác — sai là pháo, mìn, hoặc lính.

## Nhân vật
- **Minh** — du kích trẻ, tin Lan nhưng học cách tin **dấu vết** hơn.
- **Bé Lan** — trẻ làng, nhớ đường bà dạy; sợ đến mức muốn kéo Minh đi **đường tưởng nhanh**.

## ACT 1 — Cửa lớn là bẫy (90s)

**Bối cảnh:** Hầm tối, fog. Tiếng nổ xa.

**Thoại mở:**
- Minh: *"Tiếng nổ cắt ngang hầm… Lan, em còn đó không?"*
- Lan: *"Anh ơi… đừng đi cửa lớn. Cửa lớn tụi nó nhìn thấy."*

**Gameplay:**
- Ngã ba **Fork1**: nhánh **A** rộng, sáng hơn, có `\|\|` phấn (mồi). Nhánh **B** hẹp, `\|\|\|`. Nhánh **C** hẹp, không dấu (dạy: phải tìm dấu).
- Player đi **A** → rung → tiếng rền → **pháo** (fail): *"Hầm giả — pháo ngắm sẵn lối giả."*
- **Không** dùng Oracle ở Act 1 — học bằng hậu quả hoặc may mắn.

**Mục tiêu player:** hiểu *đẹp ≠ đúng*.

## ACT 2 — Nhờ Lan (3 phút)

**Gặp Lan** tại chamber nhỏ. Nút **「Nhờ Lan」** pulse vàng.

**Khi bấm (1 lần/run):**
1. Lan bò sang nhánh đúng Fork2 (C2 trong layout mặc định; **hoán vị theo seed**).
2. Sàn nhánh sáng ấm 2 giây.
3. Lan vẽ thêm `\|\|\|` lên tường.
4. Lan: *"Em chỉ một lần thôi… ba vạch là đường người mình."*
5. Nút khóa: *"Lan đã chỉ xong."*

**Fork2 (ngã ba then chốt):**
| Nhánh | Dấu hiệu | Hậu quả |
|-------|----------|---------|
| C1 | Gỗ mốc | **Mìn** — telegraph rung nhẹ |
| C2 | `\|\|\|` + đinh | **Cửa mật mã** (đúng) |
| C3 | Hầm sáng giả | **Lính** nếu noise cao |

**Nếu player đi C1/C3 sau oracle:** fail có message; sau **2 lần chết** cùng loại → ghost flash `\|\|\|` 1 giây (không thêm oracle).

## ACT 3 — Cửa ba số (3 phút)

**Mảnh mật mã** rải trên đường (đã đi qua):
1. Đinh cắm hình **2**
2. Vạch phấn **II**
3. Hai tiếng gõ vang từ trước (UI: "· ·")

**Cửa:** nhập **212** — sai lần 1: rung; sai lần 2: **lính điều tra** (patrol trong hầm); không instant kill.

**Trong buồng:** chìa đồng (item) — dùng ở Act 4.

## ACT 4 — Chạy mưa (2 phút)

**Timer mưa** bắt đầu. Tile `UNSTABLE` ở corridor cuối.

**Gameplay:**
- Đoạn hẹp: **bò** (vết cào thấp trên tường). Đứng = noise → lính từ C3 nếu chưa clear.
- **Hatch** cần chìa + Lan tới trước (Lan auto chui nếu player đã qua C2 đúng).

**Win:**
- Lan: *"Vào rồi… chậm thôi, đóng nắp lại."*
- Minh: *"Đêm nay ta sống."*

## Scoring (3 sao)
- ★ Thoát
- ★ Không dùng Oracle
- ★ Không chết / noise peak thấp

## Random (seed)
- Hoán vị nhánh đúng/sai tại Fork1 và Fork2
- Vị trí mảnh mã trong corridor (thứ tự ghép không đổi)
- Cosmetic: vết nứt, lá rơi decoy

---

# TRẬN 2 — 「MƯA SẬP」 (bản đồ cố định)

**Thời lượng:** ~14 phút · **Unlock:** hoàn thành b1-1 · **Oracle:** có (chỉ highlight **đoạn giữa**)

## Logline
Cùng khu hầm — nhưng player **đã từng sống** ở đây. Lần này mưa làm đất yếu. Không còn thời gian đoán.

## ACT 1 — Quay lại (2 phút)
Layout **cố định**. Player nhận ra Fork1 — nhánh B vẫn là `\|\|\|`.  
Thử thách: **đi không Oracle** (gợi ý UI: sao ẩn).

## ACT 2 — Mưa thấm (4 phút)
Timer toàn trận. Tile bắt đầu `UNSTABLE` từ ngoài vào trong.  
Lan: *"Em nghe nước rỉ…"*

**Oracle** (nếu dùng): Lan chỉ đoạn giữa — **không** chỉ đầu/cuối.

## ACT 3 — Chìa đồng (3 phút)
Backtrack: lấy chìa ở buồng phụ (cửa một chiều). Mỗi phút quay lại = đất yếu thêm.

## ACT 4 — Thoát (2 phút)
Hatch + chìa. Lan đã ở hatch (không escort dài — Lan chờ tại điểm).

**Win:** *"Cửa sau — trước khi trần sập."*

---

# TRẬN 3 — 「HẦM GIẢ」 (bản đồ cố định + twist)

**Thời lượng:** ~15 phút · **Unlock:** hoàn thành b1-2

## Logline
Lan sợ, la đi **trái**. Phấn trên tường chỉ **phải**. Trong hầm, tin tiếng sợ hay tin dấu hiệu?

## ACT 1 — Lan run (90s)
- Lan: *"Đi trái nhanh!"*
- Minh (nội tâm / UI): *Trên tường: ba vạch phấn chỉ phải.*
- Đi trái → lính / hầm giả sâu (fail). Đi phải → đúng.

**Oracle:** nếu dùng, Lan **vẫn** chỉ nhánh trái (sợ) — nhưng **sàn nhánh phải** sáng thêm 1 nhịp (player tin dấu).

## ACT 2 — Hầm giả sâu (4 phút)
Dead end có bẫy — dạy không lao theo NPC hoảng.

## ACT 3 — Mìn vòng (3 phút)
Phải đi đúng **thứ tự** đinh ↙ → ↓ → ↙ (mini-puzzle trên nền).

## ACT 4 — Lối sống (2.5 phút)
Gặp lính đơn. **Phục kích 1 lần** (vũ khí từ buồng) hoặc lẻn bò.

**Win:**
- Lan: *"Em tưởng đường kia… may anh nhìn tường."*
- Minh: *"Trong hầm, tin dấu hiệu hơn tin tiếng sợ."*

---

# Hệ thống hỗ trợ (anti-ức chế)

| Cơ chế | Mô tả |
|--------|--------|
| Telegraph | 2–3s trước mọi fail nặng |
| Fail message | Luôn gán **quy tắc**, không chỉ "Thua" |
| Ghost hint | Sau 2 fail cùng loại: flash dấu đúng 1s |
| Oracle 1 lần | Giảm learned helplessness ở ngã ba then chốt |
| Fixed trận 2–3 | Cho **mastery** sau hỗn loạn trận 1 |

---

# Roadmap code (tham chiếu)

1. `MapGenerator` + `skeletons/b1-1.json`
2. `GuideOracleSystem` (Lan lead + highlight)
3. `PathMarkingSystem` + `HazardSystem`
4. `CodeDoorSystem` + `InventorySystem` (chìa)
5. `BattleScene` hoặc `GameScene` mode `battle`
6. Maps cố định `b1-2.json`, `b1-3.json`

---

*Kịch bản Play v1.0 — align GDD pillars: Information is power · Claustrophobia · Easy input, hard mastery.*
