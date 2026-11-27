import { Patient } from "./patient.types";
import PatientModel from "./patient.model";

class PatientRepository {
    async createPatient(patientData: Patient): Promise<Patient> {
        const createdPatient: Patient = await PatientModel.create(patientData);
        return createdPatient;
    }

    async getPatientByEmail(email: string): Promise<Patient | null> {
        const patient: Patient | null = await PatientModel.findOne({ email });
        return patient;
    }
}

const patientRepository = new PatientRepository();
export default patientRepository;
