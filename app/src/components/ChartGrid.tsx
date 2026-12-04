import type { Chart as BeChart, Palace as BePalace, Star as BeStar } from '@be/engine/chart';
import type { Json } from '@be/tools/types';
import { GIO_RANGES } from '../lib/labels';

type Chart = Json<BeChart>;
type Palace = Json<BePalace>;
type Star = Json<BeStar>;

/** Vị trí (hàng, cột) của 12 địa chi trên lá số vuông. */
const GRID: Record<number, [number, number]> = {
  5: [1, 1], 6: [1, 2], 7: [1, 3], 8: [1, 4],
  4: [2, 1], 9: [2, 4],
  3: [3, 1], 10: [3, 4],
  2: [4, 1], 1: [4, 2], 0: [4, 3], 11: [4, 4],
};

export interface KeyStar {
  name: string;
  hung: boolean;
  hoa: string | null;
}

function StarLabel({ s }: { s: Star }) {
  const short = s.hoa?.replace('Hóa ', '');
  return (
    <>
      <span className={s.hanh ? `h-${s.hanh}` : undefined}>{s.name}</span>
      {short && <span className={`hoa-tag ${short}`}>{short}</span>}
    </>
  );
}

/** Ô lá số gọn như trang gốc: can chi, tên cung, chính tinh, vài sao quan trọng, đại vận. Chi tiết xem ở "Đọc nhanh cung này". */
function Cell({ p, keys, selected, inTP, onSelect }: { p: Palace; keys: KeyStar[]; selected: boolean; inTP: boolean; onSelect: () => void }) {
  const [r, c] = GRID[p.index];
  return (
    <button
      className={'cell' + (selected ? ' sel' : inTP ? ' tp' : '') + (p.isCurrentDaiHan ? ' dh-now' : '')}
      style={{ gridRow: r, gridColumn: c }}
      onClick={onSelect}
      aria-label={`Cung ${p.name} tại ${p.chi}${selected ? ' (đang xem)' : inTP ? ' (tam phương tứ chính)' : ''}${p.isCurrentDaiHan ? ', đại vận hiện tại' : ''}`}
      aria-pressed={selected}
    >
      <div className="c-head">
        <span className="c-canchi">{p.can} {p.chi}</span>
        {(p.tuan || p.triet) && (
          <span className="c-flags">
            {p.tuan && <span className="flag tuan" title="Tuần">Tuần</span>}
            {p.triet && <span className="flag triet" title="Triệt">Triệt</span>}
          </span>
        )}
      </div>
      <div className="c-name">
        {p.name}
        {p.isThan && <span className="than">THÂN</span>}
      </div>
      <div className={'c-main' + (p.chinhTinh.length ? '' : ' none')}>
        {p.chinhTinh.length ? p.chinhTinh.map((s) => <div key={s.name}><StarLabel s={s} /></div>) : 'Vô chính diệu'}
      </div>
      {keys.length > 0 && (
        <div className="c-sub">
          {keys.map((k, i) => (
            <span key={k.name} className={k.hung ? 'hung' : undefined}>
              {i > 0 && ' · '}
              {k.name}
              {k.hoa && <b className={`hoa-tag ${k.hoa}`}>{k.hoa}</b>}
            </span>
          ))}
        </div>
      )}
      <div className={'c-dv' + (p.isCurrentDaiHan ? ' now' : '')}>Đại vận {p.daiHan.from}–{p.daiHan.to}</div>
    </button>
  );
}

/** tamPhuong: tam phương tứ chính của từng cung (theo chỉ số địa chi), backend tính sẵn. */
export default function ChartGrid({ chart, tamPhuong, keyStars, selected, onSelect }: { chart: Chart; tamPhuong: number[][]; keyStars: KeyStar[][]; selected: number | null; onSelect: (i: number) => void }) {
  // Tam phương tứ chính của cung đang xem: hai cung tam hợp + cung xung chiếu (không gồm chính nó).
  const tp: number[] = selected !== null ? (tamPhuong[selected] ?? []) : [];
  const L = chart.lunar;
  const S = chart.solar;
  return (
    <div className="chart-wrap">
      <div className="chart" role="group" aria-label="Lá số 12 cung">
        {chart.palaces.map((p) => (
          <Cell key={p.index} p={p} keys={keyStars[p.index] ?? []} selected={selected === p.index} inTP={tp.includes(p.index)} onSelect={() => onSelect(p.index)} />
        ))}
        <div className="center">
          <div className="ct-name">{chart.name}</div>
          <div className="muted">{chart.amDuong} · {chart.canChi.year}</div>
          <dl>
            <dt>Dương lịch</dt>
            <dd>
              {S.day}/{S.month}/{S.year}
              {S.hour !== undefined && ` ${String(S.hour).padStart(2, '0')}:${String(S.minute ?? 0).padStart(2, '0')}`}
            </dd>
            <dt>Âm lịch</dt>
            <dd>
              {L.day}/{L.month}{L.leap ? ' (nhuận)' : ''}/{L.year}
            </dd>
            <dt>Giờ</dt>
            <dd>{chart.canChi.hour} ({GIO_RANGES[chart.hourChi]})</dd>
            <dt>Can chi</dt>
            <dd>Ngày {chart.canChi.day}, tháng {chart.canChi.month}</dd>
            <dt>Bản mệnh</dt>
            <dd>{chart.banMenh.name}</dd>
            <dt>Cục</dt>
            <dd>{chart.cuc.ten}</dd>
            <dt>Mệnh chủ</dt>
            <dd>{chart.menhChu}</dd>
            <dt>Thân chủ</dt>
            <dd>{chart.thanChu}</dd>
            <dt>Thân cư</dt>
            <dd>{chart.thanCu}</dd>
            <dt>Năm xem</dt>
            <dd>
              {chart.view.year} {chart.view.canChi} · {chart.view.age} tuổi
            </dd>
          </dl>
        </div>
      </div>
      <p className="legend chart-key" style={{ marginTop: 8 }}>
        <span><i className="key sel" aria-hidden /> Cung đang xem</span>
        <span><i className="key tp" aria-hidden /> Tam phương tứ chính</span>
        <span><span className="hoa-tag Lộc">Lộc</span><span className="hoa-tag Quyền">Quyền</span><span className="hoa-tag Khoa">Khoa</span><span className="hoa-tag Kỵ">Kỵ</span> Tứ hóa</span>
      </p>
    </div>
  );
}
