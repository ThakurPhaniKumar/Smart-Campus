import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AuthenticatedRequest } from '../types/index.js';
import { supabaseAdmin } from '../services/supabase.service.js';

const router = Router();

// Fallback in-memory list seeded with EduAssign Pro lecture notes
let localLectureNotes = [
  {
    id: '1',
    course_key: 'QC',
    course_code: 'CS-701',
    unit: 'Unit 1: Foundations',
    title: 'Lec 01–04: State Vectors, Superposition & Bloch Sphere Geometry',
    lecture_date: '28-10-2026',
    faculty_name: 'Dr. A. Vishwanath',
    file_name: 'QC_Unit1_BlochSphere_Slides.pdf',
    file_size: '4.2 MB PDF',
    summary: '• Dirac notation (bra-ket), state normalization condition |alpha|^2 + |beta|^2 = 1.\n• Mapping single-qubit pure states onto the S^2 Bloch sphere using polar coordinates theta and phi.\n• Single-qubit rotations: Pauli matrices X, Y, Z and Hadamard H basis transformation.\n• Reading: Nielsen & Chuang, Chapters 1.2–1.4.',
    file_url: null,
    storage_path: null,
    created_at: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
    id: '2',
    course_key: 'QC',
    course_code: 'CS-701',
    unit: 'Unit 2: Core Architectures',
    title: 'Lec 05–08: Entanglement, CNOT Gates & Bell Basis States',
    lecture_date: '04-11-2026',
    faculty_name: 'Dr. A. Vishwanath',
    file_name: 'QC_Lec05_BellStates_Qiskit.ipynb',
    file_size: '1.8 MB Jupyter Notebook',
    summary: '• Tensor products of Hilbert spaces for multi-qubit systems.\n• Creating Bell states |Phi+>, |Phi->, |Psi+>, |Psi-> using H and CNOT.\n• Verification of quantum non-locality and violation of Bell inequalities.\n• Includes code snippets for Qiskit AerSimulator statevector visualization.',
    file_url: null,
    storage_path: null,
    created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: '3',
    course_key: 'AVR',
    course_code: 'CS-702',
    unit: 'Unit 1: Foundations',
    title: 'Lec 01–03: Geometric 3D Rigging & Homogeneous Coordinates',
    lecture_date: '26-10-2026',
    faculty_name: 'Prof. S. Madhavi',
    file_name: 'AVR_Unit1_3D_Transforms.pdf',
    file_size: '5.1 MB PDF',
    summary: '• 4x4 Homogeneous transformation matrices for Translation, Rotation (Euler vs. Quaternions) and Scaling.\n• Perspective vs. Orthographic projection pipelines in Unity OpenXR.\n• View matrix and Model-View-Projection (MVP) vertex transformations.\n• Avoiding Gimbal lock using Unit Quaternions.',
    file_url: null,
    storage_path: null,
    created_at: new Date(Date.now() - 12 * 86400000).toISOString(),
  },
  {
    id: '4',
    course_key: 'AVR',
    course_code: 'CS-702',
    unit: 'Unit 2: Core Architectures',
    title: 'Lec 04–07: Spatial Audio Physics & Markerless SLAM Tracking',
    lecture_date: '02-11-2026',
    faculty_name: 'Prof. S. Madhavi',
    file_name: 'AVR_Lec04_SpatialAudio_Unity.pptx',
    file_size: '8.4 MB PowerPoint',
    summary: '• Head-Related Transfer Function (HRTF) filtering for 3D positional sound binaural cues.\n• Interaural Time Difference (ITD) and Interaural Level Difference (ILD).\n• Visual-Inertial Odometry (VIO) and feature extraction with ORB descriptors.\n• Demo Unity package provided in lab repository.',
    file_url: null,
    storage_path: null,
    created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
  },
  {
    id: '5',
    course_key: 'RL',
    course_code: 'CS-703',
    unit: 'Unit 1: Foundations',
    title: 'Lec 01–04: Markov Decision Processes & Bellman Optimality',
    lecture_date: '27-10-2026',
    faculty_name: 'Dr. R. Karthik',
    file_name: 'RL_Unit1_MDP_Bellman.pdf',
    file_size: '3.6 MB PDF',
    summary: '• Formal definition of MDP: (S, A, P, R, gamma).\n• State-value function V(s) and Action-value function Q(s, a).\n• Bellman Expectation Equations vs. Bellman Optimality Equations.\n• Value Iteration and Policy Iteration algorithm pseudocode with convergence proofs.',
    file_url: null,
    storage_path: null,
    created_at: new Date(Date.now() - 11 * 86400000).toISOString(),
  },
  {
    id: '6',
    course_key: 'RL',
    course_code: 'CS-703',
    unit: 'Unit 2: Core Architectures',
    title: 'Lec 05–08: Q-Learning, Exploration Strategies & DQN Stability',
    lecture_date: '03-11-2026',
    faculty_name: 'Dr. R. Karthik',
    file_name: 'RL_Lec05_DQN_DeepDive.pdf',
    file_size: '6.2 MB PDF',
    summary: '• Off-policy Temporal Difference learning: Q-Learning update rule.\n• Epsilon-greedy vs. Softmax action selection for Exploration vs. Exploitation.\n• Deadly Triad in Deep RL: Function Approximation + Bootstrapping + Off-Policy.\n• Mitigating non-stationary targets with Experience Replay Buffer and Fixed Target Network.',
    file_url: null,
    storage_path: null,
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: '7',
    course_key: 'DCO',
    course_code: 'CS-704',
    unit: 'Unit 1: Foundations',
    title: 'Lec 01–03: Data Center Tier Architecture & PUE Thermodynamics',
    lecture_date: '25-10-2026',
    faculty_name: 'Prof. K. Srinivas',
    file_name: 'DCO_Unit1_TierStandards_PUE.pdf',
    file_size: '4.8 MB PDF',
    summary: '• Uptime Institute Tier I to Tier IV redundancy standards (99.671% to 99.995% availability).\n• Power Usage Effectiveness (PUE) formula: Total Facility Energy / IT Equipment Energy.\n• Hot-aisle and Cold-aisle containment strategies.\n• Liquid immersion cooling vs. Direct-to-Chip chilled water systems.',
    file_url: null,
    storage_path: null,
    created_at: new Date(Date.now() - 13 * 86400000).toISOString(),
  },
  {
    id: '8',
    course_key: 'DCO',
    course_code: 'CS-704',
    unit: 'Unit 2: Core Architectures',
    title: 'Lec 04–06: Spine-Leaf Fabric Networks & BGP ECMP Routing',
    lecture_date: '01-11-2026',
    faculty_name: 'Prof. K. Srinivas',
    file_name: 'DCO_Lec04_SpineLeaf_Fabric.pdf',
    file_size: '5.9 MB PDF',
    summary: '• Clos network architecture: eliminating traditional spanning tree protocol (STP) bottlenecks.\n• Equal-Cost Multi-Path (ECMP) packet routing over leaf and spine switches.\n• Overlay networks: VXLAN encapsulation and EVPN-BGP control plane.\n• High-throughput top-of-rack (ToR) switch configuration and redundancy.',
    file_url: null,
    storage_path: null,
    created_at: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
];

// GET /api/v1/lecture-notes
router.get('/', async (req, res) => {
  try {
    const { course, search } = req.query as { course?: string; search?: string };

    let items = [...localLectureNotes];

    try {
      const { data, error } = await supabaseAdmin
        .from('lecture_notes')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        items = data;
      }
    } catch {
      // Fallback to local items
    }

    if (course && course !== 'ALL') {
      items = items.filter((n) => n.course_key === course);
    }

    if (search && search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q) ||
          n.unit.toLowerCase().includes(q) ||
          n.faculty_name.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      data: items,
      count: items.length,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/v1/lecture-notes (Faculty & Admin only)
router.post('/', requireAuth, requireRole(['faculty', 'admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const {
      courseKey,
      courseCode,
      unit,
      title,
      lectureDate,
      facultyName,
      fileName,
      fileSize,
      summary,
      fileUrl,
      storagePath,
    } = req.body;

    if (!title || !unit || !courseKey) {
      return res.status(400).json({ success: false, error: 'Course, unit and title are required' });
    }

    const newNote = {
      id: String(Date.now()),
      course_key: courseKey,
      course_code: courseCode || (courseKey === 'QC' ? 'CS-701' : courseKey === 'AVR' ? 'CS-702' : courseKey === 'RL' ? 'CS-703' : 'CS-704'),
      unit,
      title,
      lecture_date: lectureDate || '08-11-2026',
      faculty_name: facultyName || (req.user?.full_name ?? 'Professor'),
      file_name: fileName || 'course_notes.pdf',
      file_size: fileSize || '3.5 MB Document',
      summary: summary || '',
      file_url: fileUrl || null,
      storage_path: storagePath || null,
      created_at: new Date().toISOString(),
    };

    try {
      const { data, error } = await supabaseAdmin.from('lecture_notes').insert(newNote).select().single();
      if (!error && data) {
        return res.status(201).json({ success: true, data });
      }
    } catch {}

    localLectureNotes.unshift(newNote);
    res.status(201).json({ success: true, data: newNote });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/v1/lecture-notes/:id (Faculty & Admin only)
router.delete('/:id', requireAuth, requireRole(['faculty', 'admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    localLectureNotes = localLectureNotes.filter((n) => n.id !== id);

    try {
      await supabaseAdmin.from('lecture_notes').delete().eq('id', id);
    } catch {}

    res.json({ success: true, message: 'Lecture note deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
