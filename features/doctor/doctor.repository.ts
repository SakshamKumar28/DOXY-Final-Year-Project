import { Doctor } from "./doctor.types";
import DoctorModel from "./doctor.model";

class DoctorRepository {
    async createDoctor(doctorData: Doctor): Promise<Doctor> {
        const createdDoctor: Doctor = await DoctorModel.create(doctorData);
        return createdDoctor;
    }

    async getDoctorByEmail(email: string): Promise<Doctor | null> {
        const doctor: Doctor | null = await DoctorModel.findOne({ email });
        return doctor;
    }
}

const doctorRepository = new DoctorRepository();
export default doctorRepository;
