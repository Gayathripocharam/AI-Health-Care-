import json
import os
import uuid
from backend.database import SessionLocal, engine, Base
from backend.models import Hospital, User, Doctor, DoctorAvailability, Appointment, Prescription, Review

def load_json(filename):
    path = os.path.join("backend", "seed_data", filename)
    # Check if run from root or backend folder
    if not os.path.exists(path):
        path = os.path.join("seed_data", filename)
    with open(path, "r") as f:
        return json.load(f)

def seed_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Check if already seeded
    if db.query(Hospital).count() > 0:
        print("Database already seeded. Skipping.")
        db.close()
        return

    print("Seeding Hospitals...")
    hospitals_data = load_json("hospitals.json")
    for h_data in hospitals_data:
        hospital = Hospital(
            id=h_data["id"],
            name=h_data["name"],
            location=h_data["location"],
            contact=h_data["contact"],
            description=h_data["description"],
            rating=h_data["rating"],
            specialties_available=h_data["specialties_available"]
        )
        db.add(hospital)
    db.commit()

    print("Seeding Doctors and Availabilities...")
    doctors_data = load_json("doctors.json")
    for d_data in doctors_data:
        # Create user
        user = User(
            id=d_data["uid"],
            email=d_data["email"],
            name=d_data["name"],
            role="doctor"
        )
        db.add(user)
        db.commit()

        # Create doctor
        doctor = Doctor(
            id=d_data["id"],
            user_id=d_data["uid"],
            hospital_id=d_data["hospital_id"],
            specialty=d_data["specialty"],
            experience_years=d_data["experience_years"],
            bio=d_data["bio"],
            fees=d_data["fees"],
            rating=d_data["rating"]
        )
        db.add(doctor)
        db.commit()
        
        # Create availabilities
        weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
        for day in weekdays:
            if d_data["id"] % 3 == 0 and day == "Saturday":
                continue # Some doctors off on Saturday
                
            db.add(DoctorAvailability(
                doctor_id=d_data["id"],
                weekday=day,
                start_time="09:00",
                end_time="12:00"
            ))
            db.add(DoctorAvailability(
                doctor_id=d_data["id"],
                weekday=day,
                start_time="14:00",
                end_time="17:00"
            ))
    db.commit()
    
    # Create patient mock user
    if not db.query(User).filter_by(id="patient_dev").first():
        p_user = User(
            id="patient_dev",
            email="patient.mock@example.com",
            name="John Mock",
            role="patient"
        )
        db.add(p_user)
        db.commit()

    print("Seeding Appointments...")
    appointments_data = load_json("appointments.json")
    for a_data in appointments_data:
        app = Appointment(
            id=a_data["id"],
            patient_id=a_data["patient_id"],
            doctor_id=a_data["doctor_id"],
            date=a_data["date"],
            slot=a_data["slot"],
            status=a_data["status"],
            payment_status=a_data["payment_status"]
        )
        db.add(app)
    db.commit()

    print("Seeding Prescriptions...")
    prescriptions_data = load_json("prescriptions.json")
    for p_data in prescriptions_data:
        presc = Prescription(
            id=p_data["id"],
            appointment_id=p_data["appointment_id"],
            medicines=p_data["medicines"],
            notes=p_data["notes"]
        )
        db.add(presc)
    db.commit()

    print("Seeding Reviews...")
    reviews_data = load_json("reviews.json")
    for r_data in reviews_data:
        review = Review(
            id=r_data["id"],
            patient_id=r_data["patient_id"],
            doctor_id=r_data["doctor_id"],
            rating=r_data["rating"],
            comment=r_data["comment"]
        )
        db.add(review)
    db.commit()

    print("Database seeding completed successfully!")
    db.close()

if __name__ == "__main__":
    seed_db()
