# 🚗 Car Rental System

A full-stack car rental web application built with **Spring Boot** (backend) and **React + Vite** (frontend). It supports three user roles — **Admin**, **Garage Owner**, and **Customer** — each with their own dedicated portal.

---

## 📁 Project Structure

```
Car_Rental_System/
├── backend/                  ← Spring Boot REST API
│   ├── pom.xml               ← Maven build file (dependencies & plugins)
│   ├── Dockerfile            ← Docker container definition for backend
│   └── src/
│       └── main/
│           ├── java/com/carrental/
│           │   ├── CarRentalApplication.java   ← App entry point
│           │   ├── config/                     ← Security, JWT, CORS config
│           │   ├── controller/                 ← REST API endpoints
│           │   ├── service/                    ← Business logic
│           │   ├── repository/                 ← Database queries
│           │   ├── entity/                     ← Database table models
│           │   ├── dto/                        ← Data Transfer Objects
│           │   └── exception/                  ← Custom error classes
│           └── resources/
│               └── application.properties      ← DB, JWT, server config
│
├── frontend/                 ← React + Vite SPA
│   ├── package.json          ← Node.js dependencies
│   ├── vite.config.js        ← Vite bundler config
│   ├── tailwind.config.js    ← Tailwind CSS config
│   ├── index.html            ← HTML root
│   └── src/
│       ├── main.jsx          ← React app mount point
│       ├── App.jsx           ← Root component & all routes
│       ├── index.css         ← Global styles
│       ├── api/              ← Axios HTTP client & all API calls
│       ├── context/          ← Global auth state (React Context)
│       ├── components/       ← Reusable UI components
│       └── pages/            ← All page views grouped by role
│
├── start-all.bat             ← One-click launcher (both services)
├── start-backend.bat         ← Launches Spring Boot backend
└── start-frontend.bat        ← Launches Vite dev server
```

---

## ⚙️ Technology Stack

| Layer | Technology |
|---|---|
| Backend Language | Java 21 |
| Backend Framework | Spring Boot 3.3.4 |
| Security | Spring Security + JWT (jjwt 0.12.5) |
| Database (Primary) | MySQL / TiDB Cloud |
| Database (Fallback) | H2 (in-memory, for dev/testing) |
| ORM | Spring Data JPA / Hibernate |
| API Docs | SpringDoc OpenAPI (Swagger) |
| Frontend | React 18 + Vite 5 |
| UI Styling | Tailwind CSS 3 |
| HTTP Client | Axios |
| Routing | React Router DOM v6 |
| Icons | Lucide React |

---

## 🚀 How to Run the Project

### Prerequisites
- **Java 21** installed
- **Maven** installed (or use the path in `start-backend.bat`)
- **Node.js** (v18+) and **npm** installed

### Option 1: One-Click Start (Windows)
Double-click `start-all.bat`. It launches the backend first, waits 3 seconds, then launches the frontend.

```bat
@echo off
title Car Rental System - Master Launcher
echo Starting Backend and Frontend services...
start "Backend" "%~dp0start-backend.bat"   ← opens backend in new window
timeout /t 3 /nobreak >nul                 ← waits 3 seconds
start "Frontend" "%~dp0start-frontend.bat" ← opens frontend in new window
```

### Option 2: Manual Start

**Backend:**
```bash
cd backend
mvn spring-boot:run
```
The API will be available at: `http://localhost:8080`

**Frontend:**
```bash
cd frontend
npm install      # install dependencies first
npm run dev      # start dev server
```
The UI will be available at: `http://localhost:5173`

---

## 🗄️ Database Configuration

File: `backend/src/main/resources/application.properties`

