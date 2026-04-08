export interface TimeSlot {
  time: string; // "09:00"
  available: boolean;
}

export interface DateInfo {
  date: string; // "2024-01-15"
  has_slots: boolean;
  slot_count: number;
}

export interface BookingFormData {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  service: string;
  meetingType: 'in_person' | 'zoom' | 'phone';
  message: string;
  date: string;
  time: string;
}

export interface BookingWidgetProps {
  /** API base URL for fetching slots and creating bookings */
  apiUrl: string;
  /** Available services to show in the dropdown */
  services?: { value: string; label: string }[];
  /** Meeting type options */
  meetingTypes?: { value: string; label: string }[];
  /** Primary brand color (hex) */
  primaryColor?: string;
  /** Company/business name shown in the widget */
  title?: string;
  /** Subtitle text */
  subtitle?: string;
  /** Callback fired after successful booking */
  onSuccess?: (data: BookingConfirmation) => void;
  /** Callback fired on booking error */
  onError?: (error: string) => void;
  /** Custom class name for the root element */
  className?: string;
  /** Slot duration label (e.g., "30 min") */
  slotDuration?: string;
}

export interface BookingConfirmation {
  referenceCode: string;
  name: string;
  email: string;
  bookingDate: string;
  bookingTime: string;
  status: string;
}
