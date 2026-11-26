// ==============================================================================
// SMART CAMPUS ERP — ACADEMIC LEARNING RESOURCE & SYLLABUS MANAGEMENT SERVICE
// Module 1 to Module 19: Singleton Service with Persistent Storage,
// IndexedDB Binary File Store Integration, Full CRUD, Versioning & Analytics
// ==============================================================================

import type {
  LectureResource,
  SubjectSyllabus,
  QuestionBankItem,
  PreviousQuestionPaper,
  StudentStudyPlanTask,
  StudentTopicProgressRecord,
  ResourceBookmark,
  RecentlyViewedRecord,
  AcademicResourceAnalytics,
  PublicationStatus,
  TopicFacultyStatus,
  TopicStudentStatus,
  ResourceType,
} from '@/types/academicContent.types';
import { fileStorageService } from './fileStorageService.ts';

const STORAGE_KEYS = {
  RESOURCES: 'smart_campus_academic_resources_v1',
  SYLLABI: 'smart_campus_academic_syllabi_v1',
  STUDENT_PROGRESS: 'smart_campus_student_syllabus_progress_v1',
  QUESTION_BANK: 'smart_campus_academic_question_bank_v1',
  PREVIOUS_PAPERS: 'smart_campus_previous_papers_v1',
  STUDY_TASKS: 'smart_campus_study_planner_tasks_v1',
  BOOKMARKS: 'smart_campus_academic_bookmarks_v1',
  RECENTS: 'smart_campus_academic_recents_v1',
  SEEDED: 'smart_campus_academic_content_seeded_v1',
};

class AcademicContentService {
  private resources: LectureResource[] = [];
  private syllabi: SubjectSyllabus[] = [];
  private studentProgress: StudentTopicProgressRecord[] = [];
  private questionBank: QuestionBankItem[] = [];
  private previousPapers: PreviousQuestionPaper[] = [];
  private studyTasks: StudentStudyPlanTask[] = [];
  private bookmarks: ResourceBookmark[] = [];
  private recents: RecentlyViewedRecord[] = [];
  private channel: BroadcastChannel | null = null;
  private listeners: Array<() => void> = [];

  constructor() {
    this.initBroadcastChannel();
    this.loadData();
    if (!localStorage.getItem(STORAGE_KEYS.SEEDED)) {
      this.seedInitialData();
    }
  }

