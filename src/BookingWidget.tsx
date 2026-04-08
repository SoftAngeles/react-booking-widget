import React, { useState } from 'react';
import { BookingCalendar } from './BookingCalendar';
import { TimeSlotPicker } from './TimeSlotPicker';
import type { BookingWidgetProps, BookingFormData, BookingConfirmation } from './types';
import './styles.css';

const DEFAULT_SERVICES = [
  { value: 'consultation', label: 'General Consultation' },
  { value: 'website', label: 'Website Design' },
  { value: 'marketing', label: 'Digital Marketing' },
];

const DEFAULT_MEETING_TYPES = [
  { value: 'zoom', label: '\u{1F4BB} Video Call (Zoom)' },
  { value: 'phone', label: '\u{1F4DE} Phone Call' },
  { value: 'in_person', label: '\u{1F91D} In Person' },
];

export function BookingWidget({
  apiUrl,
  services = DEFAULT_SERVICES,
  meetingTypes = DEFAULT_MEETING_TYPES,
  primaryColor = '#6366f1',
  title = 'Book a Consultation',
  subtitle = 'Pick a date and time that works for you',
  onSuccess,
  onError,
  className = '',
  slotDuration = '30 min',
}: BookingWidgetProps) {
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [form, setForm] = useState<BookingFormData>({
    name: '', email: '', phone: '', businessName: '',
    service: services[0]?.value || '', meetingType: 'zoom',
    message: '', date: '', time: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const [error, setError] = useState('');

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setForm(f => ({ ...f, date }));
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setForm(f => ({ ...f, time }));
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !selectedDate || !selectedTime) {
      setError('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch(`${apiUrl}/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          businessName: form.businessName,
          service: form.service,
          meetingType: form.meetingType,
          message: form.message,
          date: selectedDate,
          time: selectedTime,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || data.message || 'Booking failed');

      const conf: BookingConfirmation = {
        referenceCode: data.referenceCode || data.reference_code,
        name: data.name,
        email: data.email,
        bookingDate: data.bookingDate || data.booking_date,
        bookingTime: data.bookingTime || data.booking_time,
        status: data.status,
      };

      setConfirmation(conf);
      setStep(3);
      onSuccess?.(conf);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      setError(msg);
      onError?.(msg);
    }

    setSubmitting(false);
  };

  const formatDisplayDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  return (
    <div className={`sa-bw-root ${className}`} style={{ '--sa-bw-primary': primaryColor } as React.CSSProperties}>
      {/* Header */}
      <div className="sa-bw-header">
        <h2 className="sa-bw-title">{title}</h2>
        <p className="sa-bw-subtitle">{subtitle}</p>
        {step < 3 && (
          <div className="sa-bw-steps">
            <span className={`sa-bw-step ${step >= 1 ? 'sa-bw-step-active' : ''}`}>1. Date & Time</span>
            <span className="sa-bw-step-divider">{'\u2192'}</span>
            <span className={`sa-bw-step ${step >= 2 ? 'sa-bw-step-active' : ''}`}>2. Your Info</span>
          </div>
        )}
      </div>

      {/* Step 1: Date & Time */}
      {step === 1 && (
        <div className="sa-bw-body">
          <BookingCalendar
            apiUrl={apiUrl}
            selectedDate={selectedDate}
            onSelectDate={handleDateSelect}
            primaryColor={primaryColor}
          />
          {selectedDate && (
            <div className="sa-bw-time-section">
              <p className="sa-bw-date-display">
                {'\u{1F4C5}'} {formatDisplayDate(selectedDate)} {'\u00B7'} {slotDuration} slots
              </p>
              <TimeSlotPicker
                apiUrl={apiUrl}
                date={selectedDate}
                selectedTime={selectedTime}
                onSelectTime={handleTimeSelect}
                primaryColor={primaryColor}
              />
            </div>
          )}
        </div>
      )}

      {/* Step 2: Contact Form */}
      {step === 2 && (
        <form onSubmit={handleSubmit} className="sa-bw-body sa-bw-form">
          <div className="sa-bw-selected-info">
            <span>{'\u{1F4C5}'} {formatDisplayDate(selectedDate!)}</span>
            <span>{'\u{1F550}'} {selectedTime}</span>
            <button type="button" onClick={() => setStep(1)} className="sa-bw-change-btn">Change</button>
          </div>

          {error && <div className="sa-bw-error">{error}</div>}

          <div className="sa-bw-field">
            <label>Name *</label>
            <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your full name" />
          </div>

          <div className="sa-bw-field">
            <label>Email *</label>
            <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" />
          </div>

          <div className="sa-bw-field">
            <label>Phone</label>
            <input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="(555) 123-4567" />
          </div>

          <div className="sa-bw-field">
            <label>Business Name</label>
            <input type="text" value={form.businessName} onChange={e => setForm(f => ({ ...f, businessName: e.target.value }))} placeholder="Your business" />
          </div>

          <div className="sa-bw-row">
            <div className="sa-bw-field">
              <label>Service</label>
              <select value={form.service} onChange={e => setForm(f => ({ ...f, service: e.target.value }))}>
                {services.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div className="sa-bw-field">
              <label>Meeting Type</label>
              <select value={form.meetingType} onChange={e => setForm(f => ({ ...f, meetingType: e.target.value as BookingFormData['meetingType'] }))}>
                {meetingTypes.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
          </div>

          <div className="sa-bw-field">
            <label>Message (optional)</label>
            <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Anything you'd like us to know..." rows={3} />
          </div>

          <button type="submit" className="sa-bw-submit" disabled={submitting} style={{ backgroundColor: primaryColor }}>
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      )}

      {/* Step 3: Confirmation */}
      {step === 3 && confirmation && (
        <div className="sa-bw-body sa-bw-confirmation">
          <div className="sa-bw-check">{'\u2713'}</div>
          <h3>Booking Confirmed!</h3>
          <p className="sa-bw-ref">Reference: <strong>{confirmation.referenceCode}</strong></p>
          <div className="sa-bw-conf-details">
            <p>{'\u{1F4C5}'} {formatDisplayDate(confirmation.bookingDate)}</p>
            <p>{'\u{1F550}'} {confirmation.bookingTime}</p>
            <p>{'\u{1F4E7}'} Confirmation sent to {confirmation.email}</p>
          </div>
        </div>
      )}
    </div>
  );
}
