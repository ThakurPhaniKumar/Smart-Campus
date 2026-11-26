import React, { useState } from "react";
import {
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  Cpu,
  FileText,
  Key,
  Package,
  Plus,
  Search,
  ShieldAlert,
  Truck,
  Users,
  Wrench,
  Zap,
  Droplet,
  AlertTriangle,
} from "lucide-react";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

export function AdminCampusOperationsDesk() {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const [activeTab, setActiveTab] = useState<
    "visitors" | "gate_passes" | "assets" | "procurement" | "vendors" | "maintenance" | "security" | "lost_found" | "utilities"
  >("visitors");

  const [visitors, setVisitors] = useState(() => adminAdvancedErpService.getVisitorPasses());
  const [gatePasses, setGatePasses] = useState(() => adminAdvancedErpService.getGatePasses());
  const [assets, setAssets] = useState(() => adminAdvancedErpService.getInventoryAssets());
  const [purchaseOrders, setPurchaseOrders] = useState(() => adminAdvancedErpService.getPurchaseOrders());
  const [vendors, setVendors] = useState(() => adminAdvancedErpService.getVendors());
  const [maintenanceTasks, setMaintenanceTasks] = useState(() => adminAdvancedErpService.getPreventiveMaintenance());
  const [incidents, setIncidents] = useState(() => adminAdvancedErpService.getSecurityIncidents());
  const [lostFoundItems, setLostFoundItems] = useState(() => adminAdvancedErpService.getLostAndFound());
  const [utilityMeters, setUtilityMeters] = useState(() => adminAdvancedErpService.getSmartUtilityMeters());

  // Visitor check-in modal
  const [isVisitorModalOpen, setIsVisitorModalOpen] = useState(false);
  const [visName, setVisName] = useState("");
  const [visPhone, setVisPhone] = useState("");
  const [visPurpose, setVisPurpose] = useState("");
  const [visHost, setVisHost] = useState("");
  const [visDept, setVisDept] = useState("CSE");
  const [visBadge, setVisBadge] = useState("BADGE-15");
  const [visVehicle, setVisVehicle] = useState("");

  // Claim modal for lost & found
  const [selectedLostItem, setSelectedLostItem] = useState<any | null>(null);
  const [claimantNameInput, setClaimantNameInput] = useState("");

  const handleCheckoutVisitor = (id: string) => {
    adminAdvancedErpService.checkoutVisitorPass(id);
    setVisitors(adminAdvancedErpService.getVisitorPasses());
    notify("Visitor marked checked out");
  };

  const handleCheckinVisitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visName || !visPhone || !visHost) {
      notify("Please fill all required visitor fields");
      return;
    }
    const newPass = adminAdvancedErpService.issueVisitorPass({
      visitorName: visName,
      phone: visPhone,
      purpose: visPurpose,
      hostName: visHost,
      hostDepartment: visDept,
      badgeNumber: visBadge,
      vehicleNumber: visVehicle || undefined,
    });
    setVisitors(adminAdvancedErpService.getVisitorPasses());
    setIsVisitorModalOpen(false);
    setVisName("");
    setVisPhone("");
    setVisPurpose("");
    setVisHost("");
    notify(`Visitor pass issued: ${newPass.passNumber}`);
  };

  const handleCompleteMaintenance = (id: string) => {
    adminAdvancedErpService.completeMaintenanceTask(id);
    setMaintenanceTasks(adminAdvancedErpService.getPreventiveMaintenance());
    notify("Preventive maintenance task marked completed");
  };

  const handleClaimLostItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLostItem || !claimantNameInput) return;
    adminAdvancedErpService.claimLostItem(selectedLostItem.id, claimantNameInput);
    setLostFoundItems(adminAdvancedErpService.getLostAndFound());
    setSelectedLostItem(null);
    setClaimantNameInput("");
    notify("Item marked claimed and returned to owner");
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b pb-3" style={{ borderColor: "var(--theme-border)" }}>
        {[
          { id: "visitors", label: "Visitor Passes", icon: Users },
          { id: "gate_passes", label: "Gate Passes", icon: Key },
          { id: "assets", label: "Assets & Serials", icon: Cpu },
          { id: "procurement", label: "Procurement & POs", icon: Package },
          { id: "vendors", label: "Vendors Directory", icon: Truck },
          { id: "maintenance", label: "Preventive Maintenance", icon: Wrench },
          { id: "security", label: "Security & Incidents", icon: ShieldAlert },
          { id: "lost_found", label: "Lost & Found", icon: FileText },
          { id: "utilities", label: "Smart Utilities (Power/Water)", icon: Zap },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-sm"
                  : isDarkMode
                  ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. VISITOR PASSES */}
      {activeTab === "visitors" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Campus Visitor Registration & Gate Access</h2>
              <p className="text-xs text-slate-400">Visitor check-in logs, host department matching, badge numbers, and vehicle permits</p>
            </div>
            <button
              onClick={() => setIsVisitorModalOpen(true)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Check-In New Visitor</span>
            </button>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Pass Number</th>
                    <th className="px-4 py-3">Visitor Name</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Purpose</th>
                    <th className="px-4 py-3">Host Officer</th>
                    <th className="px-4 py-3">Badge</th>
                    <th className="px-4 py-3">Check-In Time</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {visitors.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-cyan-400">{v.passNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-100">{v.visitorName}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{v.phone}</td>
                      <td className="px-4 py-3 text-slate-300">{v.purpose}</td>
                      <td className="px-4 py-3 text-slate-200">
                        {v.hostName} ({v.hostDepartment})
                      </td>
                      <td className="px-4 py-3 font-mono text-purple-400 font-bold">{v.badgeNumber}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{v.checkInTime}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            v.status === "Checked In"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {v.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {v.status === "Checked In" ? (
                          <button
                            onClick={() => handleCheckoutVisitor(v.id)}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px]"
                          >
                            Check Out
                          </button>
                        ) : (
                          <span className="text-slate-500 text-[11px] font-mono">{v.checkOutTime?.substring(11, 16)}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. GATE PASSES */}
      {activeTab === "gate_passes" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Gate Outpass & Material Movement Management</h2>
              <p className="text-xs text-slate-400">Official exit permits for students, faculty on duty, and laboratory consignment return</p>
            </div>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Pass ID</th>
                    <th className="px-4 py-3">Person / Consignment</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Authorized By</th>
                    <th className="px-4 py-3">Expected Out</th>
                    <th className="px-4 py-3">Actual Out</th>
                    <th className="px-4 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {gatePasses.map((gp) => (
                    <tr key={gp.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-cyan-400">{gp.passNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-100">{gp.personName}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 text-indigo-400">
                          {gp.personType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400">{gp.department}</td>
                      <td className="px-4 py-3 text-slate-300">{gp.approvedBy}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{gp.expectedOutTime}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{gp.actualOutTime || "Pending Exit"}</td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            gp.status === "Approved"
                              ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                              : gp.status === "Departed"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          }`}
                        >
                          {gp.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. ASSETS & SERIAL TRACKING */}
      {activeTab === "assets" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Campus Asset Tracking & Serial Registry</h2>
              <p className="text-xs text-slate-400">Institutional equipment, workstations, lab instruments, and lifecycle conditions</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {assets.map((ast) => (
              <div
                key={ast.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold text-cyan-400">{ast.assetTag}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      ast.condition === "Good"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}
                  >
                    {ast.condition}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100 mb-2">{ast.name}</h3>
                <div className="space-y-1 text-xs text-slate-400 mb-3">
                  <div>
                    Category: <span className="text-slate-300 font-semibold">{ast.category}</span>
                  </div>
                  <div>
                    Location: <span className="text-slate-200">{ast.location}</span>
                  </div>
                  <div>
                    Serial Number: <span className="font-mono text-slate-300">{ast.serialNumber}</span>
                  </div>
                  <div>
                    Cost: <span className="font-mono font-bold text-emerald-400">{ast.purchaseCostFormatted}</span>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800">
                  Vendor: {ast.vendorName} &bull; Bought: {ast.purchaseDate}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. PROCUREMENT & PURCHASE ORDERS */}
      {activeTab === "procurement" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Procurement & Purchase Approvals (RFQ / PO)</h2>
              <p className="text-xs text-slate-400">Institutional departmental purchase requisitions, quotations, and financial clearances</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {purchaseOrders.map((po) => (
              <div
                key={po.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-sm font-bold text-cyan-400">{po.poNumber}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {po.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100 mb-2">{po.title}</h3>
                <div className="space-y-1.5 text-xs text-slate-400 mb-4">
                  <div className="flex justify-between">
                    <span>Department:</span>
                    <span className="text-slate-200">{po.department}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Vendor:</span>
                    <span className="text-slate-200">{po.vendorName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Amount:</span>
                    <span className="font-mono font-bold text-emerald-400 text-sm">{po.totalAmountFormatted}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Requested By:</span>
                    <span className="text-slate-300">{po.requestedBy}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. VENDORS DIRECTORY */}
      {activeTab === "vendors" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Approved University Vendors Directory</h2>
              <p className="text-xs text-slate-400">Suppliers, GSTIN records, service quality ratings, and institutional contracts</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vendors.map((ven) => (
              <div
                key={ven.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-slate-100">{ven.companyName}</span>
                  <span className="font-mono text-xs font-bold text-amber-400">★ {ven.rating} / 5.0</span>
                </div>
                <div className="text-xs text-slate-300 mb-2">
                  Contact: {ven.contactPerson} &bull; {ven.phone} &bull; {ven.email}
                </div>
                <div className="space-y-1 text-xs text-slate-400 mb-3">
                  <div>
                    Category: <span className="text-slate-200 font-semibold">{ven.category}</span>
                  </div>
                  <div>
                    GSTIN: <span className="font-mono text-slate-300">{ven.gstin}</span>
                  </div>
                </div>
                <div className="text-[11px] text-emerald-400 pt-2 border-t border-slate-800 font-semibold">
                  Status: {ven.status} Supplier
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. PREVENTIVE MAINTENANCE */}
      {activeTab === "maintenance" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Preventive Maintenance & Facility Servicing</h2>
              <p className="text-xs text-slate-400">Generators, HVAC chillers, water treatment plants, and technician schedules</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {maintenanceTasks.map((task) => (
              <div
                key={task.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold text-cyan-400">{task.assetTag}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      task.status === "Completed"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100 mb-1">{task.equipmentName}</h3>
                <div className="text-xs text-slate-300 mb-3">
                  Location: {task.location} &bull; Frequency: {task.frequency}
                </div>
                <div className="space-y-1 text-xs text-slate-400 mb-3">
                  <div>Last Serviced: {task.lastServicedDate}</div>
                  <div>
                    Next Due Date: <span className="font-mono font-bold text-amber-300">{task.nextDueDate}</span>
                  </div>
                  <div>Assigned Technician: {task.assignedTechnician}</div>
                </div>
                {task.status !== "Completed" && (
                  <button
                    onClick={() => handleCompleteMaintenance(task.id)}
                    className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                  >
                    Mark Servicing Completed
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. SECURITY & INCIDENTS */}
      {activeTab === "security" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Campus Security & Incident Surveillance Desk</h2>
              <p className="text-xs text-slate-400">Perimeter alerts, turnstile logs, vehicle clamp notices, and resolution actions</p>
            </div>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Incident Code</th>
                    <th className="px-4 py-3">Incident Category</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Severity</th>
                    <th className="px-4 py-3">Action Taken</th>
                    <th className="px-4 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {incidents.map((inc) => (
                    <tr key={inc.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-rose-400">{inc.incidentNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-100">{inc.incidentType}</td>
                      <td className="px-4 py-3 text-slate-300">{inc.location}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{inc.timestamp}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {inc.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300 max-w-sm truncate">{inc.actionTaken}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {inc.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 8. LOST & FOUND */}
      {activeTab === "lost_found" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Lost and Found Custody Desk</h2>
              <p className="text-xs text-slate-400">Institutional custody repository for misplaced student and staff possessions</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lostFoundItems.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold text-cyan-400">{item.itemCode}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      item.status === "Claimed"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100 mb-1">{item.itemName}</h3>
                <div className="space-y-1 text-xs text-slate-400 mb-3">
                  <div>
                    Category: <span className="text-slate-200">{item.category}</span>
                  </div>
                  <div>Found Location: {item.foundLocation}</div>
                  <div>Found Date: {item.foundDate}</div>
                  {item.claimantName && (
                    <div className="text-emerald-400 font-semibold">
                      Claimed By: {item.claimantName} ({item.claimedDate})
                    </div>
                  )}
                </div>
                {item.status === "In Custody" && (
                  <button
                    onClick={() => setSelectedLostItem(item)}
                    className="w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
                  >
                    Claim & Return Item
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. SMART UTILITY METERS */}
      {activeTab === "utilities" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Smart Energy & Water Utilities Telemetry</h2>
              <p className="text-xs text-slate-400">Campus smart grid metering, power factor monitoring, and water conservation quotas</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {utilityMeters.map((mtr) => (
              <div
                key={mtr.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold text-slate-300">{mtr.meterCode}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      mtr.status === "Normal"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}
                  >
                    {mtr.status}
                  </span>
                </div>
                <div className="flex items-center space-x-2 mb-2">
                  {mtr.meterType === "Electricity" ? (
                    <Zap className="w-5 h-5 text-amber-400" />
                  ) : (
                    <Droplet className="w-5 h-5 text-cyan-400" />
                  )}
                  <h3 className="text-sm font-bold text-slate-100">{mtr.buildingName}</h3>
                </div>
                <div className="text-2xl font-black font-mono text-slate-100 my-2">
                  {mtr.currentReading.toLocaleString()}{" "}
                  <span className="text-xs text-slate-400 font-sans font-normal">{mtr.unit}</span>
                </div>
                <div className="space-y-1 text-xs text-slate-400">
                  <div className="flex justify-between">
                    <span>Daily Average:</span>
                    <span className="font-mono text-slate-200">
                      {mtr.dailyAverage} {mtr.unit}/day
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Monthly Target:</span>
                    <span className="font-mono text-slate-200">
                      {mtr.monthlyBudget} {mtr.unit}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VISITOR CHECK-IN MODAL */}
      {isVisitorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-md p-6 rounded-2xl border shadow-2xl relative"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center space-x-2">
              <Users className="w-5 h-5 text-cyan-400" />
              <span>Issue Campus Visitor Pass</span>
            </h3>

            <form onSubmit={handleCheckinVisitor} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Visitor Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. M. S. Narayana"
                  value={visName}
                  onChange={(e) => setVisName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Phone</label>
                <input
                  type="text"
                  required
                  placeholder="+91 98490 00000"
                  value={visPhone}
                  onChange={(e) => setVisPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Visit Purpose</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Guest Lecture / Campus Interview"
                  value={visPurpose}
                  onChange={(e) => setVisPurpose(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Host Official Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. K. Srinivas Rao"
                    value={visHost}
                    onChange={(e) => setVisHost(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Badge Assigned</label>
                  <input
                    type="text"
                    value={visBadge}
                    onChange={(e) => setVisBadge(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Vehicle Registration (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. TS 03 EA 9012"
                  value={visVehicle}
                  onChange={(e) => setVisVehicle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsVisitorModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold">
                  Authorize & Issue Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CLAIM LOST ITEM MODAL */}
      {selectedLostItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-md p-6 rounded-2xl border shadow-2xl relative"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <h3 className="text-base font-bold text-slate-100 mb-3">Claim Misplaced Possession</h3>
            <p className="text-xs text-slate-400 mb-4">
              Item: <span className="font-semibold text-slate-200">{selectedLostItem.itemName}</span>
              <br />
              Found at: {selectedLostItem.foundLocation} ({selectedLostItem.foundDate})
            </p>

            <form onSubmit={handleClaimLostItem} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Owner / Claimant Name & Roll Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikas M. (2203A51044)"
                  value={claimantNameInput}
                  onChange={(e) => setClaimantNameInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedLostItem(null)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">
                  Verify & Hand Over
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
