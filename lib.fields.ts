export type Field = { name: string; label: string; type?: string; options?: string[]; optional?: boolean };
const f = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, ...extra });
export const sections: [string, Field[]][] = [
  ["Organisation details", [
    f("business_name","Organisation Name"),
    f("category","Business Category",{options:["Clinic","Hospital","Dental","Diagnostic Lab","Salon & Spa","Education","Real Estate","Hotel / Restaurant","Other"]}),
    f("website","Website or social page",{optional:true}),
    f("branches","Number of branches",{type:"number"}),
    f("staff","Number of staff",{options:["1–5","6–20","21–50","51+"]}),
    f("address","Full address"), f("city","City"), f("state","State"), f("pin","PIN code")]],
  ["Contact person", [
    f("full_name","Full Name"), f("designation","Designation"),
    f("mobile","Mobile Number",{type:"tel"}), f("whatsapp","WhatsApp Number",{type:"tel",optional:true}),
    f("email","Email",{type:"email"})]],
  ["Your requirements", [
    f("language","Preferred Language",{options:["Hindi","English","Hinglish","Hindi + English","Other regional language"]}),
    f("daily_calls","Calls per day",{options:["Under 20","20–50","51–100","More than 100"]}),
    f("hours","Working days and hours"),
    f("software","Current booking system",{optional:true}),
    f("handover","Phone number for human handover",{type:"tel",optional:true}),
    f("start","When do you want to start?",{options:["Immediately","Within 1 month","In 1–3 months","Just exploring"]})]],
];
export const services = ["AI call answering","Appointment booking","WhatsApp confirmations","Reminders","Missed call recovery","Human handover"];
