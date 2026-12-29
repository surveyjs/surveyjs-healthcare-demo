import React, { useRef } from 'react';
import { Model } from 'survey-core';
import { OpenFormBuilder } from '../components/modals/PatientDialogs';
import { SurveyRenderer } from '../survey/SurveyRenderer';
import { patientRepository } from '../repositories/patientRepository';
import { Patient } from '../types/patient';
import { editFormAction, PageHeading, panelClass, useDocumentTitle, useFormSchema } from '../ui/components';

/** Sample answers for Prefill Demo Data. Masked fields take the unmasked value. */
const DEMO_PATIENT: Record<string, string> = {
  first_name: 'Charlotte',
  last_name: 'Whitfield',
  date_of_birth: '1988-06-14',
  gender: 'female',
  phone_number: '07700900123',
  'nhs-number': '9991234567',
  email: 'charlotte.whitfield@example.com',
  'address-line-1': '24 Elm Grove',
  'address-line-2': 'Flat 3',
  'town-city': 'Leeds',
  county: 'West Yorkshire',
  postcode: 'LS611AB',
  country: 'United Kingdom',
  emergency_contact_full_name: 'Daniel Whitfield',
  emergency_contact_phone_number: '07700900456',
  emergency_contact_relationship: 'spouse-partner',
  insurance_provider: 'cigna',
  known_allergies: 'Penicillin (rash)',
};

function prefillDemoData(model: Model) {
  const active = document.activeElement;
  if (active instanceof HTMLElement) active.blur();
  Object.entries(DEMO_PATIENT).forEach(([name, value]) => {
    // The form can be customized in the builder, so skip removed and read-only questions.
    const question = model.getQuestionByName(name);
    if (question && !question.isReadOnly) question.value = value;
  });
  model.pages.forEach((page) => page.clearErrors());
}

interface RegisterPatientPageProps {
  onPatientCreated: (patient: Patient) => void;
  onOpenFormBuilder: OpenFormBuilder;
}

export const RegisterPatientPage: React.FC<RegisterPatientPageProps> = ({ onPatientCreated, onOpenFormBuilder }) => {
  useDocumentTitle('Register Patient');
  const schema = useFormSchema('patient-registration');
  const model = useRef<Model | null>(null);

  return (
    <>
      <PageHeading
        title="Register Patient"
        description="Enter new patient details using the registration form. All required fields are marked with *."
        icon="user-plus"
      />
      <section className={panelClass}>
        <SurveyRenderer
          id="registration-form"
          schema={schema}
          onModelReady={(m) => (model.current = m)}
          onSave={(data) =>
            patientRepository
              .createPatientFromSurvey(data)
              .then(onPatientCreated)
              .catch((e) => console.error('Failed to create patient:', e))
          }
          actions={[
            {
              id: 'prefill-demo-data',
              title: 'Prefill Demo Data',
              css: 'clinic-clear',
              visibleIndex: 40,
              showTitle: true,
              disableShrink: true,
              action: () => model.current && prefillDemoData(model.current),
            },
            { id: 'reset-registration', title: 'Reset', css: 'clinic-clear', action: () => model.current?.clear(true, false) },
            editFormAction('patient-registration', 'Edit Patient Registration Form', () =>
              onOpenFormBuilder('patient-registration'),
            ),
          ]}
        />
      </section>
    </>
  );
};
