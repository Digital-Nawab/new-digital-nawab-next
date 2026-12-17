'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Briefcase,
  Search,
  Plus,
  Trash2,
  Edit,
  Eye,
  Mail,
  Phone,
  MapPin,
  Calendar,
  FileText,
  ExternalLink,
  Award,
  Globe,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  X,
  Download,
  Building2,
  Layers,
  GraduationCap,
} from 'lucide-react';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

const APP_STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interview_scheduled', label: 'Interview Scheduled' },
  { value: 'selected', label: 'Selected' },
  { value: 'rejected', label: 'Rejected' },
];

const SingleInputArray = ({ value = [], onChange, label, placeholder }) => {
  const [tempValue, setTempValue] = useState('');

  const handleAdd = () => {
    if (tempValue.trim() !== '') {
      onChange([...value, tempValue.trim()]);
      setTempValue('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  const handleRemove = (index) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-sm font-semibold text-gray-700">{label}</label>
      <div className="flex gap-2.5">
        <input
          type="text"
          value={tempValue}
          onChange={(e) => setTempValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium shrink-0"
        >
          Add
        </button>
      </div>

      {value.length > 0 && (
        <div className="space-y-1.5">
          {value.map(
            (item, index) =>
              item?.trim() && (
                <div
                  key={index}
                  className="flex justify-between items-center px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                >
                  <span className="text-gray-800 flex-1">{item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemove(index)}
                    className="text-red-600 hover:text-red-800 font-medium text-xs ml-3 shrink-0"
                  >
                    Remove
                  </button>
                </div>
              )
          )}
        </div>
      )}
    </div>
  );
};

export default function CareerPage() {
  const { can } = useAdminAuth();
  const canViewLeads = can('career_applications.view');
  const canEditLeads = can('career_applications.edit');
  const canDeleteLeads = can('career_applications.delete');
  const canDownloadLeads = can('career_applications.download');

  const canViewJobs = can('career.view');
  const canCreateJobs = can('career.create');
  const canEditJobs = can('career.edit');
  const canDeleteJobs = can('career.delete');
  const hasCareerModuleAccess = canViewJobs || canCreateJobs || canEditJobs || canDeleteJobs;

  const [activeTab, setActiveTab] = useState(canViewLeads ? 'leads' : 'jobs');
  const [loading, setLoading] = useState(true);

  // Master & transactional data
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [experienceLevels, setExperienceLevels] = useState([]);
  const [careers, setCareers] = useState([]);
  const [careerForms, setCareerForms] = useState([]);

  // Alerts
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');

  // Leads filters & modals
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState('all');
  const [leadDeptFilter, setLeadDeptFilter] = useState('all');
  const [leadPosFilter, setLeadPosFilter] = useState('all');
  const [leadJobFilter, setLeadJobFilter] = useState('all');
  const [selectedLead, setSelectedLead] = useState(null);
  const [deleteLeadTarget, setDeleteLeadTarget] = useState(null);

  // Jobs filters & form
  const [jobSearch, setJobSearch] = useState('');
  const [jobDeptFilter, setJobDeptFilter] = useState('all');
  const [jobStatusFilter, setJobStatusFilter] = useState('all');
  const [editingCareer, setEditingCareer] = useState(null);
  const [deleteJobTarget, setDeleteJobTarget] = useState(null);
  const [savingJob, setSavingJob] = useState(false);

  const initialJobForm = {
    department_id: '',
    position_id: '',
    title: '',
    experience_level_id: '',
    min_experience: '',
    max_experience: '',
    city: '',
    job_type: 'full-time',
    work_mode: 'onsite',
    openings_count: '1',
    salary_range: '',
    application_deadline: '',
    status: 'published',
    about_role: '',
    responsibilities: [],
    required_skills: [],
    qualifications: [],
    benefits_perks: [],
  };
  const [jobForm, setJobForm] = useState(initialJobForm);

  // Department CRUD state
  const [deptSearch, setDeptSearch] = useState('');
  const [deptNameInput, setDeptNameInput] = useState('');
  const [deptActiveInput, setDeptActiveInput] = useState(1);
  const [editingDept, setEditingDept] = useState(null);
  const [savingDept, setSavingDept] = useState(false);
  const [deleteDeptTarget, setDeleteDeptTarget] = useState(null);

  // Position CRUD state
  const [posSearch, setPosSearch] = useState('');
  const [posFilterDept, setPosFilterDept] = useState('all');
  const [posDeptInput, setPosDeptInput] = useState('');
  const [posNameInput, setPosNameInput] = useState('');
  const [posActiveInput, setPosActiveInput] = useState(1);
  const [editingPos, setEditingPos] = useState(null);
  const [savingPos, setSavingPos] = useState(false);
  const [deletePosTarget, setDeletePosTarget] = useState(null);

  // Experience Level CRUD state
  const [expSearch, setExpSearch] = useState('');
  const [expFilterDept, setExpFilterDept] = useState('all');
  const [expDeptInput, setExpDeptInput] = useState('');
  const [expNameInput, setExpNameInput] = useState('');
  const [expSortInput, setExpSortInput] = useState(0);
  const [expActiveInput, setExpActiveInput] = useState(1);
  const [editingExp, setEditingExp] = useState(null);
  const [savingExp, setSavingExp] = useState(false);
  const [deleteExpTarget, setDeleteExpTarget] = useState(null);

  const showAlert = (msg, type = 'success') => {
    setAlertMessage(msg);
    setAlertType(type);
    setTimeout(() => setAlertMessage(''), 4500);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const ts = Date.now();
      const [deptRes, posRes, expRes, jobsRes, appsRes] = await Promise.all([
        canViewJobs ? fetch(`/api/admin/career-departments?t=${ts}`, { cache: 'no-store' }).then((r) => r.json()) : Promise.resolve({ data: [] }),
        canViewJobs ? fetch(`/api/admin/career-positions?t=${ts}`, { cache: 'no-store' }).then((r) => r.json()) : Promise.resolve({ data: [] }),
        canViewJobs ? fetch(`/api/admin/career-experience-levels?t=${ts}`, { cache: 'no-store' }).then((r) => r.json()) : Promise.resolve({ data: [] }),
        canViewJobs ? fetch(`/api/admin/careers?t=${ts}`, { cache: 'no-store' }).then((r) => r.json()) : Promise.resolve({ data: [] }),
        canViewLeads ? fetch(`/api/admin/career-applications?t=${ts}`, { cache: 'no-store' }).then((r) => r.json()) : Promise.resolve({ data: [] }),
      ]);

      setDepartments(Array.isArray(deptRes.data) ? deptRes.data : []);
      setPositions(Array.isArray(posRes.data) ? posRes.data : []);
      setExperienceLevels(Array.isArray(expRes.data) ? expRes.data : []);
      setCareers(Array.isArray(jobsRes.data) ? jobsRes.data : []);
      setCareerForms(Array.isArray(appsRes.data) ? appsRes.data : []);
    } catch (err) {
      console.error('Failed to load careers data:', err);
      showAlert('Failed to load career management data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [canViewJobs, canViewLeads]);

  // Dynamic options helpers
  const activeDepartments = useMemo(
    () =>
      departments.filter(
        (d) => Number(d.is_active) === 1 || String(d.id) === String(jobForm.department_id)
      ),
    [departments, jobForm.department_id]
  );

  const positionsForSelectedDept = useMemo(() => {
    if (!jobForm.department_id) return [];
    return positions.filter(
      (p) =>
        String(p.department_id) === String(jobForm.department_id) &&
        (Number(p.is_active) === 1 || String(p.id) === String(jobForm.position_id))
    );
  }, [positions, jobForm.department_id, jobForm.position_id]);

  const activeExperienceLevels = useMemo(() => {
    if (!jobForm.department_id) return [];
    return experienceLevels.filter((e) => {
      const matchesDept =
        !e.department_id || String(e.department_id) === String(jobForm.department_id);
      const isAllowed =
        Number(e.is_active) === 1 || String(e.id) === String(jobForm.experience_level_id);
      return matchesDept && isAllowed;
    });
  }, [experienceLevels, jobForm.department_id, jobForm.experience_level_id]);

  const parseArrayField = (val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
      return val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return [];
  };

  // =====================================================================
  // DEPARTMENTS HANDLERS
  // =====================================================================
  const handleSaveDepartment = async (e) => {
    e.preventDefault();
    if (!deptNameInput.trim()) {
      showAlert('Please enter department name', 'error');
      return;
    }
    setSavingDept(true);
    try {
      const url = editingDept
        ? `/api/admin/career-departments/${editingDept.id}`
        : '/api/admin/career-departments';
      const method = editingDept ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: deptNameInput.trim(), is_active: deptActiveInput }),
      });
      const json = await res.json();
      if (!res.ok || !json.status) {
        throw new Error(json.message || 'Failed to save department');
      }
      showAlert(editingDept ? 'Department updated!' : 'Department created!');
      setDeptNameInput('');
      setDeptActiveInput(1);
      setEditingDept(null);
      fetchAll();
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      setSavingDept(false);
    }
  };

  const toggleDepartmentStatus = async (dept) => {
    const next = Number(dept.is_active) === 1 ? 0 : 1;
    try {
      const res = await fetch(`/api/admin/career-departments/${dept.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: next }),
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Failed to update status');
      showAlert(next ? 'Department activated' : 'Department deactivated');
      fetchAll();
    } catch (err) {
      showAlert(err.message, 'error');
    }
  };

  const confirmDeleteDepartment = async () => {
    if (!deleteDeptTarget) return;
    try {
      const res = await fetch(`/api/admin/career-departments/${deleteDeptTarget.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Delete failed');
      showAlert('Department deleted successfully');
      setDeleteDeptTarget(null);
      fetchAll();
    } catch (err) {
      showAlert(err.message, 'error');
      setDeleteDeptTarget(null);
    }
  };

  // =====================================================================
  // POSITIONS HANDLERS
  // =====================================================================
  const handleSavePosition = async (e) => {
    e.preventDefault();
    if (!posDeptInput) {
      showAlert('Please select a department', 'error');
      return;
    }
    if (!posNameInput.trim()) {
      showAlert('Please enter position name', 'error');
      return;
    }
    setSavingPos(true);
    try {
      const url = editingPos
        ? `/api/admin/career-positions/${editingPos.id}`
        : '/api/admin/career-positions';
      const method = editingPos ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          department_id: Number(posDeptInput),
          name: posNameInput.trim(),
          is_active: posActiveInput,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Failed to save position');
      showAlert(editingPos ? 'Position updated!' : 'Position created!');
      setPosNameInput('');
      setPosDeptInput('');
      setPosActiveInput(1);
      setEditingPos(null);
      fetchAll();
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      setSavingPos(false);
    }
  };

  const togglePositionStatus = async (pos) => {
    const next = Number(pos.is_active) === 1 ? 0 : 1;
    try {
      const res = await fetch(`/api/admin/career-positions/${pos.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: next }),
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Failed to update status');
      showAlert(next ? 'Position activated' : 'Position deactivated');
      fetchAll();
    } catch (err) {
      showAlert(err.message, 'error');
    }
  };

  const confirmDeletePosition = async () => {
    if (!deletePosTarget) return;
    try {
      const res = await fetch(`/api/admin/career-positions/${deletePosTarget.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Delete failed');
      showAlert('Position deleted successfully');
      setDeletePosTarget(null);
      fetchAll();
    } catch (err) {
      showAlert(err.message, 'error');
      setDeletePosTarget(null);
    }
  };

  // =====================================================================
  // EXPERIENCE LEVEL HANDLERS
  // =====================================================================
  const handleSaveExperienceLevel = async (e) => {
    e.preventDefault();
    if (!expNameInput.trim()) {
      showAlert('Please enter experience level name', 'error');
      return;
    }
    setSavingExp(true);
    try {
      const url = editingExp
        ? `/api/admin/career-experience-levels/${editingExp.id}`
        : '/api/admin/career-experience-levels';
      const method = editingExp ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          department_id: expDeptInput ? Number(expDeptInput) : null,
          name: expNameInput.trim(),
          sort_order: Number(expSortInput) || 0,
          is_active: expActiveInput,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Failed to save experience level');
      showAlert(editingExp ? 'Experience level updated!' : 'Experience level created!');
      setExpDeptInput('');
      setExpNameInput('');
      setExpSortInput(0);
      setExpActiveInput(1);
      setEditingExp(null);
      fetchAll();
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      setSavingExp(false);
    }
  };

  const toggleExperienceStatus = async (exp) => {
    const next = Number(exp.is_active) === 1 ? 0 : 1;
    try {
      const res = await fetch(`/api/admin/career-experience-levels/${exp.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: next }),
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Failed to update status');
      showAlert(next ? 'Experience level activated' : 'Experience level deactivated');
      fetchAll();
    } catch (err) {
      showAlert(err.message, 'error');
    }
  };

  const confirmDeleteExperienceLevel = async () => {
    if (!deleteExpTarget) return;
    try {
      const res = await fetch(`/api/admin/career-experience-levels/${deleteExpTarget.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Delete failed');
      showAlert('Experience level deleted successfully');
      setDeleteExpTarget(null);
      fetchAll();
    } catch (err) {
      showAlert(err.message, 'error');
      setDeleteExpTarget(null);
    }
  };

  // =====================================================================
  // JOB POSTING HANDLERS
  // =====================================================================
  const resetJobForm = () => {
    setJobForm(initialJobForm);
    setEditingCareer(null);
  };

  const handleEditJob = (career) => {
    setEditingCareer(career);
    setJobForm({
      department_id: career.department_id ? String(career.department_id) : '',
      position_id: career.position_id ? String(career.position_id) : '',
      title: career.title || '',
      experience_level_id: career.experience_level_id ? String(career.experience_level_id) : '',
      min_experience: career.min_experience !== null && career.min_experience !== undefined ? String(career.min_experience) : '',
      max_experience: career.max_experience !== null && career.max_experience !== undefined ? String(career.max_experience) : '',
      city: career.city || '',
      job_type: career.job_type || 'full-time',
      work_mode: career.work_mode || 'onsite',
      openings_count: String(career.openings_count || 1),
      salary_range: career.salary_range || '',
      application_deadline: career.application_deadline
        ? String(career.application_deadline).slice(0, 10)
        : '',
      status: career.status || 'published',
      about_role: career.about_role || '',
      responsibilities: parseArrayField(career.responsibilities),
      required_skills: parseArrayField(career.required_skills),
      qualifications: parseArrayField(
        career.qualifications?.length ? career.qualifications : career.requirements
      ),
      benefits_perks: parseArrayField(career.benefits_perks),
    });
    setActiveTab('jobs');
    setTimeout(() => {
      document.getElementById('careerForm')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleDepartmentSelectInJobForm = (deptId) => {
    // Changing department resets previously selected position AND experience level
    setJobForm((prev) => ({
      ...prev,
      department_id: deptId,
      position_id: '',
      experience_level_id: '',
    }));
  };

  const handlePositionSelectInJobForm = (posId) => {
    const matched = positions.find((p) => String(p.id) === String(posId));
    setJobForm((prev) => ({
      ...prev,
      position_id: posId,
      title: prev.title.trim() ? prev.title : matched?.name || '',
    }));
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    setSavingJob(true);
    try {
      const payload = {
        ...jobForm,
        department_id: jobForm.department_id ? Number(jobForm.department_id) : null,
        position_id: jobForm.position_id ? Number(jobForm.position_id) : null,
        experience_level_id: jobForm.experience_level_id ? Number(jobForm.experience_level_id) : null,
        min_experience: jobForm.min_experience !== '' ? Number(jobForm.min_experience) : null,
        max_experience: jobForm.max_experience !== '' ? Number(jobForm.max_experience) : null,
        openings_count: Number(jobForm.openings_count) || 1,
      };

      const url = editingCareer
        ? `/api/admin/careers/${editingCareer.id}`
        : '/api/admin/careers';
      const method = editingCareer ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.status) {
        throw new Error(json.message || 'Failed to save job posting');
      }

      showAlert(editingCareer ? 'Job posting updated!' : 'Job posting created!');
      resetJobForm();
      fetchAll();
    } catch (err) {
      showAlert(err.message || 'Failed to save job', 'error');
    } finally {
      setSavingJob(false);
    }
  };

  const handleQuickJobStatus = async (careerId, nextStatus) => {
    try {
      const res = await fetch(`/api/admin/careers/${careerId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Status update failed');
      setCareers((prev) =>
        prev.map((c) => (c.id === careerId ? { ...c, status: nextStatus } : c))
      );
      showAlert(`Job status updated to ${nextStatus}`);
    } catch (err) {
      showAlert(err.message, 'error');
    }
  };

  const confirmDeleteJob = async () => {
    if (!deleteJobTarget) return;
    try {
      const res = await fetch(`/api/admin/careers/${deleteJobTarget.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Delete failed');
      showAlert('Job posting deleted!');
      setDeleteJobTarget(null);
      fetchAll();
    } catch (err) {
      showAlert(err.message, 'error');
      setDeleteJobTarget(null);
    }
  };

  // =====================================================================
  // APPLICATION LEADS HANDLERS
  // =====================================================================
  const handleUpdateLeadStatus = async (leadId, newStatus) => {
    try {
      const res = await fetch(`/api/admin/career-applications/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Failed to update status');
      setCareerForms((prev) =>
        prev.map((item) => (item.id === leadId ? { ...item, status: newStatus } : item))
      );
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead((prev) => ({ ...prev, status: newStatus }));
      }
      showAlert('Application status updated!');
    } catch (err) {
      showAlert(err.message, 'error');
    }
  };

  const confirmDeleteLead = async () => {
    if (!deleteLeadTarget) return;
    try {
      const res = await fetch(`/api/admin/career-applications/${deleteLeadTarget.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message || 'Delete failed');
      if (selectedLead?.id === deleteLeadTarget.id) setSelectedLead(null);
      setDeleteLeadTarget(null);
      showAlert('Application deleted!');
      fetchAll();
    } catch (err) {
      showAlert(err.message, 'error');
    }
  };

  // Filtered datasets
  const leadStats = useMemo(
    () => ({
      total: careerForms.length,
      new: careerForms.filter((l) => (l.status || 'new') === 'new').length,
      under_review: careerForms.filter((l) => l.status === 'under_review').length,
      shortlisted: careerForms.filter((l) => l.status === 'shortlisted').length,
      interview_scheduled: careerForms.filter((l) => l.status === 'interview_scheduled').length,
      selected: careerForms.filter((l) => l.status === 'selected').length,
      rejected: careerForms.filter((l) => l.status === 'rejected').length,
    }),
    [careerForms]
  );

  const leadFilterPositions = useMemo(() => {
    if (leadDeptFilter === 'all') return positions;
    return positions.filter((p) => String(p.department_id) === String(leadDeptFilter));
  }, [positions, leadDeptFilter]);

  const filteredLeads = useMemo(() => {
    return careerForms.filter((lead) => {
      const q = leadSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (lead.name || '').toLowerCase().includes(q) ||
        (lead.email || '').toLowerCase().includes(q) ||
        (lead.contact_number || '').toLowerCase().includes(q) ||
        (lead.position_name || lead.desig || '').toLowerCase().includes(q) ||
        (lead.department_name || '').toLowerCase().includes(q) ||
        (typeof lead.skills === 'string' && lead.skills.toLowerCase().includes(q));

      const matchesStatus =
        leadStatusFilter === 'all' || (lead.status || 'new') === leadStatusFilter;
      const matchesDept =
        leadDeptFilter === 'all' || String(lead.department_id) === String(leadDeptFilter);
      const matchesPos =
        leadPosFilter === 'all' || String(lead.position_id) === String(leadPosFilter);
      const matchesJob =
        leadJobFilter === 'all' || String(lead.career_id) === String(leadJobFilter);

      return matchesSearch && matchesStatus && matchesDept && matchesPos && matchesJob;
    });
  }, [careerForms, leadSearch, leadStatusFilter, leadDeptFilter, leadPosFilter, leadJobFilter]);

  const filteredJobs = useMemo(() => {
    return careers.filter((job) => {
      const q = jobSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (job.title || '').toLowerCase().includes(q) ||
        (job.desig || '').toLowerCase().includes(q) ||
        (job.position_name || '').toLowerCase().includes(q) ||
        (job.department_name || '').toLowerCase().includes(q) ||
        (job.city || '').toLowerCase().includes(q);
      const matchesDept =
        jobDeptFilter === 'all' || String(job.department_id) === String(jobDeptFilter);
      const matchesStatus =
        jobStatusFilter === 'all' || (job.status || 'published') === jobStatusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [careers, jobSearch, jobDeptFilter, jobStatusFilter]);

  const filteredDepartments = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    return departments.filter((d) => !q || (d.name || '').toLowerCase().includes(q));
  }, [departments, deptSearch]);

  const filteredPositions = useMemo(() => {
    const q = posSearch.trim().toLowerCase();
    return positions.filter((p) => {
      const matchesDept =
        posFilterDept === 'all' || String(p.department_id) === String(posFilterDept);
      const matchesSearch =
        !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.department_name || '').toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [positions, posSearch, posFilterDept]);

  const filteredExpLevels = useMemo(() => {
    const q = expSearch.trim().toLowerCase();
    return experienceLevels.filter((e) => {
      const matchesDept =
        expFilterDept === 'all' ||
        (expFilterDept === 'global' && !e.department_id) ||
        String(e.department_id) === String(expFilterDept);
      const matchesSearch =
        !q ||
        (e.name || '').toLowerCase().includes(q) ||
        (e.department_name || '').toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [experienceLevels, expSearch, expFilterDept]);

  const getAppStatusBadge = (status) => {
    switch (status) {
      case 'under_review':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'shortlisted':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'interview_scheduled':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'selected':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'rejected':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'new':
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getJobStatusBadge = (status) => {
    switch (status) {
      case 'draft':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'closed':
        return 'bg-gray-200 text-gray-700 border-gray-300';
      case 'published':
      default:
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
  };

  const openVacancyApplications = (careerId) => {
    setLeadJobFilter(String(careerId));
    setLeadDeptFilter('all');
    setLeadPosFilter('all');
    setLeadStatusFilter('all');
    setActiveTab('leads');
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <Briefcase className="w-6 h-6 text-blue-600" />
            Careers &amp; Recruitment
          </h1>
          <p className="text-gray-500 text-xs mt-1">
            Manage departments, positions, experience levels, job vacancies, and candidate applications
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            {careers.filter((c) => c.status === 'published').length} Published Jobs
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            {departments.length} Departments
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            {careerForms.length} Applications
          </span>
        </div>
      </div>

      {/* Global Alert */}
      {alertMessage && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between shadow-xs ${
            alertType === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-medium">
            {alertType === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{alertMessage}</span>
          </div>
          <button onClick={() => setAlertMessage('')} className="text-gray-500 hover:text-gray-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap border-b border-gray-200 gap-1 sm:gap-2 bg-white px-4 pt-2 rounded-t-2xl border-x border-t">
        {canViewLeads && (
          <button
            onClick={() => setActiveTab('leads')}
            className={`pb-3 pt-2 px-3 sm:px-4 font-semibold text-xs sm:text-sm transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'leads'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Career Applications</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-700 font-bold">
              {careerForms.length}
            </span>
            {leadStats.new > 0 && (
              <span className="px-2 py-0.5 text-[11px] rounded-full bg-rose-500 text-white font-bold">
                {leadStats.new} New
              </span>
            )}
          </button>
        )}

        {hasCareerModuleAccess && (
          <>
            <button
              onClick={() => setActiveTab('jobs')}
              className={`pb-3 pt-2 px-3 sm:px-4 font-semibold text-xs sm:text-sm transition-all border-b-2 flex items-center gap-2 ${
                activeTab === 'jobs'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Job Postings ({careers.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('departments')}
              className={`pb-3 pt-2 px-3 sm:px-4 font-semibold text-xs sm:text-sm transition-all border-b-2 flex items-center gap-2 ${
                activeTab === 'departments'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Departments ({departments.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('positions')}
              className={`pb-3 pt-2 px-3 sm:px-4 font-semibold text-xs sm:text-sm transition-all border-b-2 flex items-center gap-2 ${
                activeTab === 'positions'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Positions ({positions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('experience')}
              className={`pb-3 pt-2 px-3 sm:px-4 font-semibold text-xs sm:text-sm transition-all border-b-2 flex items-center gap-2 ${
                activeTab === 'experience'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Experience Levels ({experienceLevels.length})</span>
            </button>
          </>
        )}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: CAREER APPLICATIONS */}
      {/* ================================================================= */}
      {activeTab === 'leads' && canViewLeads && (
        <div className="space-y-6">
          {/* Status Pills Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { key: 'all', label: 'All', val: leadStats.total },
              ...APP_STATUS_OPTIONS.map((s) => ({
                key: s.value,
                label: s.label,
                val: leadStats[s.value] || 0,
              })),
            ].map((card) => (
              <button
                key={card.key}
                type="button"
                onClick={() => setLeadStatusFilter(card.key)}
                className={`text-left p-3.5 rounded-xl border bg-white shadow-xs transition-all ${
                  leadStatusFilter === card.key
                    ? 'ring-2 ring-blue-500 border-blue-500'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-[11px] font-semibold uppercase text-gray-500 truncate">
                  {card.label}
                </div>
                <div className="text-xl font-bold text-gray-900 mt-1">{card.val}</div>
              </button>
            ))}
          </div>

          {/* Search & Dynamic Filters */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                placeholder="Search candidate, email, skills..."
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={leadDeptFilter}
              onChange={(e) => {
                setLeadDeptFilter(e.target.value);
                setLeadPosFilter('all');
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={leadPosFilter}
              onChange={(e) => setLeadPosFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Positions</option>
              {leadFilterPositions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              value={leadJobFilter}
              onChange={(e) => setLeadJobFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Vacancies</option>
              {careers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title || c.desig}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setLeadSearch('');
                setLeadStatusFilter('all');
                setLeadDeptFilter('all');
                setLeadPosFilter('all');
                setLeadJobFilter('all');
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Reset Filters
            </button>
          </div>

          {/* Applications Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Candidate Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Applied Position
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Department
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Experience
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Email
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Contact Number
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Application Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Resume
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan="10" className="px-4 py-10 text-center text-sm text-gray-500">
                        Loading applications...
                      </td>
                    </tr>
                  ) : filteredLeads.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="px-4 py-10 text-center text-sm text-gray-500">
                        No applications match your selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3.5 whitespace-nowrap font-semibold text-sm text-gray-900">
                          {lead.name}
                        </td>
                        <td className="px-4 py-3.5 text-sm text-gray-800">
                          <div className="font-medium">
                            {lead.position_name || lead.desig || `Job #${lead.career_id}`}
                          </div>
                          {lead.job_title && lead.job_title !== lead.position_name && (
                            <div className="text-xs text-gray-500">{lead.job_title}</div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {lead.department_name ? (
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                              {lead.department_name}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs font-semibold text-gray-700">
                          {lead.year_of_experience === null ||
                          lead.year_of_experience === undefined ||
                          Number(lead.year_of_experience) === 0 ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Fresher
                            </span>
                          ) : (
                            `${Number(lead.year_of_experience)} yrs`
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-gray-700">
                          {lead.email}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-gray-700">
                          {lead.contact_number || '—'}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-gray-500">
                          {new Date(lead.applied_at || lead.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <select
                            disabled={!canEditLeads}
                            value={lead.status || 'new'}
                            onChange={(e) =>
                              canEditLeads && handleUpdateLeadStatus(lead.id, e.target.value)
                            }
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full border focus:outline-none ${getAppStatusBadge(
                              lead.status
                            )}`}
                          >
                            {APP_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {lead.resume && canDownloadLeads ? (
                            <a
                              href={`/${lead.resume.replace(/^\/+/, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              download
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-md border border-emerald-200"
                            >
                              <Download className="w-3 h-3" />
                              Resume
                            </a>
                          ) : (
                            <span className="text-xs text-gray-400">
                              {lead.resume ? 'Restricted' : 'None'}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedLead(lead)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-xs font-medium"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </button>
                            {canDeleteLeads && (
                              <button
                                type="button"
                                onClick={() => setDeleteLeadTarget(lead)}
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-md"
                                title="Delete Application"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: JOB POSTINGS & 16-FIELD FORM */}
      {/* ================================================================= */}
      {activeTab === 'jobs' && hasCareerModuleAccess && (
        <div className="space-y-8">
          {canViewJobs && (
            <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gray-50/50">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">Job Postings</h3>
                  <p className="text-gray-500 text-xs mt-0.5">
                    Only Published vacancies are visible on the public Career page
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="text"
                    value={jobSearch}
                    onChange={(e) => setJobSearch(e.target.value)}
                    placeholder="Search jobs..."
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs bg-white"
                  />
                  <select
                    value={jobDeptFilter}
                    onChange={(e) => setJobDeptFilter(e.target.value)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs bg-white"
                  >
                    <option value="all">All Departments</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={jobStatusFilter}
                    onChange={(e) => setJobStatusFilter(e.target.value)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs bg-white"
                  >
                    <option value="all">All Statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="closed">Closed</option>
                  </select>
                  {canCreateJobs && (
                    <a
                      href="#careerForm"
                      onClick={() => resetJobForm()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Post Job
                    </a>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Position &amp; Title
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Department
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Experience
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Location &amp; Mode
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Openings / Salary
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Applications
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Status
                      </th>
                      <th className="px-5 py-3 text-right text-xs font-semibold text-gray-600 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredJobs.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="px-5 py-10 text-center text-sm text-gray-500">
                          No job postings found.
                        </td>
                      </tr>
                    ) : (
                      filteredJobs.map((career) => (
                        <tr key={career.id} className="hover:bg-gray-50">
                          <td className="px-5 py-4">
                            <div className="text-sm font-semibold text-gray-900">
                              {career.position_name || career.desig}
                            </div>
                            <div className="text-xs text-gray-500">{career.title}</div>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            {career.department_name ? (
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                                {career.department_name}
                              </span>
                            ) : (
                              <span className="text-xs text-gray-400">Unassigned</span>
                            )}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap text-xs text-gray-700">
                            <div className="font-semibold">
                              {career.experience_level_name || 'Not set'}
                            </div>
                            {(career.min_experience !== null || career.max_experience !== null) && (
                              <div className="text-gray-500">
                                {career.min_experience ?? 0}–{career.max_experience ?? '+'} yrs
                              </div>
                            )}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap text-xs">
                            <div className="font-medium text-gray-900">{career.city}</div>
                            <div className="text-gray-500 capitalize">
                              {career.job_type} • {career.work_mode}
                            </div>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap text-xs text-gray-700">
                            <div className="font-semibold">{career.openings_count || 1} opening(s)</div>
                            {career.salary_range && (
                              <div className="text-emerald-700">{career.salary_range}</div>
                            )}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            {canViewLeads ? (
                              <button
                                type="button"
                                onClick={() => openVacancyApplications(career.id)}
                                className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold"
                              >
                                {career.applications_count || 0} Candidate(s)
                              </button>
                            ) : (
                              <span className="text-xs text-gray-600">
                                {career.applications_count || 0}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <select
                              disabled={!canEditJobs}
                              value={career.status || 'published'}
                              onChange={(e) => handleQuickJobStatus(career.id, e.target.value)}
                              className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${getJobStatusBadge(
                                career.status
                              )}`}
                            >
                              <option value="draft">Draft</option>
                              <option value="published">Published</option>
                              <option value="closed">Closed</option>
                            </select>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {canEditJobs && (
                                <button
                                  type="button"
                                  onClick={() => handleEditJob(career)}
                                  className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md"
                                  title="Edit Job"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                              )}
                              {canDeleteJobs && (
                                <button
                                  type="button"
                                  onClick={() => setDeleteJobTarget(career)}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                                  title="Delete Job"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Post / Edit Job Form */}
          {(editingCareer ? canEditJobs : canCreateJobs) && (
            <div id="careerForm" className="bg-white rounded-xl shadow-xs border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">
                    {editingCareer
                      ? `Edit Job Opening: ${editingCareer.title || editingCareer.desig}`
                      : 'Post a New Job Opening'}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Select Department first to populate linked active Positions dynamically
                  </p>
                </div>
                {editingCareer && (
                  <button
                    type="button"
                    onClick={resetJobForm}
                    className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-medium text-gray-700"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveJob} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* 1. Department */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      1. Department *
                    </label>
                    <select
                      required
                      value={jobForm.department_id}
                      onChange={(e) => handleDepartmentSelectInJobForm(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Department</option>
                      {activeDepartments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                    {activeDepartments.length === 0 && (
                      <p className="text-[11px] text-amber-600 mt-1">
                        No active departments found. Add one in the Departments tab first.
                      </p>
                    )}
                  </div>

                  {/* 2. Position */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      2. Position *
                    </label>
                    <select
                      required
                      disabled={!jobForm.department_id}
                      value={jobForm.position_id}
                      onChange={(e) => handlePositionSelectInJobForm(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="">
                        {jobForm.department_id
                          ? 'Select Position'
                          : 'Select Department First'}
                      </option>
                      {positionsForSelectedDept.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    {jobForm.department_id && positionsForSelectedDept.length === 0 && (
                      <p className="text-[11px] text-amber-600 mt-1">
                        No active positions in this department. Add one in the Positions tab.
                      </p>
                    )}
                  </div>

                  {/* Custom Job Title Headline */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Job Headline / Display Title
                    </label>
                    <input
                      type="text"
                      value={jobForm.title}
                      onChange={(e) =>
                        setJobForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="Defaults to Position name if blank"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* 3. Experience Level */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      3. Experience Level *
                    </label>
                    <select
                      required
                      disabled={!jobForm.department_id}
                      value={jobForm.experience_level_id}
                      onChange={(e) =>
                        setJobForm((prev) => ({
                          ...prev,
                          experience_level_id: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="">
                        {jobForm.department_id
                          ? 'Select Experience Level'
                          : 'Select Department First'}
                      </option>
                      {activeExperienceLevels.map((exp) => (
                        <option key={exp.id} value={exp.id}>
                          {exp.name}
                          {exp.department_name ? '' : ' (All Departments)'}
                        </option>
                      ))}
                    </select>
                    {jobForm.department_id && activeExperienceLevels.length === 0 && (
                      <p className="text-[11px] text-amber-600 mt-1">
                        No experience levels for this department. Add one in the Experience Levels tab.
                      </p>
                    )}
                  </div>

                  {/* 4. Minimum Experience */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      4. Minimum Experience (Years)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={jobForm.min_experience}
                      onChange={(e) =>
                        setJobForm((prev) => ({ ...prev, min_experience: e.target.value }))
                      }
                      placeholder="Optional (e.g. 1)"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* 5. Maximum Experience */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      5. Maximum Experience (Years)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={jobForm.max_experience}
                      onChange={(e) =>
                        setJobForm((prev) => ({ ...prev, max_experience: e.target.value }))
                      }
                      placeholder="Optional (e.g. 3)"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* 6. City / Location */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      6. City / Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={jobForm.city}
                      onChange={(e) =>
                        setJobForm((prev) => ({ ...prev, city: e.target.value }))
                      }
                      placeholder="e.g. Lucknow, India"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* 7. Job Type */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      7. Job Type *
                    </label>
                    <select
                      value={jobForm.job_type}
                      onChange={(e) =>
                        setJobForm((prev) => ({ ...prev, job_type: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="full-time">Full Time</option>
                      <option value="part-time">Part Time</option>
                      <option value="internship">Internship</option>
                      <option value="contract">Contract</option>
                    </select>
                  </div>

                  {/* 8. Work Mode */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      8. Work Mode *
                    </label>
                    <select
                      value={jobForm.work_mode}
                      onChange={(e) =>
                        setJobForm((prev) => ({ ...prev, work_mode: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="onsite">Onsite</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="remote">Remote</option>
                    </select>
                  </div>

                  {/* 13. Number of Openings */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      13. Number of Openings *
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={jobForm.openings_count}
                      onChange={(e) =>
                        setJobForm((prev) => ({ ...prev, openings_count: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* 14. Salary Range */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      14. Salary Range (Optional)
                    </label>
                    <input
                      type="text"
                      value={jobForm.salary_range}
                      onChange={(e) =>
                        setJobForm((prev) => ({ ...prev, salary_range: e.target.value }))
                      }
                      placeholder="e.g. ₹3.5 - ₹6 LPA"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* 15. Application Deadline */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      15. Application Deadline (Optional)
                    </label>
                    <input
                      type="date"
                      value={jobForm.application_deadline}
                      onChange={(e) =>
                        setJobForm((prev) => ({
                          ...prev,
                          application_deadline: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* 16. Job Status */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      16. Job Status *
                    </label>
                    <select
                      value={jobForm.status}
                      onChange={(e) =>
                        setJobForm((prev) => ({ ...prev, status: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>

                {/* 9. About Role */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    9. About Role *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={jobForm.about_role}
                    onChange={(e) =>
                      setJobForm((prev) => ({ ...prev, about_role: e.target.value }))
                    }
                    placeholder="Detailed description about the role..."
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* 10, 11, 12 + Benefits */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <SingleInputArray
                    value={jobForm.responsibilities}
                    onChange={(val) =>
                      setJobForm((prev) => ({ ...prev, responsibilities: val }))
                    }
                    label="10. Key Responsibilities"
                    placeholder="Add a key responsibility and press Enter"
                  />

                  <SingleInputArray
                    value={jobForm.required_skills}
                    onChange={(val) =>
                      setJobForm((prev) => ({ ...prev, required_skills: val }))
                    }
                    label="11. Required Skills"
                    placeholder="e.g. Next.js, Node.js, Technical SEO..."
                  />

                  <SingleInputArray
                    value={jobForm.qualifications}
                    onChange={(val) =>
                      setJobForm((prev) => ({ ...prev, qualifications: val }))
                    }
                    label="12. Qualifications"
                    placeholder="Add qualification or requirement and press Enter"
                  />

                  <SingleInputArray
                    value={jobForm.benefits_perks}
                    onChange={(val) =>
                      setJobForm((prev) => ({ ...prev, benefits_perks: val }))
                    }
                    label="Benefits & Perks (Optional)"
                    placeholder="Add employee benefit or perk"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={resetJobForm}
                    className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium"
                  >
                    {editingCareer ? 'Cancel' : 'Reset'}
                  </button>
                  <button
                    type="submit"
                    disabled={savingJob}
                    className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-xs disabled:opacity-50"
                  >
                    {savingJob
                      ? 'Saving...'
                      : editingCareer
                        ? 'Update Job Opening'
                        : 'Save Job Opening'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: DYNAMIC DEPARTMENT MANAGEMENT */}
      {/* ================================================================= */}
      {activeTab === 'departments' && hasCareerModuleAccess && (
        <div className="space-y-6">
          {(editingDept ? canEditJobs : canCreateJobs) && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
              <h3 className="font-bold text-gray-900 text-lg mb-4">
                {editingDept ? `Edit Department: ${editingDept.name}` : 'Add New Department'}
              </h3>
              <form
                onSubmit={handleSaveDepartment}
                className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-end"
              >
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Department Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={deptNameInput}
                    onChange={(e) => setDeptNameInput(e.target.value)}
                    placeholder="Enter department name (e.g. Development, SEO, Marketing)"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(deptActiveInput)}
                      onChange={(e) => setDeptActiveInput(e.target.checked ? 1 : 0)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600"
                    />
                    Active
                  </label>
                </div>
                <div className="flex gap-2">
                  {editingDept && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDept(null);
                        setDeptNameInput('');
                        setDeptActiveInput(1);
                      }}
                      className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingDept}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50"
                  >
                    {savingDept
                      ? 'Saving...'
                      : editingDept
                        ? 'Update Department'
                        : 'Add Department'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-bold text-gray-900">All Departments</h3>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={deptSearch}
                  onChange={(e) => setDeptSearch(e.target.value)}
                  placeholder="Search departments..."
                  className="w-full pl-9 pr-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Department Name
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Positions
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Active Jobs
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Status
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-600 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {filteredDepartments.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-5 py-8 text-center text-sm text-gray-500">
                        No departments created yet. Add one above.
                      </td>
                    </tr>
                  ) : (
                    filteredDepartments.map((dept) => (
                      <tr key={dept.id} className="hover:bg-gray-50">
                        <td className="px-5 py-3.5 font-semibold text-sm text-gray-900">
                          {dept.name}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-gray-600">
                          {dept.positions_count || 0}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-gray-600">
                          {dept.active_jobs_count || 0}
                        </td>
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            disabled={!canEditJobs}
                            onClick={() => toggleDepartmentStatus(dept)}
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                              Number(dept.is_active) === 1
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-gray-100 text-gray-600 border-gray-200'
                            }`}
                          >
                            {Number(dept.is_active) === 1 ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex justify-end gap-2">
                            {canEditJobs && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingDept(dept);
                                  setDeptNameInput(dept.name);
                                  setDeptActiveInput(Number(dept.is_active));
                                }}
                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                            )}
                            {canDeleteJobs && (
                              <button
                                type="button"
                                onClick={() => setDeleteDeptTarget(dept)}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: DYNAMIC POSITION MANAGEMENT */}
      {/* ================================================================= */}
      {activeTab === 'positions' && hasCareerModuleAccess && (
        <div className="space-y-6">
          {(editingPos ? canEditJobs : canCreateJobs) && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
              <h3 className="font-bold text-gray-900 text-lg mb-4">
                {editingPos ? `Edit Position: ${editingPos.name}` : 'Add New Position'}
              </h3>
              <form
                onSubmit={handleSavePosition}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
              >
                <div className="md:col-span-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Department *
                  </label>
                  <select
                    required
                    value={posDeptInput}
                    onChange={(e) => setPosDeptInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} {Number(d.is_active) === 0 ? '(Inactive)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Position Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={posNameInput}
                    onChange={(e) => setPosNameInput(e.target.value)}
                    placeholder="e.g. Full Stack Developer, SEO Executive"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2 pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(posActiveInput)}
                      onChange={(e) => setPosActiveInput(e.target.checked ? 1 : 0)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600"
                    />
                    Active
                  </label>
                </div>

                <div className="md:col-span-2 flex justify-end gap-2">
                  {editingPos && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPos(null);
                        setPosNameInput('');
                        setPosDeptInput('');
                        setPosActiveInput(1);
                      }}
                      className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingPos}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50 w-full md:w-auto"
                  >
                    {savingPos ? 'Saving...' : editingPos ? 'Update' : 'Add Position'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-bold text-gray-900">All Positions</h3>
              <div className="flex flex-wrap gap-2">
                <select
                  value={posFilterDept}
                  onChange={(e) => setPosFilterDept(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  <option value="all">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={posSearch}
                    onChange={(e) => setPosSearch(e.target.value)}
                    placeholder="Search positions..."
                    className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Position Name
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Department
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Active Jobs
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Status
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-600 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {filteredPositions.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-5 py-8 text-center text-sm text-gray-500">
                        No positions found. Add positions linked to a department above.
                      </td>
                    </tr>
                  ) : (
                    filteredPositions.map((pos) => (
                      <tr key={pos.id} className="hover:bg-gray-50">
                        <td className="px-5 py-3.5 font-semibold text-sm text-gray-900">
                          {pos.name}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                            {pos.department_name}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-gray-600">
                          {pos.active_jobs_count || 0}
                        </td>
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            disabled={!canEditJobs}
                            onClick={() => togglePositionStatus(pos)}
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                              Number(pos.is_active) === 1
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-gray-100 text-gray-600 border-gray-200'
                            }`}
                          >
                            {Number(pos.is_active) === 1 ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex justify-end gap-2">
                            {canEditJobs && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPos(pos);
                                  setPosDeptInput(String(pos.department_id));
                                  setPosNameInput(pos.name);
                                  setPosActiveInput(Number(pos.is_active));
                                }}
                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                            )}
                            {canDeleteJobs && (
                              <button
                                type="button"
                                onClick={() => setDeletePosTarget(pos)}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 5: EXPERIENCE LEVEL MANAGEMENT */}
      {/* ================================================================= */}
      {activeTab === 'experience' && hasCareerModuleAccess && (
        <div className="space-y-6">
          {(editingExp ? canEditJobs : canCreateJobs) && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
              <h3 className="font-bold text-gray-900 text-lg mb-4">
                {editingExp
                  ? `Edit Experience Level: ${editingExp.name}`
                  : 'Add Experience Level'}
              </h3>
              <form
                onSubmit={handleSaveExperienceLevel}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
              >
                <div className="md:col-span-3">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Department
                  </label>
                  <select
                    value={expDeptInput}
                    onChange={(e) => setExpDeptInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Departments (Global)</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} {Number(d.is_active) === 0 ? '(Inactive)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Experience Level Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={expNameInput}
                    onChange={(e) => setExpNameInput(e.target.value)}
                    placeholder="e.g. Internship, Fresher, Junior, Senior"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={expSortInput}
                    onChange={(e) => setExpSortInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>

                <div className="md:col-span-1 pb-2">
                  <label className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(expActiveInput)}
                      onChange={(e) => setExpActiveInput(e.target.checked ? 1 : 0)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600"
                    />
                    Active
                  </label>
                </div>

                <div className="md:col-span-2 flex justify-end gap-2">
                  {editingExp && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingExp(null);
                        setExpDeptInput('');
                        setExpNameInput('');
                        setExpSortInput(0);
                        setExpActiveInput(1);
                      }}
                      className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingExp}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50"
                  >
                    {savingExp ? 'Saving...' : editingExp ? 'Update' : 'Add Level'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-bold text-gray-900">Experience Levels</h3>
              <div className="flex flex-wrap gap-2">
                <select
                  value={expFilterDept}
                  onChange={(e) => setExpFilterDept(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  <option value="all">All Departments</option>
                  <option value="global">Global (All Departments)</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={expSearch}
                    onChange={(e) => setExpSearch(e.target.value)}
                    placeholder="Search experience levels..."
                    className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Experience Level
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Department
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Sort Order
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Active Jobs
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Status
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-600 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {filteredExpLevels.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-5 py-8 text-center text-sm text-gray-500">
                        No experience levels created yet.
                      </td>
                    </tr>
                  ) : (
                    filteredExpLevels.map((exp) => (
                      <tr key={exp.id} className="hover:bg-gray-50">
                        <td className="px-5 py-3.5 font-semibold text-sm text-gray-900">
                          {exp.name}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                            {exp.department_name || 'All Departments'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-gray-600">
                          {exp.sort_order ?? 0}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-gray-600">
                          {exp.active_jobs_count || 0}
                        </td>
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            disabled={!canEditJobs}
                            onClick={() => toggleExperienceStatus(exp)}
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                              Number(exp.is_active) === 1
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-gray-100 text-gray-600 border-gray-200'
                            }`}
                          >
                            {Number(exp.is_active) === 1 ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex justify-end gap-2">
                            {canEditJobs && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingExp(exp);
                                  setExpDeptInput(exp.department_id ? String(exp.department_id) : '');
                                  setExpNameInput(exp.name);
                                  setExpSortInput(exp.sort_order ?? 0);
                                  setExpActiveInput(Number(exp.is_active));
                                }}
                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                            )}
                            {canDeleteJobs && (
                              <button
                                type="button"
                                onClick={() => setDeleteExpTarget(exp)}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: VIEW CANDIDATE APPLICATION DETAILS */}
      {/* ================================================================= */}
      {selectedLead && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-100">
            <div className="p-6 border-b border-gray-100 flex items-start justify-between bg-slate-50">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl font-bold text-gray-900">{selectedLead.name}</h3>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${getAppStatusBadge(
                      selectedLead.status
                    )}`}
                  >
                    {APP_STATUS_OPTIONS.find((s) => s.value === selectedLead.status)?.label ||
                      'New'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Applied for:{' '}
                  <span className="font-semibold text-gray-900">
                    {selectedLead.position_name || selectedLead.desig || `Job #${selectedLead.career_id}`}
                  </span>
                  {selectedLead.department_name && (
                    <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-purple-100 text-purple-700 font-medium">
                      {selectedLead.department_name}
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
                <div>
                  <span className="text-xs text-gray-400 font-medium">Email Address</span>
                  <div className="font-medium text-gray-900 mt-0.5">{selectedLead.email}</div>
                </div>
                <div>
                  <span className="text-xs text-gray-400 font-medium">Contact Number</span>
                  <div className="font-medium text-gray-900 mt-0.5">
                    {selectedLead.contact_number || '—'}
                  </div>
                </div>
                <div>
                  <span className="text-xs text-gray-400 font-medium">Experience</span>
                  <div className="font-medium text-gray-900 mt-0.5">
                    {selectedLead.year_of_experience === null ||
                    selectedLead.year_of_experience === undefined ||
                    Number(selectedLead.year_of_experience) === 0
                      ? 'Fresher'
                      : `${Number(selectedLead.year_of_experience)} Years`}
                  </div>
                </div>
                <div>
                  <span className="text-xs text-gray-400 font-medium">Location / Address</span>
                  <div className="font-medium text-gray-900 mt-0.5">
                    {selectedLead.address || 'Not specified'}
                  </div>
                </div>
                <div>
                  <span className="text-xs text-gray-400 font-medium">Application Date</span>
                  <div className="font-medium text-gray-900 mt-0.5">
                    {new Date(selectedLead.applied_at || selectedLead.created_at).toLocaleString()}
                  </div>
                </div>
              </div>

              {selectedLead.skills && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Candidate Skills
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {parseArrayField(selectedLead.skills).map((s, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 text-xs bg-blue-50 text-blue-700 rounded-lg border border-blue-100 font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedLead.message && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Cover Message
                  </h4>
                  <p className="p-4 bg-gray-50 rounded-xl text-gray-700 text-xs leading-relaxed border border-gray-100 whitespace-pre-line">
                    {selectedLead.message}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                {selectedLead.resume && canDownloadLeads && (
                  <a
                    href={`/${selectedLead.resume.replace(/^\/+/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                  >
                    <Download className="w-4 h-4" />
                    Download Resume
                  </a>
                )}
                {selectedLead.project_link && (
                  <a
                    href={selectedLead.project_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
                  >
                    <Globe className="w-4 h-4" />
                    View Portfolio / Link
                  </a>
                )}
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setSelectedLead(null)}
                className="px-4 py-2 bg-gray-900 text-white rounded-lg text-xs font-medium hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODALS */}
      {[
        {
          target: deleteLeadTarget,
          onCancel: () => setDeleteLeadTarget(null),
          onConfirm: confirmDeleteLead,
          title: 'Delete Application?',
          desc: `Delete application from ${deleteLeadTarget?.name}?`,
        },
        {
          target: deleteJobTarget,
          onCancel: () => setDeleteJobTarget(null),
          onConfirm: confirmDeleteJob,
          title: 'Delete Job Posting?',
          desc: `Delete vacancy "${deleteJobTarget?.title || deleteJobTarget?.desig}"? Any existing candidate applications will be preserved safely.`,
        },
        {
          target: deleteDeptTarget,
          onCancel: () => setDeleteDeptTarget(null),
          onConfirm: confirmDeleteDepartment,
          title: 'Delete Department?',
          desc: `Delete department "${deleteDeptTarget?.name}"?`,
        },
        {
          target: deletePosTarget,
          onCancel: () => setDeletePosTarget(null),
          onConfirm: confirmDeletePosition,
          title: 'Delete Position?',
          desc: `Delete position "${deletePosTarget?.name}"?`,
        },
        {
          target: deleteExpTarget,
          onCancel: () => setDeleteExpTarget(null),
          onConfirm: confirmDeleteExperienceLevel,
          title: 'Delete Experience Level?',
          desc: `Delete experience level "${deleteExpTarget?.name}"?`,
        },
      ]
        .filter((m) => m.target)
        .map((m, idx) => (
          <div
            key={idx}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          >
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
              <h3 className="text-lg font-bold text-gray-900">{m.title}</h3>
              <p className="text-sm text-gray-600">{m.desc}</p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={m.onCancel}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={m.onConfirm}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
}
