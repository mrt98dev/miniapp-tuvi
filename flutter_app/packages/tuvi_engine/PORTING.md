# Port backend TypeScript → Dart (tuvi_engine)

Gói này là bản Dart thuần của `backend/src` (lịch âm, lá số, bát tự, thần số học, xem ngày, Tarot, gieo quẻ…),
để app Flutter tự tính mọi thứ trên máy, không gọi server. **Nguồn sự thật là code TS**: port sát từng hàm,
cùng thuật toán, cùng thứ tự phép tính, cùng chuỗi tiếng Việt. Không "cải tiến", không sửa lỗi của bản TS
(nếu thấy lỗi, ghi chú `// TS:` rồi vẫn giữ nguyên hành vi).

## Bố cục

| TS | Dart |
|---|---|
| `backend/src/engine/chart.ts` | `lib/src/engine/chart.dart` (riêng `BirthInput` ở `engine/birth_input.dart`, chart.dart export lại) |
| `backend/src/tools/<nhóm>/<file>.ts` | `lib/src/tools/<nhóm>/<file>.dart` (tên file: `-` → `_`, vd. `vankhan-data.ts` → `vankhan_data.dart`) |
| `backend/src/lib/*.ts`, `data/*.ts`, `*.ts` gốc | `lib/src/lib/*.dart`, `lib/src/data/*.dart`, `lib/src/*.dart` |
| export **dữ liệu** (mảng/đối tượng/chuỗi hằng) | **đã sinh sẵn** ở `lib/src/gen/<thư mục>_<file>.g.dart`, cùng tên (vd. `CHINH_TINH`, `MAIN_STARS`) |

- Dữ liệu sinh sẵn có kiểu `List<dynamic>` / `Map<String, dynamic>` — đọc rồi ép kiểu khi dùng (`(X[i] as Map)['name'] as String`).
  Không chép tay dữ liệu. Sinh lại khi backend đổi: `cd backend && npx tsx ../flutter_app/packages/tuvi_engine/tool/gen_data.mts`.
- File Dart tương ứng một file TS có cả hàm lẫn dữ liệu: `import '../../gen/tools_x_data.g.dart';` (có thể `export` lại) và port phần hàm.
- Mỗi nhóm công cụ có `lib/src/tools/<nhóm>/api.dart` với `final Map<String, ToolHandler> handlers = {...}` — **cùng khóa,
  cùng thứ tự** như `handlers` trong `api.ts`. `tools/index.dart` đã gộp sẵn, không cần sửa.
- `ToolHandler(run, context: ...)`, `ToolReq`, `ToolInputError`, `needInput`, `qNum`, `qInt` ở `tools/types.dart`.
  `throw new ToolInputError(m)` → `throw ToolInputError(m)`; `throw new Error(m)` → `throw JsError(m)` (`js.dart`).

## Kết quả phải giống JSON.stringify của TS

- `run()` trả `Map<String, dynamic>` / `List` / `String` / `num` / `bool` / `null`, hoặc đối tượng Dart có `toJson()`
  trả về các kiểu đó (bộ so khớp gọi `jsonEncode`).
- Trường `undefined` trong TS → **không có khóa** (đừng đặt `null`; `null` thật trong TS thì đặt `null`).
  Dùng collection-if: `{'a': a, if (b != null) 'b': b}`.
- **Thứ tự khóa phải giống TS** (ngữ cảnh AI `textify` duyệt theo thứ tự khóa). Lưu ý JS xếp khóa dạng số nguyên
  (`"1"`, `"12"`) lên trước theo thứ tự tăng dần, rồi mới đến khóa chuỗi theo thứ tự chèn.
- Hàm `context` của handler phải cho đúng văn bản như TS.

## Ngữ nghĩa JS — dùng `lib/src/js.dart`

