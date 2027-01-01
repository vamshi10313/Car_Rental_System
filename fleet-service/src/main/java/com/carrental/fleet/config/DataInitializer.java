package com.carrental.fleet.config;

import com.carrental.fleet.entity.Brand;
import com.carrental.fleet.entity.Car;
import com.carrental.fleet.entity.City;
import com.carrental.fleet.entity.Garage;
import com.carrental.fleet.repository.BrandRepository;
import com.carrental.fleet.repository.CarRepository;
import com.carrental.fleet.repository.CityRepository;
import com.carrental.fleet.repository.GarageRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final BrandRepository brandRepository;
    private final GarageRepository garageRepository;
    private final CarRepository carRepository;
    private final CityRepository cityRepository;

    public DataInitializer(BrandRepository brandRepository,
                           GarageRepository garageRepository,
                           CarRepository carRepository,
                           CityRepository cityRepository) {
        this.brandRepository = brandRepository;
        this.garageRepository = garageRepository;
        this.carRepository = carRepository;
        this.cityRepository = cityRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (cityRepository.count() == 0) {
            cityRepository.save(new City("Hyderabad", "Telangana", true));
            cityRepository.save(new City("Bengaluru", "Karnataka", true));
            cityRepository.save(new City("Mumbai", "Maharashtra", true));
            cityRepository.save(new City("Delhi NCR", "Delhi", true));
            cityRepository.save(new City("Chennai", "Tamil Nadu", true));
        }

        if (carRepository.count() > 0) {
            return;
        }
        log.info("Seeding initial brands, garages, and cars in fleet-service...");

        Brand tesla = seedBrand("Tesla", "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=100&auto=format&fit=crop&q=80", "USA");
        Brand bmw = seedBrand("BMW", "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=100&auto=format&fit=crop&q=80", "Germany");
        Brand mercedes = seedBrand("Mercedes-Benz", "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=100&auto=format&fit=crop&q=80", "Germany");
        Brand audi = seedBrand("Audi", "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=100&auto=format&fit=crop&q=80", "Germany");
        Brand toyota = seedBrand("Toyota", "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=100&auto=format&fit=crop&q=80", "Japan");
        Brand porsche = seedBrand("Porsche", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=100&auto=format&fit=crop&q=80", "Germany");
        Brand hyundai = seedBrand("Hyundai", "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=100&auto=format&fit=crop&q=80", "South Korea");
        Brand mahindra = seedBrand("Mahindra", "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=100&auto=format&fit=crop&q=80", "India");
        Brand tata = seedBrand("Tata Motors", "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=100&auto=format&fit=crop&q=80", "India");
        Brand ford = seedBrand("Ford", "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=100&auto=format&fit=crop&q=80", "USA");

        // Owner IDs match seeded accounts in auth-service (2..7)
        Garage gApexHyd = seedGarage(2L, "Rajesh Sharma", "owner@apexrentals.com", "Apex Elite Rentals",
                "Premier luxury & performance fleet hub located in the heart of Hyderabad IT corridor.",
                "Plot 42, Hitech City Main Rd, Madhapur", "Hyderabad", "Telangana", "500081", 17.4485, 78.3908,
                "+91-98765-11111", "rajesh@apexrentals.com", "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.APPROVED);
        Garage gGachibowli = seedGarage(2L, "Rajesh Sharma", "owner@apexrentals.com", "Gachibowli Wheels Hub",
                "Convenient airport shuttle & daily executive commuter car rentals.",
                "Financial District, Gachibowli", "Hyderabad", "Telangana", "500032", 17.4123, 78.3456,
                "+91-98765-11112", "gachibowli@apexrentals.com", "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.APPROVED);
        Garage gJubilee = seedGarage(2L, "Rajesh Sharma", "owner@apexrentals.com", "Jubilee Star Fleet",
                "VIP luxury sedans and premium SUVs for executive meetings and weddings.",
                "Road No. 36, Jubilee Hills", "Hyderabad", "Telangana", "500033", 17.4312, 78.4078,
                "+91-98765-11113", "jubilee@apexrentals.com", "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.APPROVED);

        Garage gSiliconBlr = seedGarage(3L, "Vikram Reddy", "owner@siliconwheels.com", "Silicon Wheels Hub",
                "Modern electric & executive cars rental shop catering to Bengaluru tech professionals.",
                "80 Feet Rd, 4th Block, Koramangala", "Bengaluru", "Karnataka", "560034", 12.9352, 77.6245,
                "+91-98765-22222", "vikram@siliconwheels.com", "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.APPROVED);
        Garage gIndiranagar = seedGarage(3L, "Vikram Reddy", "owner@siliconwheels.com", "Indiranagar Prestige Rides",
                "Top-tier sports cars, luxury crossovers, and convertible weekend getaways.",
                "100 Feet Rd, Indiranagar", "Bengaluru", "Karnataka", "560038", 12.9784, 77.6408,
                "+91-98765-22223", "indiranagar@siliconwheels.com", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.APPROVED);
        Garage gWhitefield = seedGarage(3L, "Vikram Reddy", "owner@siliconwheels.com", "Whitefield Express Fleet",
                "Spacious family SUVs, electric crossovers, and reliable highway tourers.",
                "ITPL Main Rd, Whitefield", "Bengaluru", "Karnataka", "560066", 12.9698, 77.7500,
                "+91-98765-22224", "whitefield@siliconwheels.com", "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.APPROVED);

        Garage gMarineBom = seedGarage(4L, "Neha Sharma", "owner@marinecarz.com", "Marine Drive Exotics",
                "Supercars, sports coupes and convertible rentals along Mumbai coastal expressways.",
                "Waterfield Rd, Bandra West", "Mumbai", "Maharashtra", "400050", 19.0596, 72.8295,
                "+91-98765-33333", "neha@marinedrive.com", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.APPROVED);
        Garage gAndheri = seedGarage(4L, "Neha Sharma", "owner@marinecarz.com", "Andheri Corporate Rentals",
                "Reliable, comfortable fleet for business executives and airport transits.",
                "Chakala, Andheri East", "Mumbai", "Maharashtra", "400099", 19.1136, 72.8697,
                "+91-98765-33334", "andheri@marinedrive.com", "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.APPROVED);

        Garage gDelhi = seedGarage(5L, "Deepak Gupta", "owner@capitalfleet.com", "Capital City Motors",
                "Executive luxury sedans and premium SUVs for diplomatic and corporate travel.",
                "Connaught Place, Inner Circle", "Delhi NCR", "Delhi", "110001", 28.6315, 77.2167,
                "+91-98765-44444", "delhi@capitalfleet.com", "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.APPROVED);
        Garage gGurgaon = seedGarage(5L, "Deepak Gupta", "owner@capitalfleet.com", "Cyber City Luxury Hub",
                "Futuristic electric fleet and performance vehicles for NCR commuters.",
                "Cyber City, Sector 24, DLF Phase 2", "Delhi NCR", "Haryana", "122002", 28.4906, 77.0898,
                "+91-98765-44445", "gurgaon@capitalfleet.com", "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.APPROVED);

        Garage gChennai = seedGarage(6L, "Karthik Raman", "owner@marinadrives.com", "Marina Coastal Drives",
                "Beachside convertibles, family cruisers, and hybrid city vehicles.",
                "Anna Nagar East, 2nd Avenue", "Chennai", "Tamil Nadu", "600102", 13.0850, 80.2100,
                "+91-98765-55555", "chennai@marinadrives.com", "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.APPROVED);

        seedGarage(7L, "Arun Verma", "owner@pending.com", "Royal Fleet Hub",
                "Exclusive VIP luxury limousine service awaiting platform approval.",
                "Road No 10, Banjara Hills", "Hyderabad", "Telangana", "500034", 17.4156, 78.4350,
                "+91-98765-66666", "admin@royalfleet.com", "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&auto=format&fit=crop&q=80", Garage.GarageStatus.PENDING);

        seedCar("Model 3 Long Range", tesla, gApexHyd, "TS-09-EA-1001", Car.CarType.SEDAN, 2024, "Pearl White", Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 5, "95.00", "High performance electric sedan with autopilot capabilities.", "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&auto=format&fit=crop&q=80");
        seedCar("M4 Competition Coupe", bmw, gApexHyd, "TS-09-EA-1002", Car.CarType.COUPE, 2024, "Isle of Man Green", Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 4, "175.00", "Twin-turbo inline-6 powerhouse delivering 503 HP.", "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop&q=80");
        seedCar("Fortuner Legender 4x4", toyota, gApexHyd, "TS-09-EA-1003", Car.CarType.SUV, 2024, "Attitude Black", Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 7, "110.00", "Dominant full-size 4x4 SUV with dual-tone styling.", "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80");
        seedCar("Ioniq 5 EV Lounge", hyundai, gApexHyd, "TS-09-EA-1004", Car.CarType.SUV, 2024, "Gravity Gold Matte", Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 5, "105.00", "Futuristic electric crossover with ultra-fast 800V charging.", "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop&q=80");
        seedCar("Thar 4x4 Hard Top", mahindra, gApexHyd, "TS-09-GB-2001", Car.CarType.SUV, 2024, "Napoli Black", Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 4, "70.00", "Iconic off-roader with shift-on-the-fly 4WD.", "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80");
        seedCar("Nexon EV Max Long Range", tata, gApexHyd, "TS-09-GB-2002", Car.CarType.SUV, 2024, "Daytona Grey", Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 5, "65.00", "Smart EV crossover with 453km range.", "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80");
        seedCar("Creta SX Turbo", hyundai, gApexHyd, "TS-09-GB-2003", Car.CarType.SUV, 2024, "Ranger Khaki", Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 5, "60.00", "Urban SUV featuring panoramic sunroof and ADAS.", "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800&auto=format&fit=crop&q=80");
        seedCar("E-Class 220d Limousine", mercedes, gApexHyd, "TS-09-JB-3001", Car.CarType.LUXURY, 2024, "Polar White", Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 5, "190.00", "Executive luxury flagship with rear reclining memory seats.", "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&auto=format&fit=crop&q=80");
        seedCar("3 Series Gran Limousine", bmw, gApexHyd, "TS-09-JB-3002", Car.CarType.LUXURY, 2024, "Portimao Blue", Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 5, "150.00", "Extended wheelbase sports luxury sedan.", "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80");

        seedCar("C300 4MATIC Luxury", mercedes, gSiliconBlr, "KA-01-MJ-4001", Car.CarType.LUXURY, 2023, "Obsidian Black", Car.Transmission.AUTOMATIC, Car.FuelType.HYBRID, 5, "120.00", "Mild-hybrid executive luxury sedan with Burmester sound.", "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800&auto=format&fit=crop&q=80");
        seedCar("Model Y Performance", tesla, gSiliconBlr, "KA-01-MJ-4002", Car.CarType.SUV, 2024, "Deep Blue Metallic", Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 5, "110.00", "All-electric compact SUV with dual motor AWD.", "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&auto=format&fit=crop&q=80");
        seedCar("Camry XSE Hybrid", toyota, gSiliconBlr, "KA-01-MJ-4003", Car.CarType.SEDAN, 2024, "Wind Chill Pearl", Car.Transmission.AUTOMATIC, Car.FuelType.HYBRID, 5, "65.00", "Ultra-efficient hybrid commuter sedan.", "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800&auto=format&fit=crop&q=80");
        seedCar("Taycan 4S Cross Turismo", porsche, gIndiranagar, "KA-01-IN-5001", Car.CarType.LUXURY, 2024, "Frozen Blue Metallic", Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 4, "260.00", "Electric shooting brake producing 522 HP.", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80");
        seedCar("X5 xDrive40i M Sport", bmw, gIndiranagar, "KA-01-IN-5002", Car.CarType.SUV, 2024, "Mineral White", Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 5, "180.00", "375 HP inline-6 luxury crossover.", "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop&q=80");
        seedCar("XUV700 AX7 Luxury AWD", mahindra, gWhitefield, "KA-01-WF-6001", Car.CarType.SUV, 2024, "Midnight Black", Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 7, "85.00", "Flagship 7-seater SUV with panoramic skyroof.", "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80");
        seedCar("Safari Dark Edition", tata, gWhitefield, "KA-01-WF-6002", Car.CarType.SUV, 2024, "Oberon Black", Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 6, "80.00", "Premium captain-seat SUV with ventilated seating.", "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80");

        seedCar("911 Carrera 4S", porsche, gMarineBom, "MH-02-EX-7001", Car.CarType.COUPE, 2024, "Guards Red", Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 2, "290.00", "Iconic German rear-engine sports car.", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80");
        seedCar("RS e-tron GT", audi, gMarineBom, "MH-02-EX-7002", Car.CarType.LUXURY, 2024, "Daytona Gray", Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 4, "210.00", "Dual-motor grand tourer producing 637 HP.", "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=800&auto=format&fit=crop&q=80");
        seedCar("Mustang GT V8 5.0", ford, gMarineBom, "MH-02-EX-7003", Car.CarType.COUPE, 2024, "Race Red", Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 4, "160.00", "American muscle with 480 HP Coyote V8.", "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=800&auto=format&fit=crop&q=80");
        seedCar("Innova HyCross ZX(O)", toyota, gAndheri, "MH-02-AD-8001", Car.CarType.LUXURY, 2024, "Blackish Ageha", Car.Transmission.AUTOMATIC, Car.FuelType.HYBRID, 7, "90.00", "Strong hybrid MPV with ottoman lounge seating.", "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800&auto=format&fit=crop&q=80");
        seedCar("A4 45 TFSI Technology", audi, gAndheri, "MH-02-AD-8002", Car.CarType.SEDAN, 2024, "Ibis White", Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 5, "115.00", "Dynamic luxury sedan with Quattro AWD.", "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=800&auto=format&fit=crop&q=80");

        seedCar("530d M Sport Sedan", bmw, gDelhi, "DL-01-CP-9001", Car.CarType.LUXURY, 2024, "Carbon Black", Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 5, "165.00", "6-cylinder diesel luxury sedan.", "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80");
        seedCar("Q7 55 TFSI Quattro", audi, gDelhi, "DL-01-CP-9002", Car.CarType.SUV, 2024, "Samurai Gray", Car.Transmission.AUTOMATIC, Car.FuelType.PETROL, 7, "195.00", "7-passenger full-size luxury SUV.", "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=800&auto=format&fit=crop&q=80");
        seedCar("Model S Plaid Tri-Motor", tesla, gGurgaon, "HR-26-CC-1001", Car.CarType.SEDAN, 2024, "Solid Black", Car.Transmission.AUTOMATIC, Car.FuelType.ELECTRIC, 5, "240.00", "1,020 HP hyper-electric sedan.", "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&auto=format&fit=crop&q=80");

        seedCar("Tucson Signature AWD", hyundai, gChennai, "TN-01-MD-2001", Car.CarType.SUV, 2024, "Amazon Gray", Car.Transmission.AUTOMATIC, Car.FuelType.DIESEL, 5, "85.00", "Premium crossover with smart cruise control.", "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&auto=format&fit=crop&q=80");
        seedCar("Urban Cruiser Hyryder", toyota, gChennai, "TN-01-MD-2002", Car.CarType.SUV, 2024, "Cafe White", Car.Transmission.AUTOMATIC, Car.FuelType.HYBRID, 5, "55.00", "High fuel economy city crossover.", "https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800&auto=format&fit=crop&q=80");
    }

    private Brand seedBrand(String name, String logoUrl, String country) {
        return brandRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> brandRepository.save(new Brand(name, logoUrl, country)));
    }

    private Garage seedGarage(Long ownerId, String ownerName, String ownerEmail, String name, String desc,
                              String address, String city, String state, String pincode, Double lat, Double lng,
                              String phone, String email, String imageUrl, Garage.GarageStatus status) {
        return garageRepository.findByName(name).orElseGet(() -> {
            Garage g = new Garage();
            g.setOwnerId(ownerId);
            g.setOwnerName(ownerName);
            g.setOwnerEmail(ownerEmail);
            g.setName(name);
            g.setDescription(desc);
            g.setAddress(address);
            g.setCity(city);
            g.setState(state);
            g.setPincode(pincode);
            g.setLatitude(lat);
            g.setLongitude(lng);
            g.setPhone(phone);
            g.setEmail(email);
            g.setImageUrl(imageUrl);
            g.setStatus(status);
            return garageRepository.save(g);
        });
    }

    private void seedCar(String name, Brand brand, Garage garage, String regNo, Car.CarType type,
                         Integer year, String color, Car.Transmission trans, Car.FuelType fuel,
                         Integer seats, String price, String desc, String imageUrl) {
        if (carRepository.findByRegistrationNumber(regNo).isEmpty()) {
            Car c = new Car();
            c.setName(name);
            c.setBrand(brand);
            c.setGarage(garage);
            c.setRegistrationNumber(regNo);
            c.setCarType(type);
            c.setModelYear(year);
            c.setColor(color);
            c.setTransmission(trans);
            c.setFuelType(fuel);
            c.setSeatingCapacity(seats);
            c.setPricePerDay(new BigDecimal(price));
            c.setDescription(desc);
            c.setImageUrl(imageUrl);
            c.setAvailable(true);
            carRepository.save(c);
        }
    }
}