```properties
server.port=${PORT:8080}
# Uses TiDB Cloud (MySQL-compatible) as the primary database.
# If DB_URL is not set as an environment variable, it uses a default TiDB connection string.
spring.datasource.url=${DB_URL:jdbc:mysql://gateway01.ap-southeast-1.prod.aws.tidbcloud.com:...}
spring.datasource.username=${DB_USERNAME:...}
spring.datasource.password=${DB_PASSWORD:...}

# Hibernate will auto-create/update database tables based on entity classes
spring.jpa.hibernate.ddl-auto=update

# JWT token secret key & expiry (86400000 ms = 24 hours)
app.jwt.secret=9a6747f3b584d41e7f3b89b4187063d8d6ff84ff85eb3d1be6c14101e4a5d898
app.jwt.expiration-milliseconds=86400000

# Connection pool tuning (HikariCP) for cloud database latency
spring.datasource.hikari.maximum-pool-size=10
spring.datasource.hikari.keepalive-time=30000
```

> **Tip:** For local development without a cloud DB, the project also includes `application-h2.properties` which uses an in-memory H2 database — no installation needed.

---

## 🔐 Authentication & Security

### How it works (step by step)

1. User sends email + password to `POST /api/auth/login`
2. Spring Security validates credentials using `AuthenticationManager`
3. On success, `JwtTokenProvider` generates a signed JWT token (valid 24 hours)
4. The token is returned to the frontend and stored in `localStorage`
5. Every subsequent request includes the token in the `Authorization: Bearer <token>` header
6. `JwtAuthenticationFilter` runs on every request — it reads the token, validates it, and sets the authenticated user in Spring's `SecurityContextHolder`

### Key Security Files

#### `JwtTokenProvider.java`
Handles JWT creation and validation.

```java
// Reads secret key from application.properties (has a default fallback)
@Value("${app.jwt.secret:9a6747...}")
private String jwtSecret;

// Token lives for 24 hours by default
@Value("${app.jwt.expiration-milliseconds:86400000}")
private long jwtExpirationInMs;

// Builds a JWT token containing the user's email, id, name, and roles
public String generateToken(Authentication authentication) { ... }

// Parses the token and returns true if it is valid and not expired
public boolean validateToken(String authToken) { ... }
```

#### `JwtAuthenticationFilter.java`
A filter that runs before every HTTP request.

```java
// Extends OncePerRequestFilter → runs exactly once per HTTP request
public class JwtAuthenticationFilter extends OncePerRequestFilter {

// Extracts the JWT from the "Authorization: Bearer ..." header
private String getJwtFromRequest(HttpServletRequest request) {
    String bearerToken = request.getHeader("Authorization");
    if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
        return bearerToken.substring(7); // removes "Bearer " prefix (7 chars)
    }
    return null;
}
```

#### `SecurityConfig.java`
Defines which routes are public and which require authentication.

```java
// CSRF is disabled because we use stateless JWT (no session cookies needed)
.csrf(AbstractHttpConfigurer::disable)

// No server-side sessions — each request is independently authenticated via token
.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

// Public endpoints — anyone can access without logging in
.requestMatchers("/api/auth/**").permitAll()
.requestMatchers(HttpMethod.GET, "/api/cars/**").permitAll()
.requestMatchers(HttpMethod.GET, "/api/garages/**").permitAll()

// Role-based access control
.requestMatchers("/api/admin/**").hasAuthority("ROLE_ADMIN")
.requestMatchers("/api/owner/**").hasAnyAuthority("ROLE_GARAGE_OWNER", "ROLE_ADMIN")
.requestMatchers("/api/customer/**").hasAnyAuthority("ROLE_CUSTOMER", "ROLE_GARAGE_OWNER", "ROLE_ADMIN")

// Passwords are hashed with BCrypt (industry standard, irreversible)
@Bean
public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}
```

---

## 🗃️ Database Entities (Tables)

### `User.java` → `users` table
Stores all user accounts for every role.

```java
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;              // auto-incremented primary key

    @Column(nullable = false)
    private String name;          // full name, required

    @Column(nullable = false, unique = true)
    private String email;         // used as username, must be unique

    @JsonIgnore                   // NEVER sent in API responses for security
    @Column(nullable = false)
    private String password;      // BCrypt-hashed password

    private String phone;
    private String address;

    @Enumerated(EnumType.STRING)
    private Role role;            // ROLE_ADMIN | ROLE_GARAGE_OWNER | ROLE_CUSTOMER

    @PrePersist                   // runs automatically before first DB save
    protected void onCreate() {
        this.createdAt = LocalDateTime.now(); // timestamp set automatically
    }
}
```

