/* seed.js — realistic demo data, created only the first time the app runs. */
const Seed = (() => {
  const DATA = {
    branches: [
      { name: "Head Office Lahore", city: "Lahore", phone: "042-3571-2200", manager: "Imran Sheikh" },
      { name: "Karachi Branch", city: "Karachi", phone: "021-3453-8811", manager: "Sana Qureshi" }
    ],
    users: [
      { name: "Imran Sheikh", email: "imran@safardesk.pk", role: "Owner", branch: "Head Office Lahore", status: "Active" },
      { name: "Hina Malik", email: "hina@safardesk.pk", role: "Travel Agent", branch: "Head Office Lahore", status: "Active" },
      { name: "Bilal Ahmed", email: "bilal@safardesk.pk", role: "Accountant", branch: "Karachi Branch", status: "Active" },
      { name: "Sana Qureshi", email: "sana@safardesk.pk", role: "Branch Manager", branch: "Karachi Branch", status: "Active" }
    ],
    plans: [
      { name: "Starter", price: 6000, features: "1 branch, 2 users, core modules", status: "Active" },
      { name: "Growth", price: 12000, features: "3 branches, 10 users, reports", status: "Active" },
      { name: "Enterprise", price: 25000, features: "Unlimited branches and users, API access", status: "Active" }
    ],
    tenants: [
      { name: "Safar Desk Main", owner: "Imran Sheikh", plan: "Starter", status: "Active" },
      { name: "Al-Noor Travels (demo tenant)", owner: "Khalid Raza", plan: "Growth", status: "Active" }
    ],
    subscriptions: [
      { tenant: "Safar Desk Main", plan: "Starter", starts: "2025-01-01", ends: "2026-01-01", status: "active" },
      { tenant: "Al-Noor Travels (demo tenant)", plan: "Growth", starts: "2025-03-01", ends: "2026-03-01", status: "active" }
    ],
    subpayments: [
      { tenant: "Safar Desk Main", amount: 6000, date: "2025-06-01", method: "Bank transfer", note: "Monthly plan" },
      { tenant: "Al-Noor Travels (demo tenant)", amount: 12000, date: "2025-06-05", method: "Card", note: "Monthly plan" }
    ],
    customers: [
      { name: "Ayesha Khan", email: "ayesha.khan@mail.pk", phone: "0300-4412233", cnic: "35202-1234567-8", city: "Lahore", notes: "Prefers window seat." },
      { name: "Usman Tariq", email: "usman.tariq@mail.pk", phone: "0321-8890011", cnic: "42101-7654321-9", city: "Karachi", notes: "" },
      { name: "Fatima Noor", email: "fatima.noor@mail.pk", phone: "0333-5102244", cnic: "61101-2233445-6", city: "Islamabad", notes: "Family of 4." },
      { name: "Ahmed Raza", email: "ahmed.raza@mail.pk", phone: "0345-7712356", cnic: "35201-9988776-1", city: "Lahore", notes: "" },
      { name: "Zainab Ali", email: "zainab.ali@mail.pk", phone: "0301-2244886", cnic: "37201-4455667-2", city: "Faisalabad", notes: "Repeat Umrah customer." },
      { name: "Hamza Yousaf", email: "hamza.y@mail.pk", phone: "0313-6659987", cnic: "35202-1122334-5", city: "Lahore", notes: "" }
    ],
    passports: [
      { customer: "Ayesha Khan", passportNo: "AB1234567", country: "Pakistan", issueDate: "2021-04-12", expiryDate: "2031-04-11" },
      { customer: "Usman Tariq", passportNo: "XY7654321", country: "Pakistan", issueDate: "2019-09-30", expiryDate: "2029-09-29" },
      { customer: "Zainab Ali", passportNo: "PK9988112", country: "Pakistan", issueDate: "2022-01-20", expiryDate: "2027-01-19" }
    ],
    inquiries: [
      { name: "Bilal Hussain", phone: "0302-9988771", service: "Umrah", message: "December Umrah for 3 adults.", status: "new" },
      { name: "Sara Ahmed", phone: "0345-1122998", service: "Visa", message: "Dubai visit visa, 30 days.", status: "contacted" },
      { name: "Omar Farooq", phone: "0311-4455662", service: "Tour", message: "Hunza family tour in April.", status: "contacted" },
      { name: "Mariam Siddiqui", phone: "0333-7788110", service: "Ticket", message: "LHE to DXB one way.", status: "closed" }
    ],
    packages: [
      { title: "Umrah Premium 14 Nights", destination: "Makkah & Madinah", days: 14, price: 385000, type: "Umrah", description: "4-star hotels near Haram, visa, transport, group leader." },
      { title: "Umrah Economy 21 Nights", destination: "Makkah & Madinah", days: 21, price: 265000, type: "Umrah", description: "3-star hotels, shared transport, visa included." },
      { title: "Hunza & Skardu Explorer", destination: "Gilgit-Baltistan", days: 7, price: 92000, type: "Tour", description: "Hotels, breakfast, 4x4 jeep, guide." },
      { title: "Dubai City Break", destination: "Dubai", days: 5, price: 175000, type: "Tour", description: "Visa, hotel, desert safari, city tour." },
      { title: "Turkey Highlights", destination: "Istanbul & Cappadocia", days: 8, price: 395000, type: "Tour", description: "Flights, hotels, tours, visa guidance." },
      { title: "Murshid Hajj 2026", destination: "Makkah & Madinah", days: 35, price: 1650000, type: "Hajj", description: "Maktab A package, full board, Makkah tower view." }
    ],
    itineraries: [
      { package: "Umrah Premium 14 Nights", dayNo: 1, title: "Arrival Jeddah, transfer to Makkah", details: "Meet & greet, luxury bus to Makkah hotel, evening rest." },
      { package: "Umrah Premium 14 Nights", dayNo: 2, title: "Umrah day", details: "Guided Umrah with group leader after Isha." },
      { package: "Hunza & Skardu Explorer", dayNo: 1, title: "Islamabad to Chilas", details: "Drive via Naran, hotel night in Chilas." }
    ],
    hotels: [
      { name: "Al Marwa Rayhaan", city: "Makkah", stars: 4, contact: "bookings@almarwa.example", ratePerNight: 28000 },
      { name: "Taiba Front", city: "Madinah", stars: 4, contact: "res@taiba.example", ratePerNight: 24000 },
      { name: "Hunza Darbar", city: "Karimabad", stars: 3, contact: "0355-6001122", ratePerNight: 9500 },
      { name: "Rove Downtown", city: "Dubai", stars: 3, contact: "stay@rove.example", ratePerNight: 32000 }
    ],
    transport: [
      { type: "Coaster", name: "Rehman Coaster Service", contact: "0300-1122334", ratePerDay: 22000 },
      { type: "Car", name: "Al-Salam Rent a Car", contact: "0321-5566778", ratePerDay: 9000 },
      { type: "Bus", name: "Skyways Coach", contact: "042-3221144", ratePerDay: 45000 }
    ],
    flights: [
      { customer: "Ayesha Khan", airline: "Emirates", from: "LHE", to: "DXB", departDate: "2026-02-10", returnDate: "2026-02-17", fare: 128000, status: "ticketed" },
      { customer: "Usman Tariq", airline: "PIA", from: "KHI", to: "JED", departDate: "2026-01-05", returnDate: "2026-01-26", fare: 145000, status: "booked" },
      { customer: "Fatima Noor", airline: "SalamAir", from: "ISB", to: "MCT", departDate: "2026-03-02", returnDate: "2026-03-09", fare: 96000, status: "booked" },
      { customer: "Hamza Yousaf", airline: "Qatar Airways", from: "LHE", to: "DOH", departDate: "2025-12-20", returnDate: "2025-12-27", fare: 112000, status: "cancelled" }
    ],
    visas: [
      { customer: "Sara Ahmed", country: "UAE", type: "Visit 30 days", applyDate: "2025-11-10", status: "submitted", fee: 32000 },
      { customer: "Ayesha Khan", country: "Saudi Arabia", type: "Umrah", applyDate: "2025-10-02", status: "approved", fee: 55000 },
      { customer: "Ahmed Raza", country: "Turkey", type: "Tourist e-visa", applyDate: "2025-11-18", status: "submitted", fee: 12000 },
      { customer: "Hamza Yousaf", country: "UK", type: "Visit", applyDate: "2025-09-25", status: "rejected", fee: 45000 }
    ],
    groups: [
      { name: "Umrah Group U-26", type: "Umrah", departDate: "2026-01-05", seats: 40, package: "Umrah Premium 14 Nights" },
      { name: "Hajj Group H-2026", type: "Hajj", departDate: "2026-05-28", seats: 50, package: "Murshid Hajj 2026" }
    ],
    quotations: [
      { customer: "Omar Farooq", service: "Hunza family tour (4 pax)", amount: 368000, date: "2025-11-20", status: "sent" },
      { customer: "Zainab Ali", service: "Umrah Economy, 2 pax", amount: 530000, date: "2025-11-22", status: "accepted" },
      { customer: "Hamza Yousaf", service: "Dubai City Break, 2 pax", amount: 350000, date: "2025-11-05", status: "draft" }
    ],
    bookings: [
      { customer: "Zainab Ali", package: "Umrah Premium 14 Nights", travelDate: "2026-01-05", pax: 2, price: 770000, status: "confirmed" },
      { customer: "Ayesha Khan", package: "Dubai City Break", travelDate: "2026-02-10", pax: 1, price: 175000, status: "confirmed" },
      { customer: "Usman Tariq", package: "Umrah Economy 21 Nights", travelDate: "2026-01-05", pax: 3, price: 795000, status: "pending" },
      { customer: "Fatima Noor", package: "Hunza & Skardu Explorer", travelDate: "2026-04-12", pax: 4, price: 368000, status: "confirmed" },
      { customer: "Ahmed Raza", package: "Turkey Highlights", travelDate: "2026-03-02", pax: 2, price: 790000, status: "pending" }
    ],
    invoices: [
      { booking: "Zainab Ali — Umrah Premium 14 Nights", number: "INV-1001", amount: 770000, date: "2025-11-23", status: "unpaid" },
      { booking: "Ayesha Khan — Dubai City Break", number: "INV-1002", amount: 175000, date: "2025-11-24", status: "paid" },
      { booking: "Usman Tariq — Umrah Economy 21 Nights", number: "INV-1003", amount: 795000, date: "2025-11-26", status: "unpaid" },
      { booking: "Fatima Noor — Hunza & Skardu Explorer", number: "INV-1004", amount: 368000, date: "2025-11-28", status: "part paid" }
    ],
    receipts: [
      { booking: "Ayesha Khan — Dubai City Break", amount: 175000, date: "2025-11-24", method: "Bank transfer", note: "Full payment" },
      { booking: "Fatima Noor — Hunza & Skardu Explorer", amount: 150000, date: "2025-11-28", method: "Cash", note: "Advance" },
      { booking: "Fatima Noor — Hunza & Skardu Explorer", amount: 50000, date: "2025-12-02", method: "Card", note: "Second instalment" },
      { booking: "Zainab Ali — Umrah Premium 14 Nights", amount: 300000, date: "2025-11-25", method: "Bank transfer", note: "Advance" }
    ],
    refunds: [
      { booking: "Hamza Yousaf — flight LHE-DOH", amount: 95000, date: "2025-12-01", reason: "Airline schedule change, partial refund processed.", status: "active" }
    ],
    suppliers: [
      { name: "Al-Noor Hotel Partners", service: "Hotels — Saudi", phone: "00966-55-2200114", city: "Makkah" },
      { name: "Pak Voyages DMC", service: "Land tours", phone: "042-35991122", city: "Lahore" },
      { name: "Skylink Ticketing", service: "Air tickets", phone: "021-32288990", city: "Karachi" },
      { name: "Diran Transport Co.", service: "Transport", phone: "0355-7788990", city: "Gilgit" }
    ],
    suppayments: [
      { supplier: "Al-Noor Hotel Partners", amount: 850000, date: "2025-11-30", method: "Bank transfer", note: "Umrah group hotel advance" },
      { supplier: "Skylink Ticketing", amount: 420000, date: "2025-12-03", method: "Cheque", note: "Ticket stock settlement" }
    ],
    expenses: [
      { category: "Office rent", description: "Head Office rent, December", amount: 120000, date: "2025-12-01", status: "active" },
      { category: "Marketing", description: "Umrah season social ads", amount: 65000, date: "2025-11-20", status: "active" },
      { category: "Utilities", description: "Electricity + internet", amount: 28000, date: "2025-12-02", status: "active" },
      { category: "Salaries", description: "Karachi branch staff", amount: 340000, date: "2025-11-30", status: "active" }
    ],
    messages: [
      { name: "Website visitor", email: "visitor1@mail.pk", subject: "Umrah December dates", message: "Please share December Umrah group dates.", status: "new" },
      { name: "Website visitor", email: "visitor2@mail.pk", subject: "Corporate travel", message: "We need monthly ticketing for 12 staff.", status: "new" }
    ],
    notifications: [
      { title: "Passport expiring", message: "Zainab Ali's passport expires 2027-01-19.", date: "2025-12-04", read: false },
      { title: "Invoice overdue", message: "INV-1003 for Usman Tariq is awaiting payment.", date: "2025-12-05", read: false }
    ]
  };

  function run() {
    /* Fill bookings/booking-links whose seed text must match real record titles. */
    const db = {};
    Object.keys(DATA).forEach(k => {
      db[k] = DATA[k].map(r => Object.assign(
        { id: "s" + k + "_" + Math.floor(Math.random() * 100000) + "_" + Date.now(), createdAt: new Date().toISOString() },
        r
      ));
    });
    /* Point booking-linked finance rows at real booking ids. */
    const byCustomerTitle = {};
    db.bookings.forEach(b => {
      const c = db.customers.find(x => x.name === b.customer);
      const p = db.packages.find(x => x.title === b.package);
      if (c && p) byCustomerTitle[b.customer + " — " + b.package] = b.id;
    });
    ["invoices", "receipts", "refunds"].forEach(mod => {
      db[mod].forEach(r => {
        if (r.booking && byCustomerTitle[r.booking]) r.booking = byCustomerTitle[r.booking];
      });
    });
    localStorage.setItem("tas_db_v1", JSON.stringify(db));
  }
  return { run };
})();