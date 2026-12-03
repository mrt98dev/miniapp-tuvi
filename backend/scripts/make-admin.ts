// Cấp/bỏ quyền quản trị: npm run make-admin -- <email|sđt> [--remove]
// Chạy khi backend đang tắt (hoặc khởi động lại sau đó) vì backend giữ dữ liệu trong bộ nhớ.
import '../src/config.js';
import { normalizeIdentifier } from '../src/auth.js';
import { getDb, persist } from '../src/db.js';

const [raw, flag] = process.argv.slice(2);
const id = normalizeIdentifier(raw ?? '');
if (!id) {
  console.error('Cách dùng: npm run make-admin -- <email|số điện thoại> [--remove]');
  process.exit(1);
}
const u = getDb().users.find((x) => x.identifier === id);
if (!u) {
  console.error(`Không có tài khoản ${id}. Hãy đăng ký trong mini-app trước.`);
  process.exit(1);
}
u.role = flag === '--remove' ? 'user' : 'admin';
persist();
console.log(`${u.identifier} (${u.name}) giờ là ${u.role === 'admin' ? 'quản trị viên' : 'người dùng'}.`);
