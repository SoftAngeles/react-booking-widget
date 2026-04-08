import React, { useState, useEffect, useCallback } from 'react';
import type { DateInfo } from './types';

interface CalendarProps {
  apiUrl: string;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  primaryColor: string;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function BookingCalendar({ apiUrl, selectedDate, onSelectDate, primaryColor }: CalendarProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [dateMap, setDateMap] = useState<Record<string, DateInfo>>({});
  const [loading, setLoading] = useState(false);

  const monthKey = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

  const fetchDates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/available-dates?month=${monthKey}`);
      const data = await res.json();
      const map: Record<string, DateInfo> = {};
      (data.dates || []).forEach((d: DateInfo) => { map[d.date] = d; });
      setDateMap(map);
    } catch {
      // silently fail
    }
    setLoading(false);
  }, [apiUrl, monthKey]);

  useEffect(() => { fetchDates(); }, [fetchDates]);

  const firstDay = new Date(viewYear, viewMonth, 1);
  const lastDay = new Date(viewYear, viewMonth + 1, 0);
  const startDow = (firstDay.getDay() + 6) % 7; // Monday = 0

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(viewYear - 1); setViewMonth(11); }
    else setViewMonth(viewMonth - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(viewYear + 1); setViewMonth(0); }
    else setViewMonth(viewMonth + 1);
  };

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const cells: React.ReactNode[] = [];
  for (let i = 0; i < startDow; i++) cells.push(<div key={`empty-${i}`} />);

  for (let day = 1; day <= lastDay.getDate(); day++) {
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const info = dateMap[dateStr];
    const hasSlots = info?.has_slots ?? false;
    const isPast = dateStr < todayStr;
    const isSelected = dateStr === selectedDate;
    const isToday = dateStr === todayStr;

    cells.push(
      <button
        key={dateStr}
        disabled={!hasSlots || isPast}
        onClick={() => hasSlots && !isPast && onSelectDate(dateStr)}
        style={isSelected ? { backgroundColor: primaryColor, color: '#fff' } : undefined}
        className={`
          sa-bw-calendar-day
          ${isSelected ? 'sa-bw-calendar-day-selected' : ''}
          ${hasSlots && !isPast ? 'sa-bw-calendar-day-available' : ''}
          ${isPast || !hasSlots ? 'sa-bw-calendar-day-disabled' : ''}
          ${isToday ? 'sa-bw-calendar-day-today' : ''}
        `}
      >
        {day}
        {hasSlots && !isPast && !isSelected && (
          <span className="sa-bw-calendar-dot" style={{ backgroundColor: primaryColor }} />
        )}
      </button>
    );
  }

  return (
    <div className="sa-bw-calendar">
      <div className="sa-bw-calendar-header">
        <button onClick={prevMonth} className="sa-bw-calendar-nav">&lt;</button>
        <span className="sa-bw-calendar-title">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button onClick={nextMonth} className="sa-bw-calendar-nav">&gt;</button>
      </div>
      <div className="sa-bw-calendar-weekdays">
        {DAYS.map(d => <div key={d} className="sa-bw-calendar-weekday">{d}</div>)}
      </div>
      <div className="sa-bw-calendar-grid">
        {loading ? (
          <div className="sa-bw-calendar-loading">Loading...</div>
        ) : cells}
      </div>
    </div>
  );
}