### `Car.java` → `cars` table
Represents a rentable vehicle.

```java
@Entity
@Table(name = "cars")
public class Car {
    private String name;           // model name, e.g. "Model 3", "Camry"

    @ManyToOne                     // many cars can belong to one brand
    private Brand brand;

    @ManyToOne                     // many cars belong to one garage
    private Garage garage;

    private String registrationNumber;  // vehicle plate/ID

    @Enumerated(EnumType.STRING)
    private CarType carType;       // SEDAN | SUV | COUPE | HATCHBACK | LUXURY | CONVERTIBLE

    private Integer modelYear;
    private String color;

    @Enumerated(EnumType.STRING)
    private Transmission transmission; // AUTOMATIC | MANUAL

    @Enumerated(EnumType.STRING)
    private FuelType fuelType;     // PETROL | DIESEL | ELECTRIC | HYBRID

    private Integer seatingCapacity;

    private BigDecimal pricePerDay; // rental price per day

    @Column(length = 2000)
    private String description;

    private String imageUrl;        // URL to the car's photo

    private Boolean available = true; // false = taken offline by owner
}
```

### `Garage.java` → `garages` table
A rental shop owned by a `ROLE_GARAGE_OWNER` user.

```java
@Entity
@Table(name = "garages")
public class Garage {
    @ManyToOne
    private User owner;           // the garage owner account

    private String name;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private Double latitude;      // for map integration
    private Double longitude;

    @Enumerated(EnumType.STRING)
    private GarageStatus status;  // PENDING | APPROVED | REJECTED | SUSPENDED
    // Admin must APPROVE a garage before its cars appear publicly

    @OneToMany(mappedBy = "garage", cascade = CascadeType.ALL)
    private List<Car> cars;       // all cars belonging to this garage
}
```

### `Booking.java` → `bookings` table
Records every rental transaction.

```java
@Entity
@Table(name = "bookings")
public class Booking {
    @ManyToOne
    private User user;            // the customer who made the booking

    @ManyToOne
    private Car car;              // the car being rented

    @ManyToOne
    private Garage garage;        // the garage that owns the car

    private LocalDate fromDate;   // pickup date
    private LocalDate toDate;     // return date
    private Integer days;         // number of rental days

    private BigDecimal totalPrice; // days × pricePerDay (calculated server-side)

    // Booking lifecycle
    private BookingStatus status;
    // PENDING → APPROVED (by owner) → COMPLETED
    // PENDING → REJECTED (by owner)
    // PENDING/APPROVED → CANCELLED (by customer)

    // Payment lifecycle
    private PaymentStatus paymentStatus; // PENDING → PAID → REFUNDED

    private String pickupLocation;
    private String returnLocation;
    private String notes;
}
```

### Other Entities

| Entity | Table | Purpose |
|--------|-------|---------|
| `Brand.java` | `brands` | Car brand lookup (Toyota, BMW, Tesla...) managed by Admin |
| `Favorite.java` | `favorites` | Many-to-many: users ↔ cars they "hearted" |
| `Payment.java` | `payments` | Payment records linked to bookings |

---

## 🌐 REST API Controllers

### `AuthController.java` — `/api/auth`

| Method | Endpoint | What it does |
|--------|----------|--------------|
| `POST` | `/api/auth/login` | Accepts email + password, returns JWT token |
| `POST` | `/api/auth/register` | Creates a new account, auto-logs in, returns JWT |
| `GET` | `/api/auth/me` | Returns the currently logged-in user's details |
| `GET` | `/api/auth/ping` | Health check — used by frontend keep-alive |

### `CustomerController.java` — `/api/customer`

