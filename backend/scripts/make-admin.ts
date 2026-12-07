// Cấp/bỏ quyền quản trị: npm run make-admin -- <email|sđt> [--remove | --super | --remove-super]
// Chạy khi backend đang tắt (hoặc khởi động lại sau đó) vì backend giữ dữ liệu trong bộ nhớ.
import '../src/config.js';
import { normalizeIdentifier } from '../src/auth.js';
import { getDb, persist } from '../src/db.js';

const [raw, flag] = process.argv.slice(2);
const id = normalizeIdentifier(raw ?? '');
if (!id) {
  console.error('Cách dùng: npm run make-admin -- <email|số điện thoại> [--remove | --super | --remove-super]');
  process.exit(1);
}
const u = getDb().users.find((x) => x.identifier === id);
if (!u) {
  console.error(`Không có tài khoản ${id}. Hãy đăng ký trong mini-app trước.`);
  process.exit(1);
}
const supers = getDb().users.filter((x) => x.superAdmin);
if ((flag === '--remove' || flag === '--remove-super') && u.superAdmin && supers.length <= 1) {
  console.error('Đây là quản trị cấp cao nhất duy nhất. Hãy cấp --super cho người khác trước.');
  process.exit(1);
}
if (flag === '--super') {
  u.role = 'admin';
  u.superAdmin = true;
} else if (flag === '--remove-super') delete u.superAdmin;
else if (flag === '--remove') {
  u.role = 'user';
  delete u.superAdmin;
} else u.role = 'admin';
persist();
console.log(`${u.identifier} (${u.name}) giờ là ${u.superAdmin ? 'quản trị cấp cao nhất' : u.role === 'admin' ? 'quản trị viên' : 'người dùng'}.`);
