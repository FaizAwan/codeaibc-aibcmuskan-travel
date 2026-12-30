/* modules.js — configuration for all 28 modules. The CRUD engine reads this file.
   cancelOnly: record can never be erased, only cancelled/reversed with a reason.
   readOnly: list view only, written automatically by the system.
   adminOnly: visible only to Owner and Super Admin roles. */
const MODULES = [
  /* Sales */
  { key:"customers", title:"Customers", group:"Sales", fields:[
    {name:"name",label:"Full name",type:"text",required:true},
    {name:"email",label:"Email",type:"email"},
    {name:"phone",label:"Phone",type:"tel",required:true},
    {name:"cnic",label:"CNIC / ID number"},
    {name:"city",label:"City"},
    {name:"notes",label:"Notes",type:"textarea",full:true}]},
  { key:"inquiries", title:"Inquiries", group:"Sales", fields:[
    {name:"name",label:"Contact name",type:"text",required:true},
    {name:"phone",label:"Phone",type:"tel",required:true},
    {name:"service",label:"Service needed",type:"select",options:["Tour","Ticket","Visa","Umrah","Hajj"]},
    {name:"status",label:"Status",type:"select",options:["new","contacted","closed"],default:"new"},
    {name:"message",label:"Message",type:"textarea",full:true}]},
  { key:"quotations", title:"Quotations", group:"Sales", fields:[
    {name:"customer",label:"Customer",type:"ref",ref:"customers",required:true},
    {name:"service",label:"Service described",type:"text",required:true},
    {name:"amount",label:"Quoted amount (PKR)",type:"money",required:true},
    {name:"date",label:"Date",type:"date",required:true},
    {name:"status",label:"Status",type:"select",options:["draft","sent","accepted","rejected"],default:"draft"}]},
  { key:"bookings", title:"Bookings", group:"Sales", fields:[
    {name:"customer",label:"Customer",type:"ref",ref:"customers",required:true},
    {name:"package",label:"Package",type:"ref",ref:"packages",required:true},
    {name:"travelDate",label:"Travel date",type:"date",required:true},
    {name:"pax",label:"Travellers (pax)",type:"number",required:true},
    {name:"price",label:"Total price (PKR)",type:"money",required:true},
    {name:"status",label:"Status",type:"select",options:["pending","confirmed","completed","cancelled"],default:"pending"}],
    extraCols:[{label:"Paid",fn:r=>fmtMoney(receiptsPaid(r.id))},{label:"Balance",fn:r=>fmtMoney(Store.bookingBalance(r.id))}]},
  /* Travel */
  { key:"packages", title:"Tour packages", group:"Travel", fields:[
    {name:"title",label:"Package title",type:"text",required:true},
    {name:"destination",label:"Destination",type:"text",required:true},
    {name:"type",label:"Type",type:"select",options:["Tour","Umrah","Hajj"]},
    {name:"days",label:"Days",type:"number",required:true},
    {name:"price",label:"Price per person (PKR)",type:"money",required:true},
    {name:"description",label:"Description",type:"textarea",full:true}]},
  { key:"itineraries", title:"Itineraries", group:"Travel", fields:[
    {name:"package",label:"Package",type:"ref",ref:"packages",required:true},
    {name:"dayNo",label:"Day number",type:"number",required:true},
    {name:"title",label:"Day title",type:"text",required:true},
    {name:"details",label:"Details",type:"textarea",full:true}]},
  { key:"hotels", title:"Hotels", group:"Travel", fields:[
    {name:"name",label:"Hotel name",type:"text",required:true},
    {name:"city",label:"City",type:"text",required:true},
    {name:"stars",label:"Stars (1-5)",type:"number",required:true},
    {name:"contact",label:"Contact"},
    {name:"ratePerNight",label:"Rate per night (PKR)",type:"money"}]},
  { key:"transport", title:"Transport", group:"Travel", fields:[
    {name:"type",label:"Vehicle type",type:"select",options:["Car","Coaster","Bus","Van"]},
    {name:"name",label:"Provider name",type:"text",required:true},
    {name:"contact",label:"Contact",type:"tel"},
    {name:"ratePerDay",label:"Rate per day (PKR)",type:"money"}]},
  { key:"flights", title:"Flight bookings", group:"Travel", fields:[
    {name:"customer",label:"Customer",type:"ref",ref:"customers",required:true},
    {name:"airline",label:"Airline",type:"text",required:true},
    {name:"from",label:"From (airport)",type:"text",required:true},
    {name:"to",label:"To (airport)",type:"text",required:true},
    {name:"departDate",label:"Departure",type:"date",required:true},
    {name:"returnDate",label:"Return"},
    {name:"fare",label:"Fare (PKR)",type:"money",required:true},
    {name:"status",label:"Status",type:"select",options:["booked","ticketed","cancelled"],default:"booked"}]},
  { key:"visas", title:"Visa applications", group:"Travel", fields:[
    {name:"customer",label:"Customer",type:"ref",ref:"customers",required:true},
    {name:"country",label:"Country",type:"text",required:true},
    {name:"type",label:"Visa type",type:"text"},
    {name:"applyDate",label:"Applied on",type:"date"},
    {name:"fee",label:"Fee (PKR)",type:"money"},
    {name:"status",label:"Status",type:"select",options:["submitted","approved","rejected"],default:"submitted"}]},
  { key:"groups", title:"Hajj & Umrah groups", group:"Travel", fields:[
    {name:"name",label:"Group name",type:"text",required:true},
    {name:"type",label:"Type",type:"select",options:["Umrah","Hajj"]},
    {name:"package",label:"Package",type:"ref",ref:"packages"},
    {name:"departDate",label:"Departure",type:"date"},
    {name:"seats",label:"Seats",type:"number"}]},
  /* Documents */
  { key:"passports", title:"Passports & documents", group:"Documents", fields:[
    {name:"customer",label:"Customer",type:"ref",ref:"customers",required:true},
    {name:"passportNo",label:"Passport number",type:"text",required:true},
    {name:"country",label:"Issuing country"},
    {name:"issueDate",label:"Issue date",type:"date"},
    {name:"expiryDate",label:"Expiry date",type:"date"}]},
  /* Finance */
  { key:"invoices", title:"Invoices", group:"Finance", cancelOnly:true, fields:[
    {name:"booking",label:"Booking",type:"ref",ref:"bookings",titleFn:b=>custPkg(b),required:true},
    {name:"number",label:"Invoice number",type:"text",required:true},
    {name:"amount",label:"Amount (PKR)",type:"money",required:true},
    {name:"date",label:"Date",type:"date",required:true},
    {name:"status",label:"Status",type:"select",options:["unpaid","paid","part paid","cancelled"],default:"unpaid"}]},
  { key:"receipts", title:"Receipts (payments in)", group:"Finance", cancelOnly:true, fields:[
    {name:"booking",label:"Booking",type:"ref",ref:"bookings",titleFn:b=>custPkg(b),required:true},
    {name:"amount",label:"Amount received (PKR)",type:"money",required:true},
    {name:"date",label:"Date",type:"date",required:true},
    {name:"method",label:"Method",type:"select",options:["Cash","Bank transfer","Card","Cheque"]},
    {name:"note",label:"Note",type:"textarea",full:true}]},
  { key:"refunds", title:"Refunds", group:"Finance", cancelOnly:true, fields:[
    {name:"booking",label:"Booking",type:"ref",ref:"bookings",titleFn:b=>custPkg(b),required:true},
    {name:"amount",label:"Refund amount (PKR)",type:"money",required:true},
    {name:"date",label:"Date",type:"date",required:true},
    {name:"reason",label:"Reason",type:"textarea",full:true},
    {name:"status",label:"Status",type:"select",options:["active","cancelled"],default:"active"}]},
  { key:"suppliers", title:"Suppliers", group:"Finance", fields:[
    {name:"name",label:"Supplier name",type:"text",required:true},
    {name:"service",label:"Service",type:"text"},
    {name:"phone",label:"Phone",type:"tel"},
    {name:"city",label:"City"}]},
  { key:"suppayments", title:"Supplier payments", group:"Finance", cancelOnly:true, fields:[
    {name:"supplier",label:"Supplier",type:"ref",ref:"suppliers",required:true},
    {name:"amount",label:"Amount paid (PKR)",type:"money",required:true},
    {name:"date",label:"Date",type:"date",required:true},
    {name:"method",label:"Method",type:"select",options:["Cash","Bank transfer","Cheque"]},
    {name:"note",label:"Note",type:"textarea",full:true}]},
  { key:"expenses", title:"Expenses", group:"Finance", cancelOnly:true, fields:[
    {name:"category",label:"Category",type:"select",options:["Office rent","Marketing","Utilities","Salaries","Travel","Other"],required:true},
    {name:"description",label:"Description",type:"text",required:true},
    {name:"amount",label:"Amount (PKR)",type:"money",required:true},
    {name:"date",label:"Date",type:"date",required:true},
    {name:"status",label:"Status",type:"select",options:["active","cancelled"],default:"active"}]},
  /* Admin */
  { key:"users", title:"Users & roles", group:"Admin", fields:[
    {name:"name",label:"Name",type:"text",required:true},
    {name:"email",label:"Email",type:"email",required:true},
    {name:"role",label:"Role",type:"select",options:["Owner","Travel Agent","Accountant","Branch Manager","Super Admin"]},
    {name:"branch",label:"Branch",type:"ref",ref:"branches"},
    {name:"status",label:"Status",type:"select",options:["Active","Disabled"],default:"Active"}]},
  { key:"branches", title:"Branches", group:"Admin", fields:[
    {name:"name",label:"Branch name",type:"text",required:true},
    {name:"city",label:"City",type:"text",required:true},
    {name:"phone",label:"Phone",type:"tel"},
    {name:"manager",label:"Manager"}]},
  { key:"notifications", title:"Notifications", group:"Admin", fields:[
    {name:"title",label:"Title",type:"text",required:true},
    {name:"message",label:"Message",type:"textarea",full:true},
    {name:"date",label:"Date",type:"date"},
    {name:"read",label:"Read",type:"checkbox"}]},
  { key:"messages", title:"Contact messages", group:"Admin", fields:[
    {name:"name",label:"From",type:"text",required:true},
    {name:"email",label:"Email",type:"email",required:true},
    {name:"subject",label:"Subject",type:"text"},
    {name:"message",label:"Message",type:"textarea",full:true},
    {name:"status",label:"Status",type:"select",options:["new","replied","closed"],default:"new"}]},
  { key:"auditlog", title:"Audit log", group:"Admin", readOnly:true, fields:[
    {name:"createdAt",label:"When"},
    {name:"user",label:"User"},
    {name:"action",label:"Action"},
    {name:"module",label:"Module"},
    {name:"detail",label:"Record"}]},
  /* Platform */
  { key:"tenants", title:"Tenants", group:"Platform", adminOnly:true, fields:[
    {name:"name",label:"Tenant name",type:"text",required:true},
    {name:"owner",label:"Owner",type:"text",required:true},
    {name:"plan",label:"Plan",type:"ref",ref:"plans"},
    {name:"status",label:"Status",type:"select",options:["Active","Suspended"],default:"Active"}]},
  { key:"plans", title:"Plans", group:"Platform", adminOnly:true, fields:[
    {name:"name",label:"Plan name",type:"text",required:true},
    {name:"price",label:"Monthly price (PKR)",type:"money",required:true},
    {name:"features",label:"What is included",type:"textarea",full:true},
    {name:"status",label:"Status",type:"select",options:["Active","Retired"],default:"Active"}]},
  { key:"subscriptions", title:"Subscriptions", group:"Platform", adminOnly:true, cancelOnly:true, fields:[
    {name:"tenant",label:"Tenant",type:"ref",ref:"tenants",required:true},
    {name:"plan",label:"Plan",type:"ref",ref:"plans",required:true},
    {name:"starts",label:"Starts",type:"date",required:true},
    {name:"ends",label:"Ends",type:"date"},
    {name:"status",label:"Status",type:"select",options:["active","ended","cancelled"],default:"active"}]},
  { key:"subpayments", title:"Subscription payments", group:"Platform", adminOnly:true, cancelOnly:true, fields:[
    {name:"tenant",label:"Tenant",type:"ref",ref:"tenants",required:true},
    {name:"amount",label:"Amount (PKR)",type:"money",required:true},
    {name:"date",label:"Date",type:"date",required:true},
    {name:"method",label:"Method",type:"select",options:["Bank transfer","Card","Cheque"]},
    {name:"note",label:"Note",type:"textarea",full:true}]}
];
function MOD(key){ return MODULES.find(m=>m.key===key)||null; }
function custPkg(b){
  const c=Store.get("customers",b.customer), p=Store.get("packages",b.package);
  return (c?c.name:"?")+" — "+(p?p.title:"?");
}
function receiptsPaid(bookingId){
  return Store.list("receipts")
    .filter(r=>String(r.booking)===String(bookingId)&&r.status!=="cancelled")
    .reduce((s,r)=>s+(Number(r.amount)||0),0);
}