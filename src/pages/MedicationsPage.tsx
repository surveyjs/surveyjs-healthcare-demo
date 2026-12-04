import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RecordBrowser } from '../components/RecordBrowser';
import { OpenFormBuilder, PatientDialog, PatientDialogs } from '../components/modals/PatientDialogs';
import { Patient } from '../types/patient';
import { Button, PageHeading, panelClass, useDocumentTitle } from '../ui/components';
import { formatDate, toIsoDate } from '../ui/format';
import { flattenMedicationRows } from '../utils/medicationTable';

const PAGE_SIZE = 2;

const COLUMNS = [
  { name: 'patientName', title: 'Patient', cellType: 'text', readOnly: true },
  { name: 'nhsNumber', title: 'NHS number', cellType: 'text', readOnly: true },
  { name: 'nhsDigits', title: 'NHS number', cellType: 'text', readOnly: true, visible: false },
  { name: 'medication', title: 'Medication', cellType: 'text', readOnly: true },
  { name: 'startDate', title: 'Start date', cellType: 'text', inputType: 'date', readOnly: true },
  { name: 'endDate', title: 'End date', cellType: 'text', readOnly: true },
  { name: 'status', title: 'Status', cellType: 'dropdown', choices: ['Active', 'Completed'], readOnly: true },
];

const FILTER_FIELDS = [
  { name: 'patientName', showInQuickFilters: false },
  { name: 'nhsNumber', showInQuickFilters: false },
  { name: 'nhsDigits', showInQuickFilters: false },
  { name: 'medication', showInQuickFilters: false },
  { name: 'startDate', showInQuickFilters: false },
  { name: 'endDate', showInQuickFilters: false },
  { name: 'status' },
];

export function MedicationsPage({
  patients,
  onOpenFormBuilder,
}: {
  patients: Patient[];
  onOpenFormBuilder: OpenFormBuilder;
}) {
  useDocumentTitle('Medication');
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<PatientDialog | null>(null);
  const rows = useMemo(() => flattenMedicationRows(patients), [patients]);
  const records = useMemo(
    () =>
      rows.map((row) => ({
        id: `${row.patientId}:${row.prescription.id}`,
        cells: {
          patientName: row.patientName,
          nhsNumber: row.nhsNumber,
          nhsDigits: row.nhsNumber.replace(/\s/g, ''),
          medication: row.medication,
          startDate: toIsoDate(row.startDate),
          endDate: row.endDate === 'Ongoing' ? 'Ongoing' : formatDate(row.endDate),
          status: row.status,
        },
      })),
    [rows],
  );

  return (
    <>
      <PageHeading
        title="Practice Medication Overview"
        description="View active and past medication records across all registered patients."
        icon="clipboard"
        action={
          <Button
            icon="settings"
            size="sm"
            className="self-start max-md:w-full max-md:whitespace-normal md:ml-16.5 xl:mt-1 xl:ml-0"
            onClick={() => onOpenFormBuilder('add-new-prescription')}
          >
            Edit Medication Prescription Form
          </Button>
        }
      />
      <section className={panelClass}>
        <RecordBrowser
          kind="matrix"
          hostId="records-medications"
          records={records}
          columns={COLUMNS}
          filterFields={FILTER_FIELDS}
          searchFields={['patientName', 'nhsNumber', 'nhsDigits', 'medication']}
          searchPlaceholder="Patient, NHS number, or medication"
          pageSize={PAGE_SIZE}
          getRowActions={(id) => {
            const row = rows.find((item) => `${item.patientId}:${item.prescription.id}` === id);
            if (!row) return [];
            return [
              {
                id: 'open-profile',
                title: 'Open Profile',
                ariaLabel: `Open Profile: ${row.patientName}`,
                run: () => navigate(`/patients/${row.patientId}`),
              },
              {
                id: 'view-medication',
                title: 'View',
                ariaLabel: 'View Medication Record',
                run: () => setDialog({ kind: 'view-medication', prescription: row.prescription }),
              },
            ];
          }}
        />
      </section>
      <PatientDialogs dialog={dialog} onClose={() => setDialog(null)} onSaved={() => undefined} />
    </>
  );
}
