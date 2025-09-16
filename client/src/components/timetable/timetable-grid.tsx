interface TimetableGridProps {
  schedule?: any;
  compact?: boolean;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const TIME_SLOTS = [
  '09:00-10:00',
  '10:00-11:00',
  '11:00-12:00',
  '12:00-13:00',
  '13:00-14:00',
  '14:00-15:00',
  '15:00-16:00',
  '16:00-17:00',
];

export function TimetableGrid({ schedule, compact = false }: TimetableGridProps) {
  // Mock data for demonstration - in real app this would come from schedule.timeSlots
  const mockTimeSlots = [
    {
      dayOfWeek: 'monday',
      startTime: '09:00',
      endTime: '10:00',
      subject: { name: 'Data Structures', code: 'CS301' },
      faculty: { name: 'Dr. Smith' },
      classroom: { name: 'Room 301', capacity: 50 },
    },
    {
      dayOfWeek: 'tuesday',
      startTime: '09:00',
      endTime: '10:00',
      subject: { name: 'Algorithms', code: 'CS302' },
      faculty: { name: 'Prof. Johnson' },
      classroom: { name: 'Room 302', capacity: 45 },
    },
    {
      dayOfWeek: 'thursday',
      startTime: '09:00',
      endTime: '10:00',
      subject: { name: 'Database Systems', code: 'CS401' },
      faculty: { name: 'Dr. Brown' },
      classroom: { name: 'Lab 1', capacity: 30 },
    },
    {
      dayOfWeek: 'friday',
      startTime: '09:00',
      endTime: '10:00',
      subject: { name: 'Web Development', code: 'CS501' },
      faculty: { name: 'Ms. Davis' },
      classroom: { name: 'Lab 2', capacity: 25 },
    },
    {
      dayOfWeek: 'monday',
      startTime: '10:00',
      endTime: '11:00',
      subject: { name: 'Operating Systems', code: 'CS303' },
      faculty: { name: 'Dr. Wilson' },
      classroom: { name: 'Room 303', capacity: 60 },
    },
    {
      dayOfWeek: 'wednesday',
      startTime: '10:00',
      endTime: '11:00',
      subject: { name: 'Computer Networks', code: 'CS402' },
      faculty: { name: 'Prof. Lee' },
      classroom: { name: 'Room 304', capacity: 40 },
    },
    {
      dayOfWeek: 'friday',
      startTime: '10:00',
      endTime: '11:00',
      subject: { name: 'Software Engineering', code: 'CS502' },
      faculty: { name: 'Dr. Garcia' },
      classroom: { name: 'Room 305', capacity: 55 },
    },
    {
      dayOfWeek: 'tuesday',
      startTime: '11:00',
      endTime: '12:00',
      subject: { name: 'Machine Learning', code: 'CS601' },
      faculty: { name: 'Dr. Kim' },
      classroom: { name: 'Lab 3', capacity: 35 },
    },
    {
      dayOfWeek: 'wednesday',
      startTime: '11:00',
      endTime: '12:00',
      subject: { name: 'Data Mining', code: 'CS602' },
      faculty: { name: 'Prof. Taylor' },
      classroom: { name: 'Lab 4', capacity: 30 },
    },
    {
      dayOfWeek: 'thursday',
      startTime: '11:00',
      endTime: '12:00',
      subject: { name: 'Artificial Intelligence', code: 'CS603' },
      faculty: { name: 'Dr. Anderson' },
      classroom: { name: 'Room 306', capacity: 50 },
    },
  ];

  const getTimeSlotForDayAndTime = (day: string, timeSlot: string) => {
    const [startTime] = timeSlot.split('-');
    return mockTimeSlots.find(
      slot => slot.dayOfWeek === day.toLowerCase() && slot.startTime === startTime
    );
  };

  const displayTimeSlots = compact ? TIME_SLOTS.slice(0, 4) : TIME_SLOTS;
  const displayDays = compact ? DAYS.slice(0, 3) : DAYS;

  return (
    <div className="overflow-x-auto" data-testid="timetable-grid">
      <table className="w-full border-collapse border border-border">
        <thead>
          <tr className="bg-muted">
            <th className="border border-border p-3 text-left font-medium text-muted-foreground min-w-[100px]">
              Time
            </th>
            {displayDays.map((day) => (
              <th
                key={day}
                className="border border-border p-3 text-left font-medium text-muted-foreground min-w-[180px]"
              >
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {displayTimeSlots.map((timeSlot) => (
            <tr key={timeSlot}>
              <td className="border border-border p-3 font-medium text-muted-foreground bg-muted text-sm">
                {timeSlot}
              </td>
              {displayDays.map((day) => {
                const slot = getTimeSlotForDayAndTime(day, timeSlot);
                
                return (
                  <td 
                    key={`${day}-${timeSlot}`} 
                    className="border border-border p-1 timetable-cell"
                    data-testid={`cell-${day.toLowerCase()}-${timeSlot.replace(':', '-')}`}
                  >
                    {slot ? (
                      <div className="timetable-occupied">
                        <div className="font-medium text-sm">
                          {slot.subject.name}
                        </div>
                        <div className="text-xs opacity-90">
                          {slot.faculty.name}
                        </div>
                        <div className="text-xs opacity-80">
                          {slot.classroom.name} ({slot.classroom.capacity} seats)
                        </div>
                      </div>
                    ) : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      
      {compact && (
        <div className="mt-4 text-center">
          <p className="text-sm text-muted-foreground">
            Showing preview of {schedule?.name || 'schedule'}. 
            <button 
              className="text-primary hover:underline ml-2"
              onClick={() => window.location.href = '/timetables'}
            >
              View full timetable →
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
