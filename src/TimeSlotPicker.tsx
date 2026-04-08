import React, { useState, useEffect } from 'react';

interface TimeSlotPickerProps {
  apiUrl: string;
  date: string;
  selectedTime: string | null;
  onSelectTime: (time: string) => void;
  primaryColor: string;
}

function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display}:${String(m).padStart(2, '0')} ${period}`;
}

export function TimeSlotPicker({ apiUrl, date, selectedTime, onSelectTime, primaryColor }: TimeSlotPickerProps) {
  const [slots, setSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!date) return;
    setLoading(true);
    fetch(`${apiUrl}/available-slots?date=${date}`)
      .then(r => r.json())
      .then(data => setSlots(data.slots || []))
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, [apiUrl, date]);

  if (loading) return <div className="sa-bw-slots-loading">Loading time slots...</div>;

  if (slots.length === 0) return <div className="sa-bw-slots-empty">No available slots for this date</div>;

  return (
    <div className="sa-bw-slots">
      <p className="sa-bw-slots-label">Available Times</p>
      <div className="sa-bw-slots-grid">
        {slots.map(slot => (
          <button
            key={slot}
            onClick={() => onSelectTime(slot)}
            style={selectedTime === slot ? { backgroundColor: primaryColor, color: '#fff', borderColor: primaryColor } : undefined}
            className={`sa-bw-slot ${selectedTime === slot ? 'sa-bw-slot-selected' : ''}`}
          >
            {formatTime(slot)}
          </button>
        ))}
      </div>
    </div>
  );
}
