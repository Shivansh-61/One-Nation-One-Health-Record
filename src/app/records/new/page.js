'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  UserPlus,
  Stethoscope,
  Pill,
  FileText,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import ProtectedRoute from '../../../components/ProtectedRoute';
import DashboardLayout from '../../../components/DashboardLayout';
import { useAuth } from '../../../context/AuthContext';
import { useHealth } from '../../../context/HealthContext';
import { validateAbhaId, validatePhoneNumber, formatAbhaId } from '../../../utils/helpers';

function CreatePatientRecordContent() {
  const { currentUser } = useAuth();
  const { patients, doctors, createCompletePatientRecord } = useHealth();
  const router = useRouter();

  const doctor = useMemo(
    () => doctors.find((d) => d.id === currentUser?.entityId) || doctors[0],
    [doctors, currentUser]
  );

  const today = new Date().toISOString().split('T')[0];

  // Patient Information
  const [selectedExistingId, setSelectedExistingId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [abhaId, setAbhaId] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [contactNumber, setContactNumber] = useState('');

  // Medical Information
  const [recordTitle, setRecordTitle] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [doctorName, setDoctorName] = useState(doctor?.name || currentUser?.name || '');
  const [hospitalName, setHospitalName] = useState(doctor?.hospital || currentUser?.organization || '');
  const [consultationDate, setConsultationDate] = useState(today);
  const [medicalNotes, setMedicalNotes] = useState('');

  // Prescription Information
  const [medicineName, setMedicineName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('Twice daily after meals');
  const [duration, setDuration] = useState('');
  const [additionalInstructions, setAdditionalInstructions] = useState('');

  // Record Information
  const [recordType, setRecordType] = useState('Consultation');
  const [recordStatus, setRecordStatus] = useState('Verified');
  const [followUpDate, setFollowUpDate] = useState('');

  const [errors, setErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(null);

  const handleSelectExistingPatient = (patientId) => {
    setSelectedExistingId(patientId);
    if (!patientId) return;
    const pt = patients.find((p) => p.id === patientId);
    if (pt) {
      setPatientName(pt.name);
      setAbhaId(pt.abhaId);
      setAge(String(pt.age));
      setGender(pt.gender || 'Male');
      setContactNumber(pt.phone || '');
      setMedicalHistory(pt.chronicConditions?.join(', ') || '');
      setErrors((prev) => ({
        ...prev,
        patientName: undefined,
        abhaId: undefined,
        age: undefined,
        contactNumber: undefined,
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Patient Info Validation
    if (!patientName.trim()) {
      newErrors.patientName = 'Patient name is required.';
    }
    if (!abhaId.trim()) {
      newErrors.abhaId = 'Simulated ABHA ID is required.';
    } else if (!validateAbhaId(abhaId)) {
      newErrors.abhaId = 'Enter a valid 14-digit simulated ABHA ID (e.g., 91-4820-7315-2094).';
    }
    if (!age.trim()) {
      newErrors.age = 'Age is required.';
    } else if (Number.isNaN(Number(age)) || Number(age) < 0 || Number(age) > 120) {
      newErrors.age = 'Age must be a valid number between 0 and 120.';
    }
    if (!gender) {
      newErrors.gender = 'Gender is required.';
    }
    if (!contactNumber.trim()) {
      newErrors.contactNumber = 'Contact number is required.';
    } else if (!validatePhoneNumber(contactNumber)) {
      newErrors.contactNumber = 'Enter a valid 10-digit phone number (e.g., +91 98201 44510).';
    }

    // Medical Info Validation
    if (!recordTitle.trim()) {
      newErrors.recordTitle = 'Record title is required.';
    }
    if (!diagnosis.trim()) {
      newErrors.diagnosis = 'Diagnosis is required.';
    }
    if (!symptoms.trim()) {
      newErrors.symptoms = 'Symptoms are required.';
    }
    if (!doctorName.trim()) {
      newErrors.doctorName = 'Doctor name is required.';
    }
    if (!hospitalName.trim()) {
      newErrors.hospitalName = 'Hospital/Clinic name is required.';
    }
    if (!consultationDate) {
      newErrors.consultationDate = 'Consultation date is required.';
    }
    if (!medicalNotes.trim()) {
      newErrors.medicalNotes = 'Medical notes are required.';
    }

    // Prescription conditional validation: if medicine name is provided, require dosage & duration
    if (medicineName.trim()) {
      if (!dosage.trim()) {
        newErrors.dosage = 'Dosage is required when prescribing a medicine.';
      }
      if (!duration.trim()) {
        newErrors.duration = 'Duration is required when prescribing a medicine.';
      }
    }

    // Record Info Validation
    if (!recordType) {
      newErrors.recordType = 'Record type is required.';
    }
    if (!recordStatus) {
      newErrors.recordStatus = 'Record status is required.';
    }
    if (followUpDate && consultationDate && followUpDate < consultationDate) {
      newErrors.followUpDate = 'Follow-up date cannot be earlier than the consultation date.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const result = createCompletePatientRecord({
      patientInfo: {
        name: patientName,
        abhaId,
        age,
        gender,
        contactNumber,
      },
      medicalInfo: {
        recordTitle,
        diagnosis,
        symptoms,
        medicalHistory,
        doctorName,
        hospitalName,
        consultationDate,
        medicalNotes,
      },
      prescriptionInfo: {
        medicineName,
        dosage,
        frequency,
        duration,
        instructions: additionalInstructions,
      },
      recordInfo: {
        recordType,
        recordStatus,
        followUpDate,
      },
      doctor,
    });

    setSubmitSuccess(result);
  };

  return (
    <DashboardLayout
      title="Create New Patient Medical Record"
      subtitle="Add a structured clinical encounter, optional e-prescription, and ABHA health record"
      actions={
        <button
          type="button"
          onClick={() => router.back()}
          className="btn btn-outline btn-sm"
        >
          <ArrowLeft size={15} /> Back
        </button>
      }
    >
      {submitSuccess ? (
        <div className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--success)' }}>
            <CheckCircle2 size={28} />
            <div>
              <h2 style={{ fontSize: '1.25rem', color: 'var(--text-navy)' }}>
                Patient Medical Record Created Successfully
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Record ID <strong>{submitSuccess.record.id}</strong> has been saved for{' '}
                <strong>{submitSuccess.patient.name}</strong> ({submitSuccess.patient.abhaId}).
              </p>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-soft-blue)',
              border: '1px solid var(--border-light)',
              borderRadius: 12,
              padding: 16,
              fontSize: '0.88rem',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div>
              <strong>Record Title:</strong> {submitSuccess.record.title}
            </div>
            <div>
              <strong>Diagnosis:</strong> {submitSuccess.record.diagnosis}
            </div>
            <div>
              <strong>Status:</strong> {submitSuccess.record.status} •{' '}
              <strong>Type:</strong> {submitSuccess.record.category}
            </div>
            {submitSuccess.prescriptionId && (
              <div>
                <strong>Linked Digital Prescription:</strong> {submitSuccess.prescriptionId}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button
              type="button"
              onClick={() => router.push(`/records/${submitSuccess.record.id}`)}
              className="btn btn-primary"
            >
              View Created Record Details
            </button>
            <button
              type="button"
              onClick={() => router.push('/doctor/dashboard')}
              className="btn btn-outline"
            >
              Return to Doctor Console
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {Object.keys(errors).length > 0 && (
            <div className="auth-error-banner" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>Please review and fix the highlighted required fields before submitting.</span>
            </div>
          )}

          {/* Section 1: Patient Information */}
          <div className="card">
            <div className="section-card-header">
              <h2 className="section-card-title">
                <UserPlus size={19} style={{ color: 'var(--primary)' }} />
                Patient Information
              </h2>
              <select
                className="form-control"
                style={{ width: 'auto', minWidth: 230 }}
                value={selectedExistingId}
                onChange={(e) => handleSelectExistingPatient(e.target.value)}
                aria-label="Autofill existing patient"
              >
                <option value="">-- Autofill Existing Patient (Optional) --</option>
                {patients.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.name} ({pt.abhaId})
                  </option>
                ))}
              </select>
            </div>
            <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="grid-2" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="pt-name">
                    Patient Name *
                  </label>
                  <input
                    id="pt-name"
                    type="text"
                    className="form-control"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g., Rohan Deshpande"
                  />
                  {errors.patientName && <span className="form-error">{errors.patientName}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="pt-abha">
                    Simulated ABHA ID *
                  </label>
                  <input
                    id="pt-abha"
                    type="text"
                    className="form-control"
                    value={abhaId}
                    onChange={(e) => setAbhaId(formatAbhaId(e.target.value))}
                    placeholder="91-XXXX-XXXX-XXXX"
                    maxLength={17}
                  />
                  {errors.abhaId && <span className="form-error">{errors.abhaId}</span>}
                </div>
              </div>

              <div className="grid-3" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="pt-age">
                    Age *
                  </label>
                  <input
                    id="pt-age"
                    type="number"
                    min="0"
                    max="120"
                    className="form-control"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g., 34"
                  />
                  {errors.age && <span className="form-error">{errors.age}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="pt-gender">
                    Gender *
                  </label>
                  <select
                    id="pt-gender"
                    className="form-control"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.gender && <span className="form-error">{errors.gender}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="pt-phone">
                    Contact Number *
                  </label>
                  <input
                    id="pt-phone"
                    type="tel"
                    className="form-control"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="+91 98201 44510"
                  />
                  {errors.contactNumber && <span className="form-error">{errors.contactNumber}</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Medical Information */}
          <div className="card">
            <div className="section-card-header">
              <h2 className="section-card-title">
                <Stethoscope size={19} style={{ color: 'var(--primary)' }} />
                Medical Information
              </h2>
            </div>
            <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="grid-2" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="med-title">
                    Record Title *
                  </label>
                  <input
                    id="med-title"
                    type="text"
                    className="form-control"
                    value={recordTitle}
                    onChange={(e) => setRecordTitle(e.target.value)}
                    placeholder="e.g., Cardiac Follow-up Consultation"
                  />
                  {errors.recordTitle && <span className="form-error">{errors.recordTitle}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="med-diagnosis">
                    Diagnosis *
                  </label>
                  <input
                    id="med-diagnosis"
                    type="text"
                    className="form-control"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="e.g., Essential Hypertension (Controlled)"
                  />
                  {errors.diagnosis && <span className="form-error">{errors.diagnosis}</span>}
                </div>
              </div>

              <div className="grid-2" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="med-symptoms">
                    Symptoms *
                  </label>
                  <input
                    id="med-symptoms"
                    type="text"
                    className="form-control"
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="e.g., Mild morning headache, fatigue"
                  />
                  {errors.symptoms && <span className="form-error">{errors.symptoms}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="med-history">
                    Medical History
                  </label>
                  <input
                    id="med-history"
                    type="text"
                    className="form-control"
                    value={medicalHistory}
                    onChange={(e) => setMedicalHistory(e.target.value)}
                    placeholder="e.g., Type 2 Diabetes since 2021, no surgical history"
                  />
                </div>
              </div>

              <div className="grid-3" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="med-doctor">
                    Doctor Name *
                  </label>
                  <input
                    id="med-doctor"
                    type="text"
                    className="form-control"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                  />
                  {errors.doctorName && <span className="form-error">{errors.doctorName}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="med-hospital">
                    Hospital / Clinic Name *
                  </label>
                  <input
                    id="med-hospital"
                    type="text"
                    className="form-control"
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                  />
                  {errors.hospitalName && <span className="form-error">{errors.hospitalName}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="med-date">
                    Consultation Date *
                  </label>
                  <input
                    id="med-date"
                    type="date"
                    className="form-control"
                    value={consultationDate}
                    onChange={(e) => setConsultationDate(e.target.value)}
                  />
                  {errors.consultationDate && (
                    <span className="form-error">{errors.consultationDate}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="med-notes">
                  Medical Notes *
                </label>
                <textarea
                  id="med-notes"
                  rows={4}
                  className="form-control"
                  value={medicalNotes}
                  onChange={(e) => setMedicalNotes(e.target.value)}
                  placeholder="Clinical observations, physical examination summary, and care plan..."
                />
                {errors.medicalNotes && <span className="form-error">{errors.medicalNotes}</span>}
              </div>
            </div>
          </div>

          {/* Section 3: Prescription Information */}
          <div className="card">
            <div className="section-card-header">
              <h2 className="section-card-title">
                <Pill size={19} style={{ color: 'var(--success)' }} />
                Prescription Information
              </h2>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Optional — leave Medicine Name blank if no prescription is required
              </span>
            </div>
            <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="grid-2" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="rx-med">
                    Medicine Name
                  </label>
                  <input
                    id="rx-med"
                    type="text"
                    className="form-control"
                    value={medicineName}
                    onChange={(e) => setMedicineName(e.target.value)}
                    placeholder="e.g., Telmisartan 40mg Tablet"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rx-dosage">
                    Dosage {medicineName.trim() ? '*' : ''}
                  </label>
                  <input
                    id="rx-dosage"
                    type="text"
                    className="form-control"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    placeholder="e.g., 1 tablet"
                  />
                  {errors.dosage && <span className="form-error">{errors.dosage}</span>}
                </div>
              </div>

              <div className="grid-2" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="rx-freq">
                    Frequency
                  </label>
                  <select
                    id="rx-freq"
                    className="form-control"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                  >
                    <option value="Once daily">Once daily</option>
                    <option value="Twice daily after meals">Twice daily after meals</option>
                    <option value="Three times daily">Three times daily</option>
                    <option value="Every 8 hours">Every 8 hours</option>
                    <option value="At bedtime">At bedtime</option>
                    <option value="As needed (SOS)">As needed (SOS)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rx-duration">
                    Duration {medicineName.trim() ? '*' : ''}
                  </label>
                  <input
                    id="rx-duration"
                    type="text"
                    className="form-control"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g., 14 days"
                  />
                  {errors.duration && <span className="form-error">{errors.duration}</span>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="rx-instructions">
                  Additional Instructions
                </label>
                <textarea
                  id="rx-instructions"
                  rows={2}
                  className="form-control"
                  value={additionalInstructions}
                  onChange={(e) => setAdditionalInstructions(e.target.value)}
                  placeholder="Dietary guidance, timing with meals, or precautions..."
                />
              </div>
            </div>
          </div>

          {/* Section 4: Record Information */}
          <div className="card">
            <div className="section-card-header">
              <h2 className="section-card-title">
                <FileText size={19} style={{ color: 'var(--primary)' }} />
                Record Information
              </h2>
            </div>
            <div className="section-card-body">
              <div className="grid-3" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="rec-type">
                    Record Type *
                  </label>
                  <select
                    id="rec-type"
                    className="form-control"
                    value={recordType}
                    onChange={(e) => setRecordType(e.target.value)}
                  >
                    <option value="Consultation">Consultation</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Diagnostic Review">Diagnostic Review</option>
                    <option value="Preventive Checkup">Preventive Checkup</option>
                    <option value="Emergency">Emergency</option>
                  </select>
                  {errors.recordType && <span className="form-error">{errors.recordType}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rec-status">
                    Record Status *
                  </label>
                  <select
                    id="rec-status"
                    className="form-control"
                    value={recordStatus}
                    onChange={(e) => setRecordStatus(e.target.value)}
                  >
                    <option value="Verified">Verified</option>
                    <option value="Active">Active</option>
                    <option value="Under Observation">Under Observation</option>
                    <option value="Discharged">Discharged</option>
                  </select>
                  {errors.recordStatus && (
                    <span className="form-error">{errors.recordStatus}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rec-followup">
                    Follow-up Date
                  </label>
                  <input
                    id="rec-followup"
                    type="date"
                    className="form-control"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                  />
                  {errors.followUpDate && (
                    <span className="form-error">{errors.followUpDate}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Submit Row */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button
              type="button"
              onClick={() => router.back()}
              className="btn btn-outline btn-lg"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-lg">
              <CheckCircle2 size={18} /> Save Patient Medical Record
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}

export default function CreatePatientRecordPage() {
  return (
    <ProtectedRoute allowedRoles={['doctor']}>
      <CreatePatientRecordContent />
    </ProtectedRoute>
  );
}
