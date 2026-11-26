import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useModal } from "@/context/ModalContext";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/types";
import { useState } from "react";
import { StudentProfilePortal } from "@/components/profile/StudentProfilePortal";

export function ProfileView({ profile }: { profile: Profile }) {
  const isStudent = profile.role === "student";
  const { refreshProfile } = useAuth();
  const { notify } = useToast();
  const { openModal, closeModal } = useModal();
  const sData = profile.student_data;
  const fData = profile.faculty_data;

  if (isStudent) {
    return <StudentProfilePortal profile={profile} />;
  }

  const openEditModal = () => {
    openModal("Update Profile & Emergency Information", (
      <EditForm
        profile={profile}
        onSave={async (data) => {
          try {
            const updateData: Record<string, unknown> = { phone: data.phone };
            if (isStudent && sData) {
              updateData.student_data = { ...sData, ...data.studentFields };
            } else if (fData) {
              updateData.faculty_data = { ...fData, ...data.facultyFields };
            }
            const { error } = await supabase.from("profiles").update(updateData).eq("id", profile.id);
            if (error) throw error;
            await refreshProfile();
            closeModal();
            notify("Profile updated successfully!");
          } catch {
            notify("Failed to update profile");
          }
        }}
      />
    ));
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="flex items-center space-x-4 border-b border-slate-800 pb-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xl font-bold">
          {profile.full_name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase()}
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-base font-bold text-slate-100">{profile.full_name}</h2>
              <p className="text-indigo-400 font-mono">{profile.institution_id} • {fData?.designation ?? "Faculty"}</p>
              <p className="text-slate-400">{profile.department} • Experience: {fData?.experience ?? "—"}</p>
            </div>
            <button onClick={openEditModal} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold">Edit Info</button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800">Institutional Email: <strong className="text-slate-200">{profile.email}</strong></div>
        <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800">Office Cabin: <strong className="text-slate-200">{fData?.cabin ?? "—"}</strong></div>
        <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800">Contact Number: <strong className="text-slate-200">{profile.phone ?? "—"}</strong></div>
        <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800">Office Hours: <strong className="text-slate-200">{fData?.officeHours ?? "—"}</strong></div>
        <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800">Qualification: <strong className="text-slate-200">{fData?.qualification ?? "—"}</strong></div>
        <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800">Research Specialization: <strong className="text-slate-200">{fData?.specialization ?? "—"}</strong></div>
      </div>
      <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800">
        Handled Courses: <strong className="text-cyan-400">{fData?.handledSubjects?.join(", ") ?? "—"}</strong>
      </div>
    </div>
  );
}

interface EditFormData {
  phone: string;
  studentFields: Record<string, unknown>;
  facultyFields: Record<string, unknown>;
}

function EditForm({ profile, onSave }: { profile: Profile; onSave: (data: EditFormData) => void }) {
  const isStudent = profile.role === "student";
  const sData = profile.student_data;
  const fData = profile.faculty_data;

  const [phone, setPhone] = useState(profile.phone ?? "");
  const [emergency, setEmergency] = useState(sData?.emergencyContact ?? "");
  const [blood, setBlood] = useState(sData?.bloodGroup ?? "");
  const [address, setAddress] = useState(sData?.address ?? "");
  const [cabin, setCabin] = useState(fData?.cabin ?? "");
  const [hours, setHours] = useState(fData?.officeHours ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      phone,
      studentFields: { emergencyContact: emergency, bloodGroup: blood, address },
      facultyFields: { cabin, officeHours: hours },
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-slate-300 mb-1">Phone Number</label>
        <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-slate-200" />
      </div>
      {isStudent ? (
        <>
          <div>
            <label className="block text-slate-300 mb-1">Emergency Contact Person & Phone</label>
            <input type="text" value={emergency} onChange={(e) => setEmergency(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-slate-200" />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Blood Group</label>
            <input type="text" value={blood} onChange={(e) => setBlood(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-slate-200" />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Residential Address</label>
            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-slate-200" />
          </div>
          <button type="submit" className="w-full py-2 bg-cyan-600 text-white rounded-xl font-bold">Save Changes</button>
        </>
      ) : (
        <>
          <div>
            <label className="block text-slate-300 mb-1">Office Cabin Location</label>
            <input type="text" value={cabin} onChange={(e) => setCabin(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-slate-200" />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Consultation / Office Hours</label>
            <input type="text" value={hours} onChange={(e) => setHours(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-slate-200" />
          </div>
          <button type="submit" className="w-full py-2 bg-indigo-600 text-white rounded-xl font-bold">Save Academic Profile</button>
        </>
      )}
    </form>
  );
}
