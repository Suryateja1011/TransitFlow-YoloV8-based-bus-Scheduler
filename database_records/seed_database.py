from faker import Faker
import mysql.connector
import random

fake = Faker("en_IN")

# -----------------------------------
# MYSQL CONNECTION
# -----------------------------------

db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="root123",
    database="smart_bus_system"
)

cursor = db.cursor()

# -----------------------------------
# CLEAR OLD DATA (OPTIONAL)
# -----------------------------------

cursor.execute("DELETE FROM trips")
cursor.execute("DELETE FROM conductors")
cursor.execute("DELETE FROM drivers")
cursor.execute("DELETE FROM buses")
cursor.execute("DELETE FROM routes")

db.commit()

# -----------------------------------
# INSERT ROUTES
# -----------------------------------

routes = [
    ("R001", "Majestic", "Electronic City", 12),
    ("R002", "Whitefield", "Silk Board", 10),
    ("R003", "Hebbal", "Marathahalli", 15),
    ("R004", "KR Puram", "BTM Layout", 11)
]

cursor.executemany("""
    INSERT INTO routes
    (route_id, start_stop, end_stop, total_stops)
    VALUES (%s,%s,%s,%s)
""", routes)

print("Routes inserted")

# -----------------------------------
# INSERT 30 BUSES
# -----------------------------------

fuel_types = ["Electric", "Diesel"]

for i in range(1, 31):

    bus_id = f"B{i:03}"
    fuel = random.choice(fuel_types)

    bus_number = (
        f"KA{random.randint(1,99):02}"
        f"{chr(random.randint(65,90))}"
        f"{chr(random.randint(65,90))}"
        f"{random.randint(1000,9999)}"
    )

    depot_id = f"DEP{random.randint(1,5):02}"

    cursor.execute("""
        INSERT INTO buses
        (bus_id, fuel_type, service_status,
         bus_number, depot_id)
        VALUES (%s,%s,%s,%s,%s)
    """, (
        bus_id,
        fuel,
        "Active",
        bus_number,
        depot_id
    ))

print("30 buses inserted")

# -----------------------------------
# INSERT 30 DRIVERS
# -----------------------------------

for i in range(1, 31):

    driver_id = f"D{i:03}"

    cursor.execute("""
        INSERT INTO drivers
        (driver_id, name, phone,
         total_trips_today,
         last_trip_end,
         availability)
        VALUES (%s,%s,%s,%s,%s,%s)
    """, (
        driver_id,
        fake.name(),
        fake.unique.phone_number()[:15],
        0,
        None,
        True
    ))

print("30 drivers inserted")

# -----------------------------------
# INSERT 30 CONDUCTORS
# -----------------------------------

for i in range(1, 31):

    conductor_id = f"C{i:03}"

    cursor.execute("""
        INSERT INTO conductors
        (conductor_id, name,
         cond_availability,
         assigned_bus)
        VALUES (%s,%s,%s,%s)
    """, (
        conductor_id,
        fake.name(),
        True,
        None
    ))

print("30 conductors inserted")

# -----------------------------------
# SAVE CHANGES
# -----------------------------------

db.commit()

print("\nDATABASE SEEDED SUCCESSFULLY")

cursor.close()
db.close()