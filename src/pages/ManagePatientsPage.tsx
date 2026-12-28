import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RecordBrowser } from '../components/RecordBrowser';
import { OpenFormBuilder, PatientDialog, PatientDialogs } from '../components/modals/PatientDialogs';
import { patientRepository } from '../repositories/patientRepository';
import { Patient } from '../types/patient';
import { Button, cx, PageHeading, panelClass, useDocumentTitle } from '../ui/components';
import { dateOfBirthWithAge, formatDate, formatPhone, fullName, patientAddress, toIsoDate } from '../ui/format';

const PAGE_SIZE = 10;

const PANEL_ELEMENTS = [
  { type: 'text', name: 'name', title: 'Patient name', visible: false },
  { type: 'text', name: 'nhsDigits', title: 'NHS number', visible: false },
  { type: 'text', name: 'dateOfBirth', title: 'Date of birth', inputType: 'date', visible: false },
  { type: 'text', name: 'phoneDigits', title: 'Phone', visible: false },
  { type: 'text', name: 'registeredDate', title: 'Registered', inputType: 'date', visible: false },
  { type: 'text', name: 'firstName', title: 'First name', readOnly: true },
  { type: 'text', name: 'lastName', title: 'Last name', readOnly: true, startWithNewLine: false },
  { type: 'text', name: 'dobDisplay', title: 'Date of birth', readOnly: true },
  { type: 'text', name: 'nhs', title: 'NHS number', readOnly: true, startWithNewLine: false },
  { type: 'text', name: 'phone', title: 'Phone', readOnly: true },
  { type: 'text', name: 'registered', title: 'Registered', readOnly: true, startWithNewLine: false },
  { type: 'text', name: 'address', title: 'Address', readOnly: true },
];

const FILTER_FIELDS = [{ name: 'dateOfBirth' }, { name: 'registeredDate', showInQuickFilters: false }];

interface ManagePatientsPageProps {
  onOpenFormBuilder: OpenFormBuilder;
  showToast: (message: string) => void;
}

export const ManagePatientsPage: React.FC<ManagePatientsPageProps> = ({ onOpenFormBuilder, showToast }) => {
  useDocumentTitle('Manage Patients');
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [dialog, setDialog] = useState<PatientDialog | null>(null);

  useEffect(() => {
    const load = () =>
      patientRepository
        .getAllPatients()
        .then(setPatients)
        .catch((e) => console.error('Failed to load patients:', e));
    load();
    return patientRepository.subscribe(load);
  }, []);

  const records = useMemo(
    () =>
      patients.map((patient) => ({
        id: patient.id,
        panel: {
          id: patient.id,
          name: fullName(patient),
          firstName: patient.firstName,
          lastName: patient.lastName,
          nhsDigits: patient.nhsNumber.replace(/\s/g, ''),
          dateOfBirth: toIsoDate(patient.dateOfBirth),
          dobDisplay: dateOfBirthWithAge(patient),
          nhs: patient.nhsNumber,
          phone: formatPhone(patient.phoneNumber),
          phoneDigits: String(patient.phoneNumber || '').replace(/\D/g, ''),
          registered: formatDate(patient.registeredDate),
          registeredDate: toIsoDate(patient.registeredDate),
          address: patientAddress(patient),
        },
      })),
    [patients],
  );

  return (
    <>
      <PageHeading
        title="Manage Patients"
        description="Search by name, NHS number, phone, or address. Open a profile, record a visit, or update the patient."
        icon="users"
        action={
          <Button icon="settings" size="sm" onClick={() => onOpenFormBuilder('patient-search')}>
            Edit Search Form
          </Button>
        }
      />
      <section className={cx(panelClass, 'search-panel')}>
        <RecordBrowser
          kind="panel"
          hostId="records-patients"
          records={records}
          panelElements={PANEL_ELEMENTS}
          filterFields={FILTER_FIELDS}
          searchFields={['name', 'nhsDigits', 'nhs', 'phoneDigits', 'phone', 'address']}
          searchPlaceholder="Name, NHS number, phone, or address"
          templateTitle="{panel.name}"
          pageSize={PAGE_SIZE}
          noEntriesText="No patients matched your search"
          getPanelActions={(id) => {
            const patient = patients.find((item) => item.id === id);
            if (!patient) return [];
            const name = fullName(patient);
            return [
              {
                id: 'open-profile',
                title: 'Open Profile',
                ariaLabel: `Open Profile: ${name}`,
                run: () => navigate(`/patients/${patient.id}`),
              },
              { id: 'record-visit', title: `Record Visit: ${name}`, run: () => setDialog({ kind: 'visit', patient }) },
              {
                id: 'add-prescription',
                title: `Add Prescription: ${name}`,
                run: () => setDialog({ kind: 'prescription', patient }),
              },
              { id: 'edit-patient', title: `Edit Patient: ${name}`, run: () => setDialog({ kind: 'edit-patient', patient }) },
            ];
          }}
        />
      </section>
      <PatientDialogs
        dialog={dialog}
        onClose={() => setDialog(null)}
        onSaved={showToast}
        onOpenBuilder={(formId, reopen) => {
          setDialog(null);
          onOpenFormBuilder(formId, () => setDialog(reopen));
        }}
      />
    </>
  );
};
