import type { FocusSession } from '../../api/client';
import { zone } from '../../api/client';
import type { AppData } from '../../state/useWorkspace';
import { useI18n } from '../../i18n';
import { Dialog } from '../Dialog';

export function SessionDeleteDialog({
  session,
  data,
  onClose,
}: {
  session: FocusSession;
  data: AppData;
  onClose: () => void;
}) {
  const { t, duration } = useI18n();
  return (
    <Dialog title={t('focus.deleteSession')} onClose={onClose} busy={data.pending}>
      <p>{t('focus.deleteConfirm')}</p>
      <p className="helper-text">
        {session.label} · {duration(session.elapsedMilliseconds)}
      </p>
      <div className="dialog-footer">
        <span className="spacer" />
        <button className="button secondary" disabled={data.pending} onClick={onClose}>
          {t('common.cancel')}
        </button>
        <button
          className="button secondary danger-text"
          disabled={data.pending}
          onClick={async () => {
            if (
              await data.mutate('deleteSession', {
                id: session.id,
                revision: session.revision,
                zone: zone(),
              })
            )
              onClose();
          }}
        >
          {t('common.delete')}
        </button>
      </div>
    </Dialog>
  );
}
