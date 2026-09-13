package com.carrental.config;

import com.carrental.entity.Booking;
import com.carrental.entity.Brand;
import com.carrental.entity.Car;
import com.carrental.entity.Garage;
import com.carrental.entity.User;
import com.carrental.repository.BookingRepository;
import com.carrental.repository.BrandRepository;
import com.carrental.repository.CarRepository;
import com.carrental.repository.GarageRepository;
import com.carrental.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final GarageRepository garageRepository;
    private final BrandRepository brandRepository;
    private final CarRepository carRepository;
    private final BookingRepository bookingRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           GarageRepository garageRepository,
                           BrandRepository brandRepository,
                           CarRepository carRepository,
                           BookingRepository bookingRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.garageRepository = garageRepository;
        this.brandRepository = brandRepository;
        this.carRepository = carRepository;
        this.bookingRepository = bookingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        log.info("Checking and seeding comprehensive Garages, Fleet, Brands, and Users...");
        seedAllData();
        log.info("Database initialization and fleet seeding verified successfully!");
    }

    private void seedAllData() {
        // ==========================================
        // 1. USERS & OWNERS
        // ==========================================
        User admin = getOrCreateUser("System Administrator", "admin@carrental.com", "admin123",
                "+91-98765-00001", "Financial District, Hyderabad", User.Role.ROLE_ADMIN);

        User ownerRajesh = getOrCreateUser("Rajesh Sharma", "owner@apexrentals.com", "owner123",
                "+91-98765-11111", "Plot 42, Hitech City Main Rd, Madhapur, Hyderabad", User.Role.ROLE_GARAGE_OWNER);

        User ownerVikram = getOrCreateUser("Vikram Reddy", "owner@siliconwheels.com", "owner123",
                "+91-98765-22222", "80 Feet Rd, 4th Block, Koramangala, Bengaluru", User.Role.ROLE_GARAGE_OWNER);

        User ownerNeha = getOrCreateUser("Neha Sharma", "owner@marinecarz.com", "owner123",
                "+91-98765-33333", "Waterfield Rd, Bandra West, Mumbai", User.Role.ROLE_GARAGE_OWNER);

        User ownerDeepak = getOrCreateUser("Deepak Gupta", "owner@capitalfleet.com", "owner123",
                "+91-98765-44444", "Connaught Place, Central Delhi", User.Role.ROLE_GARAGE_OWNER);

        User ownerKarthik = getOrCreateUser("Karthik Raman", "owner@marinadrives.com", "owner123",
                "+91-98765-55555", "Anna Nagar East, Chennai", User.Role.ROLE_GARAGE_OWNER);

        User ownerPending = getOrCreateUser("Arun Verma", "owner@pending.com", "owner123",
                "+91-98765-66666", "Road No 10, Banjara Hills, Hyderabad", User.Role.ROLE_GARAGE_OWNER);

        User customer1 = getOrCreateUser("John Doe", "customer@carrental.com", "customer123",
                "+91-98765-77777", "Jubilee Hills, Hyderabad", User.Role.ROLE_CUSTOMER);

        User customer2 = getOrCreateUser("Sarah Jenkins", "sarah@example.com", "customer123",
                "+91-98765-88888", "Indiranagar, Bengaluru", User.Role.ROLE_CUSTOMER);

        // ==========================================
        // 2. BRANDS
        // ==========================================
        Brand tesla = getOrCreateBrand("Tesla", "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=100&auto=format&fit=crop&q=80", "USA");
        Brand bmw = getOrCreateBrand("BMW", "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=100&auto=format&fit=crop&q=80", "Germany");
        Brand mercedes = getOrCreateBrand("Mercedes-Benz", "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=100&auto=format&fit=crop&q=80", "Germany");
        Brand audi = getOrCreateBrand("Audi", "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=100&auto=format&fit=crop&q=80", "Germany");
        Brand toyota = getOrCreateBrand("Toyota", "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=100&auto=format&fit=crop&q=80", "Japan");
        Brand porsche = getOrCreateBrand("Porsche", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=100&auto=format&fit=crop&q=80", "Germany");
        Brand hyundai = getOrCreateBrand("Hyundai", "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=100&auto=format&fit=crop&q=80", "South Korea");
        Brand mahindra = getOrCreateBrand("Mahindra", "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=100&auto=format&fit=crop&q=80", "India");
        Brand tata = getOrCreateBrand("Tata Motors", "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=100&auto=format&fit=crop&q=80", "India");
        Brand ford = getOrCreateBrand("Ford", "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=100&auto=format&fit=crop&q=80", "USA");

        // ==========================================
        // 3. GARAGES (Rental Shops across Cities)
        // ==========================================
        // Hyderabad
        Garage gApexHyd = getOrCreateGarage(ownerRajesh, "Apex Elite Rentals",
                "Premier luxury & performance fleet hub located in the heart of Hyderabad IT corridor.",
                "Plot 42, Hitech City Main Rd, Madhapur", "Hyderabad", "Telangana", "500081",
                17.4485, 78.3908, "+91-98765-11111", "rajesh@apexrentals.com",
                "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.APPROVED);

        Garage gGachibowli = getOrCreateGarage(ownerRajesh, "Gachibowli Wheels Hub",
                "Convenient airport shuttle & daily executive commuter car rentals.",
                "Financial District, Gachibowli", "Hyderabad", "Telangana", "500032",
                17.4123, 78.3456, "+91-98765-11112", "gachibowli@apexrentals.com",
                "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.APPROVED);

        Garage gJubilee = getOrCreateGarage(ownerRajesh, "Jubilee Star Fleet",
                "VIP luxury sedans and premium SUVs for executive meetings and weddings.",
                "Road No. 36, Jubilee Hills", "Hyderabad", "Telangana", "500033",
                17.4312, 78.4078, "+91-98765-11113", "jubilee@apexrentals.com",
                "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.APPROVED);

        // Bengaluru
        Garage gSiliconBlr = getOrCreateGarage(ownerVikram, "Silicon Wheels Hub",
                "Modern electric & executive cars rental shop catering to Bengaluru tech professionals.",
                "80 Feet Rd, 4th Block, Koramangala", "Bengaluru", "Karnataka", "560034",
                12.9352, 77.6245, "+91-98765-22222", "vikram@siliconwheels.com",
                "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.APPROVED);

        Garage gIndiranagar = getOrCreateGarage(ownerVikram, "Indiranagar Prestige Rides",
                "Top-tier sports cars, luxury crossovers, and convertible weekend getaways.",
                "100 Feet Rd, Indiranagar", "Bengaluru", "Karnataka", "560038",
                12.9784, 77.6408, "+91-98765-22223", "indiranagar@siliconwheels.com",
                "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.APPROVED);

        Garage gWhitefield = getOrCreateGarage(ownerVikram, "Whitefield Express Fleet",
                "Spacious family SUVs, electric crossovers, and reliable highway tourers.",
                "ITPL Main Rd, Whitefield", "Bengaluru", "Karnataka", "560066",
                12.9698, 77.7500, "+91-98765-22224", "whitefield@siliconwheels.com",
                "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.APPROVED);

        // Mumbai
        Garage gMarineBom = getOrCreateGarage(ownerNeha, "Marine Drive Exotics",
                "Supercars, sports coupes and convertible rentals along Mumbai coastal expressways.",
                "Waterfield Rd, Bandra West", "Mumbai", "Maharashtra", "400050",
                19.0596, 72.8295, "+91-98765-33333", "neha@marinedrive.com",
                "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.APPROVED);

        Garage gAndheri = getOrCreateGarage(ownerNeha, "Andheri Corporate Rentals",
                "Reliable, comfortable fleet for business executives and airport transits.",
                "Chakala, Andheri East", "Mumbai", "Maharashtra", "400099",
                19.1136, 72.8697, "+91-98765-33334", "andheri@marinedrive.com",
                "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.APPROVED);

        // Delhi NCR
        Garage gDelhi = getOrCreateGarage(ownerDeepak, "Capital City Motors",
                "Executive luxury sedans and premium SUVs for diplomatic and corporate travel.",
                "Connaught Place, Inner Circle", "Delhi NCR", "Delhi", "110001",
                28.6315, 77.2167, "+91-98765-44444", "delhi@capitalfleet.com",
                "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.APPROVED);

        Garage gGurgaon = getOrCreateGarage(ownerDeepak, "Cyber City Luxury Hub",
                "Futuristic electric fleet and performance vehicles for NCR commuters.",
                "Cyber City, Sector 24, DLF Phase 2", "Delhi NCR", "Haryana", "122002",
                28.4906, 77.0898, "+91-98765-44445", "gurgaon@capitalfleet.com",
                "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.APPROVED);

        // Chennai
        Garage gChennai = getOrCreateGarage(ownerKarthik, "Marina Coastal Drives",
                "Beachside convertibles, family cruisers, and hybrid city vehicles.",
                "Anna Nagar East, 2nd Avenue", "Chennai", "Tamil Nadu", "600102",
                13.0850, 80.2100, "+91-98765-55555", "chennai@marinadrives.com",
                "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.APPROVED);

        // Pending Garages for Admin Approval Queue Testing
        Garage gPendingHyd = getOrCreateGarage(ownerPending, "Royal Fleet Hub",
                "Exclusive VIP luxury limousine service awaiting platform approval.",
                "Road No 10, Banjara Hills", "Hyderabad", "Telangana", "500034",
                17.4156, 78.4350, "+91-98765-66666", "admin@royalfleet.com",
                "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&auto=format&fit=crop&q=80",
                Garage.GarageStatus.PENDING);

        // ==========================================
        // 4. CARS (Belonging to Garages)
        // ==========================================

        // --- Hyderabad: Apex Elite Rentals (Madhapur) ---
        Car car1 = getOrCreateCar("Model 3 Long Range", tesla, gApexHyd, "TS-09-EA-1001", Car.CarType.SEDAN, 2024, "Pearl White",
                Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 5, new BigDecimal("95.00"),
                "High performance electric sedan with autopilot capabilities, premium audio, and 350+ miles range.",
                "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&auto=format&fit=crop&q=80", true);

        Car car2 = getOrCreateCar("M4 Competition Coupe", bmw, gApexHyd, "TS-09-EA-1002", Car.CarType.COUPE, 2024, "Isle of Man Green",
                Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 4, new BigDecimal("175.00"),
                "Twin-turbo inline-6 powerhouse delivering 503 HP. Features carbon fiber trim and M sport suspension.",
                "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop&q=80", true);

        Car car3 = getOrCreateCar("Fortuner Legender 4x4", toyota, gApexHyd, "TS-09-EA-1003", Car.CarType.SUV, 2024, "Attitude Black",
                Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 7, new BigDecimal("110.00"),
                "Dominant full-size 4x4 SUV with dual-tone styling, JBL 11-speaker audio, and ventilated seats.",
                "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80", true);

        Car car4 = getOrCreateCar("Ioniq 5 EV Lounge", hyundai, gApexHyd, "TS-09-EA-1004", Car.CarType.SUV, 2024, "Gravity Gold Matte",
                Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 5, new BigDecimal("105.00"),
                "Award-winning futuristic electric crossover with ultra-fast 800V charging, vision roof, and relaxation seats.",
                "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop&q=80", true);

        // --- Hyderabad: Apex Elite Rentals (Full Fleet) ---
        Car car5 = getOrCreateCar("Thar 4x4 Hard Top", mahindra, gApexHyd, "TS-09-GB-2001", Car.CarType.SUV, 2024, "Napoli Black",
                Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 4, new BigDecimal("70.00"),
                "Iconic off-roader with shift-on-the-fly 4WD, mechanical locking differential, and touchscreen infotainment.",
                "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80", true);

        Car car6 = getOrCreateCar("Nexon EV Max Long Range", tata, gApexHyd, "TS-09-GB-2002", Car.CarType.SUV, 2024, "Daytona Grey",
                Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 5, new BigDecimal("65.00"),
                "Top-selling smart EV crossover with 453km range, wireless charging, and 360-degree camera.",
                "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80", true);

        Car car7 = getOrCreateCar("Creta SX Turbo", hyundai, gApexHyd, "TS-09-GB-2003", Car.CarType.SUV, 2024, "Ranger Khaki",
                Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 5, new BigDecimal("60.00"),
                "Smooth urban SUV featuring panoramic sunroof, Bose audio system, and Level 2 ADAS suite.",
                "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800&auto=format&fit=crop&q=80", true);

        Car car8 = getOrCreateCar("E-Class 220d Limousine", mercedes, gApexHyd, "TS-09-JB-3001", Car.CarType.LUXURY, 2024, "Polar White",
                Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 5, new BigDecimal("190.00"),
                "Executive luxury flagship with rear reclining memory seats, panoramic sunroof, and air suspension.",
                "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&auto=format&fit=crop&q=80", true);

        Car car9 = getOrCreateCar("3 Series Gran Limousine", bmw, gApexHyd, "TS-09-JB-3002", Car.CarType.LUXURY, 2024, "Portimao Blue",
                Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 5, new BigDecimal("150.00"),
                "Extended wheelbase sports luxury sedan with BMW curved display and wireless Apple CarPlay.",
                "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80", true);

        // --- Bengaluru: Silicon Wheels Hub (Koramangala) ---
        Car car10 = getOrCreateCar("C300 4MATIC Luxury", mercedes, gSiliconBlr, "KA-01-MJ-4001", Car.CarType.LUXURY, 2023, "Obsidian Black",
                Car.Transmission.AUTOMATIC, Car.FuelType.HYBRID, 5, new BigDecimal("120.00"),
                "Sophisticated mild-hybrid executive luxury sedan with ambient lighting and Burmester 3D Surround sound.",
                "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800&auto=format&fit=crop&q=80", true);

        Car car11 = getOrCreateCar("Model Y Performance", tesla, gSiliconBlr, "KA-01-MJ-4002", Car.CarType.SUV, 2024, "Deep Blue Metallic",
                Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 5, new BigDecimal("110.00"),
                "All-electric compact SUV with spacious cargo room, dual motor AWD, and panoramic glass roof.",
                "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&auto=format&fit=crop&q=80", true);

        Car car12 = getOrCreateCar("Camry XSE Hybrid", toyota, gSiliconBlr, "KA-01-MJ-4003", Car.CarType.SEDAN, 2024, "Wind Chill Pearl",
                Car.Transmission.AUTOMATIC, Car.FuelType.HYBRID, 5, new BigDecimal("65.00"),
                "Reliable, ultra-efficient commuter sedan with sport-tuned suspension, 52 MPG rating, and Apple CarPlay.",
                "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800&auto=format&fit=crop&q=80", true);

        // --- Bengaluru: Indiranagar Prestige Rides ---
        Car car13 = getOrCreateCar("Taycan 4S Cross Turismo", porsche, gIndiranagar, "KA-01-IN-5001", Car.CarType.LUXURY, 2024, "Frozen Blue Metallic",
                Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 4, new BigDecimal("260.00"),
                "High performance electric shooting brake producing 522 HP with adaptive air suspension.",
                "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80", true);

        Car car14 = getOrCreateCar("X5 xDrive40i M Sport", bmw, gIndiranagar, "KA-01-IN-5002", Car.CarType.SUV, 2024, "Mineral White",
                Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 5, new BigDecimal("180.00"),
                "375 HP inline-6 luxury crossover with Sky Lounge panoramic glass roof and Harman Kardon audio.",
                "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop&q=80", true);

        // --- Bengaluru: Whitefield Express Fleet ---
        Car car15 = getOrCreateCar("XUV700 AX7 Luxury AWD", mahindra, gWhitefield, "KA-01-WF-6001", Car.CarType.SUV, 2024, "Midnight Black",
                Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 7, new BigDecimal("85.00"),
                "Flagship 7-seater SUV with dual HD screens, Sony 3D 12-speaker sound, and panoramic skyroof.",
                "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80", true);

        Car car16 = getOrCreateCar("Safari Dark Edition", tata, gWhitefield, "KA-01-WF-6002", Car.CarType.SUV, 2024, "Oberon Black",
                Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 6, new BigDecimal("80.00"),
                "Premium captain-seat SUV with ventilated front and second row seating and gesture controlled tailgate.",
                "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80", true);

        // --- Mumbai: Marine Drive Exotics (Bandra West) ---
        Car car17 = getOrCreateCar("911 Carrera 4S", porsche, gMarineBom, "MH-02-EX-7001", Car.CarType.COUPE, 2024, "Guards Red",
                Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 2, new BigDecimal("290.00"),
                "Iconic German rear-engine sports car with all-wheel drive, twin-turbo boxer engine, and sport chrono package.",
                "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80", true);

        Car car18 = getOrCreateCar("RS e-tron GT", audi, gMarineBom, "MH-02-EX-7002", Car.CarType.LUXURY, 2024, "Daytona Gray",
                Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 4, new BigDecimal("210.00"),
                "Exhilarating dual-motor grand tourer producing 637 HP. 0-60 mph in 3.1 seconds with ultra-fast charging.",
                "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=800&auto=format&fit=crop&q=80", true);

        Car car19 = getOrCreateCar("Mustang GT V8 5.0", ford, gMarineBom, "MH-02-EX-7003", Car.CarType.COUPE, 2024, "Race Red",
                Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 4, new BigDecimal("160.00"),
                "American muscle with 480 HP Coyote V8 engine, active valve performance exhaust, and Brembo brakes.",
                "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=800&auto=format&fit=crop&q=80", true);

        // --- Mumbai: Andheri Corporate Rentals ---
        Car car20 = getOrCreateCar("Innova HyCross ZX(O)", toyota, gAndheri, "MH-02-AD-8001", Car.CarType.LUXURY, 2024, "Blackish Ageha",
                Car.Transmission.AUTOMATIC, Car.FuelType.HYBRID, 7, new BigDecimal("90.00"),
                "Self-charging strong hybrid MPV with ottoman lounge seating and panoramic sunroof.",
                "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800&auto=format&fit=crop&q=80", true);

        Car car21 = getOrCreateCar("A4 45 TFSI Technology", audi, gAndheri, "MH-02-AD-8002", Car.CarType.SEDAN, 2024, "Ibis White",
                Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 5, new BigDecimal("115.00"),
                "Dynamic luxury sedan with Quattro AWD, virtual cockpit plus, and acoustic glazing.",
                "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=800&auto=format&fit=crop&q=80", true);

        // --- Delhi NCR: Capital City Motors & Cyber City ---
        Car car22 = getOrCreateCar("530d M Sport Sedan", bmw, gDelhi, "DL-01-CP-9001", Car.CarType.LUXURY, 2024, "Carbon Black",
                Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 5, new BigDecimal("165.00"),
                "Torquey 6-cylinder diesel luxury sedan with head-up display and remote parking assistant.",
                "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80", true);

        Car car23 = getOrCreateCar("Q7 55 TFSI Quattro", audi, gDelhi, "DL-01-CP-9002", Car.CarType.SUV, 2024, "Samurai Gray",
                Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 7, new BigDecimal("195.00"),
                "7-passenger full-size luxury SUV with adaptive air suspension and Bang & Olufsen 3D sound.",
                "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=800&auto=format&fit=crop&q=80", true);

        Car car24 = getOrCreateCar("Model S Plaid Tri-Motor", tesla, gGurgaon, "HR-26-CC-1001", Car.CarType.SEDAN, 2024, "Solid Black",
                Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 5, new BigDecimal("240.00"),
                "1,020 HP hyper-electric sedan. 0-60 mph in 1.99 seconds with yoke steering and gaming computer.",
                "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&auto=format&fit=crop&q=80", true);

        // --- Chennai: Marina Coastal Drives ---
        Car car25 = getOrCreateCar("Tucson Signature AWD", hyundai, gChennai, "TN-01-MD-2001", Car.CarType.SUV, 2024, "Amazon Gray",
                Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 5, new BigDecimal("85.00"),
                "Premium crossover with parametric jewel hidden lights, smart cruise control, and multi-air mode.",
                "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop&q=80", true);

        Car car26 = getOrCreateCar("Urban Cruiser Hyryder", toyota, gChennai, "TN-01-MD-2002", Car.CarType.SUV, 2024, "Cafe White",
                Car.Transmission.AUTOMATIC, Car.FuelType.HYBRID, 5, new BigDecimal("55.00"),
                "High fuel economy city crossover with EV mode, panoramic roof, and heads-up display.",
                "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800&auto=format&fit=crop&q=80", true);

        // ==========================================
        // 5. SAMPLE BOOKINGS
        // ==========================================
        // ==========================================
        // 5. SAMPLE BOOKINGS (Historical Multi-Month Dataset)
        // ==========================================
        if (bookingRepository.count() < 10) {
            int currentYear = LocalDate.now().getYear();

            // Seed bookings across months to populate rich analytics
            createHistoricalBooking(customer1, car1, gApexHyd, LocalDate.of(currentYear, 1, 10), 3, new BigDecimal("285.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Hitech City Hub", "Hitech City Hub", "Corporate executive travel");
            createHistoricalBooking(customer2, car2, gApexHyd, LocalDate.of(currentYear, 1, 20), 4, new BigDecimal("700.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Madhapur Hub", "Madhapur Hub", "VIP client trip");

            createHistoricalBooking(customer1, car10, gSiliconBlr, LocalDate.of(currentYear, 2, 5), 3, new BigDecimal("360.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Koramangala Hub", "Koramangala Hub", "Tech conference rental");
            createHistoricalBooking(customer2, car11, gSiliconBlr, LocalDate.of(currentYear, 2, 14), 4, new BigDecimal("440.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Koramangala Hub", "Koramangala Hub", "Weekend getaway");
            createHistoricalBooking(customer1, car14, gIndiranagar, LocalDate.of(currentYear, 2, 22), 5, new BigDecimal("900.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Indiranagar Hub", "Indiranagar Hub", "Luxury crossover rental");

            createHistoricalBooking(customer2, car17, gMarineBom, LocalDate.of(currentYear, 3, 4), 3, new BigDecimal("870.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Bandra West Hub", "Bandra West Hub", "Coastal expressway drive");
            createHistoricalBooking(customer1, car19, gMarineBom, LocalDate.of(currentYear, 3, 15), 4, new BigDecimal("640.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Bandra West Hub", "Bandra West Hub", "Muscle car experience");
            createHistoricalBooking(customer2, car20, gAndheri, LocalDate.of(currentYear, 3, 24), 6, new BigDecimal("540.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Andheri East Hub", "Andheri East Hub", "Family vacation");

            createHistoricalBooking(customer1, car22, gDelhi, LocalDate.of(currentYear, 4, 8), 4, new BigDecimal("660.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Connaught Place Hub", "Connaught Place Hub", "Diplomatic summit");
            createHistoricalBooking(customer2, car24, gGurgaon, LocalDate.of(currentYear, 4, 18), 3, new BigDecimal("720.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Cyber City Hub", "Cyber City Hub", "Hyper-electric test drive");
            createHistoricalBooking(customer1, car3, gApexHyd, LocalDate.of(currentYear, 4, 25), 5, new BigDecimal("550.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Hitech City Hub", "Hitech City Hub", "Highway roadtrip");

            createHistoricalBooking(customer2, car13, gIndiranagar, LocalDate.of(currentYear, 5, 2), 4, new BigDecimal("1040.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Indiranagar Hub", "Indiranagar Hub", "Supercar weekend");
            createHistoricalBooking(customer1, car8, gApexHyd, LocalDate.of(currentYear, 5, 12), 5, new BigDecimal("950.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Jubilee Hills Hub", "Jubilee Hills Hub", "Executive sedan reservation");
            createHistoricalBooking(customer2, car25, gChennai, LocalDate.of(currentYear, 5, 20), 4, new BigDecimal("340.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Anna Nagar Hub", "Anna Nagar Hub", "Beach highway cruise");

            createHistoricalBooking(customer1, car18, gMarineBom, LocalDate.of(currentYear, 6, 6), 4, new BigDecimal("840.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Bandra West Hub", "Bandra West Hub", "Exotic EV tour");
            createHistoricalBooking(customer2, car4, gApexHyd, LocalDate.of(currentYear, 6, 15), 5, new BigDecimal("525.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Madhapur Hub", "Madhapur Hub", "Electric lounge trip");
            createHistoricalBooking(customer1, car15, gWhitefield, LocalDate.of(currentYear, 6, 23), 6, new BigDecimal("510.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Whitefield Hub", "Whitefield Hub", "Family road trip");

            createHistoricalBooking(customer2, car23, gDelhi, LocalDate.of(currentYear, 7, 5), 4, new BigDecimal("780.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Connaught Place Hub", "Connaught Place Hub", "VIP summit transport");
            createHistoricalBooking(customer1, car26, gChennai, LocalDate.of(currentYear, 7, 14), 5, new BigDecimal("275.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Anna Nagar Hub", "Anna Nagar Hub", "City commuter rental");
            createHistoricalBooking(customer2, car5, gApexHyd, LocalDate.of(currentYear, 7, 22), 4, new BigDecimal("280.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Madhapur Hub", "Madhapur Hub", "Off-road adventure");

            createHistoricalBooking(customer1, car2, gApexHyd, LocalDate.of(currentYear, 8, 3), 4, new BigDecimal("700.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Madhapur Hub", "Madhapur Hub", "Sportscar tracking event");
            createHistoricalBooking(customer2, car11, gSiliconBlr, LocalDate.of(currentYear, 8, 12), 5, new BigDecimal("550.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Koramangala Hub", "Koramangala Hub", "Airport shuttle & commute");
            createHistoricalBooking(customer1, car21, gAndheri, LocalDate.of(currentYear, 8, 21), 4, new BigDecimal("460.00"), Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID, "Andheri East Hub", "Andheri East Hub", "Corporate team commute");

            createHistoricalBooking(customer2, car1, gApexHyd, LocalDate.of(currentYear, 9, 2), 3, new BigDecimal("285.00"), Booking.BookingStatus.APPROVED, Booking.PaymentStatus.PAID, "Hitech City Hub", "Hitech City Hub", "Upcoming client rental");
            createHistoricalBooking(customer1, car10, gSiliconBlr, LocalDate.of(currentYear, 9, 8), 4, new BigDecimal("480.00"), Booking.BookingStatus.APPROVED, Booking.PaymentStatus.PAID, "Koramangala Hub", "Koramangala Hub", "Active executive rental");
            createHistoricalBooking(customer2, car17, gMarineBom, LocalDate.of(currentYear, 9, 15), 3, new BigDecimal("870.00"), Booking.BookingStatus.PENDING, Booking.PaymentStatus.PENDING, "Bandra West Hub", "Bandra West Hub", "Awaiting owner confirmation");

            createHistoricalBooking(customer1, car9, gApexHyd, LocalDate.of(currentYear, 10, 4), 4, new BigDecimal("600.00"), Booking.BookingStatus.APPROVED, Booking.PaymentStatus.PAID, "Jubilee Hills Hub", "Jubilee Hills Hub", "Conference VIP transport");
            createHistoricalBooking(customer2, car14, gIndiranagar, LocalDate.of(currentYear, 11, 10), 5, new BigDecimal("900.00"), Booking.BookingStatus.APPROVED, Booking.PaymentStatus.PAID, "Indiranagar Hub", "Indiranagar Hub", "Holiday luxury tour");
            createHistoricalBooking(customer1, car13, gIndiranagar, LocalDate.of(currentYear, 12, 20), 4, new BigDecimal("1040.00"), Booking.BookingStatus.APPROVED, Booking.PaymentStatus.PAID, "Indiranagar Hub", "Indiranagar Hub", "Year-end holiday getaway");
        }
    }

    private void createHistoricalBooking(User user, Car car, Garage garage, LocalDate fromDate, int days,
                                        BigDecimal totalPrice, Booking.BookingStatus status,
                                        Booking.PaymentStatus paymentStatus, String pickup, String returnLoc, String notes) {
        Booking b = new Booking(null, user, car, garage, fromDate, fromDate.plusDays(days), days, totalPrice, status, paymentStatus, pickup, returnLoc, notes);
        b.setCreatedAt(fromDate.atTime(10, 30));
        bookingRepository.save(b);
    }

    // Idempotent Helper Methods
    private User getOrCreateUser(String name, String email, String rawPassword, String phone, String address, User.Role role) {
        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isPresent()) {
            return existing.get();
        }
        User u = new User(null, name, email, passwordEncoder.encode(rawPassword), phone, address, role);
        return userRepository.save(u);
    }

    private Brand getOrCreateBrand(String name, String logoUrl, String country) {
        Optional<Brand> existing = brandRepository.findByNameIgnoreCase(name);
        if (existing.isPresent()) {
            return existing.get();
        }
        Brand b = new Brand(name, logoUrl, country);
        return brandRepository.save(b);
    }

    private Garage getOrCreateGarage(User owner, String name, String description, String address,
                                     String city, String state, String pincode, Double lat, Double lng,
                                     String phone, String email, String imageUrl, Garage.GarageStatus status) {
        Optional<Garage> existing = garageRepository.findByName(name);
        if (existing.isPresent()) {
            return existing.get();
        }
        Garage g = new Garage(null, owner, name, description, address, city, state, pincode, lat, lng, phone, email, imageUrl, status);
        return garageRepository.save(g);
    }

    private Car getOrCreateCar(String name, Brand brand, Garage garage, String regNo, Car.CarType carType,
                               Integer modelYear, String color, Car.Transmission trans, Car.FuelType fuel,
                               Integer seats, BigDecimal price, String desc, String imageUrl, Boolean available) {
        Optional<Car> existing = carRepository.findByRegistrationNumber(regNo);
        if (existing.isPresent()) {
            return existing.get();
        }
        Car c = new Car(null, name, brand, garage, regNo, carType, modelYear, color, trans, fuel, seats, price, desc, imageUrl, available);
        return carRepository.save(c);
    }
}
