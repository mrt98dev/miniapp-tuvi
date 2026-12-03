import ToolShell from '../../components/ToolShell';
import Score from '../../components/Score';
import type { BirthInput } from '@be/engine/chart';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tuvi/api';
import { ChartLink, TUVI_FORM } from './common';

type Data = ToolData<typeof handlers, 'tu-vi-tron-doi'>;

function Section({ title, score, verdict, children }: { title: string; score?: number; verdict?: string; children: React.ReactNode }) {
  return (
    <section className="card reading">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>{title}</h2>
        {score !== undefined && <Score value={score} label={`${verdict} · ${score}`} />}
      </div>
      <div style={{ marginTop: 8 }}>{children}</div>
    </section>
  );
}

function Result({ d, input }: { d: Data; input: BirthInput }) {
  const { menh, career, wealth, love, family, health, phuc } = d;
  return (
    <>
      {d.notes.map((n) => <div key={n} className="card small">ⓘ {n}</div>)}

      <Section title={`Tử vi trọn đời — ${d.name}`} score={d.total.score} verdict={d.total.verdict}>
        <div className="grid-2" style={{ marginBottom: 10 }}>
          <div className="stat"><div className="stat-label">Năm sinh</div><div className="stat-value">{d.canChiYear}</div><div className="small muted">{d.amDuong}</div></div>
          <div className="stat"><div className="stat-label">Bản mệnh · Cục</div><div className="stat-value" style={{ fontSize: 17 }}>{d.banMenh}</div><div className="small muted">{d.cuc}</div></div>
        </div>
        {d.overview.map((t) => <p key={t}>{t}</p>)}
        {d.patterns.length > 0 && (
          <>
            <h3>Cách cục</h3>
            {d.patterns.map((p) => (
              <div key={p.name} className={'pattern ' + p.tone}><strong>{p.name}</strong><span className="small">{p.detail}</span></div>
            ))}
          </>
        )}
      </Section>

      <Section title="1. Tính cách và con người" score={menh.score} verdict={menh.verdict}>
        {menh.stars.map((s) => (
          <p key={s.name}>
            <b>{s.name}</b> ({s.label}){menh.borrowed ? ' — mượn từ Thiên Di' : ''}: {s.text}
          </p>
        ))}
        <p>Thân cư <b>{menh.thanCu}</b> — chủ đề “{menh.thanAsk}” là lĩnh vực bạn dồn sức nhiều nhất từ tuổi trung niên.</p>
        {menh.strengths.length > 0 && (<><h3>Điểm mạnh</h3><ul>{menh.strengths.map((t) => <li key={t}>{t}</li>)}</ul></>)}
        {menh.cautions.length > 0 && (<><h3>Điều cần rèn luyện</h3><ul>{menh.cautions.map((t) => <li key={t}>{t}</li>)}</ul></>)}
      </Section>

      <Section title="2. Sự nghiệp, công danh" score={career.score} verdict={career.verdict}>
        {career.stars.map((s) => <p key={s.name}><b>{s.name}</b>: {s.text}</p>)}
        {career.hoa.map((h) => <p key={h}>{h}</p>)}
        <p>Giai đoạn sự nghiệp thăng hoa: <b>{career.best}</b>.</p>
      </Section>

      <Section title="3. Tài lộc" score={wealth.score} verdict={wealth.verdict}>
        {wealth.stars.map((s) => <p key={s.name}><b>{s.name}</b>: {s.text}</p>)}
        {wealth.hoa.map((h) => <p key={h}>{h}</p>)}
        <p>Lộc Tồn đóng cung {wealth.locTon}, Hóa Lộc đóng cung {wealth.hoaLoc} — đó là những lĩnh vực mang lại nguồn thu ổn định.</p>
        <p>Giai đoạn tài chính dồi dào: <b>{wealth.best}</b>.</p>
      </Section>

      <Section title="4. Tình duyên, hôn nhân" score={love.score} verdict={love.verdict}>
        {love.stars.map((s) => <p key={s.name}><b>{s.name}</b>: {s.text}</p>)}
        {love.hoa.map((h) => <p key={h}>{h}</p>)}
        {love.tuanTriet && <p>{love.tuanTriet}</p>}
        {love.years && <p>Những năm dễ có tin vui tình cảm (18–40 tuổi): {love.years}.</p>}
      </Section>

      <Section title="5. Gia đạo, con cái" score={family.score} verdict={family.verdict}>
        {family.rows.map((r) => (
          <p key={r.name}>
            <b>{r.name}</b> <span className="muted small">({r.starLine} · {r.verdict})</span>: {r.text}
          </p>
        ))}
      </Section>

      <Section title="6. Sức khỏe" score={health.score} verdict={health.verdict}>
        {health.stars.map((s) => <p key={s.name}><b>{s.name}</b>: {s.text}</p>)}
        <p className="small muted">Nội dung chỉ mang tính tham khảo — hãy khám sức khỏe định kỳ và hỏi ý kiến bác sĩ khi cần.</p>
      </Section>

      <Section title="7. Phúc đức, đời sống tinh thần" score={phuc.score} verdict={phuc.verdict}>
        {phuc.stars.map((s) => <p key={s.name}><b>{s.name}</b>: {s.text}</p>)}
        <p>{phuc.meaning}</p>
      </Section>

      <section className="card reading">
        <h2>8. Vận trình từng đại hạn</h2>
        {d.decades.map((p) => (
          <details key={p.index} className="acc" open={p.isCurrent}>
            <summary>
              <span>
                <span className="t">{p.from}–{p.to} tuổi</span>{' '}
                <span className="s">cung {p.name} · {p.starLine}{p.isCurrent ? ' · hiện tại' : ''}</span>
              </span>
              <Score value={p.score} label={p.verdict} />
            </summary>
            <div className="body small">
              <p>Trọng tâm: “{p.ask}”</p>
              {p.stars.map((s) => <p key={s.name}><b>{s.name}</b>: {s.text}</p>)}
              <p>
                Thuận lợi đến từ cung {p.loc.palace} ({p.loc.star} hóa Lộc) — {p.loc.text}
              </p>
              <p>
                Cần lưu ý cung {p.ky.palace} ({p.ky.star} hóa Kỵ) — {p.ky.text}
              </p>
            </div>
          </details>
        ))}
      </section>

      <Section title="9. Lời khuyên tổng hợp">
        <ul>
          {d.advice.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </Section>

      <ChartLink input={input} />
      <p className="footer-note">{d.disclaimer}</p>
    </>
  );
}

export default function TronDoi() {
  return (
    <ToolShell<Data> toolId="tu-vi-tron-doi" options={TUVI_FORM} submitLabel="Xem tử vi trọn đời">
      {(data, input) => <Result d={data} input={input} />}
    </ToolShell>
  );
}
