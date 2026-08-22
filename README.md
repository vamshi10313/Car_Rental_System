# 🚗 DriveElite - Multi-Tenant & Multi-City Car Rental Platform

A production-ready, full-stack Car Rental web application built with **Spring Boot 3 (Java 21)**, **Spring Security 6 (JWT Authentication)**, **Spring Data JPA (MySQL / TiDB Cloud Serverless)**, and **React 18 (Vite + Tailwind CSS + Lucide Icons)**.

---

## 🌐 Live Cloud Deployment

| Service | Platform | Live URL | Status |
| :--- | :--- | :--- | :--- |
| **Frontend UI** | Vercel | [https://car-rental-system-rust.vercel.app](https://car-rental-system-rust.vercel.app/) | 🟢 **Online** |
| **Backend REST API** | Render | [https://car-rental-api-21gi.onrender.com](https://car-rental-api-21gi.onrender.com) | 🟢 **Online** |
| **Cloud Database** | TiDB Cloud | MySQL Serverless Gateway | 🟢 **Active & Seeded** |

---

## 🌟 Key Platform Features

### 👤 Customer Portal
- **Location-Based Search & Discovery**: Filter cars and rental shops by city (e.g., Hyderabad, Bengaluru, Mumbai, Chennai, Delhi NCR).
- **Conflict-Free Date Availability Engine**: Select pick-up and return dates to filter out currently booked vehicles and check real-time availability.
- **Dynamic Price Estimation**: Automatic multi-day rate calculations with transparent daily pricing.
- **Instant Reservations**: Book vehicles with custom pickup/drop-off locations and special notes.
- **Self-Service Booking Management**: View all reservations, check status (`PENDING`, `APPROVED`, `REJECTED`, `COMPLETED`, `CANCELLED`), process payments, and print invoices.

### 🏢 Garage Owner Portal
- **Shop & Garage Profile**: Manage garage name, address, contact phone/email, and operating city.
- **Fleet Management (CRUD)**: List, add, update, and manage vehicle specs, photos, fuel types, transmission, and rates.
- **Owner Dashboard & Approvals**: View incoming booking requests, approve or reject reservations, and track garage revenue.

### 🛡️ Platform Administrator Portal
- **Global Overview**: Real-time metrics on gross revenue, total fleet, active reservations, and pending garage verifications.
- **Garage Verification**: Approve or suspend rental shops across all cities.
- **Fleet & Brand Oversight**: Global management of all vehicles, manufacturers, and user accounts.

---

## 🔑 Demo Accounts (Pre-Seeded)

| Role | Email | Password | Access & Features |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@carrental.com` | `admin123` | Full dashboard, garage approvals, system-wide analytics |
| **Garage Owner** | `owner@apexrentals.com` | `owner123` | Manage own fleet, approve reservations, track earnings |
| **Customer** | `customer@carrental.com` | `customer123` | Search, filter, reserve cars, manage my bookings |
| **Customer 2** | `sarah@example.com` | `customer123` | Secondary test customer account |

*(Quick 1-Click Demo Fill buttons are available on the Login page for immediate testing)*

---

## 🏗️ Project Structure

```
Car_Rental_System/
├── backend/
│   ├── src/main/java/com/carrental/
│   │   ├── CarRentalApplication.java
│   │   ├── config/ (Security, JWT, OpenAPI, Database Seeder)
│   │   ├── controller/ (Auth, Car, Brand, Garage, Owner, Booking, Admin, User)
│   │   ├── dto/ (Request & Response DTOs, Dashboard Stats)
│   │   ├── entity/ (User, Garage, Brand, Car, Booking, Payment)
│   │   ├── repository/ (Spring Data JPA Repositories)
│   │   └── service/ (Business Logic & Transactions)
│   ├── src/main/resources/
│   │   ├── application.properties (TiDB Cloud MySQL & Production settings)
│   │   └── application-h2.properties (In-memory fallback profile)
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── api/ (Axios Client & Centralized API Endpoints)
│   │   ├── context/ (AuthContext & Multi-City Session)
│   │   ├── components/ (Navbar, Footer, CarCard, GarageCard, BookingModal, ProtectedRoute)
│   │   └── pages/ (Home, CarCatalog, CarDetails, GaragesList, GarageDetails, MyBookings, OwnerDashboard, Admin Pages)
│   ├── .env.example
│   ├── .env.production
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── start-backend.bat
├── start-frontend.bat
└── start-all.bat
```

---

## 🚀 Local Development Setup

### Prerequisites
- **Java**: JDK 17, 21, or 25
- **Node.js**: Node 18+ and npm
- **Maven**: Maven 3.8+ (optional, fallback supported in scripts)

### Option 1: 1-Click Launch (Windows)
Double-click `start-all.bat` or execute in terminal:
```powershell
.\start-all.bat
```

### Option 2: Run Services Individually

#### 1. Backend (Spring Boot 3)
```powershell
cd backend
mvn spring-boot:run
```
- **Backend API**: `http://localhost:8080`
- **Swagger / OpenAPI Documentation**: `http://localhost:8080/swagger-ui.html`

#### 2. Frontend (Vite + React)
```powershell
cd frontend
npm install
npm run dev
```
- **Frontend App**: `http://localhost:5173`

---

## 📡 REST API Overview

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new customer or garage owner | Public |
| `POST` | `/api/auth/login` | Authenticate and obtain JWT token | Public |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Authenticated |
| `GET` | `/api/garages` | List verified rental shops (filter by city) | Public |
| `GET` | `/api/garages/{id}` | Get garage details and available fleet | Public |
| `GET` | `/api/cars` | Search & filter cars by city, brand, dates, rate | Public |
| `GET` | `/api/cars/{id}` | Get vehicle details and booked date ranges | Public |
| `POST` | `/api/bookings` | Submit new car reservation | Customer |
| `GET` | `/api/bookings/my` | View current user's reservations | Customer |
| `PUT` | `/api/bookings/{id}/pay` | Execute simulated payment | Customer |
| `PUT` | `/api/bookings/{id}/cancel` | Cancel reservation | Customer |
| `GET` | `/api/owner/dashboard` | Garage owner metrics & earnings | Garage Owner |
| `POST` | `/api/owner/cars` | Add car to garage fleet | Garage Owner |
| `PUT` | `/api/owner/bookings/{id}/status` | Approve / Reject booking | Garage Owner |
| `GET` | `/api/admin/dashboard` | System-wide statistics & approvals | Admin |
| `PUT` | `/api/admin/garages/{id}/status` | Verify / Suspend rental garage | Admin |
