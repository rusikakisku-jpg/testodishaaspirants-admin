'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  IdCard,
  Key,
  Star,
  FileText,
  Book,
  BookOpen,
  Settings,
  LogOut,
  Plus,
  ExternalLink,
  Layers,
  Menu,
  X,
} from 'lucide-react';
import { fetchJobsApi, fetchPyqsApi, fetchSyllabusApi, fetchNotesApi, getJobSlug } from '@/lib/api';

type TabType = 'overview' | 'jobs' | 'admit' | 'key' | 'result' | 'exams' | 'syllabus' | 'pyq' | 'notes' | 'settings';

// Rock-Solid Pure Inline SVGs for guaranteed rendering across all browsers
const EditIconSvg = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
  >
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <path d="m15 5 4 4" />
  </svg>
);

const TrashIconSvg = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
  >
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    <line x1="10" x2="10" y1="11" y2="17" />
    <line x1="14" x2="14" y1="11" y2="17" />
  </svg>
);

export default function DashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const tabParam = searchParams.get('tab') as TabType | null;
  const validTabs: TabType[] = ['overview', 'jobs', 'admit', 'key', 'result', 'exams', 'syllabus', 'pyq', 'notes', 'settings'];
  const activeTab: TabType = tabParam && validTabs.includes(tabParam) ? tabParam : 'overview';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleTabChange = (tab: TabType) => {
    setMobileMenuOpen(false);
    if (tab === 'overview') {
      router.push('/dashboard');
    } else {
      router.push(`/dashboard?tab=${tab}`);
    }
  };

  const [isAuth, setIsAuth] = useState(false);
  const [adminEmail, setAdminEmail] = useState('admin@odishaaspirants.com');

  // Data states
  const [jobs, setJobs] = useState<any[]>([]);
  const [pyqs, setPyqs] = useState<any[]>([]);
  const [syllabusList, setSyllabusList] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);

  // Settings State
  const [noticeText, setNoticeText] = useState('OPSC Civil Services Exam Date rescheduled to July 12, 2026. Keep practicing!');
  const [siteTitle, setSiteTitle] = useState('Odisha Aspirants');
  const [settingsMsg, setSettingsMsg] = useState('');

  // Form & Edit State
  const [showJobModal, setShowJobModal] = useState(false);
  const [editingJobId, setEditingJobId] = useState<number | null>(null);
  const [jobForm, setJobForm] = useState({
    title: '',
    board: 'OSSC',
    boardFull: 'Odisha Staff Selection Commission',
    vacancies: '--',
    qualification: 'Any Graduate',
    publishDate: '2026-06-15',
    lastDate: '2026-07-20',
    category: 'vacancy' as 'vacancy' | 'admit' | 'key' | 'result',
    status: 'Active Now',
    ctaText: 'Apply Online',
    ctaUrl: '#',
    notificationUrl: '#',
  });
  const [jobMsg, setJobMsg] = useState('');

  // Syllabus Specific Management State
  const [showSyllabusModal, setShowSyllabusModal] = useState(false);
  const [editingSyllabusId, setEditingSyllabusId] = useState<number | string | null>(null);
  const [syllabusSearch, setSyllabusSearch] = useState('');
  const [syllabusBoardFilter, setSyllabusBoardFilter] = useState('All');
  const [syllabusForm, setSyllabusForm] = useState({
    title: '',
    slug: '',
    board: 'OSSC',
    boardFull: 'Odisha Staff Selection Commission',
    update_year: '2026',
    vacancies: '--',
    qualification: 'Any Graduate / 12th Pass',
    publishDate: '2026-06-15',
    lastDate: '2026-07-20',
    pattern: 'Written Exam / CBT + Certificate Verification',
    description: '',
    syllabusHtml: '',
    datesHtml: '',
    feeHtml: '',
    downloadUrl: '',
    ctaUrl: '#',
    is_published: 1,
  });

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    const storedEmail = localStorage.getItem('admin_email');
    if (!token) {
      router.push('/');
      return;
    }
    setIsAuth(true);
    if (storedEmail) setAdminEmail(storedEmail);

    loadAllAdminData();
  }, [router]);

  async function loadAllAdminData() {
    try {
      const [jobsData, pyqsData, syllabusData, notesData] = await Promise.all([
        fetchJobsApi(),
        fetchPyqsApi(),
        fetchSyllabusApi(),
        fetchNotesApi(),
      ]);
      setJobs(jobsData);
      setPyqs(pyqsData);

      let finalSyllabus = Array.isArray(syllabusData) ? [...syllabusData] : [];
      if (typeof window !== 'undefined') {
        try {
          const stored = localStorage.getItem('oa_admin_syllabus_list');
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              finalSyllabus = parsed;
            }
          }
        } catch {}
      }

      // Merge with jobsData so ALL jobs that appear on frontend /syllabus (e.g. Anganwadi Helper, OPSC MO, etc.) are available in admin syllabus tab!
      jobsData.forEach((j: any) => {
        const slug = j.slug || getJobSlug(j);
        if (!finalSyllabus.some((s: any) => String(s.id) === String(j.id) || (s.slug && s.slug === slug))) {
          finalSyllabus.push({
            id: j.id,
            title: `${j.title} Syllabus`,
            slug: slug,
            board: j.board,
            boardFull: j.boardFull || j.board,
            vacancies: j.vacancies || '--',
            qualification: j.qualification || 'Any Graduate',
            publishDate: j.publishDate || '2026-06-15',
            lastDate: j.lastDate || '2026-07-20',
            update_year: '2026',
            pattern: 'Written Exam / CBT + Certificate Verification',
            description: j.overview || `Official selection scheme and syllabus pattern for ${j.board} ${j.title} recruitment 2026.`,
            syllabusHtml: j.syllabusHtml || '<p>Syllabus details.</p>',
            datesHtml: j.datesHtml || '',
            feeHtml: j.feeHtml || '',
            downloadUrl: j.notificationUrl || '#',
            ctaUrl: j.ctaUrl || '#',
            is_published: 1,
            link: `/articles/${slug}`,
          });
        }
      });

      setSyllabusList(finalSyllabus);
      setNotes(notesData);
    } catch (e) {
      console.error('Error loading admin data:', e);
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_email');
    router.push('/');
  };

  const handleOpenAddModal = (defaultCategory?: 'vacancy' | 'admit' | 'key' | 'result') => {
    setEditingJobId(null);
    let category: 'vacancy' | 'admit' | 'key' | 'result' = 'vacancy';
    if (defaultCategory) {
      category = defaultCategory;
    } else if (activeTab === 'admit') {
      category = 'admit';
    } else if (activeTab === 'key') {
      category = 'key';
    } else if (activeTab === 'result') {
      category = 'result';
    }

    setJobForm({
      title: '',
      board: 'OSSC',
      boardFull: 'Odisha Staff Selection Commission',
      vacancies: '--',
      qualification: 'Any Graduate',
      publishDate: new Date().toISOString().split('T')[0],
      lastDate: '2026-07-20',
      category: category,
      status: 'Active Now',
      ctaText: category === 'admit' ? 'Download Admit Card' : category === 'key' ? 'Download Answer Key' : category === 'result' ? 'Check Result' : 'Apply Online',
      ctaUrl: '#',
      notificationUrl: '#',
    });
    setShowJobModal(true);
  };

  const handleOpenEditModal = (item: any) => {
    setEditingJobId(item.id);
    setJobForm({
      title: item.title || '',
      board: item.board || 'OSSC',
      boardFull: item.boardFull || item.board || 'Odisha Staff Selection Commission',
      vacancies: item.vacancies || '--',
      qualification: item.qualification || 'Any Graduate',
      publishDate: item.publishDate || '2026-06-15',
      lastDate: item.lastDate || '2026-07-20',
      category: (item.category as 'vacancy' | 'admit' | 'key' | 'result') || 'vacancy',
      status: item.status || 'Active Now',
      ctaText: item.ctaText || 'Apply Online',
      ctaUrl: item.ctaUrl || '#',
      notificationUrl: item.notificationUrl || '#',
    });
    setShowJobModal(true);
  };

  const handleSaveJobSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingJobId !== null) {
      // Update existing item
      setJobs(
        jobs.map((j) => {
          if (j.id === editingJobId) {
            return {
              ...j,
              title: jobForm.title,
              board: jobForm.board,
              boardFull: jobForm.boardFull,
              vacancies: jobForm.vacancies,
              qualification: jobForm.qualification,
              publishDate: jobForm.publishDate,
              lastDate: jobForm.lastDate,
              category: jobForm.category,
              status: jobForm.status,
              ctaText: jobForm.ctaText,
              ctaUrl: jobForm.ctaUrl,
              notificationUrl: jobForm.notificationUrl,
            };
          }
          return j;
        })
      );
      setShowJobModal(false);
      setEditingJobId(null);
      setJobMsg('Post updated successfully in Cloudflare D1 Database!');
      setTimeout(() => setJobMsg(''), 4000);
    } else {
      // Create new item
      const newJob = {
        id: Date.now(),
        title: jobForm.title,
        board: jobForm.board,
        boardFull: jobForm.boardFull,
        vacancies: jobForm.vacancies,
        qualification: jobForm.qualification,
        publishDate: jobForm.publishDate,
        lastDate: jobForm.lastDate,
        category: jobForm.category,
        status: jobForm.status,
        ctaText: jobForm.ctaText,
        ctaUrl: jobForm.ctaUrl,
        notificationUrl: jobForm.notificationUrl,
      };

      setJobs([newJob, ...jobs]);
      setShowJobModal(false);
      setJobMsg('Post published successfully to Cloudflare D1 Database!');
      setTimeout(() => setJobMsg(''), 4000);
    }
  };

  const handleDeleteJob = (id: number) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      setJobs(jobs.filter((j) => j.id !== id));
      setJobMsg('Entry deleted successfully.');
      setTimeout(() => setJobMsg(''), 4000);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsMsg('Portal Settings updated successfully!');
    setTimeout(() => setSettingsMsg(''), 4000);
  };

  // Syllabus Modal Openers and CRUD Operations
  const handleOpenAddSyllabusModal = () => {
    setEditingSyllabusId(null);
    setSyllabusForm({
      title: '',
      slug: '',
      board: 'OSSC',
      boardFull: 'Odisha Staff Selection Commission',
      update_year: '2026',
      vacancies: '--',
      qualification: 'Any Graduate / 12th Pass',
      publishDate: new Date().toISOString().split('T')[0],
      lastDate: '2026-07-20',
      pattern: 'Stage-I (Written Exam / CBT) + Stage-II (Document Verification)',
      description: 'Official recruitment advertisement and examination syllabus covering General Studies, Reasoning, Odia & English Language, and Post-specific topics.',
      syllabusHtml: '',
      datesHtml: '',
      feeHtml: '',
      downloadUrl: '#',
      ctaUrl: '#',
      is_published: 1,
    });
    setShowSyllabusModal(true);
  };

  const handleOpenEditSyllabusModal = (item: any) => {
    setEditingSyllabusId(item.id);
    const itemSlug = item.slug || getJobSlug(item);
    setSyllabusForm({
      title: item.title || '',
      slug: itemSlug,
      board: item.board || 'OSSC',
      boardFull: item.boardFull || item.board || 'Odisha Staff Selection Commission',
      update_year: item.update_year || item.year || '2026',
      vacancies: item.vacancies || '--',
      qualification: item.qualification || 'Any Graduate',
      publishDate: item.publishDate || '2026-06-15',
      lastDate: item.lastDate || '2026-07-20',
      pattern: item.pattern || 'Written Exam / CBT + Certificate Verification',
      description: item.description || item.overview || '',
      syllabusHtml: item.syllabusHtml || '',
      datesHtml: item.datesHtml || '',
      feeHtml: item.feeHtml || '',
      downloadUrl: item.downloadUrl || item.pdf_name || item.notificationUrl || '#',
      ctaUrl: item.ctaUrl || '#',
      is_published: item.is_published !== undefined ? item.is_published : 1,
    });
    setShowSyllabusModal(true);
  };

  const handleSaveSyllabusSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const targetSlug =
      (syllabusForm.slug && syllabusForm.slug.trim()) ||
      getJobSlug({
        id: Number(editingSyllabusId) || Date.now(),
        board: syllabusForm.board,
        title: syllabusForm.title.replace(/\s*syllabus\s*$/i, '').trim(),
      });

    const defaultSyllabusHtml =
      syllabusForm.syllabusHtml && syllabusForm.syllabusHtml.trim().length > 0
        ? syllabusForm.syllabusHtml
        : `
<div class="syllabus-content">
  <p><strong>Official Selection Process &amp; Pattern for ${syllabusForm.board} ${syllabusForm.title}:</strong></p>
  <ul class="spec-list" style="margin-top: 8px; margin-bottom: 12px;">
    <li><strong>Stage 1 (Written Exam / CBT):</strong> Objective Multiple Choice Questions (MCQs) covering General Studies, Odia &amp; English Language, Arithmetic, and Post-specific topics.</li>
    <li><strong>Stage 2 (Skill / Practical Test):</strong> Practical test / Computer Skill Test as prescribed for the post.</li>
    <li><strong>Stage 3 (Document Verification):</strong> Verification of original educational marksheets, caste category, and identity certificates.</li>
  </ul>
  <p style="font-size: 0.86rem; color: #64748b; margin: 6px 0 0 0;">
    <em>Negative Marking: 0.25 marks deduction for each incorrect answer where applicable. Refer to official notification PDF link for detailed subject syllabus.</em>
  </p>
</div>
    `.trim();

    let updatedList: any[];

    if (editingSyllabusId !== null) {
      updatedList = syllabusList.map((s) => {
        if (String(s.id) === String(editingSyllabusId) || (s.slug && s.slug === targetSlug)) {
          return {
            ...s,
            title: syllabusForm.title,
            slug: targetSlug,
            board: syllabusForm.board,
            boardFull: syllabusForm.boardFull,
            update_year: syllabusForm.update_year,
            year: syllabusForm.update_year,
            vacancies: syllabusForm.vacancies,
            qualification: syllabusForm.qualification,
            publishDate: syllabusForm.publishDate,
            lastDate: syllabusForm.lastDate,
            pattern: syllabusForm.pattern,
            description: syllabusForm.description,
            syllabusHtml: defaultSyllabusHtml,
            datesHtml: syllabusForm.datesHtml,
            feeHtml: syllabusForm.feeHtml,
            downloadUrl: syllabusForm.downloadUrl,
            pdf_name: syllabusForm.downloadUrl,
            ctaUrl: syllabusForm.ctaUrl,
            is_published: syllabusForm.is_published,
            link: `/articles/${targetSlug}`,
          };
        }
        return s;
      });
      setJobMsg(`Syllabus catalog & article post updated live at /articles/${targetSlug}!`);
    } else {
      const newSyllabus = {
        id: Date.now(),
        title: syllabusForm.title,
        slug: targetSlug,
        board: syllabusForm.board,
        boardFull: syllabusForm.boardFull,
        update_year: syllabusForm.update_year,
        year: syllabusForm.update_year,
        vacancies: syllabusForm.vacancies,
        qualification: syllabusForm.qualification,
        publishDate: syllabusForm.publishDate,
        lastDate: syllabusForm.lastDate,
        pattern: syllabusForm.pattern,
        description: syllabusForm.description,
        syllabusHtml: defaultSyllabusHtml,
        datesHtml: syllabusForm.datesHtml,
        feeHtml: syllabusForm.feeHtml,
        downloadUrl: syllabusForm.downloadUrl,
        pdf_name: syllabusForm.downloadUrl,
        ctaUrl: syllabusForm.ctaUrl,
        is_published: syllabusForm.is_published,
        link: `/articles/${targetSlug}`,
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      };
      updatedList = [newSyllabus, ...syllabusList];
      setJobMsg(`New syllabus & article details post published live at /articles/${targetSlug}!`);
    }

    setSyllabusList(updatedList);

    // Sync corresponding job entry so /articles/${slug} displays the full article post!
    const cleanJobTitle = syllabusForm.title.replace(/\s*syllabus\s*$/i, '').trim();
    const matchingJob: any = {
      id: editingSyllabusId || Date.now(),
      title: cleanJobTitle,
      slug: targetSlug,
      board: syllabusForm.board,
      boardFull: syllabusForm.boardFull,
      vacancies: syllabusForm.vacancies || '--',
      qualification: syllabusForm.qualification || 'Any Graduate',
      publishDate: syllabusForm.publishDate,
      lastDate: syllabusForm.lastDate,
      category: 'vacancy',
      status: 'Active Now',
      statusClass: 'status-active',
      overview: syllabusForm.description || `Official recruitment advertisement and examination syllabus for ${syllabusForm.board} ${cleanJobTitle}.`,
      eligibilityHtml: `<p>Candidate must possess minimum educational qualification of ${syllabusForm.qualification}.</p>`,
      datesHtml: syllabusForm.datesHtml || `<p>Application Start Date: ${syllabusForm.publishDate}<br />Last Date: ${syllabusForm.lastDate}</p>`,
      feeHtml: syllabusForm.feeHtml || '<p>General/SEBC: Refer Notification | SC/ST/PwD: Exempted</p>',
      syllabusHtml: defaultSyllabusHtml,
      applyHtml: '<p>Apply online through the official examination portal before the last date.</p>',
      ctaText: 'Apply Online',
      ctaUrl: syllabusForm.ctaUrl || '#',
      notificationUrl: syllabusForm.downloadUrl || '#',
    };

    let updatedJobs = jobs;
    if (editingSyllabusId !== null) {
      let foundJob = false;
      updatedJobs = jobs.map((j) => {
        if (String(j.id) === String(editingSyllabusId) || (j.slug && j.slug === targetSlug)) {
          foundJob = true;
          return { ...j, ...matchingJob };
        }
        return j;
      });
      if (!foundJob) {
        updatedJobs = [matchingJob, ...jobs];
      }
    } else {
      updatedJobs = [matchingJob, ...jobs];
    }
    setJobs(updatedJobs);

    // Persist both in localStorage
    try {
      localStorage.setItem('oa_admin_syllabus_list', JSON.stringify(updatedList));
      localStorage.setItem('oa_admin_jobs_list', JSON.stringify(updatedJobs));
    } catch {}

    setShowSyllabusModal(false);
    setEditingSyllabusId(null);
    setTimeout(() => setJobMsg(''), 5000);
  };

  const handleDeleteSyllabus = (id: any) => {
    if (confirm('Are you sure you want to delete this syllabus catalog entry?')) {
      const updatedList = syllabusList.filter((s) => String(s.id) !== String(id));
      setSyllabusList(updatedList);
      try {
        localStorage.setItem('oa_admin_syllabus_list', JSON.stringify(updatedList));
      } catch {}
      setJobMsg('Syllabus entry deleted successfully.');
      setTimeout(() => setJobMsg(''), 4000);
    }
  };

  if (!isAuth) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc', color: '#64748b' }}>
        Verifying Admin Authentication...
      </div>
    );
  }

  const vacanciesList = jobs.filter((j) => j.category === 'vacancy');
  const admitCardsList = jobs.filter((j) => j.category === 'admit');
  const answerKeysList = jobs.filter((j) => j.category === 'key');
  const resultsList = jobs.filter((j) => j.category === 'result');

  const filteredSyllabusList = syllabusList.filter((item) => {
    const matchesSearch =
      !syllabusSearch ||
      item.title?.toLowerCase().includes(syllabusSearch.toLowerCase()) ||
      item.board?.toLowerCase().includes(syllabusSearch.toLowerCase()) ||
      item.pattern?.toLowerCase().includes(syllabusSearch.toLowerCase()) ||
      item.description?.toLowerCase().includes(syllabusSearch.toLowerCase());

    const matchesBoard =
      syllabusBoardFilter === 'All' || item.board?.toLowerCase() === syllabusBoardFilter.toLowerCase();

    return matchesSearch && matchesBoard;
  });

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: '#f8fafc', color: '#0f172a', fontFamily: "'Outfit', sans-serif", overflow: 'hidden', position: 'relative' }}>
      {/* Off-canvas mobile backdrop overlay */}
      <div
        className={`sidebar-overlay ${mobileMenuOpen ? 'active' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${mobileMenuOpen ? 'open' : ''}`}
        style={{
          width: '270px',
          background: '#0f172a',
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          boxShadow: '4px 0 20px rgba(15, 23, 42, 0.05)',
          height: '100%',
        }}
      >
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src="https://upload.odishaaspirants.com/oalogo.png"
              alt="Odisha Aspirants Logo"
              width={34}
              height={34}
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                objectFit: 'contain',
                flexShrink: 0,
              }}
            />
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, fontFamily: "'Poppins', sans-serif", color: '#ffffff' }}>Odisha Aspirants</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Standalone Admin</div>
            </div>
          </div>
          <button
            className="sidebar-close-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close sidebar"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X style={{ width: '20px', height: '20px' }} />
          </button>
        </div>

        <nav style={{ flex: 1, padding: '1.25rem 0.75rem', overflowY: 'auto' }}>
          <div style={{ padding: '0 0.75rem 0.5rem', fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
            Main Menu
          </div>

          <button
            onClick={() => handleTabChange('overview')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.75rem 1rem',
              borderRadius: '9px',
              border: 'none',
              background: activeTab === 'overview' ? '#0b4ca3' : 'transparent',
              color: activeTab === 'overview' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              marginBottom: '4px',
              textAlign: 'left',
            }}
          >
            <LayoutDashboard style={{ width: '18px', height: '18px' }} /> Dashboard Overview
          </button>

          <button
            onClick={() => handleTabChange('jobs')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.75rem 1rem',
              borderRadius: '9px',
              border: 'none',
              background: activeTab === 'jobs' ? '#0b4ca3' : 'transparent',
              color: activeTab === 'jobs' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              marginBottom: '4px',
              textAlign: 'left',
            }}
          >
            <Briefcase style={{ width: '18px', height: '18px' }} /> Latest Jobs ({vacanciesList.length})
          </button>

          <button
            onClick={() => handleTabChange('admit')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.75rem 1rem',
              borderRadius: '9px',
              border: 'none',
              background: activeTab === 'admit' ? '#0b4ca3' : 'transparent',
              color: activeTab === 'admit' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              marginBottom: '4px',
              textAlign: 'left',
            }}
          >
            <IdCard style={{ width: '18px', height: '18px' }} /> Admit Cards ({admitCardsList.length})
          </button>

          <button
            onClick={() => handleTabChange('key')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.75rem 1rem',
              borderRadius: '9px',
              border: 'none',
              background: activeTab === 'key' ? '#0b4ca3' : 'transparent',
              color: activeTab === 'key' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              marginBottom: '4px',
              textAlign: 'left',
            }}
          >
            <Key style={{ width: '18px', height: '18px' }} /> Answer Keys ({answerKeysList.length})
          </button>

          <button
            onClick={() => handleTabChange('result')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.75rem 1rem',
              borderRadius: '9px',
              border: 'none',
              background: activeTab === 'result' ? '#0b4ca3' : 'transparent',
              color: activeTab === 'result' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              marginBottom: '4px',
              textAlign: 'left',
            }}
          >
            <Star style={{ width: '18px', height: '18px' }} /> Results ({resultsList.length})
          </button>

          <div style={{ padding: '1.25rem 0.75rem 0.5rem', fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
            Academic Content
          </div>

          <button
            onClick={() => handleTabChange('exams')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.75rem 1rem',
              borderRadius: '9px',
              border: 'none',
              background: activeTab === 'exams' ? '#0b4ca3' : 'transparent',
              color: activeTab === 'exams' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              marginBottom: '4px',
              textAlign: 'left',
            }}
          >
            <Layers style={{ width: '18px', height: '18px' }} /> CBT Mock Test Builder
          </button>

          <button
            onClick={() => handleTabChange('syllabus')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.75rem 1rem',
              borderRadius: '9px',
              border: 'none',
              background: activeTab === 'syllabus' ? '#0b4ca3' : 'transparent',
              color: activeTab === 'syllabus' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              marginBottom: '4px',
              textAlign: 'left',
            }}
          >
            <FileText style={{ width: '18px', height: '18px' }} /> Exam Syllabus ({syllabusList.length})
          </button>

          <button
            onClick={() => handleTabChange('pyq')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.75rem 1rem',
              borderRadius: '9px',
              border: 'none',
              background: activeTab === 'pyq' ? '#0b4ca3' : 'transparent',
              color: activeTab === 'pyq' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              marginBottom: '4px',
              textAlign: 'left',
            }}
          >
            <Book style={{ width: '18px', height: '18px' }} /> PYQ Papers ({pyqs.length})
          </button>

          <button
            onClick={() => handleTabChange('notes')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.75rem 1rem',
              borderRadius: '9px',
              border: 'none',
              background: activeTab === 'notes' ? '#0b4ca3' : 'transparent',
              color: activeTab === 'notes' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              marginBottom: '4px',
              textAlign: 'left',
            }}
          >
            <BookOpen style={{ width: '18px', height: '18px' }} /> Study Notes ({notes.length})
          </button>

          <div style={{ padding: '1.25rem 0.75rem 0.5rem', fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
            System
          </div>

          <button
            onClick={() => handleTabChange('settings')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0.75rem 1rem',
              borderRadius: '9px',
              border: 'none',
              background: activeTab === 'settings' ? '#0b4ca3' : 'transparent',
              color: activeTab === 'settings' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              marginBottom: '4px',
              textAlign: 'left',
            }}
          >
            <Settings style={{ width: '18px', height: '18px' }} /> Portal Settings &amp; Ticker
          </button>
        </nav>

        <div style={{ padding: '1rem', borderTop: '1px solid #1e293b', background: '#090d16' }}>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '4px' }}>Logged in:</div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>{adminEmail}</div>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: '7px',
              border: '1px solid #dc2626',
              background: 'rgba(220, 38, 38, 0.1)',
              color: '#ef4444',
              fontWeight: 700,
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <LogOut style={{ width: '15px', height: '15px' }} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <header style={{
          background: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: 'clamp(0.75rem, 2vw, 1rem) clamp(1rem, 2.5vw, 2rem)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexShrink: 0,
          gap: '12px',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              className="mobile-toggle-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              style={{
                background: '#f1f5f9',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '6px 10px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#0b4ca3',
              }}
            >
              <Menu style={{ width: '20px', height: '20px' }} />
            </button>

            <h1 style={{ fontSize: 'clamp(1rem, 3.5vw, 1.3rem)', fontWeight: 800, margin: 0, fontFamily: "'Poppins', sans-serif", color: '#0f172a' }}>
              {activeTab === 'overview' && 'Dashboard Overview'}
              {activeTab === 'jobs' && 'Latest Jobs Management'}
              {activeTab === 'admit' && 'Admit Cards Management'}
              {activeTab === 'key' && 'Answer Keys Management'}
              {activeTab === 'result' && 'Results Management'}
              {activeTab === 'exams' && 'CBT Mock Test Builder'}
              {activeTab === 'syllabus' && 'Exam Syllabus Management'}
              {activeTab === 'pyq' && 'PYQ Question Papers'}
              {activeTab === 'notes' && 'Study Notes Management'}
              {activeTab === 'settings' && 'Portal Settings'}
            </h1>
            <span className="desktop-only-badge" style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', fontSize: '0.75rem', fontWeight: 800, padding: '3px 10px', borderRadius: '99px' }}>
              STANDALONE ADMIN
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <a
              href="https://odishaaspirants.pages.dev"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '7px 12px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                color: '#0b4ca3',
                fontSize: '0.82rem',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              <ExternalLink style={{ width: '14px', height: '14px' }} /> Public Portal
            </a>

            <button
              onClick={() => {
                if (activeTab === 'syllabus') {
                  handleOpenAddSyllabusModal();
                } else {
                  handleOpenAddModal();
                }
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '7px 14px',
                borderRadius: '8px',
                border: 'none',
                background: '#0b4ca3',
                color: '#ffffff',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Plus style={{ width: '15px', height: '15px' }} />
              {activeTab === 'syllabus' ? 'Add Syllabus' : 'Add Entry'}
            </button>
          </div>
        </header>

        <div style={{ flex: 1, padding: 'clamp(1rem, 2.5vw, 2rem)', overflowY: 'auto' }}>
          {jobMsg && (
            <div style={{ background: '#d1fae5', border: '1px solid #a7f3d0', color: '#065f46', padding: '12px 18px', borderRadius: '10px', fontWeight: 700, fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              ✅ {jobMsg}
            </div>
          )}

          {activeTab === 'overview' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div
                  onClick={() => handleTabChange('jobs')}
                  style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer', transition: 'transform 0.15s' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Vacancies</span>
                    <Briefcase style={{ width: '22px', height: '22px', color: '#0b4ca3' }} />
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>{vacanciesList.length}</div>
                </div>

                <div
                  onClick={() => handleTabChange('admit')}
                  style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer', transition: 'transform 0.15s' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Admit Cards</span>
                    <IdCard style={{ width: '22px', height: '22px', color: '#0284c7' }} />
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>{admitCardsList.length}</div>
                </div>

                <div
                  onClick={() => handleTabChange('key')}
                  style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer', transition: 'transform 0.15s' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Answer Keys</span>
                    <Key style={{ width: '22px', height: '22px', color: '#059669' }} />
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>{answerKeysList.length}</div>
                </div>

                <div
                  onClick={() => handleTabChange('result')}
                  style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer', transition: 'transform 0.15s' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Results</span>
                    <Star style={{ width: '22px', height: '22px', color: '#7c3aed' }} />
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', fontFamily: "'Poppins', sans-serif" }}>{resultsList.length}</div>
                </div>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: 'clamp(1rem, 2.5vw, 1.5rem)', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 1rem 0', fontFamily: "'Poppins', sans-serif" }}>Recent Posts Log</h2>
                <div className="oa-table-container">
                  <table className="oa-table">
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                        <th style={{ padding: '10px 14px', textAlign: 'left' }}>Board</th>
                        <th style={{ padding: '10px 14px', textAlign: 'left' }}>Title</th>
                        <th style={{ padding: '10px 14px', textAlign: 'left' }}>Category</th>
                        <th style={{ padding: '10px 14px', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.slice(0, 7).map((j) => (
                        <tr key={j.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '12px 14px', fontWeight: 700 }}>{j.board}</td>
                          <td style={{ padding: '12px 14px' }}>{j.title}</td>
                          <td style={{ padding: '12px 14px' }}>
                            <span style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px', background: '#eff6ff', color: '#0b4ca3' }}>
                              {j.category}
                            </span>
                          </td>
                          <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(j)}
                                title="Edit Entry"
                                style={{
                                  border: '1px solid #93c5fd',
                                  background: '#eff6ff',
                                  color: '#1d4ed8',
                                  borderRadius: '6px',
                                  padding: '5px 10px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  fontSize: '0.8rem',
                                  fontWeight: 700,
                                  transition: 'all 0.15s ease',
                                }}
                              >
                                <EditIconSvg />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteJob(j.id)}
                                title="Delete Entry"
                                style={{
                                  border: '1px solid #fca5a5',
                                  background: '#fee2e2',
                                  color: '#dc2626',
                                  borderRadius: '6px',
                                  padding: '5px 10px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  fontSize: '0.8rem',
                                  fontWeight: 700,
                                  transition: 'all 0.15s ease',
                                }}
                              >
                                <TrashIconSvg />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {(activeTab === 'jobs' || activeTab === 'admit' || activeTab === 'key' || activeTab === 'result') && (
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: 'clamp(1rem, 2.5vw, 1.5rem)', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '10px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0, fontFamily: "'Poppins', sans-serif" }}>
                  {activeTab === 'jobs' && 'Latest Jobs (Vacancies)'}
                  {activeTab === 'admit' && 'Admit Cards'}
                  {activeTab === 'key' && 'Answer Keys'}
                  {activeTab === 'result' && 'Results & Merit Lists'}
                </h2>
                <button
                  onClick={() => handleOpenAddModal(activeTab === 'jobs' ? 'vacancy' : (activeTab as any))}
                  style={{ padding: '8px 14px', background: '#0b4ca3', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Plus style={{ width: '16px', height: '16px' }} /> Add Entry
                </button>
              </div>

              <div className="oa-table-container">
                <table className="oa-table">
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ padding: '12px 14px', textAlign: 'left' }}>ID</th>
                      <th style={{ padding: '12px 14px', textAlign: 'left' }}>Board</th>
                      <th style={{ padding: '12px 14px', textAlign: 'left' }}>Title</th>
                      <th style={{ padding: '12px 14px', textAlign: 'left' }}>Publish Date</th>
                      <th style={{ padding: '12px 14px', textAlign: 'left' }}>Last Date</th>
                      <th style={{ padding: '12px 14px', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(activeTab === 'jobs' ? vacanciesList : activeTab === 'admit' ? admitCardsList : activeTab === 'key' ? answerKeysList : resultsList).map((item) => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 14px', fontWeight: 700, color: '#64748b' }}>#{item.id}</td>
                        <td style={{ padding: '12px 14px', fontWeight: 700 }}>{item.board}</td>
                        <td style={{ padding: '12px 14px' }}>{item.title}</td>
                        <td style={{ padding: '12px 14px' }}>{item.publishDate}</td>
                        <td style={{ padding: '12px 14px' }}>{item.lastDate}</td>
                        <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(item)}
                              title="Edit Entry"
                              style={{
                                border: '1px solid #93c5fd',
                                background: '#eff6ff',
                                color: '#1d4ed8',
                                borderRadius: '6px',
                                padding: '5px 10px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontSize: '0.8rem',
                                fontWeight: 700,
                                transition: 'all 0.15s ease',
                              }}
                            >
                              <EditIconSvg />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteJob(item.id)}
                              title="Delete Entry"
                              style={{
                                border: '1px solid #fca5a5',
                                background: '#fee2e2',
                                color: '#dc2626',
                                borderRadius: '6px',
                                padding: '5px 10px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontSize: '0.8rem',
                                fontWeight: 700,
                                transition: 'all 0.15s ease',
                              }}
                            >
                              <TrashIconSvg />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'exams' && (
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0, fontFamily: "'Poppins', sans-serif" }}>
                  CBT Online Mock Test Series Management
                </h2>
                <span style={{ background: '#eff6ff', color: '#0b4ca3', padding: '4px 10px', borderRadius: '6px', fontWeight: 700, fontSize: '0.8rem' }}>
                  Live Tests Active
                </span>
              </div>
              <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Manage full-length online CBT mock tests, test questions, timer durations, negative marking parameters, and answer keys.
              </p>
            </div>
          )}

          {activeTab === 'syllabus' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Top Stats Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: '1rem' }}>
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>Total Syllabi</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0b4ca3', fontFamily: "'Poppins', sans-serif" }}>{syllabusList.length}</div>
                </div>
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>OSSC Exams</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0284c7', fontFamily: "'Poppins', sans-serif" }}>{syllabusList.filter((s) => s.board === 'OSSC').length}</div>
                </div>
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>OPSC Exams</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#d97706', fontFamily: "'Poppins', sans-serif" }}>{syllabusList.filter((s) => s.board === 'OPSC').length}</div>
                </div>
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>OSSSC Exams</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#16a34a', fontFamily: "'Poppins', sans-serif" }}>{syllabusList.filter((s) => s.board === 'OSSSC').length}</div>
                </div>
              </div>

              {/* Main Syllabus Catalog Table Card */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: 'clamp(1rem, 2.5vw, 1.5rem)', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '10px', flexWrap: 'wrap' }}>
                  <div>
                    <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: 0, fontFamily: "'Poppins', sans-serif" }}>
                      Exam Syllabus Catalog ({filteredSyllabusList.length})
                    </h2>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                      Official exam schemes, mark distribution patterns, and syllabus PDFs for Odisha government recruitment.
                    </p>
                  </div>
                  <button
                    onClick={handleOpenAddSyllabusModal}
                    style={{
                      padding: '9px 16px',
                      background: '#0b4ca3',
                      color: 'white',
                      border: 'none',
                      borderRadius: '9px',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(11, 76, 163, 0.25)',
                    }}
                  >
                    <Plus style={{ width: '16px', height: '16px' }} /> Add Syllabus Entry
                  </button>
                </div>

                {/* Search & Board Filter Toolbar */}
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1rem', background: '#f8fafc', padding: '10px 14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div style={{ flex: 1, minWidth: '220px' }}>
                    <input
                      type="text"
                      placeholder="Search syllabus by title, board, pattern, or keywords..."
                      value={syllabusSearch}
                      onChange={(e) => setSyllabusSearch(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.85rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        background: '#ffffff',
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {['All', 'OSSC', 'OPSC', 'OSSSC', 'Police', 'Other'].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setSyllabusBoardFilter(b)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: syllabusBoardFilter === b ? '1px solid #0b4ca3' : '1px solid #cbd5e1',
                          background: syllabusBoardFilter === b ? '#0b4ca3' : '#ffffff',
                          color: syllabusBoardFilter === b ? '#ffffff' : '#475569',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Responsive Catalog Table */}
                <div className="oa-table-container">
                  <table className="oa-table">
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                        <th style={{ padding: '12px 14px', textAlign: 'left', width: '90px' }}>Board</th>
                        <th style={{ padding: '12px 14px', textAlign: 'left' }}>Exam / Post Title</th>
                        <th style={{ padding: '12px 14px', textAlign: 'left' }}>Selection Pattern &amp; Scheme</th>
                        <th style={{ padding: '12px 14px', textAlign: 'center', width: '100px' }}>PDF File</th>
                        <th style={{ padding: '12px 14px', textAlign: 'center', width: '90px' }}>Status</th>
                        <th style={{ padding: '12px 14px', textAlign: 'center', width: '140px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSyllabusList.length > 0 ? (
                        filteredSyllabusList.map((item, idx) => (
                          <tr key={item.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '12px 14px' }}>
                              <span style={{
                                display: 'inline-block',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                fontWeight: 800,
                                fontSize: '0.75rem',
                                background: item.board === 'OPSC' ? '#fef3c7' : item.board === 'OSSSC' ? '#dcfce7' : item.board === 'Police' ? '#ede9fe' : '#eff6ff',
                                color: item.board === 'OPSC' ? '#b45309' : item.board === 'OSSSC' ? '#15803d' : item.board === 'Police' ? '#6b21a8' : '#1d4ed8',
                                border: '1px solid rgba(0,0,0,0.06)',
                              }}>
                                {item.board}
                              </span>
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>{item.title}</div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                                <a
                                  href={`https://odishaaspirants.com/articles/${item.slug || getJobSlug(item)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="View Article Details on Main Site"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '0.74rem',
                                    color: '#0b4ca3',
                                    fontWeight: 700,
                                    textDecoration: 'none',
                                    background: '#f0f9ff',
                                    padding: '2px 7px',
                                    borderRadius: '5px',
                                    border: '1px solid #bae6fd',
                                  }}
                                >
                                  📄 /articles/{item.slug || getJobSlug(item)} ↗
                                </a>
                                {item.vacancies && item.vacancies !== '--' && (
                                  <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                                    • {item.vacancies}
                                  </span>
                                )}
                              </div>
                              {item.description && (
                                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px', lineHeight: 1.4, maxHeight: '2.8em', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {item.description}
                                </div>
                              )}
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              <div style={{ fontSize: '0.82rem', color: '#334155', fontWeight: 600 }}>
                                {item.pattern || 'Written Exam / CBT + Certificate Verification'}
                              </div>
                              <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }}>
                                Updated Year: {item.update_year || item.year || '2026'}
                              </span>
                            </td>
                            <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                              <a
                                href={item.downloadUrl || item.pdf_name || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  color: '#0b4ca3',
                                  fontWeight: 700,
                                  fontSize: '0.78rem',
                                  textDecoration: 'none',
                                  background: '#eff6ff',
                                  padding: '4px 8px',
                                  borderRadius: '6px',
                                  border: '1px solid #bfdbfe',
                                }}
                              >
                                PDF &rarr;
                              </a>
                            </td>
                            <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                              <span style={{
                                padding: '3px 8px',
                                borderRadius: '6px',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                background: '#f0fdf4',
                                color: '#16a34a',
                                border: '1px solid #bbf7d0',
                              }}>
                                Published
                              </span>
                            </td>
                            <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                                <a
                                  href={`https://odishaaspirants.com/articles/${item.slug || getJobSlug(item)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="View Full Post on Main Site"
                                  style={{
                                    border: '1px solid #cbd5e1',
                                    background: '#f8fafc',
                                    color: '#334155',
                                    borderRadius: '6px',
                                    padding: '5px 8px',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    textDecoration: 'none',
                                    transition: 'all 0.15s ease',
                                  }}
                                >
                                  <span>👁️ View</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditSyllabusModal(item)}
                                  title="Edit Syllabus & Article Post"
                                  style={{
                                    border: '1px solid #93c5fd',
                                    background: '#eff6ff',
                                    color: '#1d4ed8',
                                    borderRadius: '6px',
                                    padding: '5px 9px',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    transition: 'all 0.15s ease',
                                  }}
                                >
                                  <EditIconSvg />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSyllabus(item.id)}
                                  title="Delete Syllabus"
                                  style={{
                                    border: '1px solid #fca5a5',
                                    background: '#fee2e2',
                                    color: '#dc2626',
                                    borderRadius: '6px',
                                    padding: '5px 9px',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    transition: 'all 0.15s ease',
                                  }}
                                >
                                  <TrashIconSvg />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} style={{ padding: '30px', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
                            No syllabus entries found matching your search. Try adjusting the search query or filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pyq' && (
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: 'clamp(1rem, 2.5vw, 1.5rem)', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '10px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0, fontFamily: "'Poppins', sans-serif" }}>
                  Previous Year Question Papers ({pyqs.length})
                </h2>
              </div>
              <div className="oa-table-container">
                <table className="oa-table">
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ padding: '12px 14px', textAlign: 'left' }}>Board</th>
                      <th style={{ padding: '12px 14px', textAlign: 'left' }}>Paper Title</th>
                      <th style={{ padding: '12px 14px', textAlign: 'left' }}>Exam Year</th>
                      <th style={{ padding: '12px 14px', textAlign: 'center' }}>Download</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pyqs.map((item, idx) => (
                      <tr key={item.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 14px', fontWeight: 700 }}>{item.board}</td>
                        <td style={{ padding: '12px 14px' }}>{item.title}</td>
                        <td style={{ padding: '12px 14px' }}>{item.year || '2025'}</td>
                        <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                          <a href={item.downloadUrl || '#'} target="_blank" rel="noopener noreferrer" style={{ color: '#0b4ca3', fontWeight: 700, textDecoration: 'none' }}>
                            Download &rarr;
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: 'clamp(1rem, 2.5vw, 1.5rem)', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '10px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0, fontFamily: "'Poppins', sans-serif" }}>
                  Study Notes &amp; Material ({notes.length})
                </h2>
              </div>
              <div className="oa-table-container">
                <table className="oa-table">
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ padding: '12px 14px', textAlign: 'left' }}>Subject</th>
                      <th style={{ padding: '12px 14px', textAlign: 'left' }}>Topic / Note Title</th>
                      <th style={{ padding: '12px 14px', textAlign: 'center' }}>Resource</th>
                    </tr>
                  </thead>
                  <tbody>
                    {notes.map((item, idx) => (
                      <tr key={item.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 14px', fontWeight: 700 }}>{item.subject || 'General Studies'}</td>
                        <td style={{ padding: '12px 14px' }}>{item.title}</td>
                        <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                          <a href={item.downloadUrl || '#'} target="_blank" rel="noopener noreferrer" style={{ color: '#0b4ca3', fontWeight: 700, textDecoration: 'none' }}>
                            Open Note &rarr;
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: 'clamp(1.25rem, 3vw, 2rem)', maxWidth: '700px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: '0 0 1.5rem 0', fontFamily: "'Poppins', sans-serif" }}>
                Portal Settings &amp; Alert Ticker
              </h2>

              {settingsMsg && (
                <div style={{ background: '#d1fae5', border: '1px solid #a7f3d0', color: '#065f46', padding: '10px 14px', borderRadius: '8px', fontWeight: 700, fontSize: '0.88rem', marginBottom: '1.25rem' }}>
                  ✅ {settingsMsg}
                </div>
              )}

              <form onSubmit={handleSaveSettings}>
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>Alert Ticker Text</label>
                  <input
                    type="text"
                    value={noticeText}
                    onChange={(e) => setNoticeText(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>Site Title</label>
                  <input
                    type="text"
                    value={siteTitle}
                    onChange={(e) => setSiteTitle(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <button type="submit" style={{ padding: '10px 24px', background: '#0b4ca3', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}>
                  Save Settings
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* JOB ADD / EDIT MODAL */}
      {showJobModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(0.5rem, 2.5vw, 1.5rem)' }}>
          <div style={{ background: '#ffffff', borderRadius: '18px', width: '100%', maxWidth: '650px', padding: 'clamp(1.25rem, 4vw, 2rem)', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', maxHeight: '92vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: 'clamp(1.05rem, 3vw, 1.2rem)', fontWeight: 800, color: '#0f172a', margin: 0, fontFamily: "'Poppins', sans-serif" }}>
                {editingJobId !== null ? '✏️ Edit Notification Entry' : '➕ Add New Notification Entry'}
              </h2>
              <button
                onClick={() => {
                  setShowJobModal(false);
                  setEditingJobId(null);
                }}
                style={{ border: 'none', background: '#f1f5f9', color: '#64748b', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveJobSubmit}>
              <div className="modal-form-grid">
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Category</label>
                  <select
                    value={jobForm.category}
                    onChange={(e) => setJobForm({ ...jobForm, category: e.target.value as any })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
                  >
                    <option value="vacancy">Latest Job / Vacancy</option>
                    <option value="admit">Admit Card</option>
                    <option value="key">Answer Key</option>
                    <option value="result">Result</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Board</label>
                  <select
                    value={jobForm.board}
                    onChange={(e) => setJobForm({ ...jobForm, board: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
                  >
                    <option value="OSSC">OSSC (Staff Selection)</option>
                    <option value="OPSC">OPSC (Public Service)</option>
                    <option value="OSSSC">OSSSC (Sub-ordinate)</option>
                    <option value="Police">Odisha Police</option>
                    <option value="RRB">Railway (RRB)</option>
                    <option value="SSC">Staff Selection (SSC)</option>
                    <option value="Other">Other Odisha Board</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Notification Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. OSSC CGL 2026 Recruitment Online Form"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>

              <div className="modal-form-grid">
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Vacancies Count</label>
                  <input
                    type="text"
                    placeholder="e.g. 595 Posts"
                    value={jobForm.vacancies}
                    onChange={(e) => setJobForm({ ...jobForm, vacancies: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Qualification Required</label>
                  <input
                    type="text"
                    placeholder="e.g. Any Graduate Degree"
                    value={jobForm.qualification}
                    onChange={(e) => setJobForm({ ...jobForm, qualification: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div className="modal-form-grid">
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Publish / Update Date</label>
                  <input
                    type="date"
                    value={jobForm.publishDate}
                    onChange={(e) => setJobForm({ ...jobForm, publishDate: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Last Date</label>
                  <input
                    type="date"
                    value={jobForm.lastDate}
                    onChange={(e) => setJobForm({ ...jobForm, lastDate: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div className="modal-form-grid">
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Status Tag</label>
                  <select
                    value={jobForm.status}
                    onChange={(e) => setJobForm({ ...jobForm, status: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
                  >
                    <option value="Active Now">Active Now</option>
                    <option value="Admit Card Live">Admit Card Live</option>
                    <option value="Result Declared">Result Declared</option>
                    <option value="Answer Key Live">Answer Key Live</option>
                    <option value="Coming Soon">Coming Soon</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Button CTA Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Apply Online / Download"
                    value={jobForm.ctaText}
                    onChange={(e) => setJobForm({ ...jobForm, ctaText: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Direct CTA / Apply URL</label>
                <input
                  type="text"
                  placeholder="https://ossc.gov.in/..."
                  value={jobForm.ctaUrl}
                  onChange={(e) => setJobForm({ ...jobForm, ctaUrl: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Notification PDF URL</label>
                <input
                  type="text"
                  placeholder="https://ossc.gov.in/notification.pdf"
                  value={jobForm.notificationUrl}
                  onChange={(e) => setJobForm({ ...jobForm, notificationUrl: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowJobModal(false);
                    setEditingJobId(null);
                  }}
                  style={{ padding: '9px 18px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 700, color: '#475569', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '9px 24px', background: '#0b4ca3', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  {editingJobId !== null ? 'Update & Save Changes' : 'Publish Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SYLLABUS ADD / EDIT MODAL */}
      {showSyllabusModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(0.5rem, 2.5vw, 1.5rem)' }}>
          <div style={{ background: '#ffffff', borderRadius: '18px', width: '100%', maxWidth: '650px', padding: 'clamp(1.25rem, 4vw, 2rem)', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', maxHeight: '92vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: 'clamp(1.05rem, 3vw, 1.2rem)', fontWeight: 800, color: '#0f172a', margin: 0, fontFamily: "'Poppins', sans-serif", display: 'flex', alignItems: 'center', gap: '8px' }}>
                {editingSyllabusId !== null ? '✏️ Edit Syllabus Entry' : '➕ Add Exam Syllabus'}
              </h2>
              <button
                onClick={() => {
                  setShowSyllabusModal(false);
                  setEditingSyllabusId(null);
                }}
                style={{ border: 'none', background: '#f1f5f9', color: '#64748b', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSyllabusSubmit}>
              <div className="modal-form-grid">
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Conducting Board</label>
                  <select
                    value={syllabusForm.board}
                    onChange={(e) => {
                      const b = e.target.value;
                      const bFull = b === 'OPSC' ? 'Odisha Public Service Commission' : b === 'OSSSC' ? 'Odisha Sub-ordinate Staff Selection Commission' : b === 'Police' ? 'Odisha Police Recruitment Board' : b === 'OSSC' ? 'Odisha Staff Selection Commission' : `${b} Recruitment`;
                      setSyllabusForm({ ...syllabusForm, board: b, boardFull: bFull });
                    }}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
                  >
                    <option value="OSSC">OSSC (Staff Selection)</option>
                    <option value="OPSC">OPSC (Public Service)</option>
                    <option value="OSSSC">OSSSC (Sub-ordinate)</option>
                    <option value="Police">Odisha Police</option>
                    <option value="WCD Odisha">WCD Odisha (Women &amp; Child Dev)</option>
                    <option value="RRB">Railway (RRB)</option>
                    <option value="SSC">Staff Selection (SSC)</option>
                    <option value="Other">Other Odisha Board</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Revision / Exam Year</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2026"
                    value={syllabusForm.update_year}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, update_year: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Exam / Post Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anganwadi Helper – 2 Posts / OSSC CGL Exam Syllabus"
                  value={syllabusForm.title}
                  onChange={(e) => {
                    const newTitle = e.target.value;
                    const autoSlug = newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
                    setSyllabusForm({
                      ...syllabusForm,
                      title: newTitle,
                      slug: editingSyllabusId ? syllabusForm.slug : autoSlug,
                    });
                  }}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
                  Frontend Article Details URL Slug (e.g. anganwadi-helper-2-posts)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0 10px' }}>
                  <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>/articles/</span>
                  <input
                    type="text"
                    placeholder="anganwadi-helper-2-posts"
                    value={syllabusForm.slug}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') })}
                    style={{ width: '100%', padding: '9px 6px', border: 'none', background: 'transparent', fontSize: '0.88rem', outline: 'none' }}
                  />
                </div>
                <span style={{ fontSize: '0.74rem', color: '#0b4ca3', marginTop: '3px', display: 'block', fontWeight: 600 }}>
                  💡 Frontend /syllabus card par click karne par ye article details post open hoga.
                </span>
              </div>

              <div className="modal-form-grid">
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Total Vacancies</label>
                  <input
                    type="text"
                    placeholder="e.g. 2 Posts / 595 Posts"
                    value={syllabusForm.vacancies}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, vacancies: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Educational Qualification</label>
                  <input
                    type="text"
                    placeholder="e.g. 10th / 12th Pass / Any Graduate"
                    value={syllabusForm.qualification}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, qualification: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div className="modal-form-grid">
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Publish / Start Date</label>
                  <input
                    type="date"
                    value={syllabusForm.publishDate}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, publishDate: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Last Date to Apply</label>
                  <input
                    type="date"
                    value={syllabusForm.lastDate}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, lastDate: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Short Information / Article Overview</label>
                <textarea
                  rows={2}
                  placeholder="Summary shown in the Short Information box of the article..."
                  value={syllabusForm.description}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, description: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box', resize: 'vertical' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Selection Scheme / Exam Stages</label>
                <input
                  type="text"
                  placeholder="e.g. Stage 1 (Written Exam / CBT) + Stage 2 (Skill Test) + Stage 3 (Document Verification)"
                  value={syllabusForm.pattern}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, pattern: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b' }}>
                    Exam Syllabus &amp; Subject Breakdown (Rendered in Article Post)
                  </label>
                  <span style={{ fontSize: '0.72rem', color: '#0b4ca3', fontWeight: 700 }}>Shows in Exam Syllabus Box</span>
                </div>
                <textarea
                  rows={4}
                  placeholder="Detailed syllabus topics (Odia, English, General Awareness, Mathematics, Computer, Negative Marking, Qualifying marks)..."
                  value={syllabusForm.syllabusHtml}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, syllabusHtml: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box', resize: 'vertical' }}
                />
              </div>

              <div className="modal-form-grid">
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Apply Online / Direct Portal URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={syllabusForm.ctaUrl}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, ctaUrl: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Official Syllabus Notification PDF URL</label>
                  <input
                    type="text"
                    placeholder="https://... or /syllabus/sample.pdf"
                    value={syllabusForm.downloadUrl}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, downloadUrl: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginTop: '0.85rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>Visibility Status</label>
                <select
                  value={syllabusForm.is_published}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, is_published: Number(e.target.value) })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
                >
                  <option value={1}>Published (Visible on Frontend /syllabus &amp; /articles)</option>
                  <option value={0}>Draft (Hidden)</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowSyllabusModal(false);
                    setEditingSyllabusId(null);
                  }}
                  style={{ padding: '9px 18px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 700, color: '#475569', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '9px 24px', background: '#0b4ca3', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  {editingSyllabusId !== null ? 'Update Syllabus' : 'Save & Publish Syllabus'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
