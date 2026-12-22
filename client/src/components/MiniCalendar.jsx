import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

function buildCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells = [];

  for (let i = startOffset - 1; i >= 0; i -= 1) {
    cells.push({
      day: daysInPrevMonth - i,
      outside: true,
      key: `prev-${i}`,
      dateKey: null,
    });
  }

  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({
      day: d,
      outside: false,
      key: `curr-${d}`,
      dateKey: `${year}-${month}-${d}`,
    });
  }

  const remainder = cells.length % 7;
  const trailing = remainder === 0 ? 0 : 7 - remainder;
  for (let t = 1; t <= trailing; t += 1) {
    cells.push({
      day: t,
      outside: true,
      key: `next-${t}`,
      dateKey: null,
    });
  }

  return cells;
}

export default function MiniCalendar({
  selectedDate,
  onSelectDate,
  dueDateCounts = {},
}) {
  const today = useMemo(() => new Date(), []);
  const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;

  const [cursor, setCursor] = useState(() => ({
    year: today.getFullYear(),
    month: today.getMonth(),
  }));

  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString(
    'en-US',
    { month: 'long', year: 'numeric' }
  );

  const cells = useMemo(
    () => buildCalendarDays(cursor.year, cursor.month),
    [cursor.year, cursor.month]
  );

  const selectedKey = selectedDate
    ? `${selectedDate.getFullYear()}-${selectedDate.getMonth()}-${selectedDate.getDate()}`
    : todayKey;

  const isViewingTodayMonth =
    cursor.year === today.getFullYear() && cursor.month === today.getMonth();

  const goPrev = () => {
    setCursor((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 }
    );
  };

  const goNext = () => {
    setCursor((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 }
    );
  };

  const jumpToToday = () => {
    setCursor({ year: today.getFullYear(), month: today.getMonth() });
    onSelectDate?.(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
  };

  return (
    <section className="calendar-card" aria-label="Calendar">
      <div className="calendar-header">
        <button
          type="button"
          className="calendar-nav-btn"
          onClick={goPrev}
          aria-label="Previous month"
        >
          <ChevronLeft size={16} strokeWidth={2.4} />
        </button>
        <span className="calendar-month-pill">{monthLabel}</span>
        <button
          type="button"
          className="calendar-nav-btn"
          onClick={goNext}
          aria-label="Next month"
        >
          <ChevronRight size={16} strokeWidth={2.4} />
        </button>
      </div>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day} className="calendar-weekday">
            {day}
          </span>
        ))}
      </div>

      <div className="calendar-days">
        {cells.map((cell) => {
          const isToday = !cell.outside && cell.dateKey === todayKey;
          const isSelected = !cell.outside && cell.dateKey === selectedKey && !isToday;
          const hasTasks = !cell.outside && (dueDateCounts[cell.dateKey] || 0) > 0;

          if (cell.outside) {
            return (
              <span key={cell.key} className="calendar-day outside tabular-nums">
                {cell.day}
              </span>
            );
          }

          return (
            <button
              key={cell.key}
              type="button"
              className={`calendar-day tabular-nums ${isToday ? 'today' : ''} ${
                isSelected ? 'selected' : ''
              }`}
              onClick={() =>
                onSelectDate?.(new Date(cursor.year, cursor.month, cell.day))
              }
              aria-current={isToday ? 'date' : undefined}
              aria-pressed={isToday ? selectedKey === todayKey : isSelected}
              title={
                hasTasks
                  ? `${dueDateCounts[cell.dateKey]} ${
                      dueDateCounts[cell.dateKey] === 1 ? 'task' : 'tasks'
                    } due`
                  : undefined
              }
            >
              <span>{cell.day}</span>
              {hasTasks && <span className="calendar-dot" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {(!isViewingTodayMonth || selectedKey !== todayKey) && (
        <button
          type="button"
          className="calendar-today-btn"
          onClick={jumpToToday}
        >
          Back to today
        </button>
      )}
    </section>
  );
}
