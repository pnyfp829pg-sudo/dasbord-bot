const defaults = {
  brandTitle:"MEIN TABLET",
  brandGlyph:"M",
  cardsTitle:"Meine Karten",
  hero:{label:"Dein persönlicher Bereich",title:"Hallo",text:"Hier kannst du jeden beliebigen Text eintragen."},
  cards:[
    {title:"Erste Karte",label:"Kategorie",value:"Wert",description:"Beliebigen Text hier eintragen.",color:"gold",link:""},
    {title:"Zweite Karte",label:"Kategorie",value:"Wert",description:"Alles kann frei angepasst werden.",color:"blue",link:""},
    {title:"Dritte Karte",label:"Kategorie",value:"Wert",description:"Füge weitere Karten hinzu.",color:"green",link:""}
  ],
  note:"",
  pages:[]
};

let state = loadState();
let editingCardIndex = null;

function loadState(){
  try{return {...defaults,...JSON.parse(localStorage.getItem("free-tablet")||"{}"),hero:{...defaults.hero,...JSON.parse(localStorage.getItem("free-tablet")||"{}").hero}};}
  catch(_){return structuredClone(defaults);}
}

function saveState(){
  localStorage.setItem("free-tablet",JSON.stringify(state));
  render();
}

function render(){
  document.querySelector("#brandTitle").textContent=state.brandTitle;
  document.querySelector("#brandGlyph").textContent=state.brandGlyph;
  document.querySelector("#cardsTitle").textContent=state.cardsTitle;
  document.querySelector("#heroLabel").textContent=state.hero.label;
  document.querySelector("#heroTitle").textContent=state.hero.title;
  document.querySelector("#heroText").textContent=state.hero.text;
  document.querySelector("#freeNote").value=state.note;
  renderPages();
  renderCards();
}

function renderPages(){
  state.pages.forEach((page)=>{
    if(document.querySelector(`.nav-item[data-page="${CSS.escape(page.name)}"]`))return;
    const button=document.createElement("button");
    button.className="nav-item";
    button.dataset.page=page.name;
    button.innerHTML="<span></span><b></b>";
    button.querySelector("span").textContent=page.icon||"•";
    button.querySelector("b").textContent=page.name;
    button.addEventListener("click",()=>setActivePage(button,page.name));
    document.querySelector("#navList").append(button);
  });
}

function renderCards(filter=""){
  const grid=document.querySelector("#cardsGrid");
  grid.innerHTML="";
  state.cards.forEach((card,index)=>{
    if(filter && !`${card.title} ${card.label} ${card.value} ${card.description}`.toLowerCase().includes(filter.toLowerCase()))return;
    const element=document.createElement(card.link?"a":"article");
    element.className="card";
    element.dataset.color=card.color||"gold";
    if(card.link){element.href=card.link;element.target="_blank";element.rel="noopener"}
    element.innerHTML=`<strong class="card-title"></strong><span class="card-label"></span><strong class="card-value"></strong><span class="card-description"></span>`;
    element.querySelector(".card-title").textContent=card.title||"";
    element.querySelector(".card-label").textContent=card.label||"";
    element.querySelector(".card-value").textContent=card.value||"";
    element.querySelector(".card-description").textContent=card.description||"";
    element.addEventListener("contextmenu",(event)=>{event.preventDefault();openCard(index)});
    element.addEventListener("dblclick",(event)=>{event.preventDefault();openCard(index)});
    element.addEventListener("click",(event)=>{if(!card.link&&event.detail===1)setTimeout(()=>{if(!card.link)openCard(index)},220)});
    grid.append(element);
  });
}

function openCard(index){
  editingCardIndex=index;
  const card=state.cards[index];
  document.querySelector("#cardDialogTitle").textContent="Karte bearbeiten";
  document.querySelector("#cardTitleInput").value=card.title||"";
  document.querySelector("#cardLabelInput").value=card.label||"";
  document.querySelector("#cardValueInput").value=card.value||"";
  document.querySelector("#cardDescriptionInput").value=card.description||"";
  document.querySelector("#cardColorInput").value=card.color||"gold";
  document.querySelector("#cardLinkInput").value=card.link||"";
  document.querySelector("#cardDialog").showModal();
}

document.querySelector("#editHeroButton").addEventListener("click",()=>{
  document.querySelector("#heroLabelInput").value=state.hero.label;
  document.querySelector("#heroTitleInput").value=state.hero.title;
  document.querySelector("#heroTextInput").value=state.hero.text;
  document.querySelector("#heroDialog").showModal();
});
document.querySelector("#heroForm").addEventListener("submit",(event)=>{
  event.preventDefault();
  state.hero={label:document.querySelector("#heroLabelInput").value,title:document.querySelector("#heroTitleInput").value,text:document.querySelector("#heroTextInput").value};
  saveState();document.querySelector("#heroDialog").close();
});

