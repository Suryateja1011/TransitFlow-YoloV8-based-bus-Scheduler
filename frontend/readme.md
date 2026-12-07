# 🚍 TransitFlow v3.0

### AI-Driven Smart Bus Allocation and Fleet Management System Using Crowd Density Analysis and Operational Scheduling Constraints

<p align="center">
  <img src="assets/dashboard.png" alt="TransitFlow Dashboard" width="900"/>
</p>

---

## 📖 Overview

**TransitFlow v3.0** is an AI-powered Smart Public Transportation Management System that dynamically allocates buses based on real-time passenger demand estimated through computer vision.

Unlike traditional fixed-schedule public transport systems, TransitFlow intelligently allocates buses while simultaneously managing drivers, conductors, trips, and fleet availability using operational scheduling constraints.

The system combines **YOLOv8**, **Flask**, **React**, **MySQL**, and **REST APIs** into a complete intelligent transportation platform.

---

# ✨ Key Features

## 🤖 AI-Based Crowd Detection

* YOLOv8-based passenger detection
* Real-time people counting
* Crowd estimation from uploaded bus stop images
* Route-wise passenger aggregation

---

## 🚌 Intelligent Bus Allocation

* Dynamic bus allocation based on passenger demand
* Proportional route-wise bus distribution
* Automatic frequency calculation
* Fair allocation across multiple routes

---

## 👨‍✈️ Fleet Management

* Automatic driver assignment
* Automatic conductor assignment
* Bus allocation management
* Active trip monitoring
* Trip lifecycle management

---

## ⚙ Operational Constraints

The scheduling engine enforces multiple real-world constraints:

* ✅ Driver availability
* ✅ Conductor availability
* ✅ Driver mandatory rest period
* ✅ Maximum daily trip limit
* ✅ Driver leave management
* ✅ Conductor leave management
* ✅ Bus service availability

---

## 🗄 Database Management

Persistent storage using **MySQL**.

Entities:

* Routes
* Buses
* Drivers
* Conductors
* Trips

All allocations are stored permanently.

---

## 📊 Administrative Dashboard

Interactive React dashboard providing:

* Live route map
* Route analytics
* Passenger statistics
* Active trip registry
* Trip completion
* Staff leave management
* Fleet monitoring

---

## 🔄 Trip Lifecycle

The system automatically

* Creates trips
* Assigns buses
* Assigns drivers
* Assigns conductors
* Stores trip history
* Completes trips
* Updates resource availability

---

# 🏗 System Architecture

```text
                 Bus Stop Images
                        │
                        ▼
                YOLOv8 Crowd Detection
                        │
                        ▼
              Passenger Aggregation
                        │
                        ▼
          Demand-Based Bus Allocation
                        │
                        ▼
          Fleet Scheduling Engine
                        │
      ┌─────────────────┼──────────────────┐
      ▼                 ▼                  ▼
 Available Bus    Available Driver   Available Conductor
      │                 │                  │
      └─────────────────┼──────────────────┘
                        ▼
                Constraint Validation
                        │
                        ▼
                 Trip Generation
                        │
                        ▼
                  MySQL Database
                        │
                        ▼
           React Admin Dashboard
```

---

# 🛠 Technology Stack

## Frontend

* React
* TypeScript
* Tailwind CSS

## Backend

* Flask
* Python

## Database

* MySQL

## Artificial Intelligence

* YOLOv8
* OpenCV

## Communication

* REST APIs
* JSON

---

# 📂 Database Schema

The system uses five primary entities.

```
Routes
│
├── route_id
├── start_stop
├── end_stop
└── total_stops

Buses
│
├── bus_id
├── bus_number
├── capacity
├── depot_id
└── service_status

Drivers
│
├── driver_id
├── name
├── phone
├── total_trips_today
├── last_trip_end
├── availability
└── on_leave

Conductors
│
├── conductor_id
├── name
├── phone
├── cond_availability
├── assigned_bus
└── on_leave

Trips
│
├── trip_id
├── bus_id
├── driver_id
├── conductor_id
├── route_id
├── trip_start_time
├── trip_end_time
└── trip_completed
```

---

# 🚦 Workflow

1. Upload crowd images.
2. Detect passengers using YOLOv8.
3. Aggregate passengers route-wise.
4. Allocate buses proportionally.
5. Assign available driver.
6. Assign available conductor.
7. Validate scheduling constraints.
8. Create trip.
9. Store trip in MySQL.
10. Display live dashboard.
11. Complete trip.
12. Restore fleet availability.

---

# 📌 Implemented Constraints

| Constraint               | Status |
| ------------------------ | ------ |
| Driver Availability      | ✅      |
| Driver Rest Period       | ✅      |
| Driver Leave             | ✅      |
| Maximum Trips per Driver | ✅      |
| Conductor Availability   | ✅      |
| Conductor Leave          | ✅      |
| Bus Availability         | ✅      |
| Dynamic Bus Allocation   | ✅      |
| Trip Completion          | ✅      |
| Real-Time Dashboard      | ✅      |

---

# 🚀 Installation

## Clone Repository

---

## Backend

```bash
cd backend

pip install -r requirements.txt

python app.py
```

Runs on

```
http://localhost:5000
```

---

## Frontend

```bash
cd frontend

npm install

npm start
```

Runs on

```
http://localhost:3000
```

---

## Database

Create MySQL database

```
bus_scheduler
```

Import

* routes
* buses
* drivers
* conductors
* trips

Configure database credentials in

```
backend/app.py
```

---

# 📈 Future Enhancements

* Live CCTV integration
* Automatic image capture
* Traffic-aware scheduling
* Weather-aware scheduling
* Passenger demand prediction
* Mobile application
* BMTC API integration
* GPS-enabled fleet tracking
* Predictive maintenance
* Multi-depot scheduling

---

# 📚 Research Contributions

* AI-based crowd density estimation
* Dynamic bus allocation
* Database-driven fleet management
* Driver scheduling constraints
* Conductor scheduling constraints
* Leave management
* Trip lifecycle management
* Real-time administrative dashboard



---

# 📄 License

This project is developed for academic and research purposes.

---

⭐ If you found this project useful, consider giving it a star!
