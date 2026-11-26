import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { StudentAssignments } from '../views/StudentAssignments';
import { FacultyAssignments } from '../views/FacultyAssignments';
import { AdminAssignmentDesk } from '../admin/AdminAssignmentDesk';

interface AssignmentManagementProps {
  initialTab?: string;
}

export const AssignmentManagement: React.FC<AssignmentManagementProps> = ({ initialTab }) => {
  const { profile } = useAuth();
  const role = profile?.role || 'student';

  if (role === 'admin') {
    return <AdminAssignmentDesk />;
  }

  if (role === 'faculty') {
    return <FacultyAssignments />;
  }

  return <StudentAssignments />;
};