| Method | Endpoint | What it does |
|--------|----------|--------------|
| `GET` | `/api/customer/dashboard` | Customer home stats (pending, completed, upcoming) |
| `GET` | `/api/customer/cars` | Search & filter available cars |
| `GET` | `/api/customer/cars/{id}` | Full car details + blocked date ranges |
| `POST` | `/api/customer/cars/check-availability` | Validates dates before booking |
| `POST` | `/api/customer/bookings` | Creates a new booking |
| `GET` | `/api/customer/bookings` | Lists all customer bookings |
| `GET` | `/api/customer/bookings/{id}` | Single booking details |
| `PUT` | `/api/customer/bookings/{id}/cancel` | Cancels a booking |
| `PUT` | `/api/customer/bookings/{id}/pay` | Simulates payment for a booking |
| `GET` | `/api/customer/bookings/upcoming` | Upcoming rentals |
| `GET` | `/api/customer/bookings/history` | Past rentals |
| `GET` | `/api/customer/favorites` | Customer's saved cars |
| `POST` | `/api/customer/favorites/{carId}` | Adds a car to favorites |
| `DELETE` | `/api/customer/favorites/{carId}` | Removes a car from favorites |
| `GET` | `/api/customer/profile` | Customer profile info |
| `PUT` | `/api/customer/profile` | Updates name, phone, address |

### `OwnerController.java` — `/api/owner`
Garage owner portal. Manage their garage, cars, and incoming bookings.

### `AdminController.java` — `/api/admin`
Admin portal. Manage all users, garages (approve/reject), cars, brands, bookings, and view analytics.

### `CarController.java` — `/api/cars`
Public read-only car listing.

### `GarageController.java` — `/api/garages`
Public read-only garage listing.

### `BrandController.java` — `/api/brands`
Public read-only brand listing.

---

## 🧠 Service Layer (Business Logic)

### `AuthService.java`

```java
// LOGIN: authenticates with Spring's AuthenticationManager,
// generates a JWT, and returns user info
public AuthResponse login(AuthRequest request) {
    Authentication authentication = authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
    );
    String jwt = tokenProvider.generateToken(authentication);
    // ... returns token + user info
}

// REGISTER: checks email uniqueness, hashes password with BCrypt,
// saves user, then auto-logs in (returns token immediately, no separate login step)
public AuthResponse register(RegisterRequest request) {
    if (userRepository.existsByEmail(request.getEmail())) {
        throw new BadRequestException("Email is already in use!");
    }
    user.setPassword(passwordEncoder.encode(request.getPassword())); // BCrypt hash
    // ... save user, auto-authenticate, return token
}
```

### `CustomerService.java`
This is the largest service and handles everything customers can do.

**1. Car Search with Filters**
```java
// Loads ALL cars from DB, then filters in-memory using Java streams:
return allCars.stream()
    .filter(c -> c.getGarage().getStatus() == APPROVED)   // only verified garages
    .filter(c -> Boolean.TRUE.equals(c.getAvailable()))   // only active cars
    .filter(c -> city matches garage city)
    .filter(c -> brand matches)
    .filter(c -> carType matches)
    .filter(c -> fuelType matches)
    .filter(c -> transmission matches)
    .filter(c -> pricePerDay >= minPrice)
    .filter(c -> pricePerDay <= maxPrice)
    .filter(c -> seatingCapacity >= seats)
    .filter(c -> name/brand/description/garage contains keyword)
    .filter(c -> no overlapping approved bookings for date range)
    .map(carService::mapToDto)   // convert Car entity → CarDto for response
    .collect(Collectors.toList());
```

**2. Availability Check**
```java
// Validates before creating a booking:
// - Is the car marked available?
// - Is the garage approved?
// - Is the pickup date not in the past?
// - Is the return date after pickup date?
// - Do existing bookings overlap with requested dates?
// Returns: available=true/false + calculated total price
public AvailabilityCheckResponse checkCarAvailability(AvailabilityCheckRequest request)
```

