import React, { useState } from "react";
import {
  Building2,
  Library,
  Bed,
  Bus,
  Wrench,
  PartyPopper,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  UserCheck,
  AlertTriangle,
  X,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { adminErpService } from "@/services/adminErpService";
import type {
  HostelBuildingRecord,
  TransportBusRecord,
  FacilityAssetRecord,
  CampusEventRecord,
} from "@/types/adminErp.types";

export function AdminCampusServicesDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const [activeTab, setActiveTab] = useState<"hostels" | "transport" | "facilities" | "events">("hostels");

  const [hostels, setHostels] = useState<HostelBuildingRecord[]>(adminErpService.getHostels());
  const [transport, setTransport] = useState<TransportBusRecord[]>(adminErpService.getTransport());
  const [facilities, setFacilities] = useState<FacilityAssetRecord[]>(adminErpService.getFacilities());
  const [events, setEvents] = useState<CampusEventRecord[]>(adminErpService.getCampusEvents());

  // Ticket Modal for Facilities
  const [selectedFacility, setSelectedFacility] = useState<FacilityAssetRecord | null>(null);
  const [ticketIssue, setTicketIssue] = useState("");
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);

  // New Event Modal
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: "",
    eventType: "Hackathon" as CampusEventRecord["eventType"],
    organizer: "Smart Campus Innovation Council",
    venue: "Central Auditorium",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    capacity: 200,
    status: "Upcoming" as CampusEventRecord["status"],
  });

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacility || !ticketIssue) return;
    adminErpService.createMaintenanceTicket(selectedFacility.id, ticketIssue);
    setFacilities(adminErpService.getFacilities());
    setIsTicketModalOpen(false);
    setTicketIssue("");
    notify(`Maintenance request created for "${selectedFacility.name}"`);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventForm.title) return;
    const created = adminErpService.addCampusEvent(eventForm);
    setEvents(adminErpService.getCampusEvents());
    setIsEventModalOpen(false);
    notify(`Campus event "${created.title}" scheduled`);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-pink-400" />
            <span>Campus Infrastructure & Auxiliary Services</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Hostel accommodations, university transport fleet, facility maintenance tickets, and campus events
          </p>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center p-1 rounded-xl bg-slate-800/80 border border-slate-700">
          <button
            onClick={() => setActiveTab("hostels")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "hostels" ? "bg-pink-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <Bed className="w-3.5 h-3.5" />
            <span>Hostels ({hostels.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("transport")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "transport" ? "bg-pink-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <Bus className="w-3.5 h-3.5" />
            <span>Transport ({transport.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("facilities")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "facilities" ? "bg-pink-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Facilities ({facilities.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("events")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "events" ? "bg-pink-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <PartyPopper className="w-3.5 h-3.5" />
            <span>Events ({events.length})</span>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: HOSTELS */}
      {/* ==================================================================== */}
      {activeTab === "hostels" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hostels.map((h) => {
            const occupancyPct = Math.round((h.occupiedBeds / h.totalBeds) * 100);
            return (
              <div
                key={h.id}
                className={`p-6 rounded-2xl border shadow-xl space-y-4 ${
                  isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 border border-pink-500/30 uppercase">
                      {h.type} Accommodation
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1.5">{h.name}</h3>
                  </div>
                  <Bed className="w-6 h-6 text-pink-400" />
                </div>

                <div className="space-y-1.5 text-xs text-slate-300">
                  <p className="flex items-center justify-between font-bold">
                    <span className="text-slate-400">Hostel Warden:</span>
                    <span className="text-white">{h.wardenName}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="text-slate-400">Emergency Phone:</span>
                    <span className="text-cyan-300 font-mono font-bold">{h.wardenPhone}</span>
                  </p>
                </div>

                {/* Bed Occupancy Bar */}
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-400">Bed Occupancy</span>
                    <span className="text-emerald-400 font-mono">
                      {h.occupiedBeds} / {h.totalBeds} Beds ({occupancyPct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${occupancyPct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs border-t border-slate-800 pt-3">
                  <div className="p-2 rounded-xl bg-slate-800/40">
                    <span className="text-[10px] text-slate-400 block">Total Rooms</span>
                    <span className="font-bold text-white font-mono">{h.totalRooms}</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-800/40">
                    <span className="text-[10px] text-slate-400 block">Available Beds</span>
                    <span className="font-bold text-emerald-400 font-mono">{h.totalBeds - h.occupiedBeds}</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-800/40">
                    <span className="text-[10px] text-slate-400 block">Open Tickets</span>
                    <span className="font-bold text-amber-400 font-mono">{h.complaintsCount}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: TRANSPORT FLEET */}
      {/* ==================================================================== */}
      {activeTab === "transport" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {transport.map((b) => (
            <div
              key={b.id}
              className={`p-6 rounded-2xl border shadow-xl space-y-4 ${
                isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {b.busNumber} &bull; {b.vehicleRegistration}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1.5">{b.routeTitle}</h3>
                </div>
                <Bus className="w-6 h-6 text-cyan-400" />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Assigned Driver</span>
                  <span className="font-bold text-white truncate block">{b.driverName}</span>
                  <span className="text-[10px] font-mono text-cyan-300">{b.driverPhone}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Route Path</span>
                  <span className="font-bold text-white truncate block">{b.startPoint} &rarr; Campus</span>
                  <span className="text-[10px] text-slate-400">{b.totalStops} Designated Stops</span>
                </div>
              </div>

              {/* Pass Allocation Progress */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between font-bold">
                  <span className="text-slate-400">Bus Pass Allocations</span>
                  <span className="text-cyan-400 font-mono">
                    {b.allocatedStudentsCount} / {b.capacity} Seats
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${(b.allocatedStudentsCount / b.capacity) * 100}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: CAMPUS FACILITIES & MAINTENANCE */}
      {/* ==================================================================== */}
      {activeTab === "facilities" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {facilities.map((facil) => (
              <div
                key={facil.id}
                className={`p-5 rounded-2xl border shadow-xl space-y-3 ${
                  isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {facil.roomNumber} &bull; {facil.type}
                    </span>
                    <h4 className="font-bold text-white text-sm mt-1.5">{facil.name}</h4>
                  </div>
                  <Wrench className="w-5 h-5 text-emerald-400" />
                </div>

                <p className="text-xs text-slate-400">
                  {facil.building} &bull; Capacity: <strong className="text-white">{facil.capacity}</strong>
                </p>

                <div className="space-y-1 text-xs">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Equipment Assets:</span>
                  <div className="flex flex-wrap gap-1">
                    {facil.equipmentList.map((eq, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs">
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {facil.status}
                  </span>
                  <button
                    onClick={() => {
                      setSelectedFacility(facil);
                      setIsTicketModalOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-[11px]"
                  >
                    Raise Ticket
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: CAMPUS EVENTS */}
      {/* ==================================================================== */}
      {activeTab === "events" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Campus Events & Technical Symposiums
            </h3>
            <button
              onClick={() => setIsEventModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-xs font-bold text-white shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Schedule Event</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((evt) => (
              <div
                key={evt.id}
                className={`p-5 rounded-2xl border shadow-xl space-y-3 ${
                  isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 border border-pink-500/30">
                      {evt.eventType}
                    </span>
                    <h4 className="font-bold text-white text-base mt-1.5">{evt.title}</h4>
                  </div>
                  <PartyPopper className="w-5 h-5 text-pink-400" />
                </div>

                <div className="text-xs text-slate-300 space-y-1">
                  <p>
                    <span className="text-slate-400">Organizer:</span> {evt.organizer}
                  </p>
                  <p>
                    <span className="text-slate-400">Venue:</span> {evt.venue}
                  </p>
                  <p className="font-mono text-cyan-300 text-[11px]">
                    {evt.startDate} to {evt.endDate}
                  </p>
                </div>

                <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono">
                    Registrations: <strong className="text-white">{evt.registeredCount}</strong> / {evt.capacity}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {evt.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 1: RAISE FACILITY TICKET */}
      {/* ==================================================================== */}
      {isTicketModalOpen && selectedFacility && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Raise Facility Ticket</h3>
              <button onClick={() => setIsTicketModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-slate-300">
              Facility: <strong className="text-white">{selectedFacility.name}</strong> ({selectedFacility.roomNumber})
            </p>

            <form onSubmit={handleCreateTicket} className="space-y-3">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Issue Description *</label>
                <textarea
                  required
                  rows={3}
                  value={ticketIssue}
                  onChange={(e) => setTicketIssue(e.target.value)}
                  placeholder="e.g. AC unit compressor malfunction or HDMI projector cable loose..."
                  className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="border-t border-slate-800 pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsTicketModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold"
                >
                  Dispatch Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: SCHEDULE EVENT */}
      {/* ==================================================================== */}
      {isEventModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Schedule Campus Event</h3>
              <button onClick={() => setIsEventModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-3">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI Agents & Robotics Workshop 2026"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Event Type</label>
                  <select
                    value={eventForm.eventType}
                    onChange={(e) => setEventForm({ ...eventForm, eventType: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white focus:outline-none focus:border-pink-500"
                  >
                    <option value="Conference">Conference</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Cultural Fest">Cultural Fest</option>
                    <option value="Sports Tournament">Sports Tournament</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Venue</label>
                  <input
                    type="text"
                    value={eventForm.venue}
                    onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Start Date</label>
                  <input
                    type="date"
                    value={eventForm.startDate}
                    onChange={(e) => setEventForm({ ...eventForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">End Date</label>
                  <input
                    type="date"
                    value={eventForm.endDate}
                    onChange={(e) => setEventForm({ ...eventForm, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEventModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold"
                >
                  Publish Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
