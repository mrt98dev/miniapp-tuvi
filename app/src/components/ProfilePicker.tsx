import type { BirthInput } from '@be/engine/chart';
import { go } from '../lib/nav';
import { listProfiles, profileToBirthInput, type Profile } from '../lib/profiles';

/** Hàng chip chọn nhanh hồ sơ đã lưu (bản thân + người thân) để điền form. */
export default function ProfilePicker({
  onPick, selectedId, label = 'Chọn nhanh từ hồ sơ',
}: { onPick: (input: BirthInput, p: Profile) => void; selectedId?: string; label?: string }) {
  const list = listProfiles();
  return (
    <div className="profile-picker">
      <span className="small muted">{label}</span>
      <div className="pp-row">
        {list.map((p) => (
          <button
            key={p.id}
            type="button"
            className={'chip' + (p.id === selectedId ? ' on' : '')}
            onClick={() => onPick(profileToBirthInput(p), p)}
          >
            {p.name}
            {p.relation && p.relation !== 'Bản thân' && <span className="muted"> · {p.relation}</span>}
          </button>
        ))}
        <button type="button" className="chip add" onClick={() => go('#/ho-so')}>
          {list.length ? '+ Người thân' : '+ Thêm hồ sơ'}
        </button>
      </div>
    </div>
  );
}
