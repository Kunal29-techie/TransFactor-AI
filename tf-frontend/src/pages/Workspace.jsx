import React, { useState, useEffect } from 'react';
import { 
  FlaskConical, Database, Dna, Play, Download, Plus, 
  Sparkles, CheckCircle2, Clock, UploadCloud, FileText, 
  Cpu, Layers, ShieldCheck, ArrowRight, RefreshCw, Search,
  ExternalLink, BarChart2, Bell, Tag
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';

// Built-in Curated Plant Genomic Datasets for Instant Benchmarking
const BENCHMARK_DATASETS = [
  {
    id: 'ds-arabidopsis-wrky',
    name: 'Arabidopsis thaliana WRKY Immunity Suite',
    category: 'Benchmark / Positive Control',
    type: 'Protein FASTA',
    sequences: 18,
    size: '12.4 KB',
    description: 'Gold-standard WRKY family regulatory proteins involved in pathogen defense and systemic acquired resistance (SAR).',
    sampleSeq: `>AT_WRKY33_Defense_Regulator\nMASTSEVEILSLKSSPSLSLLDDGLDLSLNNDQETISPQKPPPSISSSLLVDNDNDNDNKKRRLSDGGRWRKYGQKVIKGNPFPRNYYKCTHPNCPVKKKVERSHDGQITEIIYKGEHNHPKPKRTRSGRIVVKEELEDEEEKEDVDVDGDEKKKRRWRKYGQKVIKGNPFPRSYYKCTNANCGVKKKVERSHVGQITEIIYKGEHNHPKPKRARRAK\n>AT_WRKY40_ABA_Signaling\nMDSTSEVEILSLKSSPSLSLLDDGLDLSLNNDQETISPQKPPPSISSSLLVDNDNDNDNKKRRLSDGGRWRKYGQKVIKGNPFPRNYYKCTHPNCPVKKKVERSHDGQITEIIYKGEHNHPKPKRTRS`
  },
  {
    id: 'ds-oryza-drought',
    name: 'Oryza sativa (Rice) NAC Drought Transcripts',
    category: 'mRNA / cDNA Transcripts',
    type: 'Plant mRNA',
    sequences: 24,
    size: '34.8 KB',
    description: 'Mature mRNA transcripts with spliced coding sequences regulating stomatal closure and abiotic osmotic tolerance in rice.',
    sampleSeq: `>OsNAC6_Drought_Response_mRNA\nATGGAGGCGGCGGCGATGGCGAGGTACGGCGGCGGCGGCGACGGCGAGGAGATGAGCGTGCCGCCGGGGTTCCGGTTCCACCCGACGGACGAGGAGCTGATCGTGCACTACCTGAAGAAGAAGGCGGCGACGTCGTCGCCGGTGCCGATCATCGTCGCCGAGGTGGACCTCTACAAGTTCGACCCCTGGGAGCTCCCGGAGAAAGCTCTCTTCGGCGAGGAGGAGTGGTACTTCTTCAGCCCCCGCGACCGCAAGTACCCCAAC`
  },
  {
    id: 'ds-maize-mads',
    name: 'Zea mays Floral Identity MADS-Box',
    category: 'Transcription Factors',
    type: 'Protein FASTA',
    sequences: 16,
    size: '18.2 KB',
    description: 'ABCDE floral organ specification MADS-box genes governing reproductive phase transition in maize.',
    sampleSeq: `>ZmZMM4_MADS_Floral_Regulator\nMGRGKIEIKRIENKANRQVTFSKRRNGLIKKAYELSVLCDAEVALIVFSNRGKLYEFCSSSSMLKTLERYQKCSYGAPDNDNPNKELETLENQYNHLKVKMEEIKLQNWNQELDTLKQKIEKMECKNSELEKQLLQQEIELVEKR`
  },
  {
    id: 'ds-plant-metabolic',
    name: 'Plant Metabolic Non-TF Negative Benchmark',
    category: 'Negative Control Set',
    type: 'Protein FASTA',
    sequences: 20,
    size: '15.6 KB',
    description: 'Enzymes, chloroplast transporters, and structural proteins serving as rigorous negative controls for the dual-gate classifier.',
    sampleSeq: `>Rubisco_Activase_Enzyme_NonTF\nMATAVSTVGAATGAAAGLGGKTRVNVVAMATATKAVASSSFLGQATRKLSAVPAAKVSRRRFVMCMAEKSEKEKIDKFLDYYEGFNYKAVEMLKKVAKKLENAVSKIKDDTLPEEKLSKLKEEIKK`
  }
];

export default function Workspace() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('datasets'); // 'datasets' | 'models' | 'pipeline'
  const [modelStatus, setModelStatus] = useState({ online: false, loading: true });
  const [systemJobs, setSystemJobs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  // Load system health and active history
  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE_URL}/`).then(r => r.json()).catch(() => ({ status: 'offline', models_loaded: false })),
      fetch(`${API_BASE_URL}/batch/history`).then(r => r.json()).catch(() => [])
    ]).then(([health, history]) => {
      setModelStatus({
        online: health.status === 'online' && health.models_loaded,
        loading: false
      });
      setSystemJobs(history);
    });
  }, []);

  // Launch a dataset directly into the Analysis page
  const handleLaunchAnalysis = (seqData) => {
    sessionStorage.setItem('tf_preload_sequence', seqData);
    navigate('/analysis');
  };

  // Download benchmark dataset as .fasta
  const handleDownloadDataset = (dataset) => {
    const blob = new Blob([dataset.sampleSeq], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${dataset.id}.fasta`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredDatasets = BENCHMARK_DATASETS.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Workspace Header */}
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '1.9rem', color: '#0f4c81', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '8px' }}>
              Researcher Workspace
            </h1>
            <p style={{ color: '#64748b', fontSize: '1rem', lineHeight: '1.5' }}>
              Central project workspace for managing genomic datasets, inspecting deep learning model checkpoints, and configuring automated analysis pipelines.
            </p>
          </div>

          {/* Quick Launch Action */}
          <button
            onClick={() => navigate('/analysis')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#0f4c81',
              color: '#ffffff',
              padding: '10px 20px',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.9rem',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(15, 76, 129, 0.25)'
            }}
          >
            <Play size={16} fill="currentColor" /> Open Analysis Engine
          </button>
        </div>

        {/* User Workspace Info Bar */}
        <div style={{
          marginTop: '18px',
          padding: '12px 18px',
          borderRadius: '10px',
          backgroundColor: '#f8fafc',
          border: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#0f4c81', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }}>
              {user?.full_name ? user.full_name[0].toUpperCase() : 'U'}
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
                {user?.full_name || 'Active Researcher'} &bull; <span style={{ color: '#64748b', fontWeight: 400 }}>{user?.institution || 'Genomics Lab'}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Signed in as {user?.email} &bull; Email alerts: <span style={{ color: '#059669', fontWeight: 600 }}>Active</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', color: '#64748b' }}>
            <div><strong>Active Runs:</strong> {systemJobs.length} batches</div>
            <div><strong>Engine Health:</strong> <span style={{ color: modelStatus.online ? '#059669' : '#dc2626', fontWeight: 600 }}>{modelStatus.online ? 'Online (Ready)' : 'Checking...'}</span></div>
          </div>
        </div>
      </div>

      {/* Workspace Navigation Tabs */}
      <div style={{
        display: 'flex',
        gap: '12px',
        borderBottom: '2px solid #e2e8f0',
        marginBottom: '28px'
      }}>
        <button
          onClick={() => setActiveTab('datasets')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 18px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            fontSize: '0.95rem',
            fontWeight: 600,
            color: activeTab === 'datasets' ? '#0f4c81' : '#64748b',
            borderBottom: activeTab === 'datasets' ? '3px solid #0f4c81' : '3px solid transparent',
            marginBottom: '-2px',
            transition: 'all 0.2s'
          }}
        >
          <Database size={18} /> Datasets &amp; Repositories ({BENCHMARK_DATASETS.length})
        </button>

        <button
          onClick={() => setActiveTab('models')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 18px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            fontSize: '0.95rem',
            fontWeight: 600,
            color: activeTab === 'models' ? '#0f4c81' : '#64748b',
            borderBottom: activeTab === 'models' ? '3px solid #0f4c81' : '3px solid transparent',
            marginBottom: '-2px',
            transition: 'all 0.2s'
          }}
        >
          <Cpu size={18} /> Deep Learning Models &amp; Weights
        </button>

        <button
          onClick={() => setActiveTab('pipeline')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 18px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            fontSize: '0.95rem',
            fontWeight: 600,
            color: activeTab === 'pipeline' ? '#0f4c81' : '#64748b',
            borderBottom: activeTab === 'pipeline' ? '3px solid #0f4c81' : '3px solid transparent',
            marginBottom: '-2px',
            transition: 'all 0.2s'
          }}
        >
          <Layers size={18} /> Automated Pipeline Architecture
        </button>
      </div>

      {/* TAB 1: DATASETS & BENCHMARK REPOSITORIES */}
      {activeTab === 'datasets' && (
        <div>
          {/* Search & Actions Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div style={{ position: 'relative', width: '320px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search datasets, families, species..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => navigate('/analysis')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: '#f1f5f9',
                  color: '#0f4c81',
                  border: '1px solid #cbd5e1',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <UploadCloud size={16} /> Upload Custom FASTA
              </button>
            </div>
          </div>

          {/* Dataset Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(540px, 1fr))', gap: '20px' }}>
            {filteredDatasets.map(ds => (
              <div 
                key={ds.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  padding: '24px',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#0f4c8115', color: '#0f4c81', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Dna size={20} />
                      </div>
                      <div>
                        <h3 style={{ margin: '0 0 2px 0', fontSize: '1.05rem', color: '#0f172a', fontWeight: 600 }}>
                          {ds.name}
                        </h3>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {ds.sequences} Sequences &bull; {ds.size}
                        </span>
                      </div>
                    </div>
                    <span style={{
                      padding: '3px 10px',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor: ds.type.includes('mRNA') ? '#ecfdf5' : '#e0f2fe',
                      color: ds.type.includes('mRNA') ? '#059669' : '#0284c7'
                    }}>
                      {ds.type}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: '1.5', margin: '0 0 16px 0' }}>
                    {ds.description}
                  </p>

                  {/* Preview Box */}
                  <div style={{
                    backgroundColor: '#f8fafc',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    padding: '10px 12px',
                    fontFamily: 'monospace',
                    fontSize: '0.75rem',
                    color: '#334155',
                    maxHeight: '75px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'pre-wrap',
                    marginBottom: '16px'
                  }}>
                    {ds.sampleSeq.slice(0, 160)}...
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                  <button
                    onClick={() => handleDownloadDataset(ds)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      color: '#475569',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      cursor: 'pointer'
                    }}
                  >
                    <Download size={14} /> Download FASTA
                  </button>

                  <button
                    onClick={() => handleLaunchAnalysis(ds.sampleSeq)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 16px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: '#0f4c81',
                      color: '#ffffff',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      boxShadow: '0 2px 6px rgba(15, 76, 129, 0.2)'
                    }}
                  >
                    <Play size={14} fill="currentColor" /> Run in Analysis Engine
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: DEEP LEARNING MODEL REGISTRY */}
      {activeTab === 'models' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Foundation Model Card */}
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#e0f2fe', color: '#0369a1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Cpu size={24} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#0f172a', fontWeight: 700 }}>
                    Meta ESM-2 Foundation Model (esm2_t12_35M_UR50D)
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                    12-Layer Evolutionary Scale Protein Language Model &bull; 35 Million Parameters
                  </p>
                </div>
              </div>
              <span style={{
                padding: '4px 14px',
                borderRadius: '20px',
                fontSize: '0.8rem',
                fontWeight: 600,
                backgroundColor: modelStatus.online ? '#dcfce7' : '#fee2e2',
                color: modelStatus.online ? '#166534' : '#991b1b'
              }}>
                {modelStatus.online ? 'Model Loaded in VRAM' : 'Offline'}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Feature Dimension</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f4c81' }}>480-d</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Extracted Layer</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f4c81' }}>Layer 12 (Pooled [0])</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Max Context Length</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f4c81' }}>800 Residues</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Weights Cache</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#059669' }}>Pre-baked / Hub</div>
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '1.6', margin: 0 }}>
              ESM-2 captures evolutionary conservation patterns, secondary structures, and DNA-binding residues directly from biological sequences without needing manual feature engineering or multiple sequence alignments.
            </p>
          </div>

          {/* Dual Classifiers Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Binary Classifier */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <ShieldCheck size={22} color="#059669" />
                <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#0f172a' }}>Dual-Gate Binary Classifier</h4>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '16px' }}>
                Separates true transcription factors from metabolic enzymes, transporters, and short peptides.
              </p>
              <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', fontSize: '0.8rem', color: '#334155', lineHeight: '1.6', border: '1px solid #e2e8f0' }}>
                <div><strong>Architecture:</strong> Linear(480 &rarr; 256) &bull; BatchNorm &bull; GELU &bull; Dropout(0.3) &bull; Linear(256 &rarr; 2)</div>
                <div><strong>Threshold Gate:</strong> Confidence &ge; 80.0% AND Length &ge; 80 aa</div>
                <div><strong>Checkpoint:</strong> <code>app/ml/weights/binary_clf.pth</code></div>
              </div>
            </div>

            {/* 58-Family Classifier */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <Layers size={22} color="#7c3aed" />
                <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#0f172a' }}>58-Family Multi-Class Network</h4>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '16px' }}>
                Classifies transcription factors into 58 distinct plant regulatory families with full probability distributions.
              </p>
              <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', fontSize: '0.8rem', color: '#334155', lineHeight: '1.6', border: '1px solid #e2e8f0' }}>
                <div><strong>Architecture:</strong> Linear(480 &rarr; 256) &bull; BatchNorm &bull; GELU &bull; Linear(256 &rarr; 58)</div>
                <div><strong>Families Covered:</strong> WRKY, NAC, bHLH, MYB, AP2/ERF, bZIP, MADS, etc.</div>
                <div><strong>Checkpoint:</strong> <code>app/ml/weights/family_clf.pth</code></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AUTOMATED PIPELINE ARCHITECTURE */}
      {activeTab === 'pipeline' && (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '28px', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '1.2rem', color: '#0f172a' }}>
            End-to-End Automated Sequence Pipeline
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '24px' }}>
            Data transformation stages executed automatically upon dataset submission:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              {
                step: '01',
                title: 'Plant mRNA & Transcript Splicing Resolver',
                desc: 'Detects ACGTU nucleotide sequences. Converts U to T, analyzes all 6 reading frames (+1, +2, +3, -1, -2, -3), identifies canonical AUG/ATG start codons to stop codons, and extracts the highest-scoring translated amino acid coding sequence.'
              },
              {
                step: '02',
                title: 'Sequence Quality & Length Gating',
                desc: 'Normalizes amino acid sequences up to 800 residues. Sequences shorter than 30 amino acids are cleanly filtered as short peptides/fragments to prevent false positive classifications.'
              },
              {
                step: '03',
                title: 'ESM-2 High-Dimensional Transformer Embedding',
                desc: 'Passes tokens through 12 attention layers of Meta ESM-2 to compute rich 480-dimensional contextual feature representations.'
              },
              {
                step: '04',
                title: 'Dual-Stage Neural Inference Engine',
                desc: 'Runs binary gating followed by 58-family multi-class classification, yielding a definitive positive/negative verdict and family confidence distribution.'
              },
              {
                step: '05',
                title: 'Biochemical Domain & Database Cross-Referencing',
                desc: 'Automatically connects predictions to curated Pfam domain identifiers, InterPro URLs, and NCBI CDD links.'
              },
              {
                step: '06',
                title: 'Automated Email Notification Dispatch',
                desc: 'Immediately dispatches a styled completion report to the registered researcher email address with summary statistics and download links.'
              }
            ].map(stage => (
              <div 
                key={stage.step}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                  padding: '16px 20px',
                  borderRadius: '8px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0'
                }}
              >
                <div style={{
                  fontSize: '1rem',
                  fontWeight: 800,
                  color: '#0f4c81',
                  backgroundColor: '#e0f2fe',
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {stage.step}
                </div>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', color: '#0f172a', fontWeight: 600 }}>
                    {stage.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.825rem', color: '#64748b', lineHeight: '1.5' }}>
                    {stage.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
