import { useState } from 'react';
import AiReading from '../../components/AiReading';
import Score from '../../components/Score';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/xemtuoi/api';
import PairShell from './PairForm';
import './xemtuoi.css';

type Data = ToolData<typeof handlers, 'xem-tuoi-sinh-con'>;
type ChildYear = Data['list'][number];

export default function SinhCon() {
  return (
    <PairShell<Data> toolId="xem-tuoi-sinh-con" labels={['Bố', 'Mẹ']} genders={['nam', 'nu']}>
      {(data) => <Result r={data} />}
    </PairShell>
  );
}

function Detail({ c }: { c: ChildYear }) {
  return (
    <div className="reading small">
      <p><b>Với bố</b> ({c.father.label}):</p>
      <ul>{c.father.text.map((t) => <li key={t}>{t}</li>)}</ul>
      <p><b>Với mẹ</b> ({c.mother.label}):</p>
      <ul>{c.mother.text.map((t) => <li key={t}>{t}</li>)}</ul>
    </div>
  );
}

function Result({ r }: { r: Data }) {
  const best = r.list.filter((c) => c.best);
  const [open, setOpen] = useState<number | null>(r.best[0] ?? null);

  return (
    <>
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Bố {r.father.canChi} · Mẹ {r.mother.canChi}</h2>
        <p className="small" style={{ margin: 0 }}>
          Bố mệnh {r.father.napAm}, mẹ mệnh {r.mother.napAm}. Xét năm sinh con từ {r.from} đến {r.to} theo địa chi (tam hợp, lục hợp, xung, hình, hại),
          ngũ hành nạp âm và thiên can giữa con với bố, mẹ.
        </p>
        {best.length > 0 && (
          <>
            <h3>Năm đẹp nhất</h3>
            <div className="chips">
              {best.map((c) => (
                <button type="button" key={c.year} className="pill good" onClick={() => setOpen(c.year)}>
                  {c.year} {c.canChi} · {c.conGiap}
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="card">
        <h2>Từng năm</h2>
        {r.list.map((c) => (
          <details key={c.year} className={'acc' + (c.best ? ' xt-best' : '')} open={open === c.year} onToggle={(e) => (e.currentTarget.open ? setOpen(c.year) : open === c.year && setOpen(null))}>
            <summary>
              <span>
                <span className="t">{c.year} {c.canChi}</span>{' '}
                <span className="s">{c.conGiap} · {c.napAm.name}{c.best ? ' · ★ đẹp' : ''}</span>
              </span>
              <Score value={c.score} label={c.levelLabel} />
            </summary>
            <div className="body">
              <div className="chips">
                <span className={`pill ${c.father.tone}`}>Bố: {c.father.chiLabels.join(', ')}</span>
                <span className={`pill ${c.mother.tone}`}>Mẹ: {c.mother.chiLabels.join(', ')}</span>
              </div>
              <Detail c={c} />
            </div>
          </details>
        ))}
      </section>

      <AiReading
        toolName="Xem tuổi sinh con"
        toolId="xem-tuoi-sinh-con"
        suggestions={['Năm nào sinh con tốt nhất cho gia đình tôi?', 'Nên sinh con vào tháng nào?', 'Nếu sinh năm xấu thì có sao không?']}
      />

      <p className="footer-note">Chọn năm sinh con theo tuổi là quan niệm dân gian để tham khảo. Sức khỏe của mẹ, điều kiện kinh tế và sự sẵn sàng của gia đình mới là điều quan trọng nhất.</p>
    </>
  );
}
