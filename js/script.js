  const BOOKS = [
    {id:1,title:"Human-Computer Interaction",author:"Alan Dix et al.",cat:"HCI",copies:3,color:"#17595B"},
    {id:2,title:"The Design of Everyday Things",author:"Don Norman",cat:"HCI",copies:2,color:"#7A3E1D"},
    {id:3,title:"Don’t Make Me Think",author:"Steve Krug",cat:"HCI",copies:0,color:"#1E3F8F"},
    {id:4,title:"Computer Graphics with OpenGL",author:"Hearn & Baker",cat:"Graphics",copies:4,color:"#5B2A86"},
    {id:5,title:"Fundamentals of Computer Graphics",author:"Marschner & Shirley",cat:"Graphics",copies:1,color:"#8A2D4B"},
    {id:6,title:"Artificial Intelligence: A Modern Approach",author:"Russell & Norvig",cat:"AI",copies:2,color:"#0F3D3E"},
    {id:7,title:"Deep Learning",author:"Goodfellow et al.",cat:"AI",copies:0,color:"#3B4A1C"},
    {id:8,title:"Introduction to Algorithms",author:"Cormen et al.",cat:"Programming",copies:5,color:"#4A3A1A"}
  ];
  const CATS = ["All","HCI","Graphics","AI","Programming"];
  const state = {q:"",cat:"All",reserved:new Set(),current:null};
  const $ = id => document.getElementById(id);

  function renderChips(){
    $("chips").innerHTML = CATS.map(c =>
      `<button type="button" class="chip" aria-pressed="${c===state.cat}" data-cat="${c}">${c}</button>`).join("");
  }
  function renderBooks(){
    const q = state.q.trim().toLowerCase();
    const list = BOOKS.filter(b =>
      (state.cat==="All" || b.cat===state.cat) &&
      (!q || (b.title+" "+b.author+" "+b.cat).toLowerCase().includes(q)));
    $("count").textContent = list.length
      ? `Showing ${list.length} ${list.length===1?"book":"books"}`
      : "No books match your search.";
    if(!list.length){
      $("books").innerHTML = `<li class="empty"><h3>Nothing found</h3><p>Check the spelling, or clear the search to see every book.</p><button class="btn btn-secondary" type="button" id="clear">Clear search</button></li>`;
      return;
    }
    $("books").innerHTML = list.map(b => {
      const mine = state.reserved.has(b.id);
      const avail = b.copies>0;
      const status = mine ? `<span class="status mine">✔ Reserved by you</span>`
        : avail ? `<span class="status in">● ${b.copies} ${b.copies===1?"copy":"copies"} available</span>`
        : `<span class="status out">● All copies on loan</span>`;
      const btn = mine ? `<button class="btn" disabled>Reserved</button>`
        : avail ? `<button class="btn btn-primary" data-reserve="${b.id}" aria-label="Reserve ${b.title}">Reserve</button>`
        : `<button class="btn" disabled>Unavailable</button>`;
      return `<li class="book"><div class="cover" style="background:${b.color}" aria-hidden="true">${b.cat}</div>
        <div><h3>${b.title}</h3><p class="meta">${b.author} · ${b.cat}</p>${status}</div>${btn}</li>`;
    }).join("");
  }
  function renderReservations(){
    const items = BOOKS.filter(b => state.reserved.has(b.id));
    $("mrCount").textContent = items.length;
    $("mrEmpty").hidden = items.length>0;
    $("resList").innerHTML = items.map(b =>
      `<li><span>${b.title}</span><button class="linkbtn" data-cancel="${b.id}" aria-label="Cancel reservation for ${b.title}">Cancel</button></li>`).join("");
  }
  function toast(msg){
    $("toastMsg").textContent = msg;
    $("toast").classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(()=>$("toast").classList.remove("show"),3500);
  }

  // Events
  $("searchForm").addEventListener("submit", e => {e.preventDefault(); state.q=$("q").value; renderBooks(); $("results").focus();});
  $("q").addEventListener("input", e => {state.q=e.target.value; renderBooks();});
  $("chips").addEventListener("click", e => {
    const c = e.target.closest("[data-cat]"); if(!c) return;
    state.cat = c.dataset.cat; renderChips(); renderBooks();
    document.querySelector(`[data-cat="${state.cat}"]`).focus();
  });
  $("books").addEventListener("click", e => {
    if(e.target.id==="clear"){state.q="";state.cat="All";$("q").value="";renderChips();renderBooks();return;}
    const r = e.target.closest("[data-reserve]"); if(!r) return;
    state.current = BOOKS.find(b => b.id==r.dataset.reserve);
    $("dlgBook").textContent = `${state.current.title} – ${state.current.author}`;
    const d = new Date(); d.setDate(d.getDate()+1);
    $("date").min = new Date().toISOString().slice(0,10);
    $("date").value = d.toISOString().slice(0,10);
    $("resForm").reset && clearErrors();
    $("dlg").showModal(); $("name").focus();
  });
  $("resList").addEventListener("click", e => {
    const c = e.target.closest("[data-cancel]"); if(!c) return;
    const b = BOOKS.find(x => x.id==c.dataset.cancel);
    state.reserved.delete(b.id); b.copies++;
    renderBooks(); renderReservations(); toast(`Reservation cancelled: ${b.title}`);
  });
  $("cancel").addEventListener("click", () => $("dlg").close());

  function setErr(inputId, errId, msg){
    const i=$(inputId), p=$(errId);
    p.hidden=!msg; p.textContent=msg||""; i.setAttribute("aria-invalid", msg?"true":"false");
    return !msg;
  }
  function clearErrors(){[["name","nameErr"],["sid","sidErr"],["date","dateErr"]].forEach(([a,b])=>setErr(a,b,""));}

  $("resForm").addEventListener("submit", e => {
    e.preventDefault();
    const okName = setErr("name","nameErr", $("name").value.trim().length<3 ? "Enter your full name (at least 3 letters)." : "");
    const okId = setErr("sid","sidErr", /^\d{6,8}$/.test($("sid").value.trim()) ? "" : "Student ID must be 6 to 8 digits, for example 2023145.");
    const okDate = setErr("date","dateErr", $("date").value ? "" : "Choose a collection date.");
    if(!(okName&&okId&&okDate)){ document.querySelector('[aria-invalid="true"]').focus(); return; }
    const b = state.current;
    const when = new Date($("date").value).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});
    b.copies--; state.reserved.add(b.id);
    $("dlg").close(); $("resForm").reset();
    renderBooks(); renderReservations();
    toast(`Reserved: ${b.title}. Collect it on ${when}.`);
  });

  renderChips(); renderBooks(); renderReservations();