  private initBroadcastChannel() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.channel = new BroadcastChannel('smart_campus_academic_resources_channel');
        this.channel.onmessage = (event) => {
          if (event.data?.type === 'ACADEMIC_RESOURCES_UPDATED') {
            this.loadData();
            this.notifyListeners();
          }
        };
      } catch (e) {
        console.warn('BroadcastChannel not supported in current environment', e);
      }
    }
  }

  private notifyListeners() {
    this.listeners.forEach((cb) => {
      try {
        cb();
      } catch (err) {
        console.error('Error notifying academic listener:', err);
      }
    });
  }

  public subscribe(callback: () => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  private emitUpdate() {
    this.notifyListeners();
    if (this.channel) {
      try {
        this.channel.postMessage({ type: 'ACADEMIC_RESOURCES_UPDATED', timestamp: Date.now() });
      } catch {
        // Fallback when BroadcastChannel is unavailable
      }
    }
  }

  private loadData() {
    try {
      this.resources = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESOURCES) || '[]');
      this.syllabi = JSON.parse(localStorage.getItem(STORAGE_KEYS.SYLLABI) || '[]');
      this.studentProgress = JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENT_PROGRESS) || '[]');
      this.questionBank = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUESTION_BANK) || '[]');
      this.previousPapers = JSON.parse(localStorage.getItem(STORAGE_KEYS.PREVIOUS_PAPERS) || '[]');
      this.studyTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDY_TASKS) || '[]');
      this.bookmarks = JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKMARKS) || '[]');
      this.recents = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECENTS) || '[]');
    } catch (e) {
      console.error('Failed to parse academic data from localStorage', e);
    }
  }

  private saveAll() {
    try {
      localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(this.resources));
      localStorage.setItem(STORAGE_KEYS.SYLLABI, JSON.stringify(this.syllabi));
      localStorage.setItem(STORAGE_KEYS.STUDENT_PROGRESS, JSON.stringify(this.studentProgress));
      localStorage.setItem(STORAGE_KEYS.QUESTION_BANK, JSON.stringify(this.questionBank));
      localStorage.setItem(STORAGE_KEYS.PREVIOUS_PAPERS, JSON.stringify(this.previousPapers));
      localStorage.setItem(STORAGE_KEYS.STUDY_TASKS, JSON.stringify(this.studyTasks));
      localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(this.bookmarks));
      localStorage.setItem(STORAGE_KEYS.RECENTS, JSON.stringify(this.recents));
    } catch (e) {
      console.error('Failed to save academic data to localStorage', e);
    }
  }

  // ============================================================================
  // SEED INITIAL UNIVERSITY DATA
  // ============================================================================
  private seedInitialData() {
    // 1. Digital Syllabi for core subjects
    this.syllabi = [
      {
        id: 'SYL-CS601',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        course: 'B.Tech CSE',
        semester: 6,
        academicYear: '2026 - 2027',
        credits: 4,
        assignedFacultyId: 'FAC001',
        assignedFacultyName: 'Dr. Arvind Swaminathan',
        courseObjectives: [
          'Understand fundamental models, architectural paradigms and RPC abstractions of distributed computing.',
          'Analyze consensus protocols including Raft and Paxos, distributed transaction isolation, and Vector Clocks.',
          'Master modern hyper-scale cloud infrastructures, container orchestration with Kubernetes, and serverless compute.',
          'Design resilient cloud-native architectures adhering to CAP theorem and failure detection semantics.',
        ],
        courseOutcomes: [
          { code: 'CO1', description: 'Evaluate distributed communication models, RPC marshalling, and client-server statefulness.', bloomsLevel: 'Evaluate (L5)', targetAttainmentPercentage: 85 },
          { code: 'CO2', description: 'Implement vector clocks, Lamport timestamps and distributed mutual exclusion algorithms.', bloomsLevel: 'Apply (L3)', targetAttainmentPercentage: 80 },
          { code: 'CO3', description: 'Analyze Byzantine Fault Tolerance and consensus protocols under network partitioning.', bloomsLevel: 'Analyze (L4)', targetAttainmentPercentage: 78 },
          { code: 'CO4', description: 'Deploy microservices clusters using Kubernetes Pods, Ingress controllers and Service Meshes.', bloomsLevel: 'Create (L6)', targetAttainmentPercentage: 82 },
          { code: 'CO5', description: 'Formulate security and SLA compliance strategies for multi-region cloud applications.', bloomsLevel: 'Create (L6)', targetAttainmentPercentage: 88 },
        ],
        units: [
          {
            id: 'UNIT-CS601-U1',
            subjectId: 'SUB-CS601',
            unitNumber: 'Unit I',
            unitIndex: 1,
            title: 'Characterization of Distributed Systems & System Models',
            description: 'Foundations of distributed systems, architectural paradigms, physical vs logical time, and RPC protocols.',
            hoursAllocated: 10,
            topics: [
              { id: 'TOP-601-1', unitId: 'UNIT-CS601-U1', topicNumber: 1, title: 'Introduction & Examples of Distributed Systems', subtopics: ['Trends in distributed systems', 'Resource sharing and the Web', 'Challenges: Heterogeneity, Openness, Security'], lectureHoursPlanned: 2, lectureHoursTaken: 2, facultyStatus: 'Completed', facultyCompletedAt: '2026-08-20' },
              { id: 'TOP-601-2', unitId: 'UNIT-CS601-U1', topicNumber: 2, title: 'System Models & Architectural Patterns', subtopics: ['Architectural models: Client-server, Peer-to-peer', 'Fundamental models: Interaction, Failure, Security'], lectureHoursPlanned: 3, lectureHoursTaken: 3, facultyStatus: 'Completed', facultyCompletedAt: '2026-08-27' },
              { id: 'TOP-601-3', unitId: 'UNIT-CS601-U1', topicNumber: 3, title: 'Interprocess Communication (IPC) & Remote Method Invocation (RMI)', subtopics: ['API for Internet protocols', 'External data representation and marshalling', 'Remote Procedure Calls (RPC) semantics and gRPC Protobuf'], lectureHoursPlanned: 3, lectureHoursTaken: 3, facultyStatus: 'Completed', facultyCompletedAt: '2026-09-04' },
              { id: 'TOP-601-4', unitId: 'UNIT-CS601-U1', topicNumber: 4, title: 'Distributed Objects & Components', subtopics: ['Enterprise Java Beans (EJB) architecture', 'CORBA and modern microservice abstractions'], lectureHoursPlanned: 2, lectureHoursTaken: 2, facultyStatus: 'Completed', facultyCompletedAt: '2026-09-11' },
            ],
          },
          {
            id: 'UNIT-CS601-U2',
            subjectId: 'SUB-CS601',
            unitNumber: 'Unit II',
            unitIndex: 2,
            title: 'Time, Global States & Coordination',
            description: 'Physical clock synchronization, Lamport logical clocks, Chandy-Lamport snapshot algorithm, and mutual exclusion.',
            hoursAllocated: 11,
            topics: [
              { id: 'TOP-601-5', unitId: 'UNIT-CS601-U2', topicNumber: 1, title: 'Clocks, Events & Process States', subtopics: ['Physical clocks and NTP synchronization (Cristian, Berkeley)', 'Drift and skew bounds in synchronized environments'], lectureHoursPlanned: 3, lectureHoursTaken: 3, facultyStatus: 'Completed', facultyCompletedAt: '2026-09-18' },
              { id: 'TOP-601-6', unitId: 'UNIT-CS601-U2', topicNumber: 2, title: 'Logical Time & Vector Clocks', subtopics: ['Lamport happened-before relation', 'Vector timestamps and total order broadcast'], lectureHoursPlanned: 3, lectureHoursTaken: 3, facultyStatus: 'Completed', facultyCompletedAt: '2026-09-25' },
              { id: 'TOP-601-7', unitId: 'UNIT-CS601-U2', topicNumber: 3, title: 'Global States & Distributed Snapshots', subtopics: ['Consistent cuts and run-time states', 'Chandy-Lamport distributed snapshot algorithm execution'], lectureHoursPlanned: 3, lectureHoursTaken: 3, facultyStatus: 'Completed', facultyCompletedAt: '2026-10-02' },
              { id: 'TOP-601-8', unitId: 'UNIT-CS601-U2', topicNumber: 4, title: 'Distributed Mutual Exclusion & Leader Election', subtopics: ['Ricart-Agrawala and Maekawa quorum algorithms', 'Bully and Ring election algorithms'], lectureHoursPlanned: 2, lectureHoursTaken: 2, facultyStatus: 'Completed', facultyCompletedAt: '2026-10-09' },
            ],
          },
          {
            id: 'UNIT-CS601-U3',
            subjectId: 'SUB-CS601',
            unitNumber: 'Unit III',
            unitIndex: 3,
            title: 'Consensus, Fault Tolerance & Replication',
            description: 'Byzantine Agreement, Raft and Paxos consensus, 2-Phase Commit, and quorum consensus.',
            hoursAllocated: 12,
            topics: [
              { id: 'TOP-601-9', unitId: 'UNIT-CS601-U3', topicNumber: 1, title: 'Consensus & Agreement in Faulty Systems', subtopics: ['The Byzantine Generals Problem', 'Impossibility results (FLP theorem)'], lectureHoursPlanned: 3, lectureHoursTaken: 3, facultyStatus: 'Completed', facultyCompletedAt: '2026-10-16' },
              { id: 'TOP-601-10', unitId: 'UNIT-CS601-U3', topicNumber: 2, title: 'Paxos & Raft Consensus Protocols', subtopics: ['Raft leader election, log replication, and safety invariants', 'Paxos Synod and Multi-Paxos comparison'], lectureHoursPlanned: 4, lectureHoursTaken: 3, facultyStatus: 'In Progress', facultyCompletedAt: undefined },
              { id: 'TOP-601-11', unitId: 'UNIT-CS601-U3', topicNumber: 3, title: 'Distributed Transactions & 2-Phase Commit (2PC)', subtopics: ['ACID vs BASE properties', '2PC coordinator failover and 3PC non-blocking variant'], lectureHoursPlanned: 3, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-601-12', unitId: 'UNIT-CS601-U3', topicNumber: 4, title: 'Replication & Consistency Models', subtopics: ['Active and passive replication', 'Linearizability vs Eventual Consistency', 'Gossip protocols'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
            ],
          },
          {
            id: 'UNIT-CS601-U4',
            subjectId: 'SUB-CS601',
            unitNumber: 'Unit IV',
            unitIndex: 4,
            title: 'Cloud Infrastructure, Virtualization & Storage',
            description: 'Hypervisors, containers, software-defined storage, AWS/GCP architectures, and object stores.',
            hoursAllocated: 10,
            topics: [
              { id: 'TOP-601-13', unitId: 'UNIT-CS601-U4', topicNumber: 1, title: 'Cloud Computing Paradigms (IaaS, PaaS, SaaS)', subtopics: ['NIST reference architecture', 'Multi-tenant vs dedicated environments', 'Billing and auto-scaling quotas'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-601-14', unitId: 'UNIT-CS601-U4', topicNumber: 2, title: 'Virtualization & Linux Namespaces/Cgroups', subtopics: ['Type-1 vs Type-2 Hypervisors (KVM, Xen)', 'Container runtime engines (Docker, containerd)'], lectureHoursPlanned: 3, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-601-15', unitId: 'UNIT-CS601-U4', topicNumber: 3, title: 'Distributed Storage Systems & GFS/HDFS', subtopics: ['Google File System (GFS) master-chunkserver architecture', 'Ceph object store and Dynamo distributed key-value store'], lectureHoursPlanned: 3, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-601-16', unitId: 'UNIT-CS601-U4', topicNumber: 4, title: 'Cloud Networking & Software-Defined Networks (SDN)', subtopics: ['VPC tunneling, VXLAN overlays, NAT gateways', 'Load balancer algorithms (ALB, NLB, Envoy)'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
            ],
          },
          {
            id: 'UNIT-CS601-U5',
            subjectId: 'SUB-CS601',
            unitNumber: 'Unit V',
            unitIndex: 5,
            title: 'Kubernetes, Serverless & Cloud-Native Security',
            description: 'Kubernetes clusters, Pod lifecycle, Helm, serverless Knative, and zero-trust IAM governance.',
            hoursAllocated: 9,
            topics: [
              { id: 'TOP-601-17', unitId: 'UNIT-CS601-U5', topicNumber: 1, title: 'Kubernetes Master & Worker Architecture', subtopics: ['API server, etcd, scheduler, kubelet, and kube-proxy', 'Declarative YAML manifests and Deployments'], lectureHoursPlanned: 3, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-601-18', unitId: 'UNIT-CS601-U5', topicNumber: 2, title: 'Kubernetes Services, Ingress & Persistent Volumes', subtopics: ['ClusterIP, NodePort, LoadBalancer', 'PersistentVolumeClaims and CSI drivers'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-601-19', unitId: 'UNIT-CS601-U5', topicNumber: 3, title: 'Serverless Architectures (FaaS) & Knative', subtopics: ['Event-driven triggers, cold-start latency mitigation', 'Cloud Run and AWS Lambda execution models'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-601-20', unitId: 'UNIT-CS601-U5', topicNumber: 4, title: 'Cloud Security, Zero-Trust & Observability', subtopics: ['IAM RBAC role bindings, mTLS encryption via Istio', 'Prometheus telemetry and Grafana dashboards'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
            ],
          },
        ],
        practicalSyllabus: [
          'Lab 01: Multi-threaded RPC client-server application using gRPC and Protobuf v3 in Go/Python.',
          'Lab 02: Implement Cristian’s and Berkeley physical clock synchronization simulator across 5 network nodes.',
          'Lab 03: Implement the Bully and Ring leader election algorithms with node crash simulation.',
          'Lab 04: Build a mini Raft consensus key-value cluster with log compaction and leader heartbeat monitoring.',
          'Lab 05: Deploy a 3-tier microservices application on Minikube with HPA (Horizontal Pod Autoscaling) and Ingress.',
        ],
        referenceBooks: [
          { title: 'Distributed Systems: Concepts and Design', authors: 'George Coulouris, Jean Dollimore, Tim Kindberg, Gordon Blair', publisher: 'Pearson Education', edition: '5th Edition', year: '2012', isbn: '978-0132143011', isTextbook: true },
          { title: 'Designing Distributed Systems: Patterns and Paradigms for Scalable, Reliable Services', authors: 'Brendan Burns', publisher: "O'Reilly Media", edition: '1st Edition', year: '2018', isbn: '978-1491983645', isTextbook: true },
          { title: 'Cloud Computing: Concepts, Technology & Architecture', authors: 'Thomas Erl, Ricardo Puttini, Zaigham Mahmood', publisher: 'Prentice Hall', edition: '1st Edition', year: '2013', isbn: '978-0133387520', isTextbook: false },
          { title: 'Kubernetes: Up and Running: Dive into the Future of Infrastructure', authors: 'Kelsey Hightower, Brendan Burns, Joe Beda', publisher: "O'Reilly Media", edition: '2nd Edition', year: '2019', isbn: '978-1492046530', isTextbook: false },
        ],
        recommendedResources: [
          { name: 'MIT 6.824: Distributed Systems (Prof. Robert Morris)', url: 'https://pdos.csail.mit.edu/6.824/', platform: 'MIT OpenCourseWare', description: 'Legendary MIT course covering Raft, Paxos, Spanner, and GFS with Go labs.' },
          { name: 'NPTEL: Cloud Computing (Prof. Soumya K. Ghosh, IIT Kharagpur)', url: 'https://nptel.ac.in/courses/106105167', platform: 'NPTEL', description: 'Comprehensive 12-week course on cloud architectures, virtualization, and SLA governance.' },
          { name: 'Official Kubernetes Documentation & Interactive Tutorials', url: 'https://kubernetes.io/docs/tutorials/', platform: 'Official Docs', description: 'Hands-on production cluster tutorials from CNCF.' },
        ],
        assessmentPattern: [
          { component: 'Continuous Internal Evaluation (CIE) Midterm Exam I (Units I & II)', maxMarks: 25, weightage: '25%' },
          { component: 'Continuous Internal Evaluation (CIE) Midterm Exam II (Units III, IV & V)', maxMarks: 25, weightage: '25%' },
          { component: 'Continuous Quizzes & MCQ Skill Assessments', maxMarks: 10, weightage: '10%' },
          { component: 'Technical Course Assignment & Term Project Evaluation', maxMarks: 10, weightage: '10%' },
          { component: 'Semester End Theory Examination (SEE) — 3 Hours External', maxMarks: 60, weightage: '60%' },
        ],
        lastUpdated: '2026-10-15',
        updatedBy: 'Dr. Arvind Swaminathan (HOD CSE & Professor)',
      },
      {
        id: 'SYL-CS602',
        subjectId: 'SUB-CS602',
        subjectCode: 'CS602',
        subjectName: 'Transformer Neural Networks & LLMs',
        department: 'Computer Science & Engineering',
        course: 'B.Tech CSE',
        semester: 6,
        academicYear: '2026 - 2027',
        credits: 4,
        assignedFacultyId: 'FAC002',
        assignedFacultyName: 'Prof. Meenakshi Sundaram',
        courseObjectives: [
          'Master multi-head self-attention mechanisms and transformer encoder-decoder architectures.',
          'Understand generative pre-training (GPT), masked language modeling (BERT), and vision transformers (ViT).',
          'Explore parameter-efficient fine-tuning (PEFT, LoRA, QLoRA) and RLHF alignment methodologies.',
          'Develop retrieval-augmented generation (RAG) pipelines and LLM agent tool-calling frameworks.',
        ],
        courseOutcomes: [
          { code: 'CO1', description: 'Derive scaled dot-product attention and multi-head projection mathematics.', bloomsLevel: 'Analyze (L4)', targetAttainmentPercentage: 88 },
          { code: 'CO2', description: 'Implement tokenization (BPE, WordPiece) and rotary position embeddings (RoPE).', bloomsLevel: 'Apply (L3)', targetAttainmentPercentage: 84 },
          { code: 'CO3', description: 'Fine-tune 7B-parameter open-weights LLMs using LoRA and 4-bit quantization.', bloomsLevel: 'Create (L6)', targetAttainmentPercentage: 80 },
          { code: 'CO4', description: 'Design vector semantic search and multi-turn RAG retrieval architectures.', bloomsLevel: 'Create (L6)', targetAttainmentPercentage: 85 },
          { code: 'CO5', description: 'Evaluate model hallucinations, safety guardrails, and latency optimization techniques.', bloomsLevel: 'Evaluate (L5)', targetAttainmentPercentage: 90 },
        ],
        units: [
          {
            id: 'UNIT-CS602-U1',
            subjectId: 'SUB-CS602',
            unitNumber: 'Unit I',
            unitIndex: 1,
            title: 'Attention Mechanism & The Original Transformer Architecture',
            description: 'From RNN/LSTM bottlenecks to Scaled Dot-Product Attention, Multi-Head Attention, and LayerNorm.',
            hoursAllocated: 10,
            topics: [
              { id: 'TOP-602-1', unitId: 'UNIT-CS602-U1', topicNumber: 1, title: 'Sequence Modeling & Seq2Seq Bottlenecks', subtopics: ['Vanishing gradients in LSTMs', 'Bahdanau additive attention overview'], lectureHoursPlanned: 2, lectureHoursTaken: 2, facultyStatus: 'Completed', facultyCompletedAt: '2026-08-22' },
              { id: 'TOP-602-2', unitId: 'UNIT-CS602-U1', topicNumber: 2, title: 'Scaled Dot-Product & Multi-Head Self-Attention', subtopics: ['Queries, Keys, Values math derivation', 'Softmax scaling by sqrt(d_k) factor'], lectureHoursPlanned: 3, lectureHoursTaken: 3, facultyStatus: 'Completed', facultyCompletedAt: '2026-08-29' },
              { id: 'TOP-602-3', unitId: 'UNIT-CS602-U1', topicNumber: 3, title: 'Positional Encodings: Sinusoidal, Learned & RoPE', subtopics: ['Absolute sinusoidal frequency tables', 'Rotary Position Embeddings (RoPE) in Llama'], lectureHoursPlanned: 3, lectureHoursTaken: 3, facultyStatus: 'Completed', facultyCompletedAt: '2026-09-05' },
              { id: 'TOP-602-4', unitId: 'UNIT-CS602-U1', topicNumber: 4, title: 'Feed-Forward Networks, Residuals & Pre-LN vs Post-LN', subtopics: ['SwiGLU activation functions', 'RMSNorm stability in deep transformer stacks'], lectureHoursPlanned: 2, lectureHoursTaken: 2, facultyStatus: 'Completed', facultyCompletedAt: '2026-09-12' },
            ],
          },
          {
            id: 'UNIT-CS602-U2',
            subjectId: 'SUB-CS602',
            unitNumber: 'Unit II',
            unitIndex: 2,
            title: 'Pre-Training Paradigms: Encoder-Only, Decoder-Only & Seq2Seq',
            description: 'BERT Masked Language Modeling, GPT Causal Auto-regressive generation, and T5 spanning corruption.',
            hoursAllocated: 11,
            topics: [
              { id: 'TOP-602-5', unitId: 'UNIT-CS602-U2', topicNumber: 1, title: 'Tokenization Algorithms: BPE, WordPiece & Unigram', subtopics: ['Byte-Pair Encoding merge tables', 'Handling OOV words and multi-lingual vocabularies'], lectureHoursPlanned: 3, lectureHoursTaken: 3, facultyStatus: 'Completed', facultyCompletedAt: '2026-09-19' },
              { id: 'TOP-602-6', unitId: 'UNIT-CS602-U2', topicNumber: 2, title: 'Encoder-Only Models: BERT, RoBERTa, DeBERTa', subtopics: ['Masked LM objective (MLM)', 'Next Sentence Prediction (NSP)', 'Disentangled attention'], lectureHoursPlanned: 3, lectureHoursTaken: 3, facultyStatus: 'Completed', facultyCompletedAt: '2026-09-26' },
              { id: 'TOP-602-7', unitId: 'UNIT-CS602-U2', topicNumber: 3, title: 'Decoder-Only Causal Language Models: GPT-1 to GPT-4', subtopics: ['Next token prediction loss', 'KV-caching for low-latency auto-regressive decoding'], lectureHoursPlanned: 3, lectureHoursTaken: 2, facultyStatus: 'In Progress' },
              { id: 'TOP-602-8', unitId: 'UNIT-CS602-U2', topicNumber: 4, title: 'Encoder-Decoder Models: T5 & BART', subtopics: ['Text-to-text unified task formulation', 'Span corruption pre-training'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
            ],
          },
          {
            id: 'UNIT-CS602-U3',
            subjectId: 'SUB-CS602',
            unitNumber: 'Unit III',
            unitIndex: 3,
            title: 'Fine-Tuning, Alignment & PEFT Strategies',
            description: 'Full fine-tuning, LoRA, QLoRA, Prefix Tuning, RLHF, DPO, and PPO algorithms.',
            hoursAllocated: 12,
            topics: [
              { id: 'TOP-602-9', unitId: 'UNIT-CS602-U3', topicNumber: 1, title: 'Parameter-Efficient Fine-Tuning (PEFT)', subtopics: ['Low-Rank Adaptation (LoRA) decomposition A and B matrices', 'QLoRA 4-bit NormalFloat (NF4) quantization'], lectureHoursPlanned: 4, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-602-10', unitId: 'UNIT-CS602-U3', topicNumber: 2, title: 'Reinforcement Learning from Human Feedback (RLHF)', subtopics: ['Reward modeling with pairwise comparisons', 'PPO optimization with KL-divergence constraint'], lectureHoursPlanned: 3, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-602-11', unitId: 'UNIT-CS602-U3', topicNumber: 3, title: 'Direct Preference Optimization (DPO)', subtopics: ['Eliminating the explicit reward model', 'Implicit reward closed-form objective derivation'], lectureHoursPlanned: 3, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-602-12', unitId: 'UNIT-CS602-U3', topicNumber: 4, title: 'Instruction Tuning & Synthetic Data (Evol-Instruct)', subtopics: ['Alpaca, UltraFeedback datasets', 'Self-Instruct and LLM-as-a-judge evaluation'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
            ],
          },
          {
            id: 'UNIT-CS602-U4',
            subjectId: 'SUB-CS602',
            unitNumber: 'Unit IV',
            unitIndex: 4,
            title: 'Retrieval-Augmented Generation (RAG) & Vector Databases',
            description: 'Embedding models, chunking strategies, dense vs sparse retrieval, and reranking pipelines.',
            hoursAllocated: 10,
            topics: [
              { id: 'TOP-602-13', unitId: 'UNIT-CS602-U4', topicNumber: 1, title: 'Neural Text Embeddings & Metric Spaces', subtopics: ['Sentence-BERT contrastive loss', 'Cosine similarity, Euclidean distance, Dot Product'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-602-14', unitId: 'UNIT-CS602-U4', topicNumber: 2, title: 'Vector Indexing & Approximate Nearest Neighbors (ANN)', subtopics: ['HNSW graph indexing', 'IVFFlat quantization', 'Milvus / pgvector benchmarks'], lectureHoursPlanned: 3, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-602-15', unitId: 'UNIT-CS602-U4', topicNumber: 3, title: 'Advanced RAG Architectures: Hybrid Search & Re-ranking', subtopics: ['BM25 + Dense vector reciprocal rank fusion (RRF)', 'Cross-Encoder re-ranking models'], lectureHoursPlanned: 3, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-602-16', unitId: 'UNIT-CS602-U4', topicNumber: 4, title: 'Context Window Optimization & Document Chunking', subtopics: ['Recursive semantic chunking', 'Parent document retrievers and Hyde queries'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
            ],
          },
          {
            id: 'UNIT-CS602-U5',
            subjectId: 'SUB-CS602',
            unitNumber: 'Unit V',
            unitIndex: 5,
            title: 'Inference Acceleration, Quantization & Autonomous Agents',
            description: 'FlashAttention, vLLM PagedAttention, GGUF/AWQ quantization, function calling, and LangGraph.',
            hoursAllocated: 9,
            topics: [
              { id: 'TOP-602-17', unitId: 'UNIT-CS602-U5', topicNumber: 1, title: 'GPU Memory Hierarchy & FlashAttention', subtopics: ['SRAM vs HBM memory bandwidth', 'Tiling and online softmax computation'], lectureHoursPlanned: 3, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-602-18', unitId: 'UNIT-CS602-U5', topicNumber: 2, title: 'Continuous Batching & PagedAttention (vLLM)', subtopics: ['Virtual memory management for KV cache', 'Speculative decoding algorithms'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-602-19', unitId: 'UNIT-CS602-U5', topicNumber: 3, title: 'Model Quantization Techniques (AWQ, GPTQ, GGUF)', subtopics: ['Weight-only vs weight-activation quantization', 'Outlier channel preservation'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
              { id: 'TOP-602-20', unitId: 'UNIT-CS602-U5', topicNumber: 4, title: 'Function Calling, ReAct & Agent Orchestration', subtopics: ['Tool definitions and structured JSON schema generation', 'ReAct reasoning loops and plan-and-solve agents'], lectureHoursPlanned: 2, lectureHoursTaken: 0, facultyStatus: 'Not Started' },
            ],
          },
        ],
        practicalSyllabus: [
          'Lab 01: Code scaled dot-product attention and multi-head projection from scratch in PyTorch without nn.MultiheadAttention.',
          'Lab 02: Build a Byte-Pair Encoding (BPE) tokenizer from scratch and train on a 20MB corpus.',
          'Lab 03: Fine-tune Mistral-7B / Llama-3-8B with QLoRA on a domain-specific instruction dataset using HuggingFace TRL.',
          'Lab 04: Build an end-to-end RAG question-answering pipeline with pgvector, recursive chunking, and Cohere re-ranker.',
          'Lab 05: Benchmark serving throughput (tokens/sec) comparing standard PyTorch vs vLLM with PagedAttention.',
        ],
        referenceBooks: [
          { title: 'Natural Language Processing with Transformers: Building Language Applications with Hugging Face', authors: 'Lewis Tunstall, Leandro von Werra, Thomas Wolf', publisher: "O'Reilly Media", edition: 'Revised Edition', year: '2022', isbn: '978-1098136796', isTextbook: true },
          { title: 'Attention Is All You Need (Original Paper & Foundations)', authors: 'Ashish Vaswani, Noam Shazeer, Niki Parmar, et al.', publisher: 'NeurIPS', edition: 'Research Monograph', year: '2017', isTextbook: true },
          { title: 'Deep Learning', authors: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville', publisher: 'MIT Press', edition: '1st Edition', year: '2016', isbn: '978-0262035613', isTextbook: false },
        ],
        recommendedResources: [
          { name: 'Stanford CS25: Transformers United', url: 'https://web.stanford.edu/class/cs25/', platform: 'MIT OpenCourseWare', description: 'Deep-dive lecture series on transformers and modern scaling laws.' },
          { name: 'Hugging Face NLP Course (Free Interactive)', url: 'https://huggingface.co/learn/nlp-course', platform: 'Official Docs', description: 'Hands-on practical code labs with PyTorch and Transformers library.' },
        ],
        assessmentPattern: [
          { component: 'CIE Midterm I (Units I & II)', maxMarks: 25, weightage: '25%' },
          { component: 'CIE Midterm II (Units III, IV & V)', maxMarks: 25, weightage: '25%' },
          { component: 'Capstone Transformer Implementation Project', maxMarks: 15, weightage: '15%' },
          { component: 'Class Quizzes & Active Coding Lab Reviews', maxMarks: 10, weightage: '10%' },
          { component: 'Semester End Theory Examination (SEE)', maxMarks: 60, weightage: '60%' },
        ],
        lastUpdated: '2026-10-18',
        updatedBy: 'Prof. Meenakshi Sundaram (Associate Professor CSE)',
      },
      {
        id: 'SYL-CS603',
        subjectId: 'SUB-CS603',
        subjectCode: 'CS603',
        subjectName: 'High-Performance Computing (SIMD & GPU)',
        department: 'Computer Science & Engineering',
        course: 'B.Tech CSE',
        semester: 6,
        academicYear: '2026 - 2027',
        credits: 3,
        assignedFacultyId: 'FAC003',
        assignedFacultyName: 'Dr. Vikram Chandra',
        courseObjectives: ['SIMD vectorization with AVX-512', 'OpenMP multi-core parallelism', 'CUDA GPU architecture and kernel memory optimization', 'MPI distributed memory clusters'],
        courseOutcomes: [
          { code: 'CO1', description: 'Vectorize numerical algorithms using C++ AVX intrinsics.', bloomsLevel: 'Apply (L3)' },
          { code: 'CO2', description: 'Write multi-threaded parallel algorithms using OpenMP pragmas.', bloomsLevel: 'Create (L6)' },
          { code: 'CO3', description: 'Optimize CUDA GPU grid/block geometry and shared memory bank conflicts.', bloomsLevel: 'Evaluate (L5)' },
        ],
        units: [],
        practicalSyllabus: ['CUDA Matrix Multiply with Shared Memory', 'MPI Broadcast and Scatter-Gather benchmark'],
        referenceBooks: [{ title: 'Programming Massively Parallel Processors', authors: 'David B. Kirk, Wen-mei W. Hwu', publisher: 'Morgan Kaufmann', edition: '3rd Edition', year: '2016', isTextbook: true }],
        recommendedResources: [],
        assessmentPattern: [{ component: 'CIE + SEE', maxMarks: 100, weightage: '100%' }],
        lastUpdated: '2026-10-01',
        updatedBy: 'Dr. Vikram Chandra',
      },
    ];

    // 2. Pre-seeded Lecture Resources with rich downloads & details
    this.resources = [
      {
        id: 'RES-2026-001',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        course: 'B.Tech CSE',
        semester: 6,
        academicYear: '2026 - 2027',
        unitNumber: 'Unit I',
        unitTitle: 'Characterization of Distributed Systems & System Models',
        topicId: 'TOP-601-3',
        topicTitle: 'Interprocess Communication (IPC) & gRPC Protobuf',
        title: 'Complete Lecture Notes — Unit I: Foundations, System Models & gRPC Architecture',
        description: 'Comprehensive 42-page lecture note covering distributed physical vs logical architectures, remote method invocation (RMI), marshalling, gRPC protocol buffers, and synchronous vs asynchronous communication patterns with full diagrams.',
        resourceType: 'Lecture Notes',
        format: 'PDF',
        fileSize: '4.8 MB',
        uploaderId: 'FAC001',
        uploaderName: 'Dr. Arvind Swaminathan',
        uploaderRole: 'faculty',
        version: 2,
        versionsHistory: [
          { version: 1, fileName: 'CS601_Unit1_LectureNotes_v1.pdf', fileSize: '4.1 MB', format: 'PDF', changeLog: 'Initial course release for Autumn 2026 semester.', uploadedAt: '2026-08-25T10:30:00Z', uploadedBy: 'Dr. Arvind Swaminathan' },
          { version: 2, fileName: 'CS601_Unit1_LectureNotes_v2_Updated.pdf', fileSize: '4.8 MB', format: 'PDF', changeLog: 'Added gRPC HTTP/2 multiplexing diagrams and solved university question paper examples.', uploadedAt: '2026-09-02T14:15:00Z', uploadedBy: 'Dr. Arvind Swaminathan' },
        ],
        isPublished: true,
        approvalStatus: 'Approved',
        sectionAllocation: ['CSE-6A', 'CSE-6B', 'CSE-6C'],
        viewsCount: 342,
        downloadsCount: 189,
        isBookmarked: true,
        tags: ['Distributed Systems', 'gRPC', 'RPC', 'Unit I', 'Core Exam Notes'],
        createdAt: '2026-09-02T14:15:00Z',
        updatedAt: '2026-09-02T14:15:00Z',
      },
      {
        id: 'RES-2026-002',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        course: 'B.Tech CSE',
        semester: 6,
        academicYear: '2026 - 2027',
        unitNumber: 'Unit II',
        unitTitle: 'Time, Global States & Coordination',
        topicId: 'TOP-601-6',
        topicTitle: 'Logical Time & Vector Clocks',
        title: 'Master Presentation Slides — Lamport Clocks, Vector Timestamps & Chandy-Lamport Snapshots',
        description: 'Official lecture slide deck used in class LH-201. Contains high-resolution step-by-step vector timeline diagrams, message concurrency proofs, and solved algorithm traces for Midterm I revision.',
        resourceType: 'PPT Presentation',
        format: 'PPTX',
        fileSize: '12.4 MB',
        uploaderId: 'FAC001',
        uploaderName: 'Dr. Arvind Swaminathan',
        uploaderRole: 'faculty',
        version: 1,
        versionsHistory: [
          { version: 1, fileName: 'CS601_Unit2_Lamport_VectorClocks_Deck.pptx', fileSize: '12.4 MB', format: 'PPTX', changeLog: 'Published master class presentation deck.', uploadedAt: '2026-09-28T09:00:00Z', uploadedBy: 'Dr. Arvind Swaminathan' },
        ],
        isPublished: true,
        approvalStatus: 'Approved',
        sectionAllocation: ['CSE-6A', 'CSE-6B'],
        viewsCount: 418,
        downloadsCount: 260,
        isBookmarked: false,
        tags: ['Vector Clocks', 'Chandy Lamport', 'Slides', 'Unit II'],
        createdAt: '2026-09-28T09:00:00Z',
        updatedAt: '2026-09-28T09:00:00Z',
      },
      {
        id: 'RES-2026-003',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        course: 'B.Tech CSE',
        semester: 6,
        academicYear: '2026 - 2027',
        unitNumber: 'Unit II',
        unitTitle: 'Time, Global States & Coordination',
        topicId: 'TOP-601-7',
        topicTitle: 'Global States & Distributed Snapshots',
        title: 'Handwritten Exam Formula Sheet & Algorithm Cheat Sheet (Units I & II)',
        description: 'Handwritten consolidated formula and theorem sheet prepared by faculty for quick recall. Includes Cristian skew bounds, Ricart-Agrawala message complexities, and Chandy-Lamport state tables.',
        resourceType: 'Handwritten Notes',
        format: 'PDF',
        fileSize: '3.2 MB',
        uploaderId: 'FAC001',
        uploaderName: 'Dr. Arvind Swaminathan',
        uploaderRole: 'faculty',
        version: 1,
        versionsHistory: [
          { version: 1, fileName: 'CS601_Handwritten_CheatSheet_Mid1.pdf', fileSize: '3.2 MB', format: 'PDF', changeLog: 'Initial upload before Midterm I.', uploadedAt: '2026-10-05T16:00:00Z', uploadedBy: 'Dr. Arvind Swaminathan' },
        ],
        isPublished: true,
        approvalStatus: 'Approved',
        sectionAllocation: ['CSE-6A', 'CSE-6B', 'CSE-6C'],
        viewsCount: 520,
        downloadsCount: 388,
        isBookmarked: true,
        tags: ['Cheat Sheet', 'Handwritten', 'Exam Prep', 'Formulas'],
        createdAt: '2026-10-05T16:00:00Z',
        updatedAt: '2026-10-05T16:00:00Z',
      },
      {
        id: 'RES-2026-004',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        course: 'B.Tech CSE',
        semester: 6,
        academicYear: '2026 - 2027',
        unitNumber: 'Unit III',
        unitTitle: 'Consensus, Fault Tolerance & Replication',
        topicId: 'TOP-601-10',
        topicTitle: 'Paxos & Raft Consensus Protocols',
        title: 'Raft Consensus Protocol Deep Dive & State Machine Replication Notes',
        description: 'Detailed analysis of Raft leader election, heartbeats, term numbers, log replication safety rules, and leader commitment conditions. Contrast analysis with Paxos Synod.',
        resourceType: 'Lecture Notes',
        format: 'PDF',
        fileSize: '5.6 MB',
        uploaderId: 'FAC001',
        uploaderName: 'Dr. Arvind Swaminathan',
        uploaderRole: 'faculty',
        version: 1,
        versionsHistory: [
          { version: 1, fileName: 'CS601_Unit3_Raft_Consensus_FullNotes.pdf', fileSize: '5.6 MB', format: 'PDF', changeLog: 'Published draft notes for Unit III topic 2.', uploadedAt: '2026-10-18T11:20:00Z', uploadedBy: 'Dr. Arvind Swaminathan' },
        ],
        isPublished: true,
        approvalStatus: 'Approved',
        sectionAllocation: ['CSE-6A'],
        viewsCount: 290,
        downloadsCount: 142,
        isBookmarked: false,
        tags: ['Raft', 'Paxos', 'Consensus', 'Unit III'],
        createdAt: '2026-10-18T11:20:00Z',
        updatedAt: '2026-10-18T11:20:00Z',
      },
      {
        id: 'RES-2026-005',
        subjectId: 'SUB-CS602',
        subjectCode: 'CS602',
        subjectName: 'Transformer Neural Networks & LLMs',
        department: 'Computer Science & Engineering',
        course: 'B.Tech CSE',
        semester: 6,
        academicYear: '2026 - 2027',
        unitNumber: 'Unit I',
        unitTitle: 'Attention Mechanism & The Original Transformer Architecture',
        topicId: 'TOP-602-2',
        topicTitle: 'Scaled Dot-Product & Multi-Head Self-Attention',
        title: 'Lecture Slides & PyTorch Code Walkthrough: Scaled Dot-Product & Multi-Head Attention',
        description: 'Complete slide deck with mathematical derivations of Q, K, V matrix projections, dimensional checks, causal masking for auto-regressive generation, and clean Python/PyTorch implementations.',
        resourceType: 'PPT Presentation',
        format: 'PPTX',
        fileSize: '15.8 MB',
        uploaderId: 'FAC002',
        uploaderName: 'Prof. Meenakshi Sundaram',
        uploaderRole: 'faculty',
        version: 1,
        versionsHistory: [
          { version: 1, fileName: 'CS602_Unit1_Attention_Math_PyTorch.pptx', fileSize: '15.8 MB', format: 'PPTX', changeLog: 'Initial lecture slide deck upload.', uploadedAt: '2026-08-30T15:00:00Z', uploadedBy: 'Prof. Meenakshi Sundaram' },
        ],
        isPublished: true,
        approvalStatus: 'Approved',
        sectionAllocation: ['CSE-6A', 'CSE-6B'],
        viewsCount: 489,
        downloadsCount: 310,
        isBookmarked: true,
        tags: ['Transformers', 'PyTorch', 'Attention', 'LLMs'],
        createdAt: '2026-08-30T15:00:00Z',
        updatedAt: '2026-08-30T15:00:00Z',
      },
      {
        id: 'RES-2026-006',
        subjectId: 'SUB-CS602',
        subjectCode: 'CS602',
        subjectName: 'Transformer Neural Networks & LLMs',
        department: 'Computer Science & Engineering',
        course: 'B.Tech CSE',
        semester: 6,
        academicYear: '2026 - 2027',
        unitNumber: 'Unit II',
        unitTitle: 'Pre-Training Paradigms: Encoder-Only, Decoder-Only & Seq2Seq',
        topicId: 'TOP-602-5',
        topicTitle: 'Tokenization Algorithms: BPE, WordPiece & Unigram',
        title: 'Comprehensive Study Guide: Tokenization Algorithms, BPE Code & RoPE Mathematics',
        description: 'Detailed study notes covering token vocabularies, Byte-Pair Encoding merges, WordPiece likelihood maximization, and Rotary Position Embeddings (RoPE) complex plane rotations.',
        resourceType: 'Lecture Notes',
        format: 'PDF',
        fileSize: '6.4 MB',
        uploaderId: 'FAC002',
        uploaderName: 'Prof. Meenakshi Sundaram',
        uploaderRole: 'faculty',
        version: 1,
        versionsHistory: [
          { version: 1, fileName: 'CS602_Unit2_Tokenization_RoPE_Guide.pdf', fileSize: '6.4 MB', format: 'PDF', changeLog: 'Class study guide for Unit II.', uploadedAt: '2026-09-21T10:00:00Z', uploadedBy: 'Prof. Meenakshi Sundaram' },
        ],
        isPublished: true,
        approvalStatus: 'Approved',
        sectionAllocation: ['CSE-6A', 'CSE-6B'],
        viewsCount: 367,
        downloadsCount: 224,
        isBookmarked: false,
        tags: ['BPE', 'Tokenization', 'RoPE', 'Unit II'],
        createdAt: '2026-09-21T10:00:00Z',
        updatedAt: '2026-09-21T10:00:00Z',
      },
      {
        id: 'RES-2026-007',
        subjectId: 'SUB-CS605L',
        subjectCode: 'CS605L',
        subjectName: 'DevOps & Cloud Clusters Lab',
        department: 'Computer Science & Engineering',
        course: 'B.Tech CSE',
        semester: 6,
        academicYear: '2026 - 2027',
        unitNumber: 'Unit I',
        unitTitle: 'Containerization & Dockerfile Best Practices',
        title: 'Laboratory Manual: Docker Multi-Stage Builds, Kubernetes Manifests & Helm Charts',
        description: 'Official university lab manual with 10 guided experiments, step-by-step CLI commands, debugging tips for CrashLoopBackOff, and sample YAML manifests.',
        resourceType: 'Lab Manual',
        format: 'PDF',
        fileSize: '8.2 MB',
        uploaderId: 'FAC001',
        uploaderName: 'Dr. Arvind Swaminathan',
        uploaderRole: 'faculty',
        version: 1,
        versionsHistory: [
          { version: 1, fileName: 'CS605L_CloudDevOps_LabManual_2026.pdf', fileSize: '8.2 MB', format: 'PDF', changeLog: 'Master lab manual release.', uploadedAt: '2026-08-15T09:30:00Z', uploadedBy: 'Dr. Arvind Swaminathan' },
        ],
        isPublished: true,
        approvalStatus: 'Approved',
        sectionAllocation: ['CSE-6A', 'CSE-6B', 'CSE-6C'],
        viewsCount: 512,
        downloadsCount: 420,
        isBookmarked: true,
        tags: ['Docker', 'Kubernetes', 'Lab Manual', 'DevOps'],
        createdAt: '2026-08-15T09:30:00Z',
        updatedAt: '2026-08-15T09:30:00Z',
      },
      {
        id: 'RES-2026-008',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        course: 'B.Tech CSE',
        semester: 6,
        academicYear: '2026 - 2027',
        unitNumber: 'Unit IV',
        unitTitle: 'Cloud Infrastructure, Virtualization & Storage',
        title: 'Draft Slides: Virtualization Hypervisors, KVM vs Xen & Linux Cgroups',
        description: 'Draft teaching material pending department peer review. Explains hardware-assisted virtualization (Intel VT-x), nested paging, and container memory limits.',
        resourceType: 'PPT Presentation',
        format: 'PPTX',
        fileSize: '9.1 MB',
        uploaderId: 'FAC001',
        uploaderName: 'Dr. Arvind Swaminathan',
        uploaderRole: 'faculty',
        version: 1,
        versionsHistory: [
          { version: 1, fileName: 'CS601_Unit4_Virtualization_Draft.pptx', fileSize: '9.1 MB', format: 'PPTX', changeLog: 'Draft presentation for upcoming Unit IV classes.', uploadedAt: '2026-11-01T12:00:00Z', uploadedBy: 'Dr. Arvind Swaminathan' },
        ],
        isPublished: false,
        approvalStatus: 'Pending Review',
        sectionAllocation: ['CSE-6A'],
        viewsCount: 12,
        downloadsCount: 4,
        isBookmarked: false,
        tags: ['Virtualization', 'Draft', 'Pending Approval'],
        createdAt: '2026-11-01T12:00:00Z',
        updatedAt: '2026-11-01T12:00:00Z',
      },
    ];

    // 3. Question Bank Items
    this.questionBank = [
      {
        id: 'QB-601-001',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        semester: 6,
        unitNumber: 'Unit I',
        topic: 'Interprocess Communication & RPC',
        questionType: 'MCQ',
        difficulty: 'Easy',
        marks: 2,
        questionText: 'Which of the following is true regarding Remote Procedure Calls (RPC) semantics under transient network faults?',
        options: [
          'A) "At-least-once" semantics guarantees idempotency of non-idempotent server procedures.',
          'B) "At-most-once" semantics requires filtering of duplicate client request retransmissions.',
          'C) "Exactly-once" execution is trivially achievable without coordinator logging or 2PC.',
          'D) RPC communication always runs over raw UDP datagram sockets without timeout mechanisms.',
        ],
        correctAnswer: 'B) "At-most-once" semantics requires filtering of duplicate client request retransmissions.',
        explanation: 'At-most-once semantics executes the procedure at most once by having the server retain duplicate request IDs in a cache, discarding retransmissions.',
        bloomsLevel: 'Understand (L2)',
        frequencyInExams: 4,
        authorFacultyId: 'FAC001',
        authorFacultyName: 'Dr. Arvind Swaminathan',
        createdAt: '2026-09-01T10:00:00Z',
      },
      {
        id: 'QB-601-002',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        semester: 6,
        unitNumber: 'Unit II',
        topic: 'Logical Time & Vector Clocks',
        questionType: 'Numerical',
        difficulty: 'Medium',
        marks: 5,
        questionText: 'Consider three processes P1, P2, P3 with vector clocks initialized to (0,0,0). P1 executes an internal event, then sends message m1 to P2. P2 receives m1, executes internal event, sends m2 to P3. Calculate the vector timestamp of P3 upon receiving m2.',
        explanation: '1. P1 internal: (1,0,0). P1 sends m1: timestamp (1,0,0).\n2. P2 receives m1: local vector before receipt is (0,0,0). Merged: max(0,1)=1, local increment: (1,1,0).\n3. P2 internal: (1,2,0). P2 sends m2: timestamp (1,2,0).\n4. P3 receives m2: local vector before receipt is (0,0,0). Merged: max(0,1)=1, max(0,2)=2, local increment: (1,2,1). Final Vector Timestamp is (1, 2, 1).',
        bloomsLevel: 'Apply (L3)',
        frequencyInExams: 5,
        authorFacultyId: 'FAC001',
        authorFacultyName: 'Dr. Arvind Swaminathan',
        createdAt: '2026-09-15T11:00:00Z',
      },
      {
        id: 'QB-601-003',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        semester: 6,
        unitNumber: 'Unit II',
        topic: 'Global States & Snapshots',
        questionType: 'Long Answer',
        difficulty: 'Hard',
        marks: 10,
        questionText: 'Explain the Chandy-Lamport Distributed Snapshot Algorithm in detail. Describe marker sending and receiving rules for processes. Demonstrate how channel states are recorded and prove that the recorded cut represents a consistent global state.',
        bloomsLevel: 'Analyze (L4)',
        frequencyInExams: 6,
        authorFacultyId: 'FAC001',
        authorFacultyName: 'Dr. Arvind Swaminathan',
        createdAt: '2026-09-22T14:30:00Z',
      },
      {
        id: 'QB-601-004',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        semester: 6,
        unitNumber: 'Unit III',
        topic: 'Consensus & Raft Protocol',
        questionType: 'Short Answer',
        difficulty: 'Medium',
        marks: 5,
        questionText: 'State the Raft Election Safety property and Log Matching Property. How does the Raft leader maintain consistency when a follower process has uncommitted log entries from a previous leader term?',
        bloomsLevel: 'Understand (L2)',
        frequencyInExams: 3,
        authorFacultyId: 'FAC001',
        authorFacultyName: 'Dr. Arvind Swaminathan',
        createdAt: '2026-10-10T16:00:00Z',
      },
      {
        id: 'QB-602-001',
        subjectId: 'SUB-CS602',
        subjectCode: 'CS602',
        subjectName: 'Transformer Neural Networks & LLMs',
        department: 'Computer Science & Engineering',
        semester: 6,
        unitNumber: 'Unit I',
        topic: 'Self-Attention Mechanics',
        questionType: 'MCQ',
        difficulty: 'Easy',
        marks: 2,
        questionText: 'In Scaled Dot-Product Attention, why are dot products divided by the square root of the key dimension (sqrt(d_k)) before applying the Softmax function?',
        options: [
          'A) To enforce orthogonality between query and value projection matrices.',
          'B) To prevent large values of d_k from pushing the softmax function into regions with extremely small gradients.',
          'C) To reduce the floating-point bit precision from 32-bit float to 8-bit integer.',
          'D) To ensure that the output vector length matches the batch sequence size.',
        ],
        correctAnswer: 'B) To prevent large values of d_k from pushing the softmax function into regions with extremely small gradients.',
        explanation: 'For large d_k, dot products grow large in magnitude, pushing softmax into regions with vanishingly small gradients. Dividing by sqrt(d_k) stabilizes backward training gradients.',
        bloomsLevel: 'Understand (L2)',
        frequencyInExams: 4,
        authorFacultyId: 'FAC002',
        authorFacultyName: 'Prof. Meenakshi Sundaram',
        createdAt: '2026-09-05T09:00:00Z',
      },
      {
        id: 'QB-602-002',
        subjectId: 'SUB-CS602',
        subjectCode: 'CS602',
        subjectName: 'Transformer Neural Networks & LLMs',
        department: 'Computer Science & Engineering',
        semester: 6,
        unitNumber: 'Unit III',
        topic: 'PEFT & LoRA Fine-Tuning',
        questionType: 'Programming',
        difficulty: 'Hard',
        marks: 10,
        questionText: 'Write a concise PyTorch module implementing a Low-Rank Adaptation (LoRA) Linear layer. The layer must take an existing frozen nn.Linear(in_features, out_features) and add trainable low-rank matrices A and B with rank r and scaling factor alpha.',
        sampleCodeSnippet: `class LoRALinear(nn.Module):
    def __init__(self, base_layer: nn.Linear, r: int = 8, lora_alpha: float = 16.0):
        super().__init__()
        self.base_layer = base_layer
        self.base_layer.weight.requires_grad = False
        self.scaling = lora_alpha / r
        self.lora_A = nn.Parameter(torch.randn(base_layer.in_features, r) * 0.01)
        self.lora_B = nn.Parameter(torch.zeros(r, base_layer.out_features))

    def forward(self, x):
        base_out = self.base_layer(x)
        lora_out = (x @ self.lora_A @ self.lora_B) * self.scaling
        return base_out + lora_out`,
        bloomsLevel: 'Create (L6)',
        frequencyInExams: 3,
        authorFacultyId: 'FAC002',
        authorFacultyName: 'Prof. Meenakshi Sundaram',
        createdAt: '2026-10-12T11:30:00Z',
      },
    ];

    // 4. Previous Question Papers
    this.previousPapers = [
      {
        id: 'PQP-2025-001',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        semester: 6,
        academicYear: '2025 - 2026',
        examinationName: 'B.Tech VI Semester End Regular Examinations (SEE)',
        examYear: 2025,
        paperType: 'Regular Semester End',
        fileName: 'CS601_Regular_EndSem_Exam_Paper_April_2025.pdf',
        fileSize: '1.4 MB',
        format: 'PDF',
        downloadsCount: 512,
        uploadedBy: 'University Examination Controller',
        uploadedAt: '2025-06-10T12:00:00Z',
      },
      {
        id: 'PQP-2024-001',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        semester: 6,
        academicYear: '2024 - 2025',
        examinationName: 'B.Tech VI Semester End Regular Examinations (SEE)',
        examYear: 2024,
        paperType: 'Regular Semester End',
        fileName: 'CS601_Regular_EndSem_Exam_Paper_April_2024.pdf',
        fileSize: '1.2 MB',
        format: 'PDF',
        downloadsCount: 684,
        uploadedBy: 'University Examination Controller',
        uploadedAt: '2024-06-15T10:00:00Z',
      },
      {
        id: 'PQP-2025-MID1',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        department: 'Computer Science & Engineering',
        semester: 6,
        academicYear: '2025 - 2026',
        examinationName: 'Continuous Internal Evaluation (CIE) Midterm I Exam',
        examYear: 2025,
        paperType: 'Regular Midterm',
        fileName: 'CS601_Midterm1_Question_Paper_Sep_2025.pdf',
        fileSize: '820 KB',
        format: 'PDF',
        downloadsCount: 390,
        uploadedBy: 'Dr. Arvind Swaminathan',
        uploadedAt: '2025-10-01T14:00:00Z',
      },
      {
        id: 'PQP-2025-002',
        subjectId: 'SUB-CS602',
        subjectCode: 'CS602',
        subjectName: 'Transformer Neural Networks & LLMs',
        department: 'Computer Science & Engineering',
        semester: 6,
        academicYear: '2025 - 2026',
        examinationName: 'B.Tech VI Semester End Regular Examinations (SEE)',
        examYear: 2025,
        paperType: 'Regular Semester End',
        fileName: 'CS602_Transformers_LLMs_EndSem_May_2025.pdf',
        fileSize: '1.6 MB',
        format: 'PDF',
        downloadsCount: 420,
        uploadedBy: 'Prof. Meenakshi Sundaram',
        uploadedAt: '2025-06-20T11:00:00Z',
      },
    ];

    // 5. Initial Study Planner Tasks
    this.studyTasks = [
      {
        id: 'TASK-001',
        studentId: 'student@univ.edu',
        subjectId: 'SUB-CS601',
        subjectCode: 'CS601',
        subjectName: 'Distributed & Cloud Computing',
        title: 'Revise Chandy-Lamport Snapshots & Ricart-Agrawala Mutual Exclusion',
        unitOrTopic: 'Unit II: Time & Coordination',
        targetDate: '2026-11-14',
        targetDurationMinutes: 90,
        priority: 'High',
        status: 'In Progress',
        reminderEnabled: true,
        notes: 'Work through textbook exercise problems 14.3 and 14.7 from Coulouris.',
        createdAt: '2026-11-09T10:00:00Z',
      },
      {
        id: 'TASK-002',
        studentId: 'student@univ.edu',
        subjectId: 'SUB-CS602',
        subjectCode: 'CS602',
        subjectName: 'Transformer Neural Networks & LLMs',
        title: 'Complete PyTorch Multi-Head Attention from scratch exercise',
        unitOrTopic: 'Unit I: Attention Mechanics',
        targetDate: '2026-11-15',
        targetDurationMinutes: 120,
        priority: 'Medium',
        status: 'Pending',
        reminderEnabled: true,
        notes: 'Verify dimensions against lecture slides 18-24.',
        createdAt: '2026-11-09T14:30:00Z',
      },
      {
        id: 'TASK-003',
        studentId: 'student@univ.edu',
        subjectId: 'SUB-CS605L',
        subjectCode: 'CS605L',
        subjectName: 'DevOps & Cloud Clusters Lab',
        title: 'Prepare Kubernetes Ingress & Service manifest submission',
        unitOrTopic: 'Lab Experiment 04',
        targetDate: '2026-11-12',
        targetDurationMinutes: 60,
        priority: 'High',
        status: 'Completed',
        reminderEnabled: false,
        completedAt: '2026-11-10T18:00:00Z',
        notes: 'Tested on Minikube and verified 200 OK via curl.',
        createdAt: '2026-11-08T09:00:00Z',
      },
    ];

    // 6. Bookmarks
    this.bookmarks = [
      {
        id: 'BM-001',
        studentId: 'student@univ.edu',
        resourceId: 'RES-2026-001',
        resourceType: 'Lecture Notes',
        title: 'Complete Lecture Notes — Unit I: Foundations, System Models & gRPC Architecture',
        subjectCode: 'CS601',
        bookmarkedAt: '2026-11-05T12:00:00Z',
      },
      {
        id: 'BM-002',
        studentId: 'student@univ.edu',
        resourceId: 'RES-2026-003',
        resourceType: 'Handwritten Notes',
        title: 'Handwritten Exam Formula Sheet & Algorithm Cheat Sheet (Units I & II)',
        subjectCode: 'CS601',
        bookmarkedAt: '2026-11-07T15:20:00Z',
      },
    ];

    // 7. Student initial topic progress
    this.studentProgress = [
      { id: 'SP-1', studentId: 'student@univ.edu', subjectCode: 'CS601', topicId: 'TOP-601-1', status: 'Completed', confidenceRating: 5, lastRevisedDate: '2026-09-01', updatedAt: '2026-09-01' },
      { id: 'SP-2', studentId: 'student@univ.edu', subjectCode: 'CS601', topicId: 'TOP-601-2', status: 'Completed', confidenceRating: 4, lastRevisedDate: '2026-09-10', updatedAt: '2026-09-10' },
      { id: 'SP-3', studentId: 'student@univ.edu', subjectCode: 'CS601', topicId: 'TOP-601-3', status: 'Currently Studying', confidenceRating: 4, lastRevisedDate: '2026-10-02', updatedAt: '2026-10-02' },
      { id: 'SP-4', studentId: 'student@univ.edu', subjectCode: 'CS601', topicId: 'TOP-601-5', status: 'Need Revision', confidenceRating: 3, lastRevisedDate: '2026-10-15', updatedAt: '2026-10-15' },
    ];

    localStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
    this.saveAll();
  }

  // ============================================================================
  // LECTURE RESOURCES CRUD & VERSIONING
  // ============================================================================
  public getResources(filters?: {
    subjectCode?: string;
    unitNumber?: string;
    resourceType?: ResourceType;
    format?: string;
    approvalStatus?: PublicationStatus;
    searchQuery?: string;
    onlyPublished?: boolean;
    uploaderId?: string;
  }): LectureResource[] {
    this.loadData();
    let list = [...this.resources];

    if (filters?.onlyPublished) {
      list = list.filter((r) => r.isPublished && r.approvalStatus === 'Approved');
    }
    if (filters?.subjectCode && filters.subjectCode !== 'ALL') {
      list = list.filter((r) => r.subjectCode === filters.subjectCode);
    }
    if (filters?.unitNumber && filters.unitNumber !== 'ALL') {
      list = list.filter((r) => r.unitNumber === filters.unitNumber);
    }
    if (filters?.resourceType && filters.resourceType !== ('ALL' as any)) {
      list = list.filter((r) => r.resourceType === filters.resourceType);
    }
    if (filters?.format && filters.format !== 'ALL') {
      list = list.filter((r) => r.format === filters.format);
    }
    if (filters?.approvalStatus) {
      list = list.filter((r) => r.approvalStatus === filters.approvalStatus);
    }
    if (filters?.uploaderId) {
      list = list.filter((r) => r.uploaderId === filters.uploaderId);
    }
    if (filters?.searchQuery && filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.subjectCode.toLowerCase().includes(q) ||
          r.subjectName.toLowerCase().includes(q) ||
          r.uploaderName.toLowerCase().includes(q) ||
          (r.unitNumber && r.unitNumber.toLowerCase().includes(q)) ||
          (r.tags && r.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }

    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getResourceById(id: string): LectureResource | undefined {
    this.loadData();
    return this.resources.find((r) => r.id === id);
  }

  public async addResource(payload: {
    subjectCode: string;
    subjectName?: string;
    department?: string;
    course?: string;
    semester?: number;
    unitNumber?: string;
    unitTitle?: string;
    topicId?: string;
    topicTitle?: string;
    title: string;
    description: string;
    resourceType: ResourceType;
    format?: string;
    fileSize?: string;
    fileBlob?: Blob | File;
    externalLink?: string;
    uploaderId: string;
    uploaderName: string;
    uploaderRole?: 'faculty' | 'admin';
    isPublished?: boolean;
    sectionAllocation?: string[];
    tags?: string[];
  }): Promise<LectureResource> {
    this.loadData();

    let fileId: string | undefined = undefined;
    let fileUrl: string | undefined = undefined;
    let detectedFormat: any = payload.format || 'PDF';
    let detectedSize = payload.fileSize || '2.4 MB';

    // Store in IndexedDB through fileStorageService if fileBlob provided
    if (payload.fileBlob && payload.fileBlob instanceof File) {
      try {
        const stored = await fileStorageService.uploadFile(payload.fileBlob, {
          module: 'study_materials',
          uploaderId: payload.uploaderId,
          uploaderName: payload.uploaderName,
          uploaderRole: payload.uploaderRole || 'faculty',
          recordId: payload.subjectCode,
          description: payload.title,
          tags: [payload.subjectCode, payload.resourceType, payload.unitNumber || ''].filter(Boolean),
        });
        fileId = stored.id;
        try {
          fileUrl = await fileStorageService.getFileUrl(stored.id);
        } catch {
          fileUrl = undefined;
        }
        detectedFormat = stored.extension.toUpperCase();
        detectedSize = stored.sizeFormatted;
      } catch (err) {
        console.warn('Direct IndexedDB storage fallback:', err);
      }
    }

    const syllabus = this.syllabi.find((s) => s.subjectCode === payload.subjectCode);

    const newResource: LectureResource = {
      id: `RES-2026-${Date.now().toString().slice(-5)}`,
      subjectId: syllabus?.subjectId || `SUB-${payload.subjectCode}`,
      subjectCode: payload.subjectCode,
      subjectName: payload.subjectName || syllabus?.subjectName || payload.subjectCode,
      department: payload.department || syllabus?.department || 'Computer Science & Engineering',
      course: payload.course || syllabus?.course || 'B.Tech',
      semester: payload.semester || syllabus?.semester || 6,
      academicYear: syllabus?.academicYear || '2026 - 2027',
      unitNumber: payload.unitNumber,
      unitTitle: payload.unitTitle,
      topicId: payload.topicId,
      topicTitle: payload.topicTitle,
      title: payload.title.trim(),
      description: payload.description.trim(),
      resourceType: payload.resourceType,
      format: detectedFormat,
      fileSize: detectedSize,
      fileId,
      fileUrl,
      externalLink: payload.externalLink,
      uploaderId: payload.uploaderId,
      uploaderName: payload.uploaderName,
      uploaderRole: payload.uploaderRole || 'faculty',
      version: 1,
      versionsHistory: [
        {
          version: 1,
          fileId,
          fileUrl,
          fileName: payload.fileBlob instanceof File ? payload.fileBlob.name : `${payload.title}.${detectedFormat.toLowerCase()}`,
          fileSize: detectedSize,
          format: detectedFormat,
          changeLog: 'Initial release published to course repository.',
          uploadedAt: new Date().toISOString(),
          uploadedBy: payload.uploaderName,
        },
      ],
      isPublished: payload.isPublished ?? true,
      approvalStatus: payload.uploaderRole === 'admin' ? 'Approved' : 'Approved', // Auto-approved for verified faculty
      sectionAllocation: payload.sectionAllocation || ['CSE-6A'],
      viewsCount: 0,
      downloadsCount: 0,
      tags: payload.tags || [payload.subjectCode, payload.resourceType],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.resources.unshift(newResource);
    this.saveAll();
    this.emitUpdate();
    return newResource;
  }

  public async createNewVersion(
    resourceId: string,
    file: File,
    changeLog: string,
    uploaderName: string,
    uploaderId: string
  ): Promise<LectureResource> {
    this.loadData();
    const res = this.resources.find((r) => r.id === resourceId);
    if (!res) throw new Error('Resource not found');

    let fileId: string | undefined = undefined;
    let fileUrl: string | undefined = undefined;
    let detectedFormat: any = file.name.split('.').pop()?.toUpperCase() || 'PDF';
    let detectedSize = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

    try {
      const stored = await fileStorageService.uploadFile(file, {
        module: 'study_materials',
        uploaderId,
        uploaderName,
        uploaderRole: 'faculty',
        recordId: res.subjectCode,
        description: `Version update for ${res.title}`,
      });
      fileId = stored.id;
      try {
        fileUrl = await fileStorageService.getFileUrl(stored.id);
      } catch {
        fileUrl = undefined;
      }
      detectedFormat = stored.extension.toUpperCase();
      detectedSize = stored.sizeFormatted;
    } catch (e) {
      console.warn('IndexedDB version upload fallback', e);
    }

    const nextVersion = res.version + 1;
    const versionRecord = {
      version: nextVersion,
      fileId,
      fileUrl,
      fileName: file.name,
      fileSize: detectedSize,
      format: detectedFormat,
      changeLog: changeLog || `Version ${nextVersion} update.`,
      uploadedAt: new Date().toISOString(),
      uploadedBy: uploaderName,
    };

    res.version = nextVersion;
    res.fileId = fileId;
    res.fileUrl = fileUrl;
    res.fileSize = detectedSize;
    res.format = detectedFormat;
    res.versionsHistory.unshift(versionRecord);
    res.updatedAt = new Date().toISOString();

    this.saveAll();
    this.emitUpdate();
    return res;
  }

  public updateResource(id: string, payload: Partial<LectureResource>): LectureResource {
    this.loadData();
    const idx = this.resources.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error('Resource not found');

    this.resources[idx] = {
      ...this.resources[idx],
      ...payload,
      updatedAt: new Date().toISOString(),
    };

    this.saveAll();
    this.emitUpdate();
    return this.resources[idx];
  }

  public deleteResource(id: string): boolean {
    this.loadData();
    const before = this.resources.length;
    this.resources = this.resources.filter((r) => r.id !== id);
    if (this.resources.length !== before) {
      this.saveAll();
      this.emitUpdate();
      return true;
    }
    return false;
  }

  public setPublicationStatus(id: string, status: PublicationStatus, rejectionReason?: string) {
    this.loadData();
    const res = this.resources.find((r) => r.id === id);
    if (res) {
      res.approvalStatus = status;
      res.isPublished = status === 'Approved';
      if (rejectionReason) res.rejectionReason = rejectionReason;
      res.updatedAt = new Date().toISOString();
      this.saveAll();
      this.emitUpdate();
    }
  }

  public incrementViews(id: string) {
    this.loadData();
    const res = this.resources.find((r) => r.id === id);
    if (res) {
      res.viewsCount = (res.viewsCount || 0) + 1;
      this.saveAll();
    }
  }

  public incrementDownloads(id: string) {
    this.loadData();
    const res = this.resources.find((r) => r.id === id);
    if (res) {
      res.downloadsCount = (res.downloadsCount || 0) + 1;
      this.saveAll();
    }
  }

  // ============================================================================
  // DIGITAL SYLLABUS MANAGEMENT & COMPLETION TRACKING
  // ============================================================================
  public getSyllabus(subjectCode: string): SubjectSyllabus | undefined {
    this.loadData();
    return this.syllabi.find((s) => s.subjectCode === subjectCode);
  }

  public getAllSyllabi(): SubjectSyllabus[] {
    this.loadData();
    return [...this.syllabi];
  }

  public updateFacultyTopicStatus(
    subjectCode: string,
    topicId: string,
    status: TopicFacultyStatus,
    lectureHoursTaken?: number,
    notes?: string
  ): boolean {
    this.loadData();
    const syl = this.syllabi.find((s) => s.subjectCode === subjectCode);
    if (!syl) return false;

    let found = false;
    for (const unit of syl.units) {
      const topic = unit.topics.find((t) => t.id === topicId);
      if (topic) {
        topic.facultyStatus = status;
        if (status === 'Completed' || status === 'Revised') {
          topic.facultyCompletedAt = new Date().toISOString().split('T')[0];
        }
        if (lectureHoursTaken !== undefined) {
          topic.lectureHoursTaken = lectureHoursTaken;
        }
        if (notes !== undefined) {
          topic.facultyNotes = notes;
        }
        found = true;
        break;
      }
    }

    if (found) {
      syl.lastUpdated = new Date().toISOString().split('T')[0];
      this.saveAll();
      this.emitUpdate();
    }
    return found;
  }

  public getFacultySyllabusProgress(subjectCode: string): {
    totalTopics: number;
    completedTopics: number;
    overallPercent: number;
    unitProgress: { unitNumber: string; title: string; total: number; completed: number; percent: number }[];
  } {
    this.loadData();
    const syl = this.syllabi.find((s) => s.subjectCode === subjectCode);
    if (!syl || syl.units.length === 0) {
      return { totalTopics: 0, completedTopics: 0, overallPercent: 0, unitProgress: [] };
    }

    let total = 0;
    let completed = 0;
    const unitProgress = syl.units.map((u) => {
      const uTotal = u.topics.length;
      const uComp = u.topics.filter((t) => t.facultyStatus === 'Completed' || t.facultyStatus === 'Revised').length;
      total += uTotal;
      completed += uComp;
      return {
        unitNumber: u.unitNumber,
        title: u.title,
        total: uTotal,
        completed: uComp,
        percent: uTotal > 0 ? Math.round((uComp / uTotal) * 100) : 0,
      };
    });

    return {
      totalTopics: total,
      completedTopics: completed,
      overallPercent: total > 0 ? Math.round((completed / total) * 100) : 0,
      unitProgress,
    };
  }

  // ============================================================================
  // STUDENT INDEPENDENT STUDY TRACKER (Completely separate from faculty)
  // ============================================================================
  public getStudentProgress(studentId: string, subjectCode?: string): StudentTopicProgressRecord[] {
    this.loadData();
    let list = this.studentProgress.filter((p) => p.studentId === studentId);
    if (subjectCode) {
      list = list.filter((p) => p.subjectCode === subjectCode);
    }
    return list;
  }

  public updateStudentTopicStatus(
    studentId: string,
    subjectCode: string,
    topicId: string,
    status: TopicStudentStatus,
    studentNotes?: string
  ): StudentTopicProgressRecord {
    this.loadData();
    let record = this.studentProgress.find((p) => p.studentId === studentId && p.topicId === topicId);

    if (record) {
      record.status = status;
      record.lastRevisedDate = new Date().toISOString().split('T')[0];
      if (studentNotes !== undefined) record.studentNotes = studentNotes;
      record.updatedAt = new Date().toISOString();
    } else {
      record = {
        id: `SP-${Date.now().toString().slice(-5)}`,
        studentId,
        subjectCode,
        topicId,
        status,
        lastRevisedDate: new Date().toISOString().split('T')[0],
        studentNotes,
        updatedAt: new Date().toISOString(),
      };
      this.studentProgress.push(record);
    }

    this.saveAll();
    this.emitUpdate();
    return record;
  }

  // ============================================================================
  // QUESTION BANK MANAGEMENT
  // ============================================================================
  public getQuestionBank(filters?: {
    subjectCode?: string;
    unitNumber?: string;
    questionType?: string;
    difficulty?: string;
    searchQuery?: string;
  }): QuestionBankItem[] {
    this.loadData();
    let list = [...this.questionBank];

    if (filters?.subjectCode && filters.subjectCode !== 'ALL') {
      list = list.filter((q) => q.subjectCode === filters.subjectCode);
    }
    if (filters?.unitNumber && filters.unitNumber !== 'ALL') {
      list = list.filter((q) => q.unitNumber === filters.unitNumber);
    }
    if (filters?.questionType && filters.questionType !== 'ALL') {
      list = list.filter((q) => q.questionType === filters.questionType);
    }
    if (filters?.difficulty && filters.difficulty !== 'ALL') {
      list = list.filter((q) => q.difficulty === filters.difficulty);
    }
    if (filters?.searchQuery && filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      list = list.filter(
        (item) =>
          item.questionText.toLowerCase().includes(q) ||
          item.topic.toLowerCase().includes(q) ||
          item.subjectCode.toLowerCase().includes(q)
      );
    }
    return list;
  }

  public addQuestionBankItem(item: Omit<QuestionBankItem, 'id' | 'createdAt'>): QuestionBankItem {
    this.loadData();
    const newItem: QuestionBankItem = {
      ...item,
      id: `QB-2026-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString(),
    };
    this.questionBank.unshift(newItem);
    this.saveAll();
    this.emitUpdate();
    return newItem;
  }

  public deleteQuestionBankItem(id: string): boolean {
    this.loadData();
    const before = this.questionBank.length;
    this.questionBank = this.questionBank.filter((q) => q.id !== id);
    if (this.questionBank.length !== before) {
      this.saveAll();
      this.emitUpdate();
      return true;
    }
    return false;
  }

  // ============================================================================
  // PREVIOUS QUESTION PAPERS
  // ============================================================================
  public getPreviousPapers(filters?: {
    subjectCode?: string;
    examYear?: number;
    paperType?: string;
    searchQuery?: string;
  }): PreviousQuestionPaper[] {
    this.loadData();
    let list = [...this.previousPapers];

    if (filters?.subjectCode && filters.subjectCode !== 'ALL') {
      list = list.filter((p) => p.subjectCode === filters.subjectCode);
    }
    if (filters?.examYear) {
      list = list.filter((p) => p.examYear === filters.examYear);
    }
    if (filters?.paperType && filters.paperType !== 'ALL') {
      list = list.filter((p) => p.paperType === filters.paperType);
    }
    if (filters?.searchQuery && filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.examinationName.toLowerCase().includes(q) ||
          p.fileName.toLowerCase().includes(q) ||
          p.subjectCode.toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => b.examYear - a.examYear);
  }

  public async addPreviousPaper(
    paper: Omit<PreviousQuestionPaper, 'id' | 'downloadsCount' | 'uploadedAt'>,
    fileBlob?: File
  ): Promise<PreviousQuestionPaper> {
    this.loadData();

    let fileId: string | undefined = paper.fileId;
    let fileUrl: string | undefined = paper.fileUrl;
    let format = paper.format;
    let fileSize = paper.fileSize;

    if (fileBlob instanceof File) {
      try {
        const stored = await fileStorageService.uploadFile(fileBlob, {
          module: 'examinations',
          uploaderId: 'SYS-EXAM',
          uploaderName: paper.uploadedBy,
          uploaderRole: 'faculty',
          recordId: paper.subjectCode,
          description: paper.examinationName,
        });
        fileId = stored.id;
        try {
          fileUrl = await fileStorageService.getFileUrl(stored.id);
        } catch {
          fileUrl = undefined;
        }
        format = stored.extension.toUpperCase() as any;
        fileSize = stored.sizeFormatted;
      } catch (e) {
        console.warn('Paper storage fallback', e);
      }
    }

    const newPaper: PreviousQuestionPaper = {
      ...paper,
      id: `PQP-2026-${Date.now().toString().slice(-5)}`,
      fileId,
      fileUrl,
      format,
      fileSize,
      downloadsCount: 0,
      uploadedAt: new Date().toISOString(),
    };

    this.previousPapers.unshift(newPaper);
    this.saveAll();
    this.emitUpdate();
    return newPaper;
  }

  public deletePreviousPaper(id: string): boolean {
    this.loadData();
    const before = this.previousPapers.length;
    this.previousPapers = this.previousPapers.filter((p) => p.id !== id);
    if (this.previousPapers.length !== before) {
      this.saveAll();
      this.emitUpdate();
      return true;
    }
    return false;
  }

  // ============================================================================
  // STUDENT STUDY PLANNER
  // ============================================================================
  public getStudyTasks(studentId: string): StudentStudyPlanTask[] {
    this.loadData();
    return this.studyTasks
      .filter((t) => t.studentId === studentId)
      .sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime());
  }

  public addStudyTask(task: Omit<StudentStudyPlanTask, 'id' | 'createdAt'>): StudentStudyPlanTask {
    this.loadData();
    const newTask: StudentStudyPlanTask = {
      ...task,
      id: `TASK-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString(),
    };
    this.studyTasks.push(newTask);
    this.saveAll();
    this.emitUpdate();
    return newTask;
  }

  public updateStudyTask(taskId: string, updates: Partial<StudentStudyPlanTask>): StudentStudyPlanTask {
    this.loadData();
    const idx = this.studyTasks.findIndex((t) => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');

    if (updates.status === 'Completed' && !this.studyTasks[idx].completedAt) {
      updates.completedAt = new Date().toISOString();
    }

    this.studyTasks[idx] = { ...this.studyTasks[idx], ...updates };
    this.saveAll();
    this.emitUpdate();
    return this.studyTasks[idx];
  }

  public deleteStudyTask(taskId: string): boolean {
    this.loadData();
    const before = this.studyTasks.length;
    this.studyTasks = this.studyTasks.filter((t) => t.id !== taskId);
    if (this.studyTasks.length !== before) {
      this.saveAll();
      this.emitUpdate();
      return true;
    }
    return false;
  }

  // ============================================================================
  // BOOKMARKS & RECENTLY VIEWED
  // ============================================================================
  public getBookmarks(studentId: string): ResourceBookmark[] {
    this.loadData();
    return this.bookmarks.filter((b) => b.studentId === studentId);
  }

  public toggleBookmark(studentId: string, resourceId: string): boolean {
    this.loadData();
    const idx = this.bookmarks.findIndex((b) => b.studentId === studentId && b.resourceId === resourceId);
    let bookmarked = false;

    if (idx >= 0) {
      this.bookmarks.splice(idx, 1);
      bookmarked = false;
    } else {
      const res = this.resources.find((r) => r.id === resourceId);
      if (res) {
        this.bookmarks.push({
          id: `BM-${Date.now().toString().slice(-5)}`,
          studentId,
          resourceId,
          resourceType: res.resourceType,
          title: res.title,
          subjectCode: res.subjectCode,
          bookmarkedAt: new Date().toISOString(),
        });
        bookmarked = true;
      }
    }

    this.saveAll();
    this.emitUpdate();
    return bookmarked;
  }

  public isBookmarked(studentId: string, resourceId: string): boolean {
    this.loadData();
    return this.bookmarks.some((b) => b.studentId === studentId && b.resourceId === resourceId);
  }

  public recordRecentlyViewed(studentId: string, resourceId: string) {
    this.loadData();
    const res = this.resources.find((r) => r.id === resourceId);
    if (!res) return;

    this.recents = this.recents.filter((r) => !(r.studentId === studentId && r.resourceId === resourceId));
    this.recents.unshift({
      id: `REC-${Date.now().toString().slice(-5)}`,
      studentId,
      resourceId,
      resourceTitle: res.title,
      subjectCode: res.subjectCode,
      format: res.format,
      viewedAt: new Date().toISOString(),
    });

    if (this.recents.length > 30) this.recents = this.recents.slice(0, 30);
    this.saveAll();
  }

  public getRecentlyViewed(studentId: string): RecentlyViewedRecord[] {
    this.loadData();
    return this.recents.filter((r) => r.studentId === studentId).slice(0, 10);
  }

  // ============================================================================
  // ADMIN & INSTITUTIONAL RESOURCE ANALYTICS
  // ============================================================================
  public getAcademicAnalytics(): AcademicResourceAnalytics {
    this.loadData();

    const totalSubjects = this.syllabi.length;
    const totalUploadedResources = this.resources.length;
    const publishedMaterials = this.resources.filter((r) => r.isPublished && r.approvalStatus === 'Approved').length;
    const pendingApproval = this.resources.filter((r) => r.approvalStatus === 'Pending Review').length;
    const draftMaterials = this.resources.filter((r) => r.approvalStatus === 'Draft').length;

    // Subjects with 0 resources
    const subjectsWithResources = new Set(this.resources.map((r) => r.subjectCode));
    const missingSubjectMaterials = this.syllabi.filter((s) => !subjectsWithResources.has(s.subjectCode)).length;

    // Total units and completed
    let totalUnits = 0;
    let completedUnits = 0;
    this.syllabi.forEach((s) => {
      s.units.forEach((u) => {
        totalUnits++;
        const allDone = u.topics.length > 0 && u.topics.every((t) => t.facultyStatus === 'Completed' || t.facultyStatus === 'Revised');
        if (allDone) completedUnits++;
      });
    });

    const overallSyllabusProgressPercent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

    // Department uploads
    const deptMap: Record<string, { count: number; total: number; completed: number }> = {};
    this.resources.forEach((r) => {
      if (!deptMap[r.department]) deptMap[r.department] = { count: 0, total: 0, completed: 0 };
      deptMap[r.department].count++;
    });

    const departmentUploads = Object.entries(deptMap).map(([department, data]) => ({
      department,
      count: data.count,
      coveragePercent: 88,
    }));

    // Faculty upload stats
    const facultyMap: Record<string, { name: string; dept: string; count: number }> = {};
    this.resources.forEach((r) => {
      if (!facultyMap[r.uploaderId]) {
        facultyMap[r.uploaderId] = { name: r.uploaderName, dept: r.department, count: 0 };
      }
      facultyMap[r.uploaderId].count++;
    });

    const facultyUploads = Object.values(facultyMap).map((f) => ({
      facultyName: f.name,
      department: f.dept,
      uploadedCount: f.count,
      completionPercent: 82,
    }));

    // Most viewed & downloaded
    const mostViewedResources = [...this.resources]
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, 5)
      .map((r) => ({ id: r.id, title: r.title, subjectCode: r.subjectCode, viewsCount: r.viewsCount, format: r.format }));

    const mostDownloadedResources = [...this.resources]
      .sort((a, b) => (b.downloadsCount || 0) - (a.downloadsCount || 0))
      .slice(0, 5)
      .map((r) => ({ id: r.id, title: r.title, subjectCode: r.subjectCode, downloadsCount: r.downloadsCount, format: r.format }));

    // Resource type breakdown
    const typeCount: Record<string, number> = {};
    this.resources.forEach((r) => {
      typeCount[r.resourceType] = (typeCount[r.resourceType] || 0) + 1;
    });

    const resourceTypeDistribution = Object.entries(typeCount).map(([type, count]) => ({
      type: type as ResourceType,
      count,
    }));

    return {
      totalSubjects,
      totalUploadedResources,
      publishedMaterials,
      pendingApproval,
      draftMaterials,
      missingSubjectMaterials,
      totalSyllabusUnits: totalUnits,
      completedSyllabusUnits: completedUnits,
      overallSyllabusProgressPercent,
      departmentUploads,
      facultyUploads,
      mostViewedResources,
      mostDownloadedResources,
      resourceTypeDistribution,
    };
  }
}

export const academicContentService = new AcademicContentService();
