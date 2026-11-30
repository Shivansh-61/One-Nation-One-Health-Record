'use client';

import React, { createContext, useContext, useState } from 'react';
import { INITIAL_PATIENTS } from '../data/patients';
import { INITIAL_DOCTORS, INITIAL_FACILITIES } from '../data/doctors';
import { INITIAL_RECORDS } from '../data/records';
import { INITIAL_PRESCRIPTIONS } from '../data/prescriptions';
import { INITIAL_LAB_REPORTS } from '../data/labReports';
import { INITIAL_APPOINTMENTS } from '../data/appointments';
import {
  INITIAL_CONSENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ACTIVITY_LOGS,
} from '../data/consents';

const HealthContext = createContext(null);

const nowTimestamp = () => {
  const d = new Date();
  return `${d.toISOString().split('T')[0]} ${d.toTimeString().slice(0, 5)}`;
};

export function HealthProvider({ children }) {
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [doctors] = useState(INITIAL_DOCTORS);
  const [facilities] = useState(INITIAL_FACILITIES);
  const [records, setRecords] = useState(INITIAL_RECORDS);
  const [prescriptions, setPrescriptions] = useState(INITIAL_PRESCRIPTIONS);
  const [labReports, setLabReports] = useState(INITIAL_LAB_REPORTS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [consents, setConsents] = useState(INITIAL_CONSENTS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [activityLogs, setActivityLogs] = useState(INITIAL_ACTIVITY_LOGS);

  const pushNotification = ({ targetRole, targetEntityId, title, message, type = 'info' }) => {
    const newNotif = {
      id: `NTF-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      targetRole,
      targetEntityId,
      title,
      message,
      type,
      timestamp: nowTimestamp(),
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const addActivityLog = (actor, role, action, details) => {
    const newLog = {
      id: `LOG-${String(activityLogs.length + 1).padStart(3, '0')}-${Math.floor(Math.random() * 90 + 10)}`,
      timestamp: `${nowTimestamp()}:00`,
      actor,
      role,
      action,
      details,
    };
    setActivityLogs((prev) => [newLog, ...prev]);
  };

  // Consent checks
  const hasConsent = (patientId, requesterId, requiredScope = null) => {
    return consents.some((c) => {
      if (c.patientId !== patientId || c.requesterId !== requesterId) return false;
      if (c.status !== 'Approved') return false;
      if (!requiredScope) return true;
      return c.scope.includes(requiredScope);
    });
  };

  const getConsentForPair = (patientId, requesterId) => {
    return consents.find(
      (c) => c.patientId === patientId && c.requesterId === requesterId
    ) || null;
  };

  const requestConsent = ({
    patientId,
    requesterId,
    requesterName,
    requesterRole,
    organization,
    purpose,
    scope,
  }) => {
    const existingPending = consents.find(
      (c) =>
        c.patientId === patientId &&
        c.requesterId === requesterId &&
        (c.status === 'Pending' || c.status === 'Approved')
    );
    if (existingPending) {
      return {
        success: false,
        error:
          existingPending.status === 'Approved'
            ? 'Active consent already exists for this patient.'
            : 'A consent request is already pending patient approval.',
      };
    }

    const today = new Date().toISOString().split('T')[0];
    const nextYear = new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0];
    const newConsent = {
      id: `CNS-${5000 + consents.length + Math.floor(Math.random() * 90)}`,
      patientId,
      requesterId,
      requesterName,
      requesterRole,
      organization,
      purpose,
      scope: scope?.length ? scope : ['Medical Records', 'Prescriptions', 'Lab Reports'],
      status: 'Pending',
      requestedAt: today,
      updatedAt: today,
      validUntil: nextYear,
    };

    setConsents((prev) => [newConsent, ...prev]);

    const patient = patients.find((p) => p.id === patientId);
    pushNotification({
      targetRole: 'patient',
      targetEntityId: patientId,
      title: 'New Health Record Access Request',
      message: `${requesterName} (${organization}) requested consent for ${newConsent.scope.join(', ')}.`,
      type: 'warning',
    });

    addActivityLog(
      `${requesterName} (${requesterId})`,
      requesterRole,
      'CONSENT_REQUESTED',
      `Requested ${newConsent.scope.join(', ')} access for ${patient?.name || patientId}`
    );

    return { success: true, consent: newConsent };
  };

  const respondToConsent = (consentId, decision) => {
    const target = consents.find((c) => c.id === consentId);
    if (!target) return;

    const today = new Date().toISOString().split('T')[0];
    setConsents((prev) =>
      prev.map((c) =>
        c.id === consentId ? { ...c, status: decision, updatedAt: today } : c
      )
    );

    const patient = patients.find((p) => p.id === target.patientId);
    pushNotification({
      targetRole: target.requesterRole,
      targetEntityId: target.requesterId,
      title: `Consent Request ${decision}`,
      message: `${patient?.name || target.patientId} has ${decision.toLowerCase()} your request (${target.id}).`,
      type: decision === 'Approved' ? 'success' : 'error',
    });

    addActivityLog(
      `${patient?.name || target.patientId} (${target.patientId})`,
      'patient',
      decision === 'Approved' ? 'CONSENT_APPROVED' : 'CONSENT_REJECTED',
      `${decision} ${target.scope.join(', ')} access for ${target.requesterName}`
    );
  };

  const revokeConsent = (consentId) => {
    const target = consents.find((c) => c.id === consentId);
    if (!target) return;

    const today = new Date().toISOString().split('T')[0];
    setConsents((prev) =>
      prev.map((c) =>
        c.id === consentId ? { ...c, status: 'Revoked', updatedAt: today } : c
      )
    );

    const patient = patients.find((p) => p.id === target.patientId);
    pushNotification({
      targetRole: target.requesterRole,
      targetEntityId: target.requesterId,
      title: 'Patient Consent Revoked',
      message: `${patient?.name || target.patientId} revoked your access permission (${target.id}).`,
      type: 'warning',
    });

    addActivityLog(
      `${patient?.name || target.patientId} (${target.patientId})`,
      'patient',
      'CONSENT_REVOKED',
      `Revoked access previously granted to ${target.requesterName}`
    );
  };

  const addMedicalRecord = (recordData) => {
    const newRecord = {
      id: `REC-${1000 + records.length + 1}`,
      date: recordData.date || new Date().toISOString().split('T')[0],
      status: recordData.status || 'Verified',
      vitals: recordData.vitals || { bp: '120/80 mmHg', pulse: '74 bpm', temp: '98.4°F', spo2: '98%' },
      ...recordData,
    };

    setRecords((prev) => [newRecord, ...prev]);

    pushNotification({
      targetRole: 'patient',
      targetEntityId: newRecord.patientId,
      title: 'New Consultation Record Added',
      message: `${newRecord.doctorName} added "${newRecord.title}" to your ABHA health locker.`,
      type: 'success',
    });

    addActivityLog(
      `${newRecord.doctorName} (${newRecord.doctorId})`,
      'doctor',
      'RECORD_CREATED',
      `Added medical record ${newRecord.id} (${newRecord.title}) for ${newRecord.patientId}`
    );

    return newRecord;
  };

  const createCompletePatientRecord = ({
    patientInfo,
    medicalInfo,
    prescriptionInfo,
    recordInfo,
    doctor,
  }) => {
    const normalizedAbha = patientInfo.abhaId.trim();
    let targetPatient = patients.find(
      (p) => p.abhaId.toLowerCase() === normalizedAbha.toLowerCase()
    );

    if (!targetPatient) {
      const nextPatId = `PAT-${100 + patients.length + 1}`;
      targetPatient = {
        id: nextPatId,
        abhaId: normalizedAbha,
        abhaAddress: `${patientInfo.name.trim().toLowerCase().replace(/\s+/g, '.')}@abdm.sim`,
        name: patientInfo.name.trim(),
        age: Number(patientInfo.age),
        gender: patientInfo.gender,
        bloodGroup: 'O+',
        phone: patientInfo.contactNumber.trim(),
        email: `${patientInfo.name.trim().toLowerCase().replace(/\s+/g, '.')}@demo.com`,
        city: 'Pune',
        state: 'Maharashtra',
        emergencyContact: patientInfo.contactNumber.trim(),
        allergies: ['None Known'],
        chronicConditions: medicalInfo.medicalHistory.trim()
          ? [medicalInfo.medicalHistory.trim()]
          : [],
        vitals: {
          bloodPressure: '120/80 mmHg',
          heartRate: '74 bpm',
          spo2: '98%',
          fastingGlucose: '95 mg/dL',
        },
      };
      setPatients((prev) => [targetPatient, ...prev]);

      // Grant doctor consent for newly registered patient record created by this doctor
      const today = new Date().toISOString().split('T')[0];
      const nextYear = new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0];
      setConsents((prev) => [
        {
          id: `CNS-${5000 + prev.length + 1}`,
          patientId: targetPatient.id,
          requesterId: doctor.id,
          requesterName: doctor.name,
          requesterRole: 'doctor',
          organization: doctor.hospital,
          purpose: 'Primary clinical record creation and care management',
          scope: ['Medical Records', 'Prescriptions', 'Lab Reports'],
          status: 'Approved',
          requestedAt: today,
          updatedAt: today,
          validUntil: nextYear,
        },
        ...prev,
      ]);
    } else {
      // Ensure doctor has consent if they don't already have it
      const existingConsent = consents.find(
        (c) =>
          c.patientId === targetPatient.id &&
          c.requesterId === doctor.id &&
          c.status === 'Approved'
      );
      if (!existingConsent) {
        const today = new Date().toISOString().split('T')[0];
        const nextYear = new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0];
        setConsents((prev) => [
          {
            id: `CNS-${5000 + prev.length + 1}`,
            patientId: targetPatient.id,
            requesterId: doctor.id,
            requesterName: doctor.name,
            requesterRole: 'doctor',
            organization: doctor.hospital,
            purpose: 'Clinical consultation record update',
            scope: ['Medical Records', 'Prescriptions', 'Lab Reports'],
            status: 'Approved',
            requestedAt: today,
            updatedAt: today,
            validUntil: nextYear,
          },
          ...prev,
        ]);
      }
    }

    let createdRxId = null;
    if (prescriptionInfo.medicineName && prescriptionInfo.medicineName.trim()) {
      const rx = createPrescription({
        patientId: targetPatient.id,
        doctorId: doctor.id,
        doctorName: medicalInfo.doctorName.trim() || doctor.name,
        diagnosis: medicalInfo.diagnosis.trim(),
        notes:
          prescriptionInfo.instructions.trim() ||
          'Issued alongside new patient medical record.',
        medicines: [
          {
            name: prescriptionInfo.medicineName.trim(),
            dosage: prescriptionInfo.dosage.trim() || '1 tablet',
            frequency: prescriptionInfo.frequency.trim() || 'Once daily',
            duration: prescriptionInfo.duration.trim() || '7 days',
            instructions:
              prescriptionInfo.instructions.trim() || 'Take as directed by physician',
            dispensed: false,
          },
        ],
      });
      createdRxId = rx.id;
    }

    const prescriptionSummary = prescriptionInfo.medicineName?.trim()
      ? `${prescriptionInfo.medicineName.trim()} (${prescriptionInfo.dosage.trim()}, ${prescriptionInfo.frequency.trim()} for ${prescriptionInfo.duration.trim()})`
      : 'No medication prescribed';

    const newRecord = addMedicalRecord({
      patientId: targetPatient.id,
      doctorId: doctor.id,
      doctorName: medicalInfo.doctorName.trim() || doctor.name,
      hospitalName: medicalInfo.hospitalName.trim() || doctor.hospital,
      department: doctor.specialization?.split('&')[0].trim() || 'General Medicine',
      date: medicalInfo.consultationDate,
      title: medicalInfo.recordTitle.trim(),
      category: recordInfo.recordType,
      status: recordInfo.recordStatus,
      followUpDate: recordInfo.followUpDate || null,
      symptoms: medicalInfo.symptoms.trim(),
      medicalHistory: medicalInfo.medicalHistory.trim(),
      diagnosis: medicalInfo.diagnosis.trim(),
      prescriptionSummary,
      prescriptionId: createdRxId,
      notes: medicalInfo.medicalNotes.trim(),
    });

    return { record: newRecord, patient: targetPatient, prescriptionId: createdRxId };
  };

  const createPrescription = (rxData) => {
    const newRx = {
      id: `RX-${2000 + prescriptions.length + 1}`,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
      dispensedAt: null,
      pharmacyId: rxData.pharmacyId || 'PHM-301',
      ...rxData,
    };

    setPrescriptions((prev) => [newRx, ...prev]);

    pushNotification({
      targetRole: 'patient',
      targetEntityId: newRx.patientId,
      title: 'New Digital Prescription Issued',
      message: `${newRx.doctorName} issued prescription ${newRx.id} for ${newRx.diagnosis}.`,
      type: 'info',
    });
    pushNotification({
      targetRole: 'pharmacy',
      targetEntityId: newRx.pharmacyId,
      title: 'New E-Prescription Queued',
      message: `Prescription ${newRx.id} issued for patient ${newRx.patientId}.`,
      type: 'info',
    });

    addActivityLog(
      `${newRx.doctorName} (${newRx.doctorId})`,
      'doctor',
      'PRESCRIPTION_CREATED',
      `Issued ${newRx.id} with ${newRx.medicines.length} medicine(s) for ${newRx.patientId}`
    );

    return newRx;
  };

  const toggleMedicineDispensed = (rxId, medIndex, actorName = 'Pharmacy Staff') => {
    setPrescriptions((prev) =>
      prev.map((rx) => {
        if (rx.id !== rxId) return rx;
        const updatedMeds = rx.medicines.map((m, idx) =>
          idx === medIndex ? { ...m, dispensed: !m.dispensed } : m
        );
        const dispensedCount = updatedMeds.filter((m) => m.dispensed).length;
        const nextStatus =
          dispensedCount === 0
            ? 'Pending'
            : dispensedCount === updatedMeds.length
            ? 'Fulfilled'
            : 'Partially Dispensed';
        return {
          ...rx,
          medicines: updatedMeds,
          status: nextStatus,
          dispensedAt: dispensedCount > 0 ? nowTimestamp() : null,
        };
      })
    );

    addActivityLog(
      actorName,
      'pharmacy',
      'MEDICINE_DISPENSE_TOGGLED',
      `Updated dispensing item #${medIndex + 1} on prescription ${rxId}`
    );
  };

  const markPrescriptionFulfilled = (rxId, actorName = 'Pharmacy Staff') => {
    const target = prescriptions.find((rx) => rx.id === rxId);
    if (!target) return;

    setPrescriptions((prev) =>
      prev.map((rx) =>
        rx.id === rxId
          ? {
              ...rx,
              status: 'Fulfilled',
              dispensedAt: nowTimestamp(),
              medicines: rx.medicines.map((m) => ({ ...m, dispensed: true })),
            }
          : rx
      )
    );

    pushNotification({
      targetRole: 'patient',
      targetEntityId: target.patientId,
      title: 'Prescription Fulfilled',
      message: `Your prescription ${rxId} has been completely dispensed by ${actorName}.`,
      type: 'success',
    });

    addActivityLog(
      actorName,
      'pharmacy',
      'PRESCRIPTION_FULFILLED',
      `Marked prescription ${rxId} as Fulfilled for ${target.patientId}`
    );
  };

  const updateLabReport = (reportId, updates, actorName = 'Lab Technician') => {
    const target = labReports.find((r) => r.id === reportId);
    if (!target) return;

    const today = new Date().toISOString().split('T')[0];
    const nextStatus = updates.status || target.status;

    setLabReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              ...updates,
              completedDate: nextStatus === 'Completed' ? updates.completedDate || today : r.completedDate,
            }
          : r
      )
    );

    if (nextStatus === 'Completed') {
      pushNotification({
        targetRole: 'patient',
        targetEntityId: target.patientId,
        title: 'Lab Report Ready',
        message: `${target.testName} (${reportId}) is now Completed and available in your locker.`,
        type: 'success',
      });
      pushNotification({
        targetRole: 'doctor',
        targetEntityId: target.doctorId,
        title: 'Lab Results Published',
        message: `${target.testName} (${reportId}) for patient ${target.patientId} is ready for review.`,
        type: 'info',
      });
    }

    addActivityLog(
      actorName,
      'laboratory',
      'LAB_REPORT_UPDATED',
      `Updated ${reportId} (${target.testName}) status to ${nextStatus}`
    );
  };

  const addLabReportEntry = (reportData, actorName = 'Lab Technician') => {
    const today = new Date().toISOString().split('T')[0];
    const newReport = {
      id: `LBR-${3000 + labReports.length + 1}`,
      requestedDate: today,
      completedDate: reportData.status === 'Completed' ? today : null,
      status: reportData.status || 'Completed',
      priority: reportData.priority || 'Routine',
      results: reportData.results || [],
      ...reportData,
    };

    setLabReports((prev) => [newReport, ...prev]);

    pushNotification({
      targetRole: 'patient',
      targetEntityId: newReport.patientId,
      title: 'New Laboratory Report Uploaded',
      message: `${newReport.labName} uploaded ${newReport.testName} (${newReport.id}).`,
      type: 'success',
    });

    addActivityLog(
      actorName,
      'laboratory',
      'LAB_REPORT_UPLOADED',
      `Uploaded simulated report ${newReport.id} (${newReport.testName}) for ${newReport.patientId}`
    );

    return newReport;
  };

  const bookAppointment = (aptData) => {
    const newApt = {
      id: `APT-${4000 + appointments.length + 1}`,
      status: 'Upcoming',
      ...aptData,
    };
    setAppointments((prev) => [newApt, ...prev]);

    pushNotification({
      targetRole: 'doctor',
      targetEntityId: newApt.doctorId,
      title: 'New Appointment Scheduled',
      message: `Patient ${newApt.patientId} booked a ${newApt.type} on ${newApt.date} at ${newApt.time}.`,
      type: 'info',
    });

    addActivityLog(
      `Patient (${newApt.patientId})`,
      'patient',
      'APPOINTMENT_BOOKED',
      `Booked ${newApt.id} with ${newApt.doctorName} on ${newApt.date}`
    );

    return newApt;
  };

  const updateAppointmentStatus = (aptId, status) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === aptId ? { ...a, status } : a))
    );
  };

  const updatePatientProfile = (patientId, updates) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, ...updates } : p))
    );
    addActivityLog(
      `Patient (${patientId})`,
      'patient',
      'PROFILE_UPDATED',
      `Updated personal contact/health profile details`
    );
  };

  const markNotificationRead = (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = (entityId, role) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.targetEntityId === entityId || n.targetRole === role
          ? { ...n, read: true }
          : n
      )
    );
  };

  return (
    <HealthContext.Provider
      value={{
        patients,
        doctors,
        facilities,
        records,
        prescriptions,
        labReports,
        appointments,
        consents,
        notifications,
        activityLogs,
        hasConsent,
        getConsentForPair,
        requestConsent,
        respondToConsent,
        revokeConsent,
        addMedicalRecord,
        createCompletePatientRecord,
        createPrescription,
        toggleMedicineDispensed,
        markPrescriptionFulfilled,
        updateLabReport,
        addLabReportEntry,
        bookAppointment,
        updateAppointmentStatus,
        updatePatientProfile,
        markNotificationRead,
        markAllNotificationsRead,
        addActivityLog,
      }}
    >
      {children}
    </HealthContext.Provider>
  );
}

export function useHealth() {
  const ctx = useContext(HealthContext);
  if (!ctx) {
    throw new Error('useHealth must be used inside a HealthProvider');
  }
  return ctx;
}
