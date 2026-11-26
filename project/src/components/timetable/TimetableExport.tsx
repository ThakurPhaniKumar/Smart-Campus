import React, { useState } from 'react';
import { Download, Printer, CalendarPlus, Check } from 'lucide-react';
import { timetableService } from '@/services/timetableService';
import type { WeeklySchedule } from '@/types/timetable';
import { useTheme } from '@/context/ThemeContext';

interface TimetableExportProps {
  schedule: WeeklySchedule;
}

export const TimetableExport: React.FC<TimetableExportProps> = ({ schedule }) => {
  const { isDarkMode } = useTheme();
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [calExported, setCalExported] = useState(false);

  const handleExportCsv = () => {
    timetableService.exportCsv(schedule);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportIcs = () => {
    // Generate .ics calendar format for student/faculty schedules
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Smart Campus ERP//Academic Master Timetable//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Smart Campus Academic Schedule',
      'X-WR-TIMEZONE:Asia/Kolkata',
    ];

    Object.entries(schedule).forEach(([day, slots]) => {
      slots.forEach((slot, idx) => {
        if (slot.course !== 'FREE') {
          icsLines.push('BEGIN:VEVENT');
          icsLines.push(`SUMMARY:${slot.course} - ${slot.type}`);
          icsLines.push(`LOCATION:${slot.room}`);
          icsLines.push(`DESCRIPTION:Smart Campus class schedule - Day: ${day}, Period ${idx + 1}`);
          icsLines.push('STATUS:CONFIRMED');
          icsLines.push('END:VEVENT');
        }
      });
    });

    icsLines.push('END:VCALENDAR');

    const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SmartCampus_Academic_Schedule.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setCalExported(true);
    setTimeout(() => setCalExported(false), 3000);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleExportCsv}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
          isDarkMode
            ? 'bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981] hover:bg-[#10B981]/20'
            : 'bg-[#EEF4FF] border-[#DBEAFE] text-[#2563EB] hover:bg-[#DBEAFE]'
        }`}
      >
        {downloadSuccess ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Download className="w-3.5 h-3.5" />}
        <span>{downloadSuccess ? 'CSV Exported' : 'Export CSV'}</span>
      </button>

      <button
        type="button"
        onClick={handleExportIcs}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
          isDarkMode
            ? 'bg-[#2DD4BF]/10 border-[#2DD4BF]/30 text-[#2DD4BF] hover:bg-[#2DD4BF]/20'
            : 'bg-[#06B6D4]/10 border-[#06B6D4]/30 text-[#0891B2] hover:bg-[#06B6D4]/20'
        }`}
      >
        {calExported ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <CalendarPlus className="w-3.5 h-3.5" />}
        <span>{calExported ? 'Calendar Saved' : 'Calendar (.ics)'}</span>
      </button>

      <button
        type="button"
        onClick={handlePrint}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
          isDarkMode
            ? 'bg-[#0B2923] border-[#2DD4BF]/20 text-[#A7C4B5] hover:text-white hover:bg-[#10372E]'
            : 'bg-white border-[#DBEAFE] text-[#64748B] hover:text-[#172554] hover:bg-[#F8FAFF]'
        }`}
      >
        <Printer className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Print</span>
      </button>
    </div>
  );
};
