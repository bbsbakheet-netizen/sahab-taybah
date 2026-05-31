import { useState, useEffect } from "react";

// ── بيانات تجريبية مع تواريخ ──────────────────────────────────────────────
const today = new Date();
const fmt = (d) => d.toISOString().split("T")[0];
const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return fmt(d); };

const INIT_AGENTS = [
  { id:1, name:"أحمد محمد",    phone:"0501234567", zone:"الرياض - العليا",   status:"نشط",       lat:24.693,lng:46.723 },
  { id:2, name:"خالد العتيبي", phone:"0551234567", zone:"الرياض - النزهة",  status:"نشط",       lat:24.712,lng:46.675 },
  { id:3, name:"فيصل الغامدي", phone:"0531234567", zone:"الرياض - الملز",   status:"في الطريق", lat:24.680,lng:46.700 },
  { id:4, name:"سعد الشمري",   phone:"0561234567", zone:"الرياض - الصحافة", status:"متوقف",     lat:24.735,lng:46.651 },
  { id:5, name:"محمد القحطاني",phone:"0541234567", zone:"الرياض - البديعة", status:"نشط",       lat:24.659,lng:46.741 },
];

const INIT_SHIPMENTS = [
  {id:"NQ001230",agent:"فيصل الغامدي", status:"مُسلَّمة",  payment:"كاش",   amount:670,time:"08:30",customer:"هند محمد",    date:daysAgo(6)},
  {id:"NQ001231",agent:"أحمد محمد",    status:"مُسلَّمة",  payment:"مدفوع", amount:320,time:"09:00",customer:"نورة سالم",   date:daysAgo(5)},
  {id:"NQ001232",agent:"خالد العتيبي", status:"مُسلَّمة",  payment:"كاش",   amount:410,time:"10:15",customer:"بندر خالد",   date:daysAgo(4)},
  {id:"NQ001233",agent:"محمد القحطاني",status:"مُسلَّمة",  payment:"مدفوع", amount:290,time:"11:00",customer:"لمى خالد",    date:daysAgo(4)},
  {id:"NQ001234",agent:"أحمد محمد",    status:"مُسلَّمة",  payment:"كاش",   amount:450,time:"09:15",customer:"علي حسن",     date:daysAgo(3)},
  {id:"NQ001235",agent:"أحمد محمد",    status:"مُسلَّمة",  payment:"مدفوع", amount:320,time:"09:45",customer:"نورة سالم",   date:daysAgo(3)},
  {id:"NQ001236",agent:"خالد العتيبي", status:"مُسلَّمة",  payment:"كاش",   amount:280,time:"10:00",customer:"بندر خالد",   date:daysAgo(3)},
  {id:"NQ001237",agent:"فيصل الغامدي", status:"في الطريق", payment:"كاش",   amount:520,time:"10:30",customer:"ريم أحمد",    date:daysAgo(2)},
  {id:"NQ001238",agent:"فيصل الغامدي", status:"مُسلَّمة",  payment:"مدفوع", amount:180,time:"10:45",customer:"ماجد سعيد",   date:daysAgo(2)},
  {id:"NQ001239",agent:"سعد الشمري",   status:"مُسلَّمة",  payment:"كاش",   amount:670,time:"11:00",customer:"هند محمد",    date:daysAgo(2)},
  {id:"NQ001240",agent:"محمد القحطاني",status:"مُسلَّمة",  payment:"مدفوع", amount:390,time:"11:20",customer:"عبدالله ناصر",date:daysAgo(1)},
  {id:"NQ001241",agent:"أحمد محمد",    status:"مُسلَّمة",  payment:"كاش",   amount:240,time:"11:35",customer:"سارة عمر",    date:daysAgo(1)},
  {id:"NQ001242",agent:"خالد العتيبي", status:"مُسلَّمة",  payment:"مدفوع", amount:560,time:"11:50",customer:"فهد الحربي",  date:daysAgo(1)},
  {id:"NQ001243",agent:"محمد القحطاني",status:"مُسلَّمة",  payment:"كاش",   amount:310,time:"12:05",customer:"لمى خالد",    date:fmt(today)},
  {id:"NQ001244",agent:"فيصل الغامدي", status:"مُسلَّمة",  payment:"كاش",   amount:580,time:"09:10",customer:"ريم أحمد",    date:fmt(today)},
  {id:"NQ001245",agent:"أحمد محمد",    status:"مُسلَّمة",  payment:"مدفوع", amount:420,time:"10:30",customer:"علي حسن",     date:fmt(today)},
];