**3. Create Booking**
```java
// Re-validates everything server-side (don't trust client data)
// Calculates total price = days × pricePerDay (server calculates, not client)
// Sets status = PENDING, paymentStatus = PENDING
@Transactional  // if anything fails, the whole DB operation is rolled back
public BookingResponse createBooking(String userEmail, BookingRequest request)
```

**4. Cancel Booking**
```java
// Can only cancel if status is PENDING or APPROVED (not COMPLETED/REJECTED/CANCELLED)
// If payment was PAID, automatically changes paymentStatus to REFUNDED
booking.setStatus(Booking.BookingStatus.CANCELLED);
if (booking.getPaymentStatus() == PaymentStatus.PAID) {
    booking.setPaymentStatus(PaymentStatus.REFUNDED);
}
```

**5. Favorites Management**
```java
// Adds to favorites only if not already saved (prevents duplicates)
if (!favoriteRepository.existsByUserIdAndCarId(customer.getId(), car.getId())) {
    favoriteRepository.save(new Favorite(customer, car));
}
```

---

## 📦 Data Transfer Objects (DTOs)

DTOs are simple classes used to send/receive data through the API. They prevent exposing internal entity fields (like password hashes).

| DTO | Purpose |
|-----|---------|
| `AuthRequest` | Email + password for login |
| `AuthResponse` | JWT token + user info returned after login/register |
| `RegisterRequest` | Name, email, password, phone, address, role for registration |
| `BookingRequest` | CarId, fromDate, toDate, pickup/return location, notes |
| `BookingResponse` | Full booking details returned to client |
| `CarDto` | Car details including brand name, garage name, booked date ranges |
| `GarageDto` | Garage details including owner info and car count |
| `UserDto` | User info without password |
| `AvailabilityCheckRequest` | CarId, fromDate, toDate |
| `AvailabilityCheckResponse` | available (boolean), message, days count, price per day, total |
| `CustomerDashboardDto` | Aggregated stats for customer home page |
| `DashboardStatsDto` | Aggregated stats for admin dashboard |
| `ApiResponse<T>` | Standard wrapper: `{ success, message, data }` for all responses |

---

## 🗂️ Repository Layer (Database Queries)

Repositories extend `JpaRepository` giving free CRUD operations. Custom queries are added for complex lookups.

### `BookingRepository.java`

```java
// Finds bookings that overlap with a requested date range (conflict detection)
// A conflict = another booking that is PENDING or APPROVED and overlaps the dates
@Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.car.id = :carId
        AND b.status IN ('PENDING', 'APPROVED')
        AND b.fromDate <= :toDate AND b.toDate >= :fromDate")
boolean hasOverlappingBookings(Long carId, LocalDate fromDate, LocalDate toDate);

// Count how many bookings a customer has with a given status
Long countByUserIdAndStatus(Long userId, Booking.BookingStatus status);

// Upcoming = status APPROVED and fromDate is in the future
List<Booking> findUpcomingByUserId(Long userId, LocalDate today);
```

---

## 🖥️ Frontend — React Application

### Entry Point: `main.jsx`
```jsx
// Mounts the entire React app into the <div id="root"> in index.html
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

### Root Component: `App.jsx`

```jsx
// On mount: sends a "ping" to wake up the cloud backend (prevents cold start delay)
useEffect(() => {
  authApi.ping().catch(() => {});

  // Ping every 7 minutes to keep the cloud server awake while user browses
  const interval = setInterval(() => { authApi.ping().catch(() => {}); }, 7 * 60 * 1000);
  return () => clearInterval(interval); // cleanup when component unmounts
}, []);

