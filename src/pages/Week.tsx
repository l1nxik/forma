import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, RotateCw } from 'lucide-react';
import { request, type DayPlan } from '../api/client';
import type { AppData } from '../state/useWorkspace';
import type { TaskActions } from '../components/TaskList';
import { PlanEditor } from '../components/PlanEditor';
import { addDays, weekDates } from '../state/dates';
import { useI18n } from '../i18n';

export function Week({
  data,
  date,
  today,
  onDate,
  onOpen,
  onToggle,
}: Pick<TaskActions, 'onOpen' | 'onToggle'> & {
  data: AppData;
  date: string;
  today: string;
  onDate: (date: string) => void;
}) {
  const { t, date: format } = useI18n();
  const days = weekDates(date);
  const monday = days[0];
  const [plans, setPlans] = useState<DayPlan[]>([]);
  const [loadedWeek, setLoadedWeek] = useState('');
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [editing, setEditing] = useState<DayPlan | null>(null);
  const generation = useRef(0);
  const snapshot = data.snapshot!;
  useEffect(() => {
    const current = ++generation.current;
    setFailed(false);
    void request<DayPlan[]>('weekPlan', { date: monday })
      .then((value) => {
        if (current === generation.current) {
          setPlans(value);
          setLoadedWeek(monday);
        }
      })
      .catch((error) => {
        if (current === generation.current) {
          setFailed(true);
          data.setError(String(error));
        }
      });
    return () => {
      generation.current++;
    };
  }, [monday, snapshot, retry, data.setError]);
  const ready = loadedWeek === monday && !failed;
  const busy = data.pending || !ready;
  return (
    <>
      <div className="week-navigation">
        <div className="date-control">
          <button
            className="icon-button"
            aria-label={t('week.previous')}
            disabled={data.pending || !!editing}
            onClick={() => onDate(addDays(monday, -7))}
          >
            <ChevronLeft size={16} />
          </button>
          <strong>
            {format(monday, { day: 'numeric', month: 'short' })} —{' '}
            {format(days[6], { day: 'numeric', month: 'short', year: 'numeric' })}
          </strong>
          <button
            className="icon-button"
            aria-label={t('week.next')}
            disabled={data.pending || !!editing}
            onClick={() => onDate(addDays(monday, 7))}
          >
            <ChevronRight size={16} />
          </button>
        </div>
        {!days.includes(today) && (
          <button className="text-button" disabled={data.pending} onClick={() => onDate(today)}>
            {t('week.thisWeek')}
          </button>
        )}
        {failed && (
          <button
            className="button secondary compact"
            onClick={() => setRetry((value) => value + 1)}
          >
            <RotateCw size={13} />
            {t('common.retry')}
          </button>
        )}
      </div>
      <div className="week-board" aria-busy={!ready && !failed}>
        {days.map((day) => {
          const plan = ready ? plans.find((item) => item.date === day) : undefined;
          const tasks =
            plan?.taskIds.flatMap((id) => {
              const task = snapshot.tasks.find((item) => item.id === id);
              return task ? [task] : [];
            }) ?? [];
          return (
            <section
              key={day}
              className={`week-day ${day === today ? 'is-today' : ''}`}
              aria-label={format(day)}
            >
              <header className="week-day-heading">
                <div>
                  <span>{format(day, { weekday: 'short' })}</span>
                  <strong>{format(day, { day: 'numeric', month: 'short' })}</strong>
                </div>
                <span className="muted">
                  {tasks.filter((task) => task.completed).length}/{tasks.length}
                </span>
              </header>
              <div className="week-day-tasks">
                {tasks.map((task) => (
                  <div
                    className={`week-task ${task.completed ? 'is-completed' : ''}`}
                    key={task.id}
                  >
                    <button
                      className={`task-checkbox priority-${task.priority}`}
                      disabled={busy}
                      aria-pressed={task.completed}
                      aria-label={t(task.completed ? 'task.reopen' : 'task.complete', {
                        title: task.title,
                      })}
                      onClick={() => onToggle(task)}
                    >
                      {task.completed && <Check size={11} />}
                    </button>
                    <button
                      className="week-task-title"
                      disabled={busy}
                      onClick={() => onOpen(task)}
                    >
                      <span>{task.title}</span>
                      {task.projectId && (
                        <small>
                          {snapshot.projects.find((project) => project.id === task.projectId)?.name}
                        </small>
                      )}
                      {task.checklist.length > 0 && (
                        <small>
                          {t('checklist.progress', {
                            done: task.checklist.filter((item) => item.completed).length,
                            total: task.checklist.length,
                          })}
                        </small>
                      )}
                    </button>
                  </div>
                ))}
                {!tasks.length && (
                  <p className="week-empty">
                    {ready ? t('week.empty') : failed ? t('week.failed') : t('week.loading')}
                  </p>
                )}
              </div>
              <button
                className="week-edit"
                disabled={busy}
                onClick={() => {
                  if (plan) setEditing(plan);
                }}
              >
                <Plus size={14} />
                {t(tasks.length ? 'today.edit' : 'week.add')}
              </button>
            </section>
          );
        })}
      </div>
      {editing && (
        <PlanEditor
          plan={editing}
          tasks={snapshot.tasks}
          projects={snapshot.projects}
          workspace={data.workspace}
          busy={data.pending}
          onError={data.setError}
          onClose={() => setEditing(null)}
          onSave={async (taskIds, revision) => {
            const saved = await data.mutate<DayPlan>('savePlan', {
              date: editing.date,
              body: { revision, taskIds },
            });
            if (saved)
              setPlans((current) =>
                current.map((plan) => (plan.date === saved.date ? saved : plan)),
              );
            return !!saved;
          }}
        />
      )}
    </>
  );
}
