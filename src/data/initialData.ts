import { Patient, Prescription, Visit } from '../types/patient';
import { DemoUser } from '../types/auth';

interface ExtraClinicPatient {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'female' | 'male';
  town: string;
  postcode: string;
  line: string;
  allergy: string;
  registered: string;
  visits: Array<[string, string, string, string, string, string, string]>;
  prescription?: [string, string, string, string, string, string];
}

function groupedDigits(value: number): string {
  const digits = String(value).padStart(10, '0');
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

function ukMobile(prefix: string, index: number): string {
  return `07700 ${prefix}${String(index).padStart(4, '0')}`;
}

function extraClinicPatients(): Patient[] {
  const rows: ExtraClinicPatient[] = [
    { firstName: 'Hannah', lastName: 'Wright', dateOfBirth: '1994-02-11', gender: 'female', town: 'Bristol', postcode: 'BS3 1AB', line: '18 North Street', allergy: 'None reported', registered: '02/03/2020', visits: [['2024-06-03', '09:10', 'GP Consultation', 'Dr. Sarah Miller', 'Wheeze after a cold', 'Post-viral cough', 'Saline and review in two weeks']], prescription: ['Beclometasone 100mcg Inhaler', 'Twice daily', '2 puffs', '03/06/2024', 'Ongoing', 'Inhale two puffs morning and evening.'] },
    { firstName: 'James', lastName: 'Cooper', dateOfBirth: '1981-08-19', gender: 'male', town: 'Bath', postcode: 'BA1 4RT', line: '6 Circus Mews', allergy: 'Codeine (nausea)', registered: '14/11/2017', visits: [['2024-05-21', '11:40', 'Follow-up', 'Dr. Mark Jones', 'Statin review', 'Hyperlipidaemia', 'Continue atorvastatin']], prescription: ['Atorvastatin 20mg Tablets', 'Once daily', '1 tablet', '21/05/2024', 'Ongoing', 'Take one tablet at night.'] },
    { firstName: 'Amelia', lastName: 'Hughes', dateOfBirth: '1999-12-01', gender: 'female', town: 'Cardiff', postcode: 'CF10 1AA', line: '41 Bute Street', allergy: 'Hay fever', registered: '09/04/2021', visits: [['2024-04-02', '14:05', 'Acute Illness', 'Nurse James Lee', 'Itchy eyes and sneezing', 'Seasonal allergic rhinitis', 'Antihistamine for the pollen season']], prescription: ['Cetirizine 10mg Tablets', 'Once daily', '1 tablet', '02/04/2024', '30/09/2024', 'Take one tablet in the morning.'] },
    { firstName: 'Noah', lastName: 'Carter', dateOfBirth: '1972-05-28', gender: 'male', town: 'Leeds', postcode: 'LS1 4DY', line: '9 The Headrow', allergy: 'None reported', registered: '22/01/2016', visits: [['2024-03-18', '08:30', 'Routine', 'Dr. Sarah Miller', 'Diabetes annual review', 'Type 2 diabetes', 'Keep metformin and check HbA1c in six months'], ['2023-09-12', '10:00', 'Follow-up', 'Dr. Mark Jones', 'Foot check', 'Low risk feet', 'Annual podiatry recall']], prescription: ['Metformin 500mg Tablets', 'Twice daily', '1 tablet', '18/03/2024', 'Ongoing', 'Take with breakfast and evening meal.'] },
    { firstName: 'Isla', lastName: 'Morgan', dateOfBirth: '2003-07-07', gender: 'female', town: 'Bristol', postcode: 'BS6 5JL', line: '27 Cotham Road', allergy: 'Peanuts (urticaria)', registered: '18/08/2023', visits: [['2024-07-15', '16:20', 'GP Consultation', 'Dr. Sarah Miller', 'Acne flare', 'Acne vulgaris', 'Topical retinoid at night']], prescription: ['Adapalene 0.1% Gel', 'Once daily', '1 application', '15/07/2024', 'Ongoing', 'Apply a thin layer at night.'] },
    { firstName: 'Leo', lastName: 'Phillips', dateOfBirth: '1964-10-30', gender: 'male', town: 'York', postcode: 'YO1 7HH', line: '3 Stonegate', allergy: 'None reported', registered: '05/05/2015', visits: [['2024-02-08', '09:50', 'Routine', 'Dr. Mark Jones', 'Blood pressure check', 'Hypertension', 'Amlodipine dose unchanged']], prescription: ['Ramipril 5mg Capsules', 'Once daily', '1 capsule', '08/02/2024', 'Ongoing', 'Take one capsule each morning.'] },
    { firstName: 'Freya', lastName: 'Edwards', dateOfBirth: '1991-04-16', gender: 'female', town: 'Exeter', postcode: 'EX1 1QA', line: '14 Cathedral Yard', allergy: 'Latex (rash)', registered: '27/09/2019', visits: [['2024-01-29', '13:15', 'Consultation', 'Nurse James Lee', 'Contraception review', 'No abnormality', 'Continue current method']], prescription: ['Desogestrel 75mcg Tablets', 'Once daily', '1 tablet', '29/01/2024', 'Ongoing', 'Take one tablet at the same time each day.'] },
    { firstName: 'Arthur', lastName: 'Bell', dateOfBirth: '1958-03-03', gender: 'male', town: 'Bristol', postcode: 'BS8 4DR', line: '52 Pembroke Road', allergy: 'None reported', registered: '11/12/2014', visits: [['2024-06-19', '10:45', 'GP Consultation', 'Dr. Mark Jones', 'Knee pain on stairs', 'Osteoarthritis of the knee', 'Physiotherapy and paracetamol']], prescription: ['Paracetamol 500mg Tablets', 'Four times daily', '2 tablets', '19/06/2024', '19/07/2024', 'Do not exceed eight tablets in 24 hours.'] },
    { firstName: 'Chloe', lastName: 'Ward', dateOfBirth: '1987-09-25', gender: 'female', town: 'Bath', postcode: 'BA2 4LU', line: '8 Lyncombe Hill', allergy: 'Ibuprofen (wheeze)', registered: '03/06/2018', visits: [['2024-05-06', '15:00', 'Acute Illness', 'Dr. Sarah Miller', 'Burning when passing urine', 'Urinary tract infection', 'Three-day antibiotic course']], prescription: ['Nitrofurantoin 100mg Capsules', 'Twice daily', '1 capsule', '06/05/2024', '09/05/2024', 'Take with food for three days.'] },
    { firstName: 'Henry', lastName: 'Scott', dateOfBirth: '1976-01-09', gender: 'male', town: 'Manchester', postcode: 'M1 1AE', line: '21 Piccadilly', allergy: 'None reported', registered: '16/02/2022', visits: [['2024-04-11', '12:25', 'Follow-up', 'Dr. Mark Jones', 'Gout flare settled', 'Gout', 'Allopurinol once the flare has settled']], prescription: ['Allopurinol 100mg Tablets', 'Once daily', '1 tablet', '11/04/2024', 'Ongoing', 'Take after food with plenty of water.'] },
    { firstName: 'Lily', lastName: 'Turner', dateOfBirth: '2000-11-22', gender: 'female', town: 'Bristol', postcode: 'BS1 6QA', line: '4 Queen Charlotte Street', allergy: 'None reported', registered: '29/10/2024', visits: [['2024-10-29', '09:00', 'Routine', 'Nurse James Lee', 'New patient health check', 'Fit', 'No treatment required']] },
    { firstName: 'Jack', lastName: 'Foster', dateOfBirth: '1993-06-14', gender: 'male', town: 'Cardiff', postcode: 'CF24 3AB', line: '77 City Road', allergy: 'Penicillin (rash)', registered: '07/07/2020', visits: [['2024-03-27', '17:10', 'Acute Illness', 'Dr. Sarah Miller', 'Cough and green sputum', 'Acute bronchitis', 'No antibiotic. Review if fever returns']], prescription: ['Doxycycline 100mg Capsules', 'Once daily', '1 capsule', '27/03/2024', '03/04/2024', 'Take with a full glass of water.'] },
    { firstName: 'Evie', lastName: 'Barnes', dateOfBirth: '1984-02-02', gender: 'female', town: 'Leeds', postcode: 'LS2 9JT', line: '15 Merrion Way', allergy: 'None reported', registered: '21/03/2019', visits: [['2024-08-01', '11:05', 'GP Consultation', 'Dr. Mark Jones', 'Low mood for six weeks', 'Mild depressive episode', 'Talking therapy referral']], prescription: ['Sertraline 50mg Tablets', 'Once daily', '1 tablet', '01/08/2024', 'Ongoing', 'Take in the morning. Review in four weeks.'] },
    { firstName: 'Oscar', lastName: 'Reed', dateOfBirth: '1969-07-18', gender: 'male', town: 'York', postcode: 'YO31 7TQ', line: '29 Heworth Green', allergy: 'Aspirin (indigestion)', registered: '13/09/2016', visits: [['2024-02-20', '08:15', 'Routine', 'Nurse James Lee', 'INR check', 'Atrial fibrillation', 'Warfarin dose unchanged this week']], prescription: ['Warfarin 3mg Tablets', 'Once daily', 'as directed', '20/02/2024', 'Ongoing', 'Take the dose written in the yellow book.'] },
    { firstName: 'Mia', lastName: 'Cook', dateOfBirth: '1996-05-05', gender: 'female', town: 'Exeter', postcode: 'EX4 3SR', line: '2 St Davids Hill', allergy: 'None reported', registered: '04/01/2023', visits: [['2024-06-28', '14:40', 'Consultation', 'Dr. Sarah Miller', 'Heartburn after meals', 'Gastro-oesophageal reflux', 'Reduce late meals and start a PPI']], prescription: ['Omeprazole 20mg Capsules', 'Once daily', '1 capsule', '28/06/2024', '28/07/2024', 'Take before breakfast for four weeks.'] },
    { firstName: 'George', lastName: 'Price', dateOfBirth: '1955-12-12', gender: 'male', town: 'Bristol', postcode: 'BS7 9EH', line: '63 Gloucester Road', allergy: 'None reported', registered: '30/04/2013', visits: [['2024-01-16', '10:20', 'Follow-up', 'Dr. Mark Jones', 'Breathless on hills', 'COPD', 'Inhaler technique checked'], ['2023-11-02', '09:35', 'Acute Illness', 'Dr. Sarah Miller', 'More sputum for three days', 'Infective exacerbation of COPD', 'Rescue pack used']] },
    { firstName: 'Ruby', lastName: 'Shaw', dateOfBirth: '2002-03-21', gender: 'female', town: 'Bath', postcode: 'BA1 5JU', line: '11 George Street', allergy: 'Cats (rhinitis)', registered: '12/12/2022', visits: [['2024-09-04', '15:55', 'GP Consultation', 'Nurse James Lee', 'Sore throat, no fever', 'Viral upper respiratory infection', 'Fluids and rest']], prescription: ['Benzydamine 0.15% Spray', 'As needed', '2 sprays', '04/09/2024', '11/09/2024', 'Spray onto the sore area up to six times a day.'] },
    { firstName: 'Alfie', lastName: 'Gray', dateOfBirth: '1989-10-08', gender: 'male', town: 'Manchester', postcode: 'M4 1HQ', line: '5 Ancoats Lane', allergy: 'None reported', registered: '19/06/2021', visits: [['2024-07-22', '13:30', 'Routine', 'Dr. Sarah Miller', 'Mole on the shoulder', 'Benign naevus', 'Photograph and review in six months']] },
    { firstName: 'Ella', lastName: 'Powell', dateOfBirth: '1979-08-27', gender: 'female', town: 'Cardiff', postcode: 'CF11 9LJ', line: '44 Cathedral Road', allergy: 'Morphine (itch)', registered: '08/08/2018', visits: [['2024-05-14', '09:25', 'GP Consultation', 'Dr. Mark Jones', 'Heavy periods', 'Menorrhagia', 'Trial tranexamic acid on period days']], prescription: ['Tranexamic Acid 500mg Tablets', 'Three times daily', '2 tablets', '14/05/2024', 'Ongoing', 'Start on the first day of bleeding, for up to four days.'] },
    { firstName: 'Harry', lastName: 'Jenkins', dateOfBirth: '1998-01-31', gender: 'male', town: 'Leeds', postcode: 'LS6 2AB', line: '17 Hyde Park Road', allergy: 'None reported', registered: '25/02/2024', visits: [['2024-02-25', '11:55', 'Acute Illness', 'Dr. Sarah Miller', 'Twisted ankle playing football', 'Ankle sprain', 'RICE and a short course of anti-inflammatory gel']], prescription: ['Ibuprofen 5% Gel', 'Three times daily', '1 application', '25/02/2024', '10/03/2024', 'Rub a thin layer into the ankle.'] },
    { firstName: 'Daisy', lastName: 'Russell', dateOfBirth: '1961-06-06', gender: 'female', town: 'York', postcode: 'YO10 3DD', line: '8 Fishergate', allergy: 'Sulphonamides (rash)', registered: '17/10/2015', visits: [['2024-04-30', '08:50', 'Follow-up', 'Nurse James Lee', 'Thyroid blood test review', 'Hypothyroidism', 'Levothyroxine dose unchanged']], prescription: ['Levothyroxine 75mcg Tablets', 'Once daily', '1 tablet', '30/04/2024', 'Ongoing', 'Take on an empty stomach, 30 minutes before breakfast.'] },
    { firstName: 'Freddie', lastName: 'Brooks', dateOfBirth: '1974-09-09', gender: 'male', town: 'Exeter', postcode: 'EX2 4AA', line: '90 Alphington Road', allergy: 'None reported', registered: '06/06/2017', visits: [['2024-08-12', '16:05', 'Consultation', 'Dr. Mark Jones', 'Red scaly patches on elbows', 'Plaque psoriasis', 'Vitamin D analogue ointment']], prescription: ['Calcipotriol 50mcg/g Ointment', 'Twice daily', '1 application', '12/08/2024', 'Ongoing', 'Apply to the plaques morning and evening.'] },
    { firstName: 'Sienna', lastName: 'Howard', dateOfBirth: '1990-12-24', gender: 'female', town: 'Bristol', postcode: 'BS4 3DE', line: '12 Wells Road', allergy: 'None reported', registered: '01/09/2020', visits: [['2024-03-05', '12:00', 'GP Consultation', 'Dr. Sarah Miller', 'Migraine with visual aura', 'Migraine with aura', 'Sumatriptan at onset. No combined pill']], prescription: ['Sumatriptan 100mg Tablets', 'As needed', '1 tablet', '05/03/2024', 'Ongoing', 'Take one tablet at the start of the headache.'] },
  ];

  return rows.map((row, index) => {
    const id = `p-${row.firstName}-${row.lastName}`.toLowerCase();
    const visits: Visit[] = row.visits.map((visit, visitIndex) => ({
      id: `${id}-v${visitIndex + 1}`,
      visitDate: visit[0],
      visitTime: visit[1],
      visitType: visit[2],
      practitioner: visit[3],
      reasonForVisit: visit[4],
      diagnosis: visit[5],
      treatmentRecommendations: visit[6],
    }));
    const prescriptions: Prescription[] = row.prescription
      ? [{
          id: `${id}-rx1`,
          medication: row.prescription[0],
          frequency: row.prescription[1],
          dosage: row.prescription[2],
          unit: 'dose(s)',
          startDate: row.prescription[3],
          endDate: row.prescription[4],
          instructions: row.prescription[5],
          status: 'Active',
        }]
      : [];
    return {
      id,
      firstName: row.firstName,
      lastName: row.lastName,
      dateOfBirth: row.dateOfBirth,
      gender: row.gender,
      phoneNumber: ukMobile('91', index + 1),
      nhsNumber: groupedDigits(3100000001 + index),
      email: `${row.firstName}.${row.lastName}@example.co.uk`.toLowerCase(),
      address: {
        addressLine1: row.line,
        townCity: row.town,
        postcode: row.postcode,
        country: 'United Kingdom',
      },
      emergencyContact: {
        fullName: `Pat ${row.lastName}`,
        phoneNumber: ukMobile('92', index + 1),
        relationship: index % 2 === 0 ? 'sibling' : 'spouse-partner',
      },
      insuranceProvider: 'none',
      knownAllergies: row.allergy,
      registeredDate: row.registered,
      status: 'Active',
      visits,
      prescriptions,
    };
  });
}

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'p-emma-thompson',
    firstName: 'Emma',
    lastName: 'Thompson',
    dateOfBirth: '1985-03-14',
    age: 39,
    gender: 'female',
    phoneNumber: '07700 900123',
    nhsNumber: '945 128 4567',
    email: 'emma.thompson@email.com',
    address: {
      addressLine1: '12 Oakfield Road',
      addressLine2: '',
      townCity: 'Bristol',
      county: 'City of Bristol',
      postcode: 'BS8 2PL',
      country: 'United Kingdom',
    },
    emergencyContact: {
      fullName: 'James Thompson',
      phoneNumber: '07870 112233',
      relationship: 'sibling', // Brother
    },
    insuranceProvider: 'none',
    knownAllergies: 'Penicillin (rash), Pollen (seasonal)',
    registeredDate: '12/05/2019',
    status: 'Active',
    visits: [
      {
        id: 'v1',
        visitDate: '2024-04-18',
        visitTime: '09:30',
        visitType: 'GP Consultation',
        practitioner: 'Dr. Sarah Miller',
        reasonForVisit: 'Persistent headache and fatigue',
        diagnosis: 'Tension headache',
        treatmentRecommendations: 'Advice, rest, hydration',
        symptomsNotes: 'Throbbing tension around temples. Increased work stress.',
        internalNotes: 'Patient advised to return if visual aura occurs.',
      },
      {
        id: 'v2',
        visitDate: '2024-01-12',
        visitTime: '11:00',
        visitType: 'Follow-up',
        practitioner: 'Nurse James Lee',
        reasonForVisit: 'Review blood pressure',
        diagnosis: 'Hypertension (controlled)',
        treatmentRecommendations: 'Continue medication, lifestyle advice',
        symptomsNotes: 'Blood pressure 124/82. Compliance with Amlodipine confirmed.',
        internalNotes: 'Routine 6-month check scheduled.',
      },
      {
        id: 'v3',
        visitDate: '2023-10-03',
        visitTime: '14:15',
        visitType: 'Acute Illness',
        practitioner: 'Dr. Sarah Miller',
        reasonForVisit: 'Sore throat and fever',
        diagnosis: 'Viral pharyngitis',
        treatmentRecommendations: 'Symptomatic treatment',
        symptomsNotes: 'Mild erythematous pharynx, no tonsillar exudate. Temp 37.8C.',
        internalNotes: 'Prescribed Ibuprofen for pain relief.',
      },
    ],
    prescriptions: [
      {
        id: 'rx1',
        medication: 'Amlodipine 5mg Tablets',
        frequency: 'Once daily',
        dosage: '1 tablet',
        unit: 'tablet(s)',
        startDate: '15/01/2024',
        endDate: 'Ongoing',
        instructions: 'Take one tablet each morning with water.',
        status: 'Active',
      },
      {
        id: 'rx2',
        medication: 'Ibuprofen 200mg Tablets',
        frequency: 'Three times daily',
        dosage: '1-2 tablets',
        unit: 'tablet(s)',
        startDate: '03/10/2023',
        endDate: '10/10/2023',
        instructions: 'Take with or after food for fever and throat pain.',
        status: 'Completed',
      },
    ],
  },
  {
    id: 'p-david-miller',
    firstName: 'David',
    lastName: 'Miller',
    dateOfBirth: '1978-07-22',
    age: 46,
    gender: 'male',
    phoneNumber: '07800 334455',
    nhsNumber: '832 918 3491',
    email: 'david.miller@example.co.uk',
    address: {
      addressLine1: '45 Whiteladies Road',
      townCity: 'Bristol',
      county: 'City of Bristol',
      postcode: 'BS8 2LS',
      country: 'United Kingdom',
    },
    emergencyContact: {
      fullName: 'Sarah Miller',
      phoneNumber: '07800 334456',
      relationship: 'spouse-partner',
    },
    insuranceProvider: 'bcbs',
    knownAllergies: 'None reported',
    registeredDate: '04/09/2021',
    status: 'Active',
    visits: [
      {
        id: 'v4',
        visitDate: '2024-03-10',
        visitTime: '10:15',
        visitType: 'Routine',
        practitioner: 'Dr. Jones',
        reasonForVisit: 'Annual health check',
        diagnosis: 'Normal exam',
        treatmentRecommendations: 'Maintain active lifestyle',
      },
    ],
    prescriptions: [],
  },
  {
    id: 'p-sophie-bennett',
    firstName: 'Sophie',
    lastName: 'Bennett',
    dateOfBirth: '1992-11-05',
    age: 32,
    gender: 'female',
    phoneNumber: '07922 456123',
    nhsNumber: '671 490 2814',
    email: 'sophie.bennett@example.com',
    address: {
      addressLine1: '8 Queen Square',
      townCity: 'Bath',
      county: 'Somerset',
      postcode: 'BA1 2HE',
      country: 'United Kingdom',
    },
    emergencyContact: {
      fullName: 'Eleanor Bennett',
      phoneNumber: '07922 456999',
      relationship: 'parent',
    },
    insuranceProvider: 'aetna',
    knownAllergies: 'Aspirin (angioedema)',
    registeredDate: '19/02/2022',
    status: 'Active',
    visits: [
      {
        id: 'v5',
        visitDate: '2024-02-14',
        visitTime: '15:30',
        visitType: 'Consultation',
        practitioner: 'Dr. Williams',
        reasonForVisit: 'Asthma review and inhaler renewal',
        diagnosis: 'Mild persistent asthma',
        treatmentRecommendations: 'Continue Salbutamol PRN',
      },
    ],
    prescriptions: [
      {
        id: 'rx3',
        medication: 'Salbutamol 100mcg Inhaler',
        frequency: 'As needed',
        dosage: '1-2 puffs',
        unit: 'puff(s)',
        startDate: '14/02/2024',
        endDate: 'Ongoing',
        instructions: 'Inhale 1 to 2 puffs when breathless.',
        status: 'Active',
      },
    ],
  },
  // Oliver and Grace share Emma's surname to demonstrate multi-result search
  {
    id: 'p-oliver-thompson',
    firstName: 'Oliver',
    lastName: 'Thompson',
    dateOfBirth: '1990-06-08',
    age: 34,
    gender: 'male',
    phoneNumber: '07711 223344',
    nhsNumber: '402 317 6588',
    email: 'oliver.thompson@example.com',
    address: {
      addressLine1: '27 Gloucester Road',
      townCity: 'Bristol',
      county: 'City of Bristol',
      postcode: 'BS7 8AA',
      country: 'United Kingdom',
    },
    emergencyContact: {
      fullName: 'Emma Thompson',
      phoneNumber: '07700 900123',
      relationship: 'sibling',
    },
    insuranceProvider: 'none',
    knownAllergies: 'None reported',
    registeredDate: '23/07/2020',
    status: 'Active',
    visits: [
      {
        id: 'v6',
        visitDate: '2024-05-02',
        visitTime: '08:45',
        visitType: 'Routine',
        practitioner: 'Dr. Mark Jones',
        reasonForVisit: 'Travel vaccination advice',
        diagnosis: 'N/A',
        treatmentRecommendations: 'Hepatitis A booster administered',
      },
    ],
    prescriptions: [],
  },
  {
    id: 'p-grace-thompson',
    firstName: 'Grace',
    lastName: 'Thompson',
    dateOfBirth: '2001-09-30',
    age: 22,
    gender: 'female',
    phoneNumber: '07733 987654',
    nhsNumber: '518 226 7743',
    email: 'grace.thompson@example.com',
    address: {
      addressLine1: '3 Park Street',
      townCity: 'Bristol',
      county: 'City of Bristol',
      postcode: 'BS1 5NG',
      country: 'United Kingdom',
    },
    emergencyContact: {
      fullName: 'Helen Thompson',
      phoneNumber: '07733 987000',
      relationship: 'parent',
    },
    insuranceProvider: 'cigna',
    knownAllergies: 'Latex (contact dermatitis)',
    registeredDate: '08/11/2023',
    status: 'Active',
    visits: [],
    prescriptions: [],
  },
  {
    id: 'p-priya-patel',
    firstName: 'Priya',
    lastName: 'Patel',
    dateOfBirth: '1988-01-17',
    age: 36,
    gender: 'female',
    phoneNumber: '07456 112299',
    nhsNumber: '739 481 0265',
    email: 'priya.patel@example.co.uk',
    address: {
      addressLine1: '14 Cotham Hill',
      townCity: 'Bristol',
      county: 'City of Bristol',
      postcode: 'BS6 6LF',
      country: 'United Kingdom',
    },
    emergencyContact: {
      fullName: 'Raj Patel',
      phoneNumber: '07456 112300',
      relationship: 'spouse-partner',
    },
    insuranceProvider: 'uhc',
    knownAllergies: 'Nuts (anaphylaxis) — carries EpiPen',
    registeredDate: '30/03/2022',
    status: 'Active',
    visits: [
      {
        id: 'v7',
        visitDate: '2024-04-25',
        visitTime: '13:00',
        visitType: 'GP Consultation',
        practitioner: 'Dr. Sarah Miller',
        reasonForVisit: 'Migraine review',
        diagnosis: 'Migraine without aura',
        treatmentRecommendations: 'Prescribed Sumatriptan for acute attacks',
      },
    ],
    prescriptions: [
      {
        id: 'rx4',
        medication: 'Sumatriptan 50mg Tablets',
        frequency: 'As needed',
        dosage: '1 tablet',
        unit: 'tablet(s)',
        startDate: '25/04/2024',
        endDate: 'Ongoing',
        instructions: 'Take one tablet at onset of migraine. Max 2 per 24 hours.',
        status: 'Active',
      },
    ],
  },
  {
    id: 'p-thomas-clarke',
    firstName: 'Thomas',
    lastName: 'Clarke',
    dateOfBirth: '1969-12-02',
    age: 54,
    gender: 'male',
    phoneNumber: '07588 445566',
    nhsNumber: '286 954 1130',
    email: 'thomas.clarke@example.com',
    address: {
      addressLine1: '92 Wells Road',
      townCity: 'Bath',
      county: 'Somerset',
      postcode: 'BA2 3AN',
      country: 'United Kingdom',
    },
    emergencyContact: {
      fullName: 'Margaret Clarke',
      phoneNumber: '07588 445567',
      relationship: 'spouse-partner',
    },
    insuranceProvider: 'none',
    knownAllergies: 'None reported',
    registeredDate: '15/06/2018',
    status: 'Active',
    visits: [],
    prescriptions: [],
  },
  ...extraClinicPatients(),
];

/** Shared password for every pre-provisioned demo account. */
export const DEMO_PASSWORD = 'demo1234';

export const INITIAL_USERS: DemoUser[] = [
  {
    id: 'u-sarah-miller',
    username: 'sarah.miller',
    password: DEMO_PASSWORD,
    fullName: 'Dr. Sarah Miller',
    role: 'doctor',
  },
  {
    id: 'u-mark-jones',
    username: 'mark.jones',
    password: DEMO_PASSWORD,
    fullName: 'Dr. Mark Jones',
    role: 'doctor',
  },
  {
    id: 'u-emma-thompson',
    username: 'emma.thompson',
    password: DEMO_PASSWORD,
    fullName: 'Emma Thompson',
    role: 'patient',
    patientId: 'p-emma-thompson',
  },
  {
    id: 'u-david-miller',
    username: 'david.miller',
    password: DEMO_PASSWORD,
    fullName: 'David Miller',
    role: 'patient',
    patientId: 'p-david-miller',
  },
];
