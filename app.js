const STORAGE_KEY = "campuspulse_v1";

const seedEvents = [
  {id:"EVT001",name:"Hackathon",category:"Technical",date:"2026-09-02",venue:"Auditorium",fee:150,capacity:50,registered:0,description:"Build a useful solution in a fast-paced campus hackathon.",emoji:"⚡"},
  {id:"EVT002",name:"Code Fest",category:"Technical",date:"2026-09-09",venue:"Seminar Hall",fee:100,capacity:40,registered:0,description:"Competitive coding, debugging and problem-solving challenges.",emoji:"</>"},
  {id:"EVT003",name:"AI Workshop",category:"Workshop",date:"2026-09-16",venue:"Open Air Stage",fee:200,capacity:30,registered:0,description:"Learn practical AI concepts and build a mini intelligent app.",emoji:"🤖"},
  {id:"EVT004",name:"Cultural Night",category:"Cultural",date:"2026-09-20",venue:"Main Auditorium",fee:80,capacity:120,registered:0,description:"Music, dance, drama and performances by campus talents.",emoji:"🎭"},
  {id:"EVT005",name:"Football Cup",category:"Sports",date:"2026-09-25",venue:"College Ground",fee:50,capacity:80,registered:0,description:"Inter-department football tournament. Bring your team spirit.",emoji:"⚽"},
  {id:"EVT006",name:"UI/UX Masterclass",category:"Workshop",date:"2026-10-01",venue:"Innovation Lab",fee:120,capacity:35,registered:0,description:"Design user-friendly interfaces using real product thinking.",emoji:"✦"},
  {id:"EVT007",name:"Robotics Expo",category:"Technical",date:"2026-10-08",venue:"Innovation Lab",fee:180,capacity:45,registered:0,description:"Explore student robots, automation projects and demos.",emoji:"🦾"},
  {id:"EVT008",name:"Photography Walk",category:"Cultural",date:"2026-10-12",venue:"Campus Garden",fee:0,capacity:25,registered:0,description:"A guided campus photo walk for beginners and enthusiasts.",emoji:"📷"}
];

let db = loadDB();
let currentView = "grid";