// Wraps everything in AuthProvider (makes auth state available globally)
// Wraps in Router (enables URL-based page navigation)
// Renders: ServerStatusBanner → Navbar → Route pages → Footer
```

**Route Structure:**
- `/` — Public home page
- `/cars` — Browse all available cars
- `/cars/:id` — Single car detail page
- `/garages` — Browse garages
- `/garages/:id` — Single garage detail
- `/login` — Login form
- `/register` — Registration form
- `/customer/home` — Customer dashboard *(requires ROLE_CUSTOMER)*
- `/customer/bookings` — Manage bookings *(protected)*
- `/customer/favorites` — Saved cars *(protected)*
- `/customer/profile` — Edit profile *(protected)*
- `/owner/dashboard` — Garage owner portal *(requires ROLE_GARAGE_OWNER)*
- `/owner/garage` — Manage garage info
- `/owner/cars` — Manage fleet
- `/owner/bookings` — View & approve bookings
- `/owner/calendar` — Booking calendar view
- `/owner/revenue` — Revenue reports
- `/admin/dashboard` — Admin overview *(requires ROLE_ADMIN)*
- `/admin/garages` — Approve/reject garages
- `/admin/users` — Manage all users
- `/admin/analytics` — Platform-wide analytics

---

### Global Auth State: `context/AuthContext.jsx`

React Context shares the authenticated user's state across all components without prop drilling.

```jsx
// On app load: reads saved token and user info from localStorage
const [token, setToken] = useState(() => localStorage.getItem('token') || null);

// Verifies the token is still valid by calling GET /api/auth/me
useEffect(() => {
  const verifyToken = async () => {
    if (storedToken) {
      const res = await authApi.getMe(); // ask backend if token is valid
      if (res.success) setUser(res.data); // update user state from server
    }
  };
  verifyToken();
}, []);

// LOGIN: calls API, saves token+user to localStorage, updates global state
const login = async (email, password) => {
  const res = await authApi.login({ email, password });
  localStorage.setItem('token', jwtToken);
  localStorage.setItem('user', JSON.stringify(userData));
  setToken(jwtToken);
  setUser(userData);
};

// LOGOUT: clears localStorage and resets state to null
const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  setToken(null);
  setUser(null);
};

// These computed flags are available to any component using useAuth()
isAuthenticated: !!token && !!user,
isAdmin: user?.role === 'ROLE_ADMIN',
isOwner: user?.role === 'ROLE_GARAGE_OWNER',
isCustomer: user?.role === 'ROLE_CUSTOMER',
```

---

### HTTP Client: `api/axiosClient.js`

A configured Axios instance shared across all API calls.

```js
// Base URL: uses VITE_API_URL env variable in production, or '/api' proxy in dev
const API_BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

// 90 second timeout to allow cloud backend cold starts
const axiosClient = axios.create({ baseURL: API_BASE_URL, timeout: 90000 });

