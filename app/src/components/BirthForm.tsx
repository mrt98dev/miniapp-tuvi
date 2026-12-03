import type { BirthInput } from '@be/engine/chart';
import { encodeInput, loadLastInput, saveLastInput } from '../lib/params';
import { go } from '../lib/nav';
import PersonForm from './PersonForm';

export default function BirthForm({ initial }: { initial: BirthInput | null }) {
  return (
    <div className="page">
      <PersonForm
        initial={initial ?? loadLastInput()}
        options={{ hour: 'chart', viewYear: true, advanced: true }}
        submitLabel="Lập lá số"
        onSubmit={(input) => {
          saveLastInput(input);
          go('#/la-so?' + encodeInput(input));
        }}
      />
    </div>
  );
}
