# 🚗 DriveElite - Full-Stack Car Rental Management System

A production-ready Car Rental System web application built with **Spring Boot 3 (Java 21/25)**, **Spring Security 6 (JWT Auth)**, **Spring Data JPA (MySQL/H2)**, and **React (Vite + Tailwind CSS + Lucide Icons)**.

---

## 🌟 Key Features

### 👤 Customer Features
- **Modern Fleet Browsing**: Search and filter cars by brand, transmission (Auto/Manual), fuel type (EV/Hybrid/Petrol/Diesel), and daily rate slider.
- **Dynamic Price Calculator**: Instant calculation of total costs based on pick-up and return dates.
- **Direct Reservation Engine**: Book vehicles with custom pickup/drop-off locations and special notes.
- **Reservation Tracking**: Real-time status indicators (`PENDING`, `APPROVED`, `REJECTED`, `COMPLETED`, `CANCELLED`).
- **Simulated Payments & Receipts**: Instant payment execution and printable receipt generation.

### 🛡️ Admin Management Portal
- **Executive Dashboard**: Real-time metrics on gross revenue, fleet size, active rentals, pending approvals, and recent bookings.
- **Fleet Management (CRUD)**: Add new vehicles with image URLs and technical specifications, modify vehicle details, toggle rental availability, or remove cars.
- **Booking Approval Engine**: Review customer requests with 1-click **Approve**, **Reject**, or **Complete** actions.
- **Brand & Category Management**: Manage partner automotive manufacturers and logos.

---

## 🔑 Default Credentials (Auto-Seeded)

Upon first run, the database automatically populates test accounts and realistic car listings:

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@carrental.com` | `admin123` | Full Fleet, Booking & Brand Control |
| **Customer** | `customer@carrental.com` | `customer123` | Browsing, Reserving, My Bookings |
| **Customer (Sarah)**| `sarah@example.com` | `customer123` | Secondary customer account |

*(Quick 1-Click Demo Fill buttons are also provided on the Login page for instant access)*

---

## 🏗️ Project Architecture

```
Car_Rental_System/
├── backend/
│   ├── src/main/java/com/carrental/
│   │   ├── CarRentalApplication.java
│   │   ├── config/ (Security, JWT, OpenAPI, Data Seeder)
│   │   ├── controller/ (Auth, Car, Brand, Booking, Admin, User)
│   │   ├── dto/ (Requests, Responses, Stats)
│   │   ├── entity/ (User, Brand, Car, Booking, Payment)
│   │   ├── repository/ (Spring Data JPA)
│   │   └── service/ (Business Logic & Transactions)
│   ├── src/main/resources/
│   │   ├── application.properties (MySQL Configuration)
│   │   └── application-h2.properties (In-memory fallback)
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── api/ (Axios Client & Endpoints)
│   │   ├── context/ (AuthContext & Session)
│   │   ├── components/ (Navbar, Footer, CarCard, BookingModal, ProtectedRoute)
│   │   └── pages/ (Home, Catalog, Details, Login, Register, MyBookings, Admin Pages)
│   ├── package.json
│   └── vite.config.js
├── start-backend.bat
├── start-frontend.bat
└── start-all.bat
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Java**: JDK 17, 21, or 25
- **Node.js**: Node 18+ and npm
- **Database**: MySQL Server (or run with default H2 fallback profile)

### Option 1: 1-Click Launch (Windows)
Double-click `start-all.bat` or run:
```powershell
.\start-all.bat
```

### Option 2: Run Backend & Frontend Separately

#### 1. Start Backend:
```powershell
cd backend
mvn spring-boot:run
```
- **Backend API**: `http://localhost:8080`
- **Swagger / OpenAPI Documentation**: `http://localhost:8080/swagger-ui.html`

#### 2. Start Frontend:
```powershell
cd frontend
npm install
npm run dev
```
- **Frontend App**: `http://localhost:5173`

---

## 📡 REST API Summary

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register customer | Public |
| `POST` | `/api/auth/login` | Authenticate & get JWT token | Public |
| `GET` | `/api/cars` | Filter & search fleet | Public |
| `GET` | `/api/cars/{id}` | Car details | Public |
| `GET` | `/api/brands` | List brands | Public |
| `POST` | `/api/bookings` | Submit car reservation | Customer / User |
| `GET` | `/api/bookings/my` | Current user bookings | Customer / User |
| `PUT` | `/api/bookings/{id}/cancel` | Cancel reservation | Customer / User |
| `GET` | `/api/admin/dashboard` | Admin KPIs & recent bookings | Admin Only |
| `GET` | `/api/admin/bookings` | Manage all bookings | Admin Only |
| `PUT` | `/api/admin/bookings/{id}/status` | Approve / Reject / Complete booking | Admin Only |
| `POST` | `/api/admin/cars` | Add new vehicle | Admin Only |
| `PUT` | `/api/admin/cars/{id}` | Update vehicle | Admin Only |
| `DELETE` | `/api/admin/cars/{id}` | Delete vehicle | Admin Only |