// REQUEST interceptor — runs before every API call
// Reads JWT from localStorage and attaches it to Authorization header
// Starts a 2.5s timer; if request is slow, fires 'server-cold-start' event
// (caught by ServerStatusBanner to show "Server waking up..." message to user)
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// RESPONSE interceptor — runs after every API response
// Automatically unwraps response.data so callers get clean data
// On 401 Unauthorized: clears token from localStorage and redirects to /login
axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login'; // force logout on expired token
    }
    return Promise.reject(error);
  }
);
```

---

### Key Frontend Components

| Component | File | Purpose |
|-----------|------|---------|
| `Navbar` | `components/Navbar.jsx` | Navigation bar — shows different links per role |
| `Footer` | `components/Footer.jsx` | Page footer |
| `ProtectedRoute` | `components/ProtectedRoute.jsx` | Guards pages from unauthorized access, redirects to /login |
| `BookingModal` | `components/BookingModal.jsx` | Date picker + booking confirmation modal |
| `CarCard` | `components/CarCard.jsx` | Car listing card with image, price, specs |
| `GarageCard` | `components/GarageCard.jsx` | Garage listing card |
| `ServerStatusBanner` | `components/ServerStatusBanner.jsx` | Shows "Server waking up..." when cloud backend is slow |
| `OwnerLayout` | `components/owner/OwnerLayout.jsx` | Sidebar layout wrapper for all owner portal pages |

### All Pages

| Page | File | What it shows |
|------|------|--------------|
| `Home` | `pages/Home.jsx` | Landing page with hero, features, popular cars |
| `AvailableCars` | `pages/Customer/AvailableCars.jsx` | Searchable car catalog with all filters |
| `CustomerCarDetails` | `pages/Customer/CustomerCarDetails.jsx` | Full car info + availability + booking form |
| `GaragesList` | `pages/GaragesList.jsx` | Public list of all approved garages |
| `GarageDetails` | `pages/GarageDetails.jsx` | Single garage info and its cars |
| `Login` | `pages/Login.jsx` | Email + password login form |
| `Register` | `pages/Register.jsx` | Account registration form |
| `CustomerHome` | `pages/Customer/CustomerHome.jsx` | Customer dashboard with stats and recommendations |
| `CustomerBookings` | `pages/Customer/CustomerBookings.jsx` | Full list of all customer bookings |
| `BookingDetails` | `pages/Customer/BookingDetails.jsx` | Single booking detail + cancel/pay actions |
| `BookingHistory` | `pages/Customer/BookingHistory.jsx` | Past/completed rentals |
| `UpcomingRentals` | `pages/Customer/UpcomingRentals.jsx` | Future confirmed bookings |
| `Favorites` | `pages/Customer/Favorites.jsx` | Saved/hearted cars |
| `CustomerProfile` | `pages/Customer/CustomerProfile.jsx` | Edit profile info (name, phone, address) |
| `Dashboard` | `pages/Admin/Dashboard.jsx` | Admin overview with all platform stats |
| `ManageGarages` | `pages/Admin/ManageGarages.jsx` | Approve, reject, or suspend garages |
| `ManageCars` | `pages/Admin/ManageCars.jsx` | View/edit/delete any car on the platform |
| `ManageUsers` | `pages/Admin/ManageUsers.jsx` | View all users, change roles |
| `ManageBookings` | `pages/Admin/ManageBookings.jsx` | View all bookings across entire platform |
| `ManageBrands` | `pages/Admin/ManageBrands.jsx` | Add/edit/delete car brands |
| `AdminAnalytics` | `pages/Admin/AdminAnalytics.jsx` | Revenue charts, booking trends, platform stats |
| `OwnerDashboard` | `pages/Owner/OwnerDashboard.jsx` | Owner stats: revenue, pending bookings |
| `OwnerGarage` | `pages/Owner/OwnerGarage.jsx` | Edit garage profile & contact details |
| `OwnerCars` | `pages/Owner/OwnerCars.jsx` | Add/edit/remove cars from their fleet |
| `OwnerBookings` | `pages/Owner/OwnerBookings.jsx` | Approve or reject incoming customer bookings |
| `OwnerCalendar` | `pages/Owner/OwnerCalendar.jsx` | Visual calendar of all booking schedules |
| `OwnerRevenue` | `pages/Owner/OwnerRevenue.jsx` | Revenue reports and charts |
| `OwnerAnalytics` | `pages/Owner/OwnerAnalytics.jsx` | Detailed analytics for the owner's garage |

---

## 👤 User Roles & Permissions

| Feature | Admin | Garage Owner | Customer | Public |
|---------|-------|--------------|----------|--------|
| Browse cars & garages | ✅ | ✅ | ✅ | ✅ |
| Register / Login | ✅ | ✅ | ✅ | ✅ |
| Book a car | ✅ | ✅ | ✅ | ❌ |
| Cancel a booking | ✅ | ✅ | ✅ | ❌ |
| Save favorites | ✅ | ✅ | ✅ | ❌ |
| Approve/Reject bookings | ❌ | ✅ (own garage) | ❌ | ❌ |
| Manage own garage | ❌ | ✅ | ❌ | ❌ |
| Manage own car fleet | ❌ | ✅ | ❌ | ❌ |
| View revenue analytics | ❌ | ✅ (own) | ❌ | ❌ |
| Approve/Reject garages | ✅ | ❌ | ❌ | ❌ |
| Manage all users | ✅ | ❌ | ❌ | ❌ |
| View platform analytics | ✅ | ❌ | ❌ | ❌ |
| Manage car brands | ✅ | ❌ | ❌ | ❌ |

---

## 🔄 Booking Lifecycle

```
Customer creates booking
         │
         ▼
    [PENDING]  ◄── Garage Owner sees new booking notification
    /        \
   ▼          ▼
