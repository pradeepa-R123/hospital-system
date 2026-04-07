export default async function seed() {
  await Patient.deleteMany({});  // 👈 move OUTSIDE the if block
  await Patient.insertMany(PATIENTS_SEED);
  console.log('✅ 25 patients seeded successfully');
}import mongoose from 'mongoose';
import Patient from '../models/Patient.js';
import dotenv from 'dotenv';
dotenv.config();

const PATIENTS_SEED = [
  { name: 'Arjun Sharma',      age: 34, bloodGroup: 'O+',  disease: 'Anemia',                requiredUnits: 1, location: 'T. Nagar, Chennai' },
  { name: 'Lakshmi Devi',      age: 52, bloodGroup: 'B+',  disease: 'Thalassemia',            requiredUnits: 1, location: 'Anna Nagar, Chennai' },
  { name: 'Pradeep Kumar',     age: 28, bloodGroup: 'A+',  disease: 'Trauma Surgery',         requiredUnits: 1, location: 'Velachery, Chennai' },
  { name: 'Meena Rajan',       age: 45, bloodGroup: 'AB+', disease: 'Leukemia',               requiredUnits: 1, location: 'Tambaram, Chennai' },
  { name: 'Suresh Babu',       age: 61, bloodGroup: 'O-',  disease: 'Cardiac Surgery',        requiredUnits: 2, location: 'Porur, Chennai' },
  { name: 'Kavitha Nair',      age: 39, bloodGroup: 'B-',  disease: 'Uterine Fibroids',       requiredUnits: 1, location: 'Chrompet, Chennai' },
  { name: 'Ramesh Iyer',       age: 55, bloodGroup: 'A-',  disease: 'Liver Cirrhosis',        requiredUnits: 1, location: 'Adyar, Chennai' },
  { name: 'Padma Venkat',      age: 22, bloodGroup: 'AB-', disease: 'Sickle Cell',            requiredUnits: 1, location: 'Guindy, Chennai' },
  { name: 'Karthik Raja',      age: 47, bloodGroup: 'O+',  disease: 'Bone Marrow Transplant', requiredUnits: 1, location: 'Kodambakkam, Chennai' },
  { name: 'Anitha Selvam',     age: 33, bloodGroup: 'B+',  disease: 'Dengue Shock Syndrome',  requiredUnits: 1, location: 'Perambur, Chennai' },
  { name: 'Vijay Krishnan',    age: 41, bloodGroup: 'A+',  disease: 'Road Accident',          requiredUnits: 2, location: 'Madhavaram, Chennai' },
  { name: 'Saranya Murugan',   age: 29, bloodGroup: 'O-',  disease: 'Ectopic Pregnancy',      requiredUnits: 1, location: 'Sholinganallur, Chennai' },
  { name: 'Manoj Pillai',      age: 58, bloodGroup: 'B+',  disease: 'Kidney Failure',         requiredUnits: 1, location: 'Mylapore, Chennai' },
  { name: 'Geetha Reddy',      age: 36, bloodGroup: 'AB+', disease: 'GI Bleed',               requiredUnits: 1, location: 'West Mambalam, Chennai' },
  { name: 'Deepak Sundar',     age: 24, bloodGroup: 'A-',  disease: 'Hemophilia',             requiredUnits: 1, location: 'Nungambakkam, Chennai' },
  { name: 'Revathi Ganesh',    age: 50, bloodGroup: 'O+',  disease: 'Hip Replacement',        requiredUnits: 1, location: 'Egmore, Chennai' },
  { name: 'Bala Subramanian',  age: 67, bloodGroup: 'B-',  disease: 'Colon Cancer',           requiredUnits: 2, location: 'Tondiarpet, Chennai' },
  { name: 'Nithya Chandran',   age: 31, bloodGroup: 'A+',  disease: 'Post-Partum Hemorrhage', requiredUnits: 1, location: 'Pallavaram, Chennai' },
  { name: 'Arun Prasad',       age: 43, bloodGroup: 'AB-', disease: 'Aplastic Anemia',        requiredUnits: 1, location: 'Avadi, Chennai' },
  { name: 'Sumathi Ravi',      age: 26, bloodGroup: 'O+',  disease: 'Accident Trauma',        requiredUnits: 1, location: 'Koyambedu, Chennai' },
  { name: 'Harish Babu',       age: 38, bloodGroup: 'B+',  disease: 'Spinal Surgery',         requiredUnits: 1, location: 'Padi, Chennai' },
  { name: 'Kamala Krishnan',   age: 54, bloodGroup: 'A+',  disease: 'Ovarian Cyst',           requiredUnits: 1, location: 'Chromepet, Chennai' },
  { name: 'Senthil Nathan',    age: 44, bloodGroup: 'O-',  disease: 'Burn Injuries',          requiredUnits: 2, location: 'Ambattur, Chennai' },
  { name: 'Priya Venkatesan',  age: 27, bloodGroup: 'AB+', disease: 'Miscarriage',            requiredUnits: 1, location: 'Villivakkam, Chennai' },
  { name: 'Ganesh Murthy',     age: 62, bloodGroup: 'B-',  disease: 'Aortic Aneurysm',        requiredUnits: 2, location: 'Thiruvanmiyur, Chennai' },
  { name: 'Muthu Selvam',      age: 48, bloodGroup: 'O+',  disease: 'Chronic Kidney Disease',  requiredUnits: 1, location: 'Velachery, Chennai' },
  { name: 'Divya Prakash',     age: 23, bloodGroup: 'A+',  disease: 'Postoperative Bleeding',  requiredUnits: 1, location: 'Anna Nagar, Chennai' },
  { name: 'Sundaram Pillai',   age: 70, bloodGroup: 'B+',  disease: 'Prostate Cancer',         requiredUnits: 2, location: 'Mylapore, Chennai' },
  { name: 'Lavanya Mohan',     age: 32, bloodGroup: 'AB+', disease: 'Placenta Previa',         requiredUnits: 1, location: 'Adyar, Chennai' },
  { name: 'Ravi Shankar',      age: 56, bloodGroup: 'O-',  disease: 'Peptic Ulcer Bleed',      requiredUnits: 2, location: 'T. Nagar, Chennai' },
  { name: 'Ponni Arumugam',    age: 41, bloodGroup: 'B-',  disease: 'Thalassemia',             requiredUnits: 1, location: 'Tambaram, Chennai' },
  { name: 'Saravanan Raju',    age: 35, bloodGroup: 'A-',  disease: 'Road Accident',           requiredUnits: 2, location: 'Ambattur, Chennai' },
  { name: 'Usha Ramachandran', age: 60, bloodGroup: 'AB-', disease: 'Lymphoma',                requiredUnits: 1, location: 'Guindy, Chennai' },
  { name: 'Balaji Natarajan',  age: 29, bloodGroup: 'O+',  disease: 'Dengue Fever',            requiredUnits: 1, location: 'Perambur, Chennai' },
  { name: 'Chitra Suresh',     age: 44, bloodGroup: 'B+',  disease: 'Uterine Cancer',          requiredUnits: 1, location: 'Nungambakkam, Chennai' },
  { name: 'Prakash Venkatesh', age: 53, bloodGroup: 'A+',  disease: 'Liver Transplant',        requiredUnits: 2, location: 'Kodambakkam, Chennai' },
  { name: 'Malathi Gopal',     age: 37, bloodGroup: 'O-',  disease: 'Ectopic Pregnancy',       requiredUnits: 1, location: 'Sholinganallur, Chennai' },
  { name: 'Dinesh Kumar',      age: 25, bloodGroup: 'B+',  disease: 'Burn Injuries',           requiredUnits: 1, location: 'Avadi, Chennai' },
  { name: 'Shanthi Murugesan', age: 49, bloodGroup: 'AB+', disease: 'Bone Marrow Transplant',  requiredUnits: 1, location: 'Chromepet, Chennai' },
  { name: 'Venkat Raman',      age: 64, bloodGroup: 'A-',  disease: 'Aortic Valve Replacement',requiredUnits: 2, location: 'Egmore, Chennai' },
  { name: 'Nalini Srinivasan', age: 30, bloodGroup: 'O+',  disease: 'Post-Partum Hemorrhage',  requiredUnits: 1, location: 'Pallavaram, Chennai' },
  { name: 'Murugan Pandian',   age: 57, bloodGroup: 'B-',  disease: 'Colon Surgery',           requiredUnits: 1, location: 'Tondiarpet, Chennai' },
  { name: 'Rekha Subramaniam', age: 26, bloodGroup: 'A+',  disease: 'Aplastic Anemia',         requiredUnits: 1, location: 'Koyambedu, Chennai' },
  { name: 'Ashok Prabhu',      age: 42, bloodGroup: 'AB-', disease: 'Spinal Cord Injury',      requiredUnits: 1, location: 'Padi, Chennai' },
  { name: 'Vimala Doss',       age: 68, bloodGroup: 'O+',  disease: 'Hip Fracture Surgery',    requiredUnits: 2, location: 'Villivakkam, Chennai' },
  { name: 'Karthi Selvan',     age: 33, bloodGroup: 'B+',  disease: 'Sickle Cell Anemia',      requiredUnits: 1, location: 'Madhavaram, Chennai' },
  { name: 'Jayanthi Nair',     age: 46, bloodGroup: 'A+',  disease: 'Ovarian Cancer',          requiredUnits: 1, location: 'West Mambalam, Chennai' },
  { name: 'Senthil Arasu',     age: 39, bloodGroup: 'O-',  disease: 'GI Bleed',                requiredUnits: 1, location: 'Thiruvanmiyur, Chennai' },
  { name: 'Pooja Ramesh',      age: 21, bloodGroup: 'AB+', disease: 'Hemophilia',              requiredUnits: 1, location: 'Porur, Chennai' },
  { name: 'Subramanian Iyer',  age: 72, bloodGroup: 'B-',  disease: 'Cardiac Surgery',         requiredUnits: 2, location: 'Chrompet, Chennai' },
];

await mongoose.connect(process.env.MONGO_URI);
console.log('✅ Connected to DB');

await Patient.deleteMany({});
console.log('🗑️  Old patients cleared');

await Patient.insertMany(PATIENTS_SEED);
console.log('✅ 50 patients seeded successfully');

await mongoose.disconnect();
process.exit();