import type { Chart as BeChart, Palace as BePalace, Star as BeStar } from '@be/engine/chart';
import type { Json } from '@be/tools/types';
import { CHI, GIO_RANGES } from '../lib/labels';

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

/** Viết tắt tên sao hai chữ cho màn hình hẹp: "Thiên Khốc" → "T.Khốc". */
const abbr = (name: string) => {
  const w = name.split(' ');
  return w.length === 2 && name.length > 7 ? `${w[0][0]}.${w[1]}` : name;
};
const CUNG_SHORT: Record<string, string> = {
  Mệnh: 'Mệnh', 'Huynh Đệ': 'Huynh', 'Phu Thê': 'Phối', 'Tử Tức': 'Tử', 'Tài Bạch': 'Tài', 'Tật Ách': 'Tật',
  'Thiên Di': 'Di', 'Nô Bộc': 'Nô', 'Quan Lộc': 'Quan', 'Điền Trạch': 'Điền', 'Phúc Đức': 'Phúc', 'Phụ Mẫu': 'Phụ',
};

function StarLabel({ s, short: useShort }: { s: Star; short?: boolean }) {
  const short = s.hoa?.replace('Hóa ', '');
  return (
    <>
      <span className={s.hanh ? `h-${s.hanh}` : undefined}>
        {useShort ? (
          <>
            <span className="nm-full">{s.name}</span>
            <span className="nm-abbr">{abbr(s.name)}</span>
          </>
        ) : (
          s.name
        )}
      </span>
      {s.brightness && <span className="b">({s.brightness})</span>}
      {short && <span className={`hoa-tag ${short}`}>{short}</span>}
    </>
  );
}

function Cell({ p, chart, selected, inTP, onSelect }: { p: Palace; chart: Chart; selected: boolean; inTP: boolean; onSelect: () => void }) {
  const [r, c] = GRID[p.index];
  const cat = p.catTinh.filter((s) => s.kind !== 'hoa');
  const hung = p.hungTinh.filter((s) => s.kind !== 'hoa');
  return (
    <button
      className={'cell' + (selected ? ' sel' : inTP ? ' tp' : '')}
      style={{ gridRow: r, gridColumn: c }}
      onClick={onSelect}
      aria-label={`Cung ${p.name} tại ${p.chi}`}
      aria-pressed={selected}
    >
      <div className="c-head">
        <span className="c-canchi">{p.can.slice(0, 1)}.{p.chi}</span>
        <span className="c-flags">
          {p.tuan && <span className="flag tuan" title="Tuần">Tuần</span>}
          {p.triet && <span className="flag triet" title="Triệt">Triệt</span>}
          {p.isCurrentDaiHan && <span className="flag dh" title="Đại hạn hiện tại">ĐH</span>}
          {p.isTieuHan && <span className="flag th" title="Tiểu hạn năm xem">TH</span>}
        </span>
        <span className="c-dh">{p.daiHan.from}</span>
      </div>
      <div className="c-name">
        {p.name}
        {p.isThan && <span className="than">THÂN</span>}
      </div>
      <div className="c-main">
        {p.chinhTinh.length ? p.chinhTinh.map((s) => <div key={s.name}><StarLabel s={s} /></div>) : <div className="muted" style={{ fontWeight: 400 }}>Vô chính diệu</div>}
      </div>
      <div className="c-aux">
        <div>{cat.map((s) => <div key={s.name} title={s.name}><StarLabel s={s} short /></div>)}</div>
        <div>{hung.map((s) => <div key={s.name} title={s.name}><StarLabel s={s} short /></div>)}</div>
      </div>
      {p.luuTinh.length > 0 && <div className="c-luu">{p.luuTinh.map((s) => s.name.replace('L. Hóa ', 'L.').replace('L. ', 'L.')).join(', ')}</div>}
      <div className="c-foot">
        <span>{p.truongSinh}</span>
        <span>{p.daiHanName && chart.view.daiHanIndex !== null ? 'Đ.' + CUNG_SHORT[p.daiHanName.slice(2)] : ''}</span>
        <span>{p.tieuHanChi}</span>
      </div>
    </button>
  );
}

/** tamPhuong: tam phương tứ chính của từng cung (theo chỉ số địa chi), backend tính sẵn. */
export default function ChartGrid({ chart, tamPhuong, selected, onSelect }: { chart: Chart; tamPhuong: number[][]; selected: number | null; onSelect: (i: number) => void }) {
  const tp: number[] = selected !== null ? (tamPhuong[selected] ?? []) : [];
  const L = chart.lunar;
  const S = chart.solar;
  return (
    <div className="chart-wrap">
      <div className="chart" role="group" aria-label="Lá số 12 cung">
        {chart.palaces.map((p) => (
          <Cell key={p.index} p={p} chart={chart} selected={selected === p.index} inTP={tp.includes(p.index)} onSelect={() => onSelect(p.index)} />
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
      <p className="legend" style={{ marginTop: 8 }}>
        <span>(M) Miếu · (V) Vượng · (Đ) Đắc · (B) Bình · (H) Hãm</span>
        <span>Số góc phải: tuổi bắt đầu đại hạn</span>
        <span>Góc dưới phải: năm tiểu hạn ({CHI[chart.yearChi]} = năm sinh)</span>
        <span>ĐH: đại hạn hiện tại · TH: tiểu hạn năm xem · L.: sao lưu niên</span>
        <span>Màu theo ngũ hành: <b className="h-Kim">Kim</b> <b className="h-Mộc">Mộc</b> <b className="h-Thủy">Thủy</b> <b className="h-Hỏa">Hỏa</b> <b className="h-Thổ">Thổ</b></span>
      </p>
    </div>
  );
}