[APPROVED]  [REJECTED]  ◄── Owner approves or rejects the request
   │
   ▼
Customer pays  ──► paymentStatus: PAID
   │
   ▼
[COMPLETED]  ◄── After the rental period ends

At any PENDING or APPROVED stage:
Customer can CANCEL ──► status: CANCELLED
                    ──► paymentStatus: REFUNDED (if was already PAID)
```

---

## 🏗️ Architecture Overview

```
┌────────────────────────────────────────────────────────────┐
│                     FRONTEND (React)                       │
│  Browser ──► Vite Dev Server (localhost:5173)              │
│                                                            │
│  AuthContext (global state: user, token, login, logout)    │
│  axiosClient (HTTP + JWT auto-injection + error handling)  │
│  Pages → Components → API calls → Update UI               │
└──────────────────────┬─────────────────────────────────────┘
                       │ HTTPS REST API (JSON)
                       │ Authorization: Bearer <JWT>
┌──────────────────────▼─────────────────────────────────────┐
│                     BACKEND (Spring Boot)                  │
│  Port 8080                                                 │
│                                                            │
│  JwtAuthenticationFilter ─► validates JWT on every request │
│  SecurityConfig ──────────► role-based URL access rules    │
│  Controllers ─────────────► parse HTTP, call services      │
│  Services ────────────────► business logic & validation    │
│  Repositories ────────────► JPA/Hibernate DB queries       │
└──────────────────────┬─────────────────────────────────────┘
                       │ JDBC (SQL)
┌──────────────────────▼─────────────────────────────────────┐
│            DATABASE (TiDB Cloud / MySQL)                   │
│  Tables: users, garages, cars, brands, bookings,           │
│          favorites, payments                               │
└────────────────────────────────────────────────────────────┘
```

---

## 🌍 Environment Variables

For production deployment, set these environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `8080` |
| `DB_URL` | JDBC database URL | TiDB Cloud URL |
| `DB_USERNAME` | Database username | (set in properties) |
| `DB_PASSWORD` | Database password | (set in properties) |
| `VITE_API_URL` | Backend URL for frontend | `/api` (proxy) |

For frontend local development, create a `.env` file inside the `frontend/` folder:
```env
VITE_API_URL=http://localhost:8080
```

---

## 📚 API Documentation (Swagger)

When the backend is running, interactive API docs are available at:
```
http://localhost:8080/swagger-ui.html
http://localhost:8080/v3/api-docs
```

> Note: Swagger UI is **disabled in production** (`springdoc.swagger-ui.enabled=false` in `application.properties`). Remove that line to enable it during development.

---

## 🧪 Sample Data

The application includes a `DataInitializer.java` which seeds the database with sample data on first run (demo users, garages, cars, and bookings). Check `backend/src/main/java/com/carrental/config/DataInitializer.java` for the default login credentials.

---

## 📝 Summary

This project is a **complete, production-ready car rental platform** featuring:

- ✅ JWT-based stateless authentication
- ✅ Role-based access control (Admin / Garage Owner / Customer)
- ✅ Full booking lifecycle management (Pending → Approved → Completed)
- ✅ Server-side date conflict detection (prevents double-booking)
- ✅ Advanced multi-filter car search (city, brand, type, fuel, price, seats, dates, keyword)
- ✅ Favorites / wishlist system
- ✅ Analytics dashboards for Admin and Owners
- ✅ Cloud-ready with TiDB MySQL + fallback H2 for local dev
- ✅ Cold-start detection banner for hosted cloud backends
- ✅ Production-ready CORS, security headers, and connection pooling