// ── helpers ─────────────────────────────────────────────────────────────────
const statusColor = (s) => s==="نشط"?"#22c55e":s==="في الطريق"?"#f59e0b":"#94a3b8";
const payBg    = (p) => p==="كاش"?"rgba(251,146,60,0.15)":"rgba(99,102,241,0.15)";
const payColor = (p) => p==="كاش"?"#fb923c":"#818cf8";

const arDate = (d) => new Date(d).toLocaleDateString("ar-SA",{day:"numeric",month:"short",year:"numeric"});

// ── Mini Map ─────────────────────────────────────────────────────────────────
function MiniMap({ agents, selected, onSelect }) {
  const W=340,H=220;
  const minLat=24.64,maxLat=24.75,minLng=46.64,maxLng=46.76;
  const toX=(lng)=>((lng-minLng)/(maxLng-minLng))*(W-40)+20;
  const toY=(lat)=>((maxLat-lat)/(maxLat-minLat))*(H-40)+20;
  return (
    <div style={{position:"relative",background:"#0f172a",borderRadius:12,overflow:"hidden",border:"1px solid #1e293b"}}>
      <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(circle at 50% 50%,rgba(99,102,241,0.07) 0%,transparent 70%)"}}/>
      <svg width={W} height={H} style={{display:"block"}}>
        {[0,1,2,3].map(i=><line key={`h${i}`} x1={20} y1={20+i*((H-40)/3)} x2={W-20} y2={20+i*((H-40)/3)} stroke="#1e293b" strokeWidth={1}/>)}
        {[0,1,2,3].map(i=><line key={`v${i}`} x1={20+i*((W-40)/3)} y1={20} x2={20+i*((W-40)/3)} y2={H-20} stroke="#1e293b" strokeWidth={1}/>)}
        {agents.map((a,i)=>agents.slice(i+1,i+2).map(b=>(
          <line key={`r${a.id}`} x1={toX(a.lng)} y1={toY(a.lat)} x2={toX(b.lng)} y2={toY(b.lat)} stroke="#334155" strokeWidth={1} strokeDasharray="4 4"/>
        )))}
        {agents.map(a=>{
          const x=toX(a.lng),y=toY(a.lat),isSel=selected?.id===a.id,color=statusColor(a.status);
          return(
            <g key={a.id} onClick={()=>onSelect(isSel?null:a)} style={{cursor:"pointer"}}>
              {isSel&&<circle cx={x} cy={y} r={18} fill={color} fillOpacity={0.12}/>}
              <circle cx={x} cy={y} r={isSel?9:7} fill={color} stroke="#0f172a" strokeWidth={2}/>
              <circle cx={x} cy={y} r={isSel?9:7} fill={color} fillOpacity={0.4}>
                <animate attributeName="r" from={isSel?9:7} to={isSel?14:11} dur="1.8s" repeatCount="indefinite"/>
                <animate attributeName="fill-opacity" from={0.4} to={0} dur="1.8s" repeatCount="indefinite"/>
              </circle>
              {isSel&&<text x={x} y={y-14} textAnchor="middle" fill="#f1f5f9" fontSize={9} fontFamily="inherit">{a.name}</text>}
            </g>
          );
        })}
      </svg>
      <div style={{position:"absolute",bottom:6,left:10,display:"flex",gap:10}}>
        {[["نشط","#22c55e"],["في الطريق","#f59e0b"],["متوقف","#94a3b8"]].map(([l,c])=>(
          <div key={l} style={{display:"flex",alignItems:"center",gap:4}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:c}}/>
            <span style={{color:"#94a3b8",fontSize:10}}>{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({label,value,sub,accent,icon}){
  return(
    <div style={{background:"#0f172a",border:"1px solid #1e293b",borderRadius:14,padding:"16px 18px",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:0,right:0,width:70,height:70,borderRadius:"0 0 0 70px",background:accent,opacity:0.09}}/>
      <div style={{fontSize:20,marginBottom:5}}>{icon}</div>
      <div style={{color:"#94a3b8",fontSize:11,marginBottom:3}}>{label}</div>
      <div style={{color:"#f1f5f9",fontSize:24,fontWeight:700}}>{value}</div>
      {sub&&<div style={{color:accent,fontSize:11,marginTop:2}}>{sub}</div>}
    </div>
  );
}

// ── Date Range Bar ────────────────────────────────────────────────────────────
function DateBar({ from, to, setFrom, setTo }){
  const presets=[
    {label:"اليوم",     fn:()=>{setFrom(fmt(today));setTo(fmt(today));}},
    {label:"أمس",      fn:()=>{setFrom(daysAgo(1));setTo(daysAgo(1));}},
    {label:"آخر 7 أيام",fn:()=>{setFrom(daysAgo(6));setTo(fmt(today));}},
    {label:"آخر 30 يوم",fn:()=>{setFrom(daysAgo(29));setTo(fmt(today));}},
  ];
  const isActive=(p)=>{
    if(p.label==="اليوم") return from===fmt(today)&&to===fmt(today);
    if(p.label==="أمس")   return from===daysAgo(1)&&to===daysAgo(1);
    if(p.label==="آخر 7 أيام") return from===daysAgo(6)&&to===fmt(today);
    if(p.label==="آخر 30 يوم") return from===daysAgo(29)&&to===fmt(today);
    return false;
  };
  return(
    <div style={{background:"#0f172a",border:"1px solid #1e293b",borderRadius:12,padding:"12px 16px",display:"flex",alignItems:"center",gap:14,flexWrap:"wrap"}}>
      <span style={{color:"#64748b",fontSize:12,fontWeight:500}}>📅 الفترة الزمنية</span>
      <div style={{display:"flex",gap:6}}>
        {presets.map(p=>(
          <button key={p.label} onClick={p.fn} style={{
            padding:"5px 12px",borderRadius:7,border:"none",cursor:"pointer",
            background:isActive(p)?"#6366f1":"#1e293b",
            color:isActive(p)?"#fff":"#94a3b8",
            fontFamily:"inherit",fontSize:12,transition:"all 0.15s",
          }}>{p.label}</button>
        ))}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginRight:"auto"}}>
        <span style={{color:"#64748b",fontSize:12}}>من</span>
        <input type="date" value={from} onChange={e=>setFrom(e.target.value)} style={{
          background:"#1e293b",border:"1px solid #334155",borderRadius:7,
          color:"#f1f5f9",padding:"5px 10px",fontSize:12,fontFamily:"inherit",outline:"none",
        }}/>
        <span style={{color:"#64748b",fontSize:12}}>إلى</span>
        <input type="date" value={to} onChange={e=>setTo(e.target.value)} style={{
          background:"#1e293b",border:"1px solid #334155",borderRadius:7,
          color:"#f1f5f9",padding:"5px 10px",fontSize:12,fontFamily:"inherit",outline:"none",
        }}/>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Dashboard(){
  const [activeTab,setActiveTab]     = useState("overview");
  const [agents]                     = useState(INIT_AGENTS);
  const [shipments,setShipments]     = useState(INIT_SHIPMENTS);
  const [selectedAgent,setSelectedAgent] = useState(null);
  const [filterPayment,setFilterPayment] = useState("الكل");
  const [filterAgent,setFilterAgent]     = useState("الكل");
  const [dateFrom,setDateFrom]           = useState(fmt(today));
  const [dateTo,setDateTo]               = useState(fmt(today));
  const [clock,setClock]                 = useState(new Date());

  // form state
  const [form,setForm] = useState({id:"",agent:INIT_AGENTS[0].name,customer:"",payment:"كاش",amount:"",date:fmt(today),time:"",status:"مُسلَّمة"});
  const [formMsg,setFormMsg] = useState("");

  useEffect(()=>{const t=setInterval(()=>setClock(new Date()),1000);return()=>clearInterval(t);},[]);

  // filtered by date
  const inRange=(s)=> s.date>=dateFrom && s.date<=dateTo;
  const dated = shipments.filter(inRange);

  // further filtered for shipments tab
  const visible = dated.filter(s=>{
    if(filterPayment!=="الكل"&&s.payment!==filterPayment) return false;
    if(filterAgent!=="الكل"&&s.agent!==filterAgent) return false;
    return true;
  });

  // stats from dated
  const delivered = dated.filter(s=>s.status==="مُسلَّمة");
  const totalDel  = delivered.length;
  const codList   = delivered.filter(s=>s.payment==="كاش");
  const paidList  = delivered.filter(s=>s.payment==="مدفوع");
  const totalCOD      = codList.length;
  const totalPaid     = paidList.length;
  const totalCODAmt   = codList.reduce((s,x)=>s+x.amount,0);
  const totalPaidAmt  = paidList.reduce((s,x)=>s+x.amount,0);

  // per-agent stats from dated
  const agentStats = agents.map(a=>{
    const ad = delivered.filter(s=>s.agent===a.name);
    return{
      ...a,
      delivered: ad.length,
      cod: ad.filter(s=>s.payment==="كاش").length,
      paid: ad.filter(s=>s.payment==="مدفوع").length,
      codAmt: ad.filter(s=>s.payment==="كاش").reduce((s,x)=>s+x.amount,0),
      paidAmt: ad.filter(s=>s.payment==="مدفوع").reduce((s,x)=>s+x.amount,0),
    };
  });

  // add shipment
  const addShipment=()=>{
    if(!form.id||!form.customer||!form.amount||!form.time||!form.date){setFormMsg("⚠️ يرجى ملء جميع الحقول");return;}
    if(shipments.find(s=>s.id===form.id)){setFormMsg("⚠️ رقم الشحنة موجود مسبقاً");return;}
    setShipments(prev=>[...prev,{...form,amount:parseFloat(form.amount)}]);
    setForm({id:"",agent:INIT_AGENTS[0].name,customer:"",payment:"كاش",amount:"",date:fmt(today),time:"",status:"مُسلَّمة"});
    setFormMsg("✅ تمت إضافة الشحنة بنجاح");
    setTimeout(()=>setFormMsg(""),3000);
  };

  const inp = (key,val)=>setForm(f=>({...f,[key]:val}));

  const inputStyle={
    background:"#1e293b",border:"1px solid #334155",borderRadius:8,
    color:"#f1f5f9",padding:"9px 12px",fontSize:13,fontFamily:"inherit",
    outline:"none",width:"100%",boxSizing:"border-box",
  };
  const labelStyle={color:"#94a3b8",fontSize:12,marginBottom:4,display:"block"};

  return(
    <div dir="rtl" style={{minHeight:"100vh",background:"#060b14",fontFamily:"'IBM Plex Sans Arabic','Noto Sans Arabic',sans-serif",color:"#f1f5f9"}}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>

      {/* Header */}
      <div style={{background:"#0a1628",borderBottom:"1px solid #1e293b",padding:"14px 24px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:38,height:38,borderRadius:10,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:17}}>🚚</div>
          <div>
            <div style={{fontWeight:700,fontSize:15}}>سحاب طيبة · لوحة متابعة التوصيل</div>
            <div style={{fontSize:10,color:"#64748b"}}>سحاب طيبة للخدمات اللوجستية</div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:16}}>
          <div style={{background:"#1e293b",borderRadius:8,padding:"5px 12px",color:"#94a3b8",fontSize:12}}>
            {clock.toLocaleTimeString("ar-SA",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}
            <span style={{color:"#475569",marginRight:6}}>{clock.toLocaleDateString("ar-SA",{weekday:"short",day:"numeric",month:"short"})}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:5}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:"#22c55e",boxShadow:"0 0 6px #22c55e"}}/>
            <span style={{fontSize:11,color:"#22c55e"}}>مباشر</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{padding:"14px 24px 0",display:"flex",gap:4,borderBottom:"1px solid #1e293b",background:"#060b14"}}>
        {[["overview","📊 نظرة عامة"],["agents","👤 المناديب"],["shipments","📦 الشحنات"],["entry","➕ إدخال بيانات"]].map(([key,label])=>(
          <button key={key} onClick={()=>setActiveTab(key)} style={{
            padding:"9px 18px",borderRadius:"8px 8px 0 0",border:"none",cursor:"pointer",
            background:activeTab===key?"#0f172a":"transparent",
            borderBottom:activeTab===key?"2px solid #6366f1":"2px solid transparent",
            color:activeTab===key?"#a5b4fc":"#64748b",
            fontFamily:"inherit",fontSize:13,fontWeight:activeTab===key?600:400,
            transition:"all 0.15s",
          }}>{label}</button>
        ))}
      </div>

      <div style={{padding:"18px 24px",display:"flex",flexDirection:"column",gap:16}}>

        {/* Date bar – always visible except entry tab */}
        {activeTab!=="entry"&&(
          <DateBar from={dateFrom} to={dateTo} setFrom={setDateFrom} setTo={setDateTo}/>
        )}

        {/* ─ OVERVIEW ─────────────────────────────────── */}
        {activeTab==="overview"&&(
          <>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
              <StatCard label="إجمالي المسلَّمة" value={totalDel} sub={`${arDate(dateFrom)} – ${arDate(dateTo)}`} accent="#6366f1" icon="📦"/>
              <StatCard label="كاش عند التسليم (COD)" value={totalCOD} sub={`${totalCODAmt.toLocaleString("ar-SA")} ر.س`} accent="#fb923c" icon="💵"/>
              <StatCard label="مدفوع مسبقاً" value={totalPaid} sub={`${totalPaidAmt.toLocaleString("ar-SA")} ر.س`} accent="#818cf8" icon="💳"/>
              <StatCard label="مناديب نشطين" value={agents.filter(a=>a.status!=="متوقف").length} sub={`من أصل ${agents.length}`} accent="#22c55e" icon="🧑‍💼"/>
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
              {/* Map */}
              <div style={{background:"#0f172a",border:"1px solid #1e293b",borderRadius:14,padding:18}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                  <span style={{fontWeight:600,fontSize:14}}>موقع المناديب</span>
                  <span style={{fontSize:11,color:"#64748b"}}>اضغط على نقطة للتفاصيل</span>
                </div>
                <MiniMap agents={agents} selected={selectedAgent} onSelect={setSelectedAgent}/>
                {selectedAgent&&(
                  <div style={{marginTop:12,background:"#1e293b",borderRadius:10,padding:"11px 14px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div>
                      <div style={{fontWeight:600,fontSize:13}}>{selectedAgent.name}</div>
                      <div style={{color:"#64748b",fontSize:11,marginTop:2}}>{selectedAgent.zone}</div>
                    </div>
                    <div style={{display:"flex",gap:14,fontSize:12}}>
                      {[["كاش","#fb923c",agentStats.find(a=>a.id===selectedAgent.id)?.cod??0],
                        ["مدفوع","#818cf8",agentStats.find(a=>a.id===selectedAgent.id)?.paid??0],
                      ].map(([l,c,v])=>(
                        <div key={l} style={{textAlign:"center"}}>
                          <div style={{color:c,fontWeight:700}}>{v}</div>
                          <div style={{color:"#64748b"}}>{l}</div>
                        </div>
                      ))}
                      <div style={{textAlign:"center"}}>
                        <div style={{color:statusColor(selectedAgent.status),fontWeight:700}}>●</div>
                        <div style={{color:"#64748b"}}>{selectedAgent.status}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Donut */}
              <div style={{background:"#0f172a",border:"1px solid #1e293b",borderRadius:14,padding:18}}>
                <div style={{fontWeight:600,fontSize:14,marginBottom:14}}>توزيع طرق الدفع في الفترة المحددة</div>
                <div style={{display:"flex",justifyContent:"center",marginBottom:16}}>
                  <svg width={130} height={130} viewBox="0 0 130 130">
                    {(()=>{
                      const total=totalCOD+totalPaid||1;
                      const r=50,cx=65,cy=65,sw=20,circ=2*Math.PI*r;
                      const codPct=totalCOD/total;
                      const codDash=circ*codPct;
                      return(<>
                        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e293b" strokeWidth={sw}/>
                        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fb923c" strokeWidth={sw}
                          strokeDasharray={`${codDash} ${circ}`} strokeDashoffset={circ*0.25}
                          transform={`rotate(-90 ${cx} ${cy})`}/>
                        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#818cf8" strokeWidth={sw}
                          strokeDasharray={`${circ-codDash} ${circ}`} strokeDashoffset={-(codDash-circ*0.25)}
                          transform={`rotate(-90 ${cx} ${cy})`}/>
                        <text x={cx} y={cy-6} textAnchor="middle" fill="#f1f5f9" fontSize={20} fontWeight={700} fontFamily="inherit">{totalDel}</text>
                        <text x={cx} y={cy+12} textAnchor="middle" fill="#64748b" fontSize={9} fontFamily="inherit">شحنة مسلَّمة</text>
                      </>);
                    })()}
                  </svg>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {[{label:"كاش عند التسليم (COD)",count:totalCOD,amt:totalCODAmt,color:"#fb923c",pct:Math.round(totalCOD/(totalCOD+totalPaid||1)*100)},
                    {label:"مدفوع مسبقاً",count:totalPaid,amt:totalPaidAmt,color:"#818cf8",pct:Math.round(totalPaid/(totalCOD+totalPaid||1)*100)},
                  ].map(row=>(
                    <div key={row.label} style={{background:"#1e293b",borderRadius:10,padding:"10px 12px"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                        <div style={{display:"flex",alignItems:"center",gap:6}}>
                          <div style={{width:9,height:9,borderRadius:3,background:row.color}}/>
                          <span style={{fontSize:12,color:"#cbd5e1"}}>{row.label}</span>
                        </div>
                        <span style={{fontSize:12,color:row.color,fontWeight:600}}>{row.count} ({row.pct}%)</span>
                      </div>
                      <div style={{background:"#0f172a",borderRadius:4,height:5,overflow:"hidden"}}>
                        <div style={{height:"100%",width:`${row.pct}%`,background:row.color,borderRadius:4,transition:"width 0.8s ease"}}/>
                      </div>
                      <div style={{marginTop:5,fontSize:11,color:"#64748b"}}>{row.amt.toLocaleString("ar-SA")} ر.س</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ─ AGENTS ────────────────────────────────────── */}
        {activeTab==="agents"&&(
          <div style={{background:"#0f172a",border:"1px solid #1e293b",borderRadius:14,overflow:"hidden"}}>
            <div style={{padding:"16px 18px",borderBottom:"1px solid #1e293b",fontWeight:600,fontSize:14}}>
              أداء المناديب · {arDate(dateFrom)} – {arDate(dateTo)}
            </div>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead>
                  <tr style={{background:"#0a1628"}}>
                    {["المندوب","المنطقة","الحالة","كاش (عدد)","مبلغ الكاش","مدفوع (عدد)","مبلغ المدفوع","الإجمالي"].map(h=>(
                      <th key={h} style={{padding:"11px 14px",color:"#64748b",fontWeight:500,fontSize:12,textAlign:"right",whiteSpace:"nowrap"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {agentStats.map((a,i)=>(
                    <tr key={a.id} style={{borderTop:"1px solid #1e293b",background:i%2===0?"transparent":"rgba(255,255,255,0.01)"}}>
                      <td style={{padding:"13px 14px"}}>
                        <div style={{display:"flex",alignItems:"center",gap:9}}>
                          <div style={{width:30,height:30,borderRadius:"50%",background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,color:"#fff",fontWeight:700}}>{a.name[0]}</div>
                          <div>
                            <div style={{fontWeight:500,fontSize:13}}>{a.name}</div>
                            <div style={{color:"#64748b",fontSize:10}}>{a.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{padding:"13px 14px",color:"#94a3b8",fontSize:12}}>{a.zone}</td>
                      <td style={{padding:"13px 14px"}}>
                        <span style={{background:`${statusColor(a.status)}22`,color:statusColor(a.status),padding:"3px 9px",borderRadius:6,fontSize:11}}>{a.status}</span>
                      </td>
                      <td style={{padding:"13px 14px",color:"#fb923c",fontWeight:700}}>{a.cod}</td>
                      <td style={{padding:"13px 14px",color:"#fb923c",fontSize:13}}>{a.codAmt.toLocaleString("ar-SA")} ر.س</td>
                      <td style={{padding:"13px 14px",color:"#818cf8",fontWeight:700}}>{a.paid}</td>
                      <td style={{padding:"13px 14px",color:"#818cf8",fontSize:13}}>{a.paidAmt.toLocaleString("ar-SA")} ر.س</td>
                      <td style={{padding:"13px 14px",fontWeight:700,fontSize:15}}>{a.delivered}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{borderTop:"2px solid #334155",background:"#0a1628"}}>
                    <td colSpan={3} style={{padding:"11px 14px",color:"#94a3b8",fontSize:12}}>الإجمالي</td>
                    <td style={{padding:"11px 14px",color:"#fb923c",fontWeight:700}}>{totalCOD}</td>
                    <td style={{padding:"11px 14px",color:"#fb923c",fontWeight:700}}>{totalCODAmt.toLocaleString("ar-SA")} ر.س</td>
                    <td style={{padding:"11px 14px",color:"#818cf8",fontWeight:700}}>{totalPaid}</td>
                    <td style={{padding:"11px 14px",color:"#818cf8",fontWeight:700}}>{totalPaidAmt.toLocaleString("ar-SA")} ر.س</td>
                    <td style={{padding:"11px 14px",fontWeight:700}}>{totalDel}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}

        {/* ─ SHIPMENTS ─────────────────────────────────── */}
        {activeTab==="shipments"&&(
          <>
            <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
              <span style={{color:"#64748b",fontSize:12}}>الدفع:</span>
              {["الكل","كاش","مدفوع"].map(f=>(
                <button key={f} onClick={()=>setFilterPayment(f)} style={{
                  padding:"5px 13px",borderRadius:7,border:"none",cursor:"pointer",
                  background:filterPayment===f?(f==="كاش"?"#fb923c":f==="مدفوع"?"#818cf8":"#6366f1"):"#1e293b",
                  color:filterPayment===f?"#fff":"#94a3b8",fontFamily:"inherit",fontSize:12,
                }}>{f}</button>
              ))}
              <span style={{color:"#64748b",fontSize:12,marginRight:6}}>المندوب:</span>
              <select value={filterAgent} onChange={e=>setFilterAgent(e.target.value)} style={{
                background:"#1e293b",border:"1px solid #334155",borderRadius:7,
                color:"#f1f5f9",padding:"5px 10px",fontSize:12,fontFamily:"inherit",outline:"none",
              }}>
                <option>الكل</option>
                {INIT_AGENTS.map(a=><option key={a.id}>{a.name}</option>)}
              </select>
              <div style={{marginRight:"auto",color:"#64748b",fontSize:12}}>
                عرض <b style={{color:"#f1f5f9"}}>{visible.length}</b> شحنة
                {" · "}كاش: <b style={{color:"#fb923c"}}>{visible.filter(s=>s.payment==="كاش").length}</b>
                {" · "}مدفوع: <b style={{color:"#818cf8"}}>{visible.filter(s=>s.payment==="مدفوع").length}</b>
              </div>
            </div>

            <div style={{background:"#0f172a",border:"1px solid #1e293b",borderRadius:14,overflow:"hidden"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead>
                  <tr style={{background:"#0a1628"}}>
                    {["رقم الشحنة","التاريخ","العميل","المندوب","الحالة","الدفع","المبلغ","الوقت"].map(h=>(
                      <th key={h} style={{padding:"11px 14px",color:"#64748b",fontWeight:500,fontSize:12,textAlign:"right"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.length===0?(
                    <tr><td colSpan={8} style={{padding:"32px",textAlign:"center",color:"#475569",fontSize:13}}>
                      لا توجد شحنات في هذه الفترة / الفلتر المحدد
                    </td></tr>
                  ):visible.map((s,i)=>(
                    <tr key={s.id} style={{borderTop:"1px solid #1e293b",background:i%2===0?"transparent":"rgba(255,255,255,0.01)"}}>
                      <td style={{padding:"12px 14px",fontFamily:"monospace",fontSize:13,color:"#6366f1"}}>{s.id}</td>
                      <td style={{padding:"12px 14px",color:"#64748b",fontSize:12,whiteSpace:"nowrap"}}>{arDate(s.date)}</td>
                      <td style={{padding:"12px 14px",fontSize:13}}>{s.customer}</td>
                      <td style={{padding:"12px 14px",color:"#94a3b8",fontSize:12}}>{s.agent}</td>
                      <td style={{padding:"12px 14px"}}>
                        <span style={{background:s.status==="مُسلَّمة"?"rgba(34,197,94,0.12)":"rgba(245,158,11,0.12)",color:s.status==="مُسلَّمة"?"#22c55e":"#f59e0b",padding:"3px 9px",borderRadius:6,fontSize:11}}>{s.status}</span>
                      </td>
                      <td style={{padding:"12px 14px"}}>
                        <span style={{background:payBg(s.payment),color:payColor(s.payment),padding:"3px 9px",borderRadius:6,fontSize:11}}>
                          {s.payment==="كاش"?"💵 كاش":"💳 مدفوع"}
                        </span>
                      </td>
                      <td style={{padding:"12px 14px",fontWeight:600,color:payColor(s.payment)}}>{s.amount.toLocaleString("ar-SA")} ر.س</td>
                      <td style={{padding:"12px 14px",color:"#64748b",fontSize:12}}>{s.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ─ ENTRY ─────────────────────────────────────── */}
        {activeTab==="entry"&&(
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,alignItems:"start"}}>
            {/* Form */}
            <div style={{background:"#0f172a",border:"1px solid #1e293b",borderRadius:14,padding:22}}>
              <div style={{fontWeight:600,fontSize:15,marginBottom:18,display:"flex",alignItems:"center",gap:8}}>
                <span>➕</span> إضافة شحنة جديدة يدوياً
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                {[
                  {key:"id",    label:"رقم الشحنة",   placeholder:"NQ001250"},
                  {key:"customer",label:"اسم العميل",  placeholder:"محمد أحمد"},
                  {key:"amount",  label:"المبلغ (ر.س)",  placeholder:"450"},
                  {key:"time",    label:"وقت التسليم",  placeholder:"10:30",type:"time"},
                ].map(({key,label,placeholder,type})=>(
                  <div key={key}>
                    <label style={labelStyle}>{label}</label>
                    <input type={type||"text"} value={form[key]} onChange={e=>inp(key,e.target.value)}
                      placeholder={placeholder} style={inputStyle}/>
                  </div>
                ))}
                <div>
                  <label style={labelStyle}>التاريخ</label>
                  <input type="date" value={form.date} onChange={e=>inp("date",e.target.value)} style={inputStyle}/>
                </div>
                <div>
                  <label style={labelStyle}>المندوب</label>
                  <select value={form.agent} onChange={e=>inp("agent",e.target.value)} style={inputStyle}>
                    {INIT_AGENTS.map(a=><option key={a.id}>{a.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>طريقة الدفع</label>
                  <select value={form.payment} onChange={e=>inp("payment",e.target.value)} style={inputStyle}>
                    <option>كاش</option>
                    <option>مدفوع</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>الحالة</label>
                  <select value={form.status} onChange={e=>inp("status",e.target.value)} style={inputStyle}>
                    <option>مُسلَّمة</option>
                    <option>في الطريق</option>
                    <option>مرتجعة</option>
                  </select>
                </div>
              </div>
              {formMsg&&(
                <div style={{marginTop:14,padding:"9px 14px",borderRadius:8,background:formMsg.startsWith("✅")?"rgba(34,197,94,0.1)":"rgba(245,158,11,0.1)",color:formMsg.startsWith("✅")?"#22c55e":"#f59e0b",fontSize:13}}>
                  {formMsg}
                </div>
              )}
              <button onClick={addShipment} style={{
                marginTop:16,width:"100%",padding:"11px",borderRadius:9,border:"none",cursor:"pointer",
                background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",
                fontFamily:"inherit",fontSize:14,fontWeight:600,
              }}>حفظ الشحنة ➕</button>
            </div>

            {/* Instructions */}
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div style={{background:"#0f172a",border:"1px solid #1e293b",borderRadius:14,padding:20}}>
                <div style={{fontWeight:600,fontSize:14,marginBottom:14,color:"#a5b4fc"}}>📖 كيفية الوصول للداش بورد</div>
                {[
                  {n:"1",title:"فتح الكود",body:"اضغط على زر «⋮» أعلى يمين النافذة ← Edit Code لنسخ الكود الكامل."},
                  {n:"2",title:"تشغيل محلي",body:"افتح أي محرر (VS Code)، أنشئ مشروع React جديد، والصق الكود في App.jsx."},
                  {n:"3",title:"استضافة مجانية",body:"ارفعه على Vercel أو Netlify في دقائق – بتاخد رابط ثابت تفتحه من أي جهاز أو موبايل."},
                  {n:"4",title:"شاركه مع فريقك",body:"أرسل الرابط لأي شخص في فريقك – بدون تثبيت."},
                ].map(s=>(
                  <div key={s.n} style={{display:"flex",gap:12,marginBottom:14}}>
                    <div style={{width:26,height:26,borderRadius:"50%",background:"#6366f1",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,flexShrink:0}}>{s.n}</div>
                    <div>
                      <div style={{fontWeight:600,fontSize:13,marginBottom:2}}>{s.title}</div>
                      <div style={{color:"#94a3b8",fontSize:12,lineHeight:1.6}}>{s.body}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{background:"#0f172a",border:"1px solid rgba(99,102,241,0.3)",borderRadius:14,padding:18}}>
                <div style={{fontWeight:600,fontSize:13,color:"#a5b4fc",marginBottom:10}}>💡 ربط بيانات ناقل إكسبرس OTS</div>
                <div style={{color:"#94a3b8",fontSize:12,lineHeight:1.8}}>
                  لتغذية الداش بورد ببيانات حقيقية من OTS:
                  <br/>• <b style={{color:"#f1f5f9"}}>Export CSV</b> – صدّر التقرير من OTS، وارفع الملف هنا وبحوّله.
                  <br/>• <b style={{color:"#f1f5f9"}}>API ناقل</b> – إذا عندك صلاحية API، نربط الداش بورد مباشرة ويتحدث تلقائياً.
                  <br/>• <b style={{color:"#f1f5f9"}}>إدخال يدوي</b> – استخدم التبويب الحالي لإضافة الشحنات يدوياً.
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
