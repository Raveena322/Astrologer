"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, Loader, AlertCircle } from "lucide-react";
import { useToastContext } from "@/components/ToastProvider";

interface TimeSlot {
  start: string;
  end: string;
  isAvailable: boolean;
  bookingId?: string;
}

interface Availability {
  _id: string;
  date: string;
  timeSlots: TimeSlot[];
  isHoliday?: boolean;
}

interface CalendarSlotPickerProps {
  onSlotSelect: (date: string, timeSlot: TimeSlot) => void;
  selectedDate?: string;
  selectedTimeSlot?: TimeSlot;
}

export default function CalendarSlotPicker({
  onSlotSelect,
  selectedDate,
  selectedTimeSlot,
}: CalendarSlotPickerProps) {
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDateState, setSelectedDateState] = useState<string>(selectedDate || "");
  const toast = useToastContext();

  useEffect(() => {
    loadAvailabilities();
  }, []);

  const loadAvailabilities = async () => {
    setIsLoading(true);
    try {
      const today = new Date();
      const endDate = new Date();
      endDate.setDate(today.getDate() + 90); // Next 90 days

      const response = await fetch(
        `/api/availability?startDate=${today.toISOString()}&endDate=${endDate.toISOString()}`
      );
      const data = await response.json();

      if (data.success) {
        setAvailabilities(data.data?.availabilities || []);
      } else {
        toast.error(data.error || "Failed to load availability");
      }
    } catch (error: any) {
      console.error("Error loading availability:", error);
      toast.error("Failed to load availability. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const isDateAvailable = (dateStr: string) => {
    const date = new Date(dateStr);
    date.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (date < today) return false;

    const availability = availabilities.find(
      (a) => new Date(a.date).toDateString() === date.toDateString()
    );
    
    if (!availability) return true; // Default available if not set
    if (availability.isHoliday) return false;
    
    return availability.timeSlots.some((slot) => slot.isAvailable);
  };

  const getAvailableSlots = (dateStr: string): TimeSlot[] => {
    const date = new Date(dateStr);
    const availability = availabilities.find(
      (a) => new Date(a.date).toDateString() === date.toDateString()
    );

    if (!availability) {
      // Default slots if not configured
      return [
        { start: "09:00", end: "12:00", isAvailable: true },
        { start: "14:00", end: "17:00", isAvailable: true },
        { start: "18:00", end: "21:00", isAvailable: true },
      ];
    }

    return availability.timeSlots.filter((slot) => slot.isAvailable);
  };

  const getNextAvailableDates = () => {
    const dates: string[] = [];
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dateStr = date.toISOString().split("T")[0];
      
      if (isDateAvailable(dateStr)) {
        dates.push(dateStr);
      }
    }
    
    return dates;
  };

  if (isLoading) {
    return (
      <div className="card text-center py-12">
        <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-vedic-600" />
        <p className="text-gray-600">Loading available dates...</p>
      </div>
    );
  }

  const availableDates = getNextAvailableDates();

  return (
    <div className="space-y-6">
      {/* Date Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <Calendar className="w-4 h-4 inline mr-1" />
          Select Date *
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto">
          {availableDates.length === 0 ? (
            <div className="col-span-full text-center py-4 text-gray-500">
              <AlertCircle className="w-6 h-6 mx-auto mb-2" />
              <p>No available dates in the next 30 days</p>
            </div>
          ) : (
            availableDates.map((dateStr) => {
              const date = new Date(dateStr);
              const isSelected = selectedDateState === dateStr;
              const isToday = date.toDateString() === new Date().toDateString();

              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDateState(dateStr)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    isSelected
                      ? "border-vedic-500 bg-vedic-50 text-vedic-800"
                      : "border-gray-200 hover:border-vedic-300"
                  } ${isToday ? "ring-2 ring-yellow-400" : ""}`}
                >
                  <div className="text-xs font-semibold">
                    {date.toLocaleDateString("en-IN", { weekday: "short" })}
                  </div>
                  <div className="text-lg font-bold">
                    {date.getDate()}
                  </div>
                  <div className="text-xs text-gray-600">
                    {date.toLocaleDateString("en-IN", { month: "short" })}
                  </div>
                  {isToday && (
                    <div className="text-xs text-yellow-600 font-semibold mt-1">Today</div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Time Slot Selection */}
      {selectedDateState && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            <Clock className="w-4 h-4 inline mr-1" />
            Select Time Slot *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {getAvailableSlots(selectedDateState).length === 0 ? (
              <div className="col-span-full text-center py-4 text-gray-500">
                <AlertCircle className="w-6 h-6 mx-auto mb-2" />
                <p>No available time slots for this date</p>
              </div>
            ) : (
              getAvailableSlots(selectedDateState).map((slot, index) => {
                const isSelected =
                  selectedTimeSlot?.start === slot.start &&
                  selectedTimeSlot?.end === slot.end;

                return (
                  <button
                    key={index}
                    onClick={() => onSlotSelect(selectedDateState, slot)}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      isSelected
                        ? "border-vedic-500 bg-vedic-50 text-vedic-800"
                        : "border-gray-200 hover:border-vedic-300 hover:bg-vedic-50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span className="font-semibold">
                        {slot.start} - {slot.end}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 mt-1">Available</div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {selectedDateState && selectedTimeSlot && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-800">
            <strong>Selected:</strong> {formatDate(selectedDateState)} at {selectedTimeSlot.start} - {selectedTimeSlot.end}
          </p>
        </div>
      )}
    </div>
  );
}