document.querySelector("#addCardButton").addEventListener("click",()=>{
  editingCardIndex=null;
  ["cardTitleInput","cardLabelInput","cardValueInput","cardDescriptionInput","cardLinkInput"].forEach(id=>document.querySelector("#"+id).value="");
  document.querySelector("#cardColorInput").value="gold";
  document.querySelector("#cardDialogTitle").textContent="Neue Karte";
  document.querySelector("#cardDialog").showModal();
});
document.querySelector("#cardForm").addEventListener("submit",(event)=>{
  event.preventDefault();
  const card={title:document.querySelector("#cardTitleInput").value,label:document.querySelector("#cardLabelInput").value,value:document.querySelector("#cardValueInput").value,description:document.querySelector("#cardDescriptionInput").value,color:document.querySelector("#cardColorInput").value,link:document.querySelector("#cardLinkInput").value};
  if(editingCardIndex===null)state.cards.push(card);else state.cards[editingCardIndex]=card;
  saveState();document.querySelector("#cardDialog").close();
});
document.querySelector("#deleteCardButton").addEventListener("click",()=>{
  if(editingCardIndex!==null){state.cards.splice(editingCardIndex,1);saveState()}
  document.querySelector("#cardDialog").close();
});

document.querySelector("#editLayoutButton").addEventListener("click",()=>{
  document.querySelector("#brandTitleInput").value=state.brandTitle;
  document.querySelector("#brandGlyphInput").value=state.brandGlyph;
  document.querySelector("#cardsTitleInput").value=state.cardsTitle;
  document.querySelector("#layoutDialog").showModal();
});
document.querySelector("#layoutForm").addEventListener("submit",(event)=>{
  event.preventDefault();
  state.brandTitle=document.querySelector("#brandTitleInput").value||"MEIN TABLET";
  state.brandGlyph=document.querySelector("#brandGlyphInput").value||"M";
  state.cardsTitle=document.querySelector("#cardsTitleInput").value||"Meine Karten";
  saveState();document.querySelector("#layoutDialog").close();
});

document.querySelector("#addNavButton").addEventListener("click",()=>{
  document.querySelector("#navNameInput").value="";
  document.querySelector("#navIconInput").value="";
  document.querySelector("#navDialog").showModal();
});
document.querySelector("#navForm").addEventListener("submit",(event)=>{
  event.preventDefault();
  const name=document.querySelector("#navNameInput").value.trim();
  if(!name)return;
  const button=document.createElement("button");
  button.className="nav-item";button.dataset.page=name;
  button.innerHTML=`<span></span><b></b>`;
  button.querySelector("span").textContent=document.querySelector("#navIconInput").value||"•";
  button.querySelector("b").textContent=name;
  button.addEventListener("click",()=>setActivePage(button,name));
  document.querySelector("#navList").append(button);
  state.pages.push({name,icon:document.querySelector("#navIconInput").value||"•"});
  saveState();document.querySelector("#navDialog").close();
});

function setActivePage(button,title){
  document.querySelectorAll(".nav-item").forEach(item=>item.classList.remove("active"));
  button.classList.add("active");
  document.querySelector("#pageTitle").textContent=title;
}
document.querySelectorAll(".nav-item[data-page]").forEach(button=>{
  button.addEventListener("click",()=>setActivePage(button,button.querySelector("b").textContent));
});

document.querySelector("#saveNoteButton").addEventListener("click",()=>{
  state.note=document.querySelector("#freeNote").value;saveState();
  const button=document.querySelector("#saveNoteButton");button.textContent="Gespeichert";
  setTimeout(()=>button.textContent="Speichern",1200);
});

document.querySelector("#searchInput").addEventListener("input",(event)=>renderCards(event.target.value));
document.querySelector("#themeButton").addEventListener("click",()=>document.body.classList.toggle("dark"));

document.querySelectorAll(".close-dialog").forEach(button=>button.addEventListener("click",()=>document.querySelector("#heroDialog").close()));
document.querySelectorAll(".close-card").forEach(button=>button.addEventListener("click",()=>document.querySelector("#cardDialog").close()));
document.querySelectorAll(".close-layout").forEach(button=>button.addEventListener("click",()=>document.querySelector("#layoutDialog").close()));
document.querySelectorAll(".close-nav").forEach(button=>button.addEventListener("click",()=>document.querySelector("#navDialog").close()));

document.querySelector("#shareButton").addEventListener("click",async()=>{
  const payload=btoa(unescape(encodeURIComponent(JSON.stringify(state))));
  const url=`${location.origin}${location.pathname}#data=${payload}`;
  try{
    if(navigator.share){await navigator.share({title:state.brandTitle,text:"Mein Tablet",url});return;}
  }catch(_){}
  try{await navigator.clipboard.writeText(url);document.querySelector("#shareButton").textContent="✓ Kopiert";setTimeout(()=>document.querySelector("#shareButton").textContent="↗ Teilen",1600)}
  catch(_){window.prompt("Link zum Teilen:",url)}
});

function importShared(){
  const match=location.hash.match(/^#data=(.+)$/);
  if(!match)return;
  try{
    state={...defaults,...JSON.parse(decodeURIComponent(escape(atob(match[1]))))};
    localStorage.setItem("free-tablet",JSON.stringify(state));
  }catch(_){}
}
importShared();
render();
