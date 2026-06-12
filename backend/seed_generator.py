import json
import random
import os
import uuid
from datetime import datetime, timedelta

# Realistic Indian Doctor Names
MALE_NAMES = ["Rajesh", "Amit", "Arjun", "Vikram", "Ravi", "Karthik", "Suresh", "Rahul", "Naveen", "Prakash", "Manoj", "Sanjay", "Deepak", "Anil", "Sunil"]
FEMALE_NAMES = ["Priya", "Neha", "Kavita", "Sneha", "Anjali", "Swati", "Deepa", "Pooja", "Rekha", "Divya", "Anita", "Sunita", "Shweta", "Roshni", "Meera"]
SURNAMES = ["Kumar", "Sharma", "Reddy", "Singh", "Patil", "Desai", "Joshi", "Iyer", "Rao", "Nair", "Verma", "Choudhary", " गुप्ता", "Menon", "Das"]

SPECIALTIES = ["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Dermatology", "Psychiatry", "General Physician"]

def generate_doctors(num=50):
    doctors = []
    for i in range(1, num + 1):
        is_male = random.choice([True, False])
        first_name = random.choice(MALE_NAMES) if is_male else random.choice(FEMALE_NAMES)
        last_name = random.choice(SURNAMES)
        name = f"Dr. {first_name} {last_name}"
        email = f"{first_name.lower()}.{last_name.lower()}{random.randint(1,99)}@healthcare.com"
        
        specialty = random.choice(SPECIALTIES)
        hospital_id = random.randint(1, 5) # 5 hospitals
        
        # Determine fees and experience based on specialty
        if specialty in ["Cardiology", "Neurology"]:
            exp = random.randint(10, 25)
            fees = random.randint(800, 1500)
        else:
            exp = random.randint(5, 20)
            fees = random.randint(400, 1000)
            
        rating = round(random.uniform(4.0, 5.0), 1)
        
        doc = {
            "id": i,
            "uid": f"doc_{uuid.uuid4().hex[:8]}",
            "name": name,
            "email": email,
            "hospital_id": hospital_id,
            "specialty": specialty,
            "experience_years": exp,
            "fees": float(fees),
            "rating": rating,
            "bio": f"{name} is an experienced {specialty} with over {exp} years of clinical expertise. Dedicated to providing compassionate patient care and advanced medical treatments."
        }
        doctors.append(doc)
    return doctors

def generate_appointments_and_prescriptions(doctors):
    appointments = []
    prescriptions = []
    reviews = []
    
    today = datetime.utcnow()
    
    for doc in doctors:
        # Generate 2 past appointments
        past_date_1 = today - timedelta(days=random.randint(1, 15))
        past_date_2 = today - timedelta(days=random.randint(16, 30))
        
        for p_date in [past_date_1, past_date_2]:
            app_id = str(uuid.uuid4())
            appointments.append({
                "id": app_id,
                "doctor_id": doc["id"],
                "patient_id": "patient_dev", # using the dev mock user
                "date": p_date.strftime("%Y-%m-%d"),
                "slot": "10:00 - 10:30",
                "status": "completed",
                "payment_status": "success"
            })
            
            # 50% chance of prescription
            if random.random() > 0.5:
                prescriptions.append({
                    "id": str(uuid.uuid4()),
                    "appointment_id": app_id,
                    "medicines": [{"name": "Paracetamol 500mg", "dosage": "Twice a day", "duration": "5 days"}, {"name": "Vitamin C", "dosage": "Once a day", "duration": "10 days"}],
                    "notes": "Drink plenty of water and rest."
                })
                
            # 80% chance of review
            if random.random() > 0.2:
                reviews.append({
                    "id": str(uuid.uuid4()),
                    "patient_id": "patient_dev",
                    "doctor_id": doc["id"],
                    "rating": round(random.uniform(4.0, 5.0), 1),
                    "comment": random.choice([
                        "Very thorough and professional.",
                        "Excellent doctor, highly recommended.",
                        "Listened to all my concerns patiently.",
                        "Great consultation, answered all my questions.",
                        "The treatment worked perfectly. Thank you!"
                    ])
                })
                
        # Generate 1 future appointment
        future_date = today + timedelta(days=random.randint(1, 7))
        appointments.append({
            "id": str(uuid.uuid4()),
            "doctor_id": doc["id"],
            "patient_id": "patient_dev",
            "date": future_date.strftime("%Y-%m-%d"),
            "slot": "14:00 - 14:30",
            "status": "confirmed",
            "payment_status": "success"
        })
        
    return appointments, prescriptions, reviews

if __name__ == "__main__":
    os.makedirs("seed_data", exist_ok=True)
    docs = generate_doctors(50)
    apps, prescs, revs = generate_appointments_and_prescriptions(docs)
    
    with open("seed_data/doctors.json", "w") as f:
        json.dump(docs, f, indent=4)
        
    with open("seed_data/appointments.json", "w") as f:
        json.dump(apps, f, indent=4)
        
    with open("seed_data/prescriptions.json", "w") as f:
        json.dump(prescs, f, indent=4)
        
    with open("seed_data/reviews.json", "w") as f:
        json.dump(revs, f, indent=4)
        
    print("Successfully generated JSON seed files for doctors, appointments, prescriptions, and reviews!")
