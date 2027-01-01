package com.carrental.booking.config;

import com.carrental.booking.entity.Booking;
import com.carrental.booking.entity.Complaint;
import com.carrental.booking.entity.Review;
import com.carrental.booking.repository.BookingRepository;
import com.carrental.booking.repository.ComplaintRepository;
import com.carrental.booking.repository.ReviewRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final BookingRepository bookingRepository;
    private final ReviewRepository reviewRepository;
    private final ComplaintRepository complaintRepository;

    public DataInitializer(BookingRepository bookingRepository,
                           ReviewRepository reviewRepository,
                           ComplaintRepository complaintRepository) {
        this.bookingRepository = bookingRepository;
        this.reviewRepository = reviewRepository;
        this.complaintRepository = complaintRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (reviewRepository.count() == 0) {
            Review r1 = new Review();
            r1.setBookingId(1L);
            r1.setUserId(8L);
            r1.setUserName("John Doe");
            r1.setCarId(1L);
            r1.setCarName("Model 3 Long Range");
            r1.setGarageId(1L);
            r1.setGarageName("Apex Elite Rentals");
            r1.setRating(5);
            r1.setComment("Spotless electric sedan with smooth pickup experience in Madhapur.");
            reviewRepository.save(r1);

            Review r2 = new Review();
            r2.setBookingId(2L);
            r2.setUserId(9L);
            r2.setUserName("Sarah Jenkins");
            r2.setCarId(2L);
            r2.setCarName("M4 Competition Coupe");
            r2.setGarageId(1L);
            r2.setGarageName("Apex Elite Rentals");
            r2.setRating(4);
            r2.setComment("Incredible performance and well-maintained tires. Pickup took 15 extra minutes.");
            reviewRepository.save(r2);
        }

        if (complaintRepository.count() == 0) {
            Complaint c1 = new Complaint();
            c1.setBookingId(10L);
            c1.setUserId(9L);
            c1.setUserName("Sarah Jenkins");
            c1.setUserEmail("sarah@example.com");
            c1.setGarageId(10L);
            c1.setGarageName("Cyber City Luxury Hub");
            c1.setSubject("Delayed vehicle handover at pickup");
            c1.setDescription("Garage staff arrived 35 minutes past scheduled pickup window.");
            c1.setStatus(Complaint.ComplaintStatus.OPEN);
            complaintRepository.save(c1);

            Complaint c2 = new Complaint();
            c2.setBookingId(4L);
            c2.setUserId(9L);
            c2.setUserName("Sarah Jenkins");
            c2.setUserEmail("sarah@example.com");
            c2.setGarageId(4L);
            c2.setGarageName("Silicon Wheels Hub");
            c2.setSubject("Minor scratch noted prior to trip");
            c2.setDescription("Documenting pre-existing bumper scuff before trip start for protection.");
            c2.setStatus(Complaint.ComplaintStatus.RESOLVED);
            c2.setAdminResponse("Verified handover photos with garage partner. Zero charge applied to customer.");
            c2.setResolvedBy("admin@carrental.com");
            complaintRepository.save(c2);
        }

        if (bookingRepository.count() >= 10) {
            return;
        }
        log.info("Seeding historical sample bookings in booking-service...");
        int year = LocalDate.now().getYear();

        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 1L, "Model 3 Long Range", "Tesla", "TS-09-EA-1001", "95.00", 1L, 2L, "Apex Elite Rentals", "Hyderabad", LocalDate.of(year, 1, 10), 3, "285.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 2L, "M4 Competition Coupe", "BMW", "TS-09-EA-1002", "175.00", 1L, 2L, "Apex Elite Rentals", "Hyderabad", LocalDate.of(year, 1, 20), 4, "700.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 10L, "C300 4MATIC Luxury", "Mercedes-Benz", "KA-01-MJ-4001", "120.00", 4L, 3L, "Silicon Wheels Hub", "Bengaluru", LocalDate.of(year, 2, 5), 3, "360.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 11L, "Model Y Performance", "Tesla", "KA-01-MJ-4002", "110.00", 4L, 3L, "Silicon Wheels Hub", "Bengaluru", LocalDate.of(year, 2, 14), 4, "440.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 14L, "X5 xDrive40i M Sport", "BMW", "KA-01-IN-5002", "180.00", 5L, 3L, "Indiranagar Prestige Rides", "Bengaluru", LocalDate.of(year, 2, 22), 5, "900.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 17L, "911 Carrera 4S", "Porsche", "MH-02-EX-7001", "290.00", 7L, 4L, "Marine Drive Exotics", "Mumbai", LocalDate.of(year, 3, 4), 3, "870.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 19L, "Mustang GT V8 5.0", "Ford", "MH-02-EX-7003", "160.00", 7L, 4L, "Marine Drive Exotics", "Mumbai", LocalDate.of(year, 3, 15), 4, "640.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 20L, "Innova HyCross ZX(O)", "Toyota", "MH-02-AD-8001", "90.00", 8L, 4L, "Andheri Corporate Rentals", "Mumbai", LocalDate.of(year, 3, 24), 6, "540.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 22L, "530d M Sport Sedan", "BMW", "DL-01-CP-9001", "165.00", 9L, 5L, "Capital City Motors", "Delhi NCR", LocalDate.of(year, 4, 8), 4, "660.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 24L, "Model S Plaid Tri-Motor", "Tesla", "HR-26-CC-1001", "240.00", 10L, 5L, "Cyber City Luxury Hub", "Delhi NCR", LocalDate.of(year, 4, 18), 3, "720.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 3L, "Fortuner Legender 4x4", "Toyota", "TS-09-EA-1003", "110.00", 1L, 2L, "Apex Elite Rentals", "Hyderabad", LocalDate.of(year, 4, 25), 5, "550.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 13L, "Taycan 4S Cross Turismo", "Porsche", "KA-01-IN-5001", "260.00", 5L, 3L, "Indiranagar Prestige Rides", "Bengaluru", LocalDate.of(year, 5, 2), 4, "1040.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 8L, "E-Class 220d Limousine", "Mercedes-Benz", "TS-09-JB-3001", "190.00", 1L, 2L, "Apex Elite Rentals", "Hyderabad", LocalDate.of(year, 5, 12), 5, "950.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 25L, "Tucson Signature AWD", "Hyundai", "TN-01-MD-2001", "85.00", 11L, 6L, "Marina Coastal Drives", "Chennai", LocalDate.of(year, 5, 20), 4, "340.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 18L, "RS e-tron GT", "Audi", "MH-02-EX-7002", "210.00", 7L, 4L, "Marine Drive Exotics", "Mumbai", LocalDate.of(year, 6, 6), 4, "840.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 4L, "Ioniq 5 EV Lounge", "Hyundai", "TS-09-EA-1004", "105.00", 1L, 2L, "Apex Elite Rentals", "Hyderabad", LocalDate.of(year, 6, 15), 5, "525.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 15L, "XUV700 AX7 Luxury AWD", "Mahindra", "KA-01-WF-6001", "85.00", 6L, 3L, "Whitefield Express Fleet", "Bengaluru", LocalDate.of(year, 6, 23), 6, "510.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 23L, "Q7 55 TFSI Quattro", "Audi", "DL-01-CP-9002", "195.00", 9L, 5L, "Capital City Motors", "Delhi NCR", LocalDate.of(year, 7, 5), 4, "780.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 26L, "Urban Cruiser Hyryder", "Toyota", "TN-01-MD-2002", "55.00", 11L, 6L, "Marina Coastal Drives", "Chennai", LocalDate.of(year, 7, 14), 5, "275.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 5L, "Thar 4x4 Hard Top", "Mahindra", "TS-09-GB-2001", "70.00", 1L, 2L, "Apex Elite Rentals", "Hyderabad", LocalDate.of(year, 7, 22), 4, "280.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 2L, "M4 Competition Coupe", "BMW", "TS-09-EA-1002", "175.00", 1L, 2L, "Apex Elite Rentals", "Hyderabad", LocalDate.of(year, 8, 3), 4, "700.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 11L, "Model Y Performance", "Tesla", "KA-01-MJ-4002", "110.00", 4L, 3L, "Silicon Wheels Hub", "Bengaluru", LocalDate.of(year, 8, 12), 5, "550.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 21L, "A4 45 TFSI Technology", "Audi", "MH-02-AD-8002", "115.00", 8L, 4L, "Andheri Corporate Rentals", "Mumbai", LocalDate.of(year, 8, 21), 4, "460.00", Booking.BookingStatus.COMPLETED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 1L, "Model 3 Long Range", "Tesla", "TS-09-EA-1001", "95.00", 1L, 2L, "Apex Elite Rentals", "Hyderabad", LocalDate.of(year, 9, 2), 3, "285.00", Booking.BookingStatus.APPROVED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 10L, "C300 4MATIC Luxury", "Mercedes-Benz", "KA-01-MJ-4001", "120.00", 4L, 3L, "Silicon Wheels Hub", "Bengaluru", LocalDate.of(year, 9, 8), 4, "480.00", Booking.BookingStatus.APPROVED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 17L, "911 Carrera 4S", "Porsche", "MH-02-EX-7001", "290.00", 7L, 4L, "Marine Drive Exotics", "Mumbai", LocalDate.of(year, 9, 15), 3, "870.00", Booking.BookingStatus.PENDING, Booking.PaymentStatus.PENDING);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 9L, "3 Series Gran Limousine", "BMW", "TS-09-JB-3002", "150.00", 1L, 2L, "Apex Elite Rentals", "Hyderabad", LocalDate.of(year, 10, 4), 4, "600.00", Booking.BookingStatus.APPROVED, Booking.PaymentStatus.PAID);
        seed(9L, "Sarah Jenkins", "sarah@example.com", "+91-98765-88888", 14L, "X5 xDrive40i M Sport", "BMW", "KA-01-IN-5002", "180.00", 5L, 3L, "Indiranagar Prestige Rides", "Bengaluru", LocalDate.of(year, 11, 10), 5, "900.00", Booking.BookingStatus.APPROVED, Booking.PaymentStatus.PAID);
        seed(8L, "John Doe", "customer@carrental.com", "+91-98765-77777", 13L, "Taycan 4S Cross Turismo", "Porsche", "KA-01-IN-5001", "260.00", 5L, 3L, "Indiranagar Prestige Rides", "Bengaluru", LocalDate.of(year, 12, 20), 4, "1040.00", Booking.BookingStatus.APPROVED, Booking.PaymentStatus.PAID);
    }

    private void seed(Long userId, String userName, String userEmail, String userPhone,
                      Long carId, String carName, String brandName, String regNo, String pricePerDay,
                      Long garageId, Long ownerId, String garageName, String garageCity,
                      LocalDate fromDate, int days, String totalPrice,
                      Booking.BookingStatus status, Booking.PaymentStatus paymentStatus) {
        Booking b = new Booking();
        b.setUserId(userId);
        b.setUserName(userName);
        b.setUserEmail(userEmail);
        b.setUserPhone(userPhone);
        b.setCarId(carId);
        b.setCarName(carName);
        b.setBrandName(brandName);
        b.setRegistrationNumber(regNo);
        b.setPricePerDay(new BigDecimal(pricePerDay));
        b.setGarageId(garageId);
        b.setOwnerId(ownerId);
        b.setGarageName(garageName);
        b.setGarageCity(garageCity);
        b.setGarageAddress(garageCity + " Hub");
        b.setFromDate(fromDate);
        b.setToDate(fromDate.plusDays(days));
        b.setDays(days);
        b.setTotalPrice(new BigDecimal(totalPrice));
        b.setStatus(status);
        b.setPaymentStatus(paymentStatus);
        b.setPickupLocation(garageCity + " Hub");
        b.setReturnLocation(garageCity + " Hub");
        b.setCreatedAt(fromDate.atTime(10, 30));
        bookingRepository.save(b);
    }
}
