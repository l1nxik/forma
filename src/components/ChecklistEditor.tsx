import { ArrowDown, ArrowUp, Check, Plus, X } from 'lucide-react';
import type { ChecklistItem } from '../api/client';
import { useI18n } from '../i18n';

export function ChecklistEditor({
  items,
  draft,
  onDraftChange,
  busy,
  onChange,
}: {
  items: ChecklistItem[];
  draft: string;
  onDraftChange: (value: string) => void;
  busy: boolean;
  onChange: (items: ChecklistItem[]) => void;
}) {
  const { t } = useI18n();
  const move = (index: number, offset: number) => {
    const next = [...items];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    onChange(next);
  };
  const add = () => {
    if (busy || !draft.trim() || items.length >= 100) return;
    onChange([...items, { id: crypto.randomUUID(), title: draft.trim(), completed: false }]);
    onDraftChange('');
  };
  return (
    <section className="checklist-editor" aria-label={t('checklist.title')}>
      <div className="section-heading">
        <h3>{t('checklist.title')}</h3>
        <span className="muted">
          {items.filter((item) => item.completed).length}/{items.length}
        </span>
      </div>
      {items.map((item, index) => (
        <div className="checklist-item" key={item.id}>
          <button
            type="button"
            className="task-checkbox"
            aria-pressed={item.completed}
            aria-label={t('checklist.toggle', { title: item.title })}
            disabled={busy}
            onClick={() =>
              onChange(
                items.map((row) =>
                  row.id === item.id ? { ...row, completed: !row.completed } : row,
                ),
              )
            }
          >
            {item.completed && <Check size={12} />}
          </button>
          <input
            aria-label={t('checklist.item', { number: index + 1 })}
            required
            maxLength={300}
            className={item.completed ? 'is-checked' : ''}
            value={item.title}
            disabled={busy}
            onChange={(event) =>
              onChange(
                items.map((row) =>
                  row.id === item.id ? { ...row, title: event.target.value } : row,
                ),
              )
            }
          />
          <button
            type="button"
            className="icon-button"
            disabled={busy || index === 0}
            aria-label={t('plan.up')}
            onClick={() => move(index, -1)}
          >
            <ArrowUp size={13} />
          </button>
          <button
            type="button"
            className="icon-button"
            disabled={busy || index === items.length - 1}
            aria-label={t('plan.down')}
            onClick={() => move(index, 1)}
          >
            <ArrowDown size={13} />
          </button>
          <button
            type="button"
            className="icon-button"
            disabled={busy}
            aria-label={t('checklist.remove', { title: item.title })}
            onClick={() => onChange(items.filter((row) => row.id !== item.id))}
          >
            <X size={14} />
          </button>
        </div>
      ))}
      <div className="checklist-add">
        <input
          aria-label={t('checklist.new')}
          placeholder={t('checklist.new')}
          value={draft}
          maxLength={300}
          disabled={busy || items.length >= 100}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              add();
            }
          }}
        />
        <button
          type="button"
          className="icon-button"
          disabled={busy || !draft.trim() || items.length >= 100}
          aria-label={t('checklist.add')}
          onClick={add}
        >
          <Plus size={16} />
        </button>
      </div>
    </section>
  );
}