| JS | Dart |
|---|---|
| `a % b` khi a có thể âm | `jsRem(a, b)`; muốn dương: `mod(a, n)` (Dart `%` luôn không âm!) |
| `Math.round(x)` | `jsRound(x)` (Dart `round()` khác ở .5 âm) |
| `Math.floor/ceil/trunc` | `.floor()` / `.ceil()` / `jsTrunc` |
| `arr.sort(cmp)` | `stableSort(arr, cmp)` (Dart sort KHÔNG ổn định); comparator trả double → `cmpNum(d)` |
| `` `${x}` `` / `String(x)` với số có thể là double | `fmtNum(x)` (Dart in `5.0`) |
| `x.toFixed(d)` | `toFixed(x, d)` |
| `toLocaleString('vi-VN', {maximumFractionDigits: d})` | `viNumber(x, maxFraction: d)` |
| `String(n).padStart(2,'0')` | `pad2(n)` |
| `Number(s)`, `Number.isInteger(Number(s))` | `jsNumber(s)`, `jsInt(s)` — chú ý khóa JSON thiếu là `undefined` → NaN trong JS, nhưng Dart đọc ra `null` mà `jsNumber(null)` = 0 (như `Number(null)`): kiểm tra `null` trước |
| `new Date()` / `Date.now()` | `Clock.nowMs()`, `Clock.nowVN()` (giờ VN; `getDay()` → `jsDay(d)`) — không gọi `DateTime.now()` |
| `new Date(y, m, d)` (giờ địa phương VN) | `DateTime.utc(y, m + 1, d)` và coi như giờ VN; khoảng ngày: chênh `millisecondsSinceEpoch` / 86400000 |
| `Math.random()` | `Rng.random()` |
| `Math.imul`, `x >>> 0` | `imul(a, b)`, `u32(x)` |
| `URLSearchParams` (`req.q`) | `Q` (`get` trả giá trị đầu, `getAll`, `has`, `set`, `toString`) |
| `s.normalize('NFD')` + bỏ dấu, `toUpperCase` tên | có sẵn: `doisong/util.dart` `fold`, `thansohoc/name_fold.dart` (bảng sinh từ Node) |
| `s.normalize('NFC')`, `localeCompare`, `toLocaleLowerCase('vi')` | Tự viết tương đương trong nhóm của mình; kiểm chứng bằng ca thử |
| `Object.entries/keys` của đối tượng khóa số | xem lưu ý thứ tự khóa ở trên |
| Chuỗi JS là UTF-16: `s.length`, `s[i]`, `slice` | Dart `String` cũng UTF-16 — giữ nguyên; `[...s]`/`for…of` duyệt theo code point → `s.runes` |
| Regex `/u`, `\p{…}` | `RegExp(..., unicode: true)` |

Giờ: backend chạy với `TZ=Asia/Ho_Chi_Minh`, nên mọi `getHours()/getDate()…` của `new Date(...)` là giờ VN (UTC+7, không DST).

## Kiểm chứng (bắt buộc)

```bash
# 1) sinh kết quả mẫu từ TS (đồng hồ cố định 2026-12-07 09:30 giờ VN, Math.random seed 42 mỗi ca)
cd backend && TZ=Asia/Ho_Chi_Minh npx tsx ../flutter_app/packages/tuvi_engine/tool/parity/gen_fixtures.mts <nhóm>
# 2) so với Dart
cd flutter_app/packages/tuvi_engine && dart run tool/parity.dart <nhóm>      # -v để xem chi tiết
dart analyze lib
```

- Ca thử ở `tool/parity/cases/<nhóm>.json`: `{key, q, extra?, profile? (chỉ số trong _profiles.json), noProfiles?}`.
  Bản sinh sẵn chỉ có ngày sinh mẫu. **Người port nhóm thêm ca cho tham số riêng** của từng công cụ
  (đọc `req.q.get(...)`, `qInt(...)`, `req.extra` trong api.ts; đọc thêm `app/src` xem app gửi gì) — đủ để đi qua
  các nhánh chính. Sau khi thêm ca, chạy lại bước 1.
- Xong nhóm khi `dart run tool/parity.dart <nhóm>` báo 100% khớp và `dart analyze lib` không lỗi.
- Chỉ sửa file trong thư mục của mình + file ca thử của mình. Cần thay đổi file dùng chung (`js.dart`, `types.dart`,
  lõi `engine/`) thì ghi rõ trong báo cáo thay vì tự sửa (trừ khi đó là phần việc được giao).
