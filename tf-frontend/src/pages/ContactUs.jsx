import React, { useState } from 'react';
import { Mail, Copy, Check, GraduationCap, UserCheck, Building2, ExternalLink } from 'lucide-react';

const TEAM_MEMBERS = [
  {
    name: 'Kunal Kumar Deka',
    email: 'dekakunal29@gmail.com',
    role: 'Developer & Researcher',
    affiliation: 'Jaypee University of Information Technology (JUIT)',
    initials: 'KD',
    accent: '#0f4c81'
  },
  {
    name: 'Dr. Sikha Mittal',
    email: 'shikha.mittal@juit.ac.in',
    role: 'Project Guide & Faculty Mentor',
    affiliation: 'Jaypee University of Information Technology (JUIT)',
    initials: 'SM',
    accent: '#059669'
  },
  {
    name: 'Dr. Jitendraa Vashistt',
    email: 'jitendraa.vashistt@juit.ac.in',
    role: 'Project Guide & Faculty Mentor',
    affiliation: 'Jaypee University of Information Technology (JUIT)',
    initials: 'JV',
    accent: '#7c3aed'
  }
];

export default function ContactUs() {
  const [copiedEmail, setCopiedEmail] = useState(null);

  const handleCopy = (email) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '60px' }}>
      <div className="page-header" style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '1.9rem', color: '#0f4c81', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '8px' }}>
          Contact Us
        </h1>
        <p style={{ color: '#64748b', fontSize: '1rem', lineHeight: '1.5' }}>
          Reach out to the TransFactor AI research and development team for collaborations, dataset inquiries, or academic feedback.
        </p>
      </div>

      {/* Team Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '22px', marginBottom: '28px' }}>
        {TEAM_MEMBERS.map((member) => (
          <div
            key={member.email}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              border: '1px solid #e2e8f0',
              padding: '24px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '18px'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '12px',
                    backgroundColor: `${member.accent}15`,
                    color: member.accent,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '1.05rem',
                    flexShrink: 0
                  }}
                >
                  {member.initials}
                </div>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                    {member.name}
                  </h3>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: member.accent,
                      backgroundColor: `${member.accent}12`,
                      padding: '3px 10px',
                      borderRadius: '20px'
                    }}
                  >
                    <UserCheck size={12} /> {member.role}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.84rem', color: '#64748b', marginBottom: '12px' }}>
                <Building2 size={15} style={{ marginTop: '2px', flexShrink: 0, color: '#94a3b8' }} />
                <span>{member.affiliation}</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  fontSize: '0.85rem',
                  color: '#0f172a',
                  wordBreak: 'break-all'
                }}
              >
                <Mail size={15} style={{ color: member.accent, flexShrink: 0 }} />
                <span>{member.email}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', borderTop: '1px solid #f1f5f9', paddingTop: '14px' }}>
              <a
                href={`mailto:${member.email}?subject=TransFactor%20AI%20Inquiry`}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  backgroundColor: member.accent,
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontSize: '0.82rem',
                  fontWeight: 600
                }}
              >
                <Mail size={14} /> Send Email <ExternalLink size={12} />
              </a>

              <button
                type="button"
                onClick={() => handleCopy(member.email)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: copiedEmail === member.email ? '#059669' : '#475569',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {copiedEmail === member.email ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Institution Footer Banner */}
      <div
        style={{
          backgroundColor: '#f8fafc',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px'
        }}
      >
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            backgroundColor: '#e0f2fe',
            color: '#0369a1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <GraduationCap size={22} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', marginBottom: '2px' }}>
            TransFactor AI — Plant Transcription Factor Classification Platform
          </div>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Developed for plant genomics research using Meta ESM-2 embeddings and dual-stage neural classification.
          </div>
        </div>
      </div>
    </div>
  );
}