function loadDB(){
  const saved = localStorage.getItem(STORAGE_KEY);
  if(saved){
    try { return JSON.parse(saved); } catch(e){}
  }
  return {events:seedEvents, registrations:[]};
}
function saveDB(){localStorage.setItem(STORAGE_KEY, JSON.stringify(db))}
function fmtDate(date){return new Date(date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}
function shortDate(date){const d=new Date(date+"T00:00:00");return {day:String(d.getDate()).padStart(2,"0"),month:d.toLocaleString("en",{month:"short"}).toUpperCase()}}
function escapeHTML(str){return String(str).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function toast(message,type="success"){const el=document.createElement("div");el.className=`toast ${type}`;el.textContent=message;document.getElementById("toastContainer").appendChild(el);setTimeout(()=>el.remove(),2800)}
function scrollToSection(id){document.getElementById(id)?.scrollIntoView({behavior:"smooth"})}
function openModal(id){document.getElementById(id).classList.remove("hidden")}
function closeModal(id){document.getElementById(id).classList.add("hidden")}
function modalBackdrop(e,id){if(e.target.id===id)closeModal(id)}
function toggleTheme(){document.body.classList.toggle("dark");localStorage.setItem("campuspulse_theme",document.body.classList.contains("dark")?"dark":"light")}
function setView(view,btn){currentView=view;document.querySelectorAll(".view-toggle button").forEach(x=>x.classList.remove("active"));btn.classList.add("active");renderEvents()}
function clearFilters(){document.getElementById("searchInput").value="";document.getElementById("categoryFilter").value="All";document.getElementById("sortFilter").value="date";document.getElementById("dateFilter").value="";renderEvents()}

function getFilteredEvents(){
  const q=document.getElementById("searchInput").value.trim().toLowerCase();
  const cat=document.getElementById("categoryFilter").value;
  const date=document.getElementById("dateFilter").value;
  const sort=document.getElementById("sortFilter").value;
  let arr=db.events.filter(e=>(!q||e.name.toLowerCase().includes(q)||e.venue.toLowerCase().includes(q))&&
    (cat==="All"||e.category===cat)&&(!date||e.date===date));
  arr.sort((a,b)=>{
    if(sort==="feeLow")return a.fee-b.fee;
    if(sort==="feeHigh")return b.fee-a.fee;
    if(sort==="seats")return (b.capacity-b.registered)-(a.capacity-a.registered);
    if(sort==="name")return a.name.localeCompare(b.name);
    return a.date.localeCompare(b.date);
  });
  return arr;
}

function renderChips(){
  const cats=["All","Technical","Workshop","Cultural","Sports"];
  const active=document.getElementById("categoryFilter").value;
  document.getElementById("categoryChips").innerHTML=cats.map(c=>`<button class="chip ${active===c?"active":""}" onclick="chooseCategory('${c}')">${c}</button>`).join("");
}
function chooseCategory(cat){document.getElementById("categoryFilter").value=cat;renderEvents()}
function renderEvents(){
  renderChips();
  const events=getFilteredEvents();
  const grid=document.getElementById("eventGrid");
  grid.className="event-grid"+(currentView==="list"?" list":"");
  grid.innerHTML=events.map(e=>{
    const d=shortDate(e.date), avail=Math.max(0,e.capacity-e.registered), full=avail<=0;
    return `<article class="event-card">
      <div class="event-banner"><span class="event-emoji">${e.emoji||"✦"}</span><div class="date-pill"><strong>${d.day}</strong>${d.month}</div></div>
      <div class="event-body">
        <div class="event-category">${escapeHTML(e.category)}</div>
        <h3>${escapeHTML(e.name)}</h3>
        <p>${escapeHTML(e.description||"Campus event")}</p>
        <div class="event-meta"><span>📍 ${escapeHTML(e.venue)}</span><span>🗓 ${fmtDate(e.date)}</span></div>
        <div class="event-footer">
          <div><div class="price">${e.fee===0?"FREE":"₹"+e.fee}</div><div class="seats ${full?"full":""}">${full?"FULL":avail+" seats left"}</div></div>
          <button class="btn ${full?"btn-ghost":"btn-primary"}" ${full?"disabled":""} onclick="openRegistration('${e.id}')">${full?"Full":"Register"}</button>
        </div>
      </div>
    </article>`;
  }).join("");
  document.getElementById("emptyEvents").classList.toggle("hidden",events.length>0);
}

function openRegistration(id){
  const e=db.events.find(x=>x.id===id); if(!e)return;
  if(e.capacity-e.registered<=0){toast("This event is full.","error");return}
  const duplicate=db.registrations.some(r=>r.eventId===id&&r.status==="Registered");
  if(duplicate){toast("You are already registered for this event.","error");return}
  document.getElementById("selectedEventId").value=id;
  document.getElementById("regModalTitle").textContent=`Register for ${e.name}`;
  document.getElementById("regEventSummary").innerHTML=`<b>${escapeHTML(e.name)}</b><br>📍 ${escapeHTML(e.venue)} &nbsp; • &nbsp; 🗓 ${fmtDate(e.date)} &nbsp; • &nbsp; <b>Seats: ${e.capacity-e.registered}/${e.capacity}</b>`;
  document.getElementById("regFee").textContent=e.fee===0?"FREE":"₹"+e.fee;
  openModal("registrationModal");
}
function openRegistrationForFeatured(){openRegistration(db.events[0].id)}
function submitRegistration(event){
  event.preventDefault();
  const id=document.getElementById("selectedEventId").value;
  const e=db.events.find(x=>x.id===id);
  if(!e)return;
  if(e.capacity-e.registered<=0){toast("Sorry, the event just became full.","error");return}
  const name=document.getElementById("regName").value.trim();
  const regNo=document.getElementById("regNumber").value.trim();
  const email=document.getElementById("regEmail").value.trim();
  const phone=document.getElementById("regPhone").value.trim();
  if(!name||!regNo||!email||!/^\d{10}$/.test(phone)){toast("Please enter valid details.","error");return}
  const duplicate=db.registrations.some(r=>r.eventId===id&&r.registerNo.toLowerCase()===regNo.toLowerCase()&&r.status==="Registered");
  if(duplicate){toast("This student is already registered for this event.","error");return}
  const regId="REG"+String(Date.now()).slice(-7);
  db.registrations.push({id:regId,eventId:id,name,registerNo:regNo,email,phone,status:"Registered",createdAt:new Date().toISOString()});
  e.registered++;
  saveDB();
  document.getElementById("registrationForm").reset();
  closeModal("registrationModal");
  document.getElementById("successMessage").textContent=`${name}, your registration for ${e.name} is confirmed. Registration ID: ${regId}.`;
  openModal("successModal");
  renderAll();
}

function renderRegistrations(){
  const list=document.getElementById("registrationList");
  const regs=db.registrations.slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  document.getElementById("myRegCount").textContent=regs.filter(r=>r.status==="Registered").length;
  document.getElementById("registeredCount").textContent=regs.filter(r=>r.status==="Registered").length;
  document.getElementById("cancelledCount").textContent=regs.filter(r=>r.status==="Cancelled").length;
  document.getElementById("savedSeatsCount").textContent=regs.filter(r=>r.status==="Registered").length;
  if(!regs.length){list.innerHTML=`<div class="empty-state"><div>◎</div><h3>No registrations yet</h3><p>Pick an event above and your booking will appear here.</p></div>`;return}
  list.innerHTML=regs.map(r=>{
    const e=db.events.find(x=>x.id===r.eventId);
    if(!e)return "";
    return `<div class="registration-item">
      <div class="reg-icon">${e.emoji||"✦"}</div>
      <div><h4>${escapeHTML(e.name)}</h4><p>${escapeHTML(r.id)} • ${fmtDate(e.date)} • ${escapeHTML(e.venue)}</p></div>
      <div><span class="status ${r.status==="Registered"?"registered":"cancelled"}">${r.status}</span>${r.status==="Registered"?`<button class="cancel-link" onclick="cancelRegistration('${r.id}')">Cancel</button>`:""}</div>
    </div>`;
  }).join("");
}
function cancelRegistration(regId){
  const r=db.registrations.find(x=>x.id===regId);if(!r||r.status!=="Registered")return;
  const e=db.events.find(x=>x.id===r.eventId);
  if(!confirm(`Cancel registration ${regId} for ${e?.name||"this event"}?`))return;
  r.status="Cancelled"; if(e)e.registered=Math.max(0,e.registered-1);
  saveDB();renderAll();toast("Registration cancelled. Seat released.");
}

function renderAdmin(){
  const q=(document.getElementById("adminEventSearch")?.value||"").toLowerCase();
  const body=document.getElementById("eventTableBody");
  body.innerHTML=db.events.filter(e=>e.name.toLowerCase().includes(q)||e.venue.toLowerCase().includes(q)).map(e=>{
    const av=e.capacity-e.registered;
    return `<tr><td><b>${escapeHTML(e.name)}</b></td><td>${fmtDate(e.date)}</td><td>${escapeHTML(e.category)}</td><td>${e.registered}/${e.capacity}</td><td>₹${e.fee}</td><td><button class="table-action" onclick="editEvent('${e.id}')">Edit</button> <button class="table-action delete" onclick="deleteEvent('${e.id}')">Delete</button></td></tr>`
  }).join("");
  const status=document.getElementById("adminRegStatus")?.value||"All";
  document.getElementById("regTableBody").innerHTML=db.registrations.filter(r=>status==="All"||r.status===status).map(r=>{
    const e=db.events.find(x=>x.id===r.eventId);
    return `<tr><td>${r.id}</td><td>${escapeHTML(r.name)}</td><td>${escapeHTML(e?.name||"Deleted")}</td><td class="table-status ${r.status==="Registered"?"ok":"no"}">${r.status}</td><td><button class="table-action" onclick="toggleRegStatus('${r.id}')">${r.status==="Registered"?"Cancel":"Restore"}</button></td></tr>`
  }).join("");
}
function openEventModal(){
  document.getElementById("eventModalTitle").textContent="Add event";
  document.getElementById("eventForm").reset();document.getElementById("editEventId").value="";
  document.getElementById("eventCapacity").value=30;document.getElementById("eventFee").value=0;
  openModal("eventModal");
}
function editEvent(id){
  const e=db.events.find(x=>x.id===id);if(!e)return;
  document.getElementById("eventModalTitle").textContent="Edit event";
  document.getElementById("editEventId").value=e.id;document.getElementById("eventName").value=e.name;
  document.getElementById("eventCategory").value=e.category;document.getElementById("eventDate").value=e.date;
  document.getElementById("eventVenue").value=e.venue;document.getElementById("eventFee").value=e.fee;
  document.getElementById("eventCapacity").value=e.capacity;document.getElementById("eventDescription").value=e.description||"";
  openModal("eventModal");
}
function saveEvent(ev){
  ev.preventDefault();
  const id=document.getElementById("editEventId").value;
  const data={name:document.getElementById("eventName").value.trim(),category:document.getElementById("eventCategory").value,date:document.getElementById("eventDate").value,venue:document.getElementById("eventVenue").value.trim(),fee:Number(document.getElementById("eventFee").value),capacity:Number(document.getElementById("eventCapacity").value),description:document.getElementById("eventDescription").value.trim()};
  if(data.capacity< (db.events.find(x=>x.id===id)?.registered||0)){toast("Capacity cannot be below existing registrations.","error");return}
  if(id){Object.assign(db.events.find(x=>x.id===id),data);toast("Event updated successfully.")}
  else{data.id="EVT"+String(Date.now()).slice(-7);data.registered=0;data.emoji="✦";db.events.push(data);toast("New event added.")}
  saveDB();closeModal("eventModal");renderAll();
}
function deleteEvent(id){
  const e=db.events.find(x=>x.id===id);if(!e)return;
  if(e.registered>0){toast("Cannot delete an event with active registrations.","error");return}
  if(!confirm(`Delete ${e.name}?`))return;
  db.events=db.events.filter(x=>x.id!==id);saveDB();renderAll();toast("Event deleted.");
}
function toggleRegStatus(id){
  const r=db.registrations.find(x=>x.id===id);if(!r)return;
  const e=db.events.find(x=>x.id===r.eventId);
  if(r.status==="Registered"){r.status="Cancelled";if(e)e.registered=Math.max(0,e.registered-1);toast("Registration cancelled by admin.")}
  else{if(e&&e.capacity-e.registered<=0){toast("No available seats to restore.","error");return}r.status="Registered";if(e)e.registered++;toast("Registration restored.")}
  saveDB();renderAll();
}

function updateStats(){
  const totalEvents=db.events.length,totalSeats=db.events.reduce((s,e)=>s+e.capacity,0),totalRegs=db.registrations.length,available=db.events.reduce((s,e)=>s+e.capacity-e.registered,0);
  document.getElementById("heroEventCount").textContent=totalEvents;
  document.getElementById("heroSeatCount").textContent=available;
  document.getElementById("heroRegCount").textContent=totalRegs;
  document.getElementById("adminEvents").textContent=totalEvents;
  document.getElementById("adminSeats").textContent=totalSeats;
  document.getElementById("adminRegs").textContent=totalRegs;
  document.getElementById("adminAvailable").textContent=available;
  const f=db.events[0]; if(f){document.getElementById("featuredTitle").textContent=f.name;document.getElementById("featuredSeats").textContent=f.capacity-f.registered;document.getElementById("featuredDate").textContent=fmtDate(f.date)}
}
function renderAll(){renderEvents();renderRegistrations();renderAdmin();updateStats()}
function openProfile(){openModal("profileModal")}
function openRegistrationHelp(){alert("1. Discover an event → 2. Search/filter → 3. Register with validation → 4. Seat count updates → 5. Manage/cancel from My Registrations → 6. Admin changes sync everywhere.")}
function clearAllData(){if(confirm("Reset all demo data? This removes registrations and restores the original events.")){localStorage.removeItem(STORAGE_KEY);db=loadDB();closeModal("profileModal");renderAll();toast("Demo data reset.")}}

document.addEventListener("DOMContentLoaded",()=>{
  if(localStorage.getItem("campuspulse_theme")==="dark")document.body.classList.add("dark");
  renderAll();
});
