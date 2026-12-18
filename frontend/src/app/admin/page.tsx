"use client";
import {useState, type FormEvent} from "react";
import s from "./panel.module.css";

type Item={id:number;name:string;price:string;currency:string;category:number;description:string;image:string;visible:boolean};
type Menu={products:Item[];categories:{name:string;id:number;active:boolean}[]};
const filters=["All","Needs price","On menu","Hidden"];
const statusOf=(p:Item)=>Number(p.price)<=0?1:p.visible?2:3;
function photo(url:string){
  if(url.startsWith("/api/products/uploads/"))return "http://127.0.0.1:5000"+url;
  return /^https?:\/\//.test(url)?url:"";
}

export default function Admin(){
 const [token,setToken]=useState("");
 const [data,setData]=useState<Menu>({products:[],categories:[]});
 const [item,setItem]=useState<Item|null>(null);
 const [query,search]=useState("");
 const [tab,select]=useState(0);
 const [message,notify]=useState("");
 const [busy,setBusy]=useState(false);
 function logout(){setToken("");setItem(null);setData({products:[],categories:[]});notify("");search("");select(0)}
 async function request(path:string,opts:RequestInit={},key=token){
   const r=await fetch("http://127.0.0.1:5051"+path,{...opts,headers:{...opts.headers,...(key?{Authorization:"Bearer "+key}:{})}});
   if(r.status===401 && key){logout();throw Error("Session expired. Please sign in again.")}
   const result=await r.json().catch(()=>({}));
   if(!r.ok)throw Error(result.error||(r.status===413?"Upload must be under 5 MB.":"Request failed. Check the admin terminal."));
   return result;
 }
 async function run(work:()=>Promise<void>){
   if(busy)return;
   setBusy(true);notify("");
   try{await work()}catch(err){notify(err instanceof TypeError?"Cannot connect. Start the admin ZIP and open localhost:3000/admin.":err instanceof Error?err.message:"Try again.")}
   finally{setBusy(false)}
 }
 function login(e:FormEvent<HTMLFormElement>){
   e.preventDefault();
   const password=new FormData(e.currentTarget).get("password");
   void run(async()=>{
     const session=await request("/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});
     const menu:Menu=await request("/menu",{},session.token);
     setData(menu);setToken(session.token);
   })
 }
 function save(e:FormEvent<HTMLFormElement>){
   e.preventDefault();if(!item)return;
   const body=new FormData(e.currentTarget);
   body.set("visible",String(body.has("visible")));
   void run(async()=>{
     await request("/products/"+item.id,{method:"POST",body});
     setItem(null);setData(await request("/menu"));notify(body.get("visible")==="true"?"Saved to the menu.":"Saved as hidden.");
   })
 }
 function remove(p:Item){
   if(!confirm("Permanently delete "+p.name+" from the database?"))return;
   void run(async()=>{
     await request("/products/"+p.id+"?confirm="+p.id,{method:"DELETE"});
     setItem(null);setData(await request("/menu"));notify("Product deleted.");
   })
 }
 const list=data.products.filter(p=>(!tab||statusOf(p)===tab)&&[p.name,p.description,data.categories.find(c=>c.id===p.category)?.name].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 return <main className={s.page} dir="ltr"><section className={s.wrap}>
  <header><div><strong lang="ar">كرم الشيخ</strong><small>MENU ADMIN</small></div>
    <a href="/menu" target="_blank" rel="noreferrer">View menu ↗</a>
    {token&&<button disabled={busy} onClick={logout}>Sign out</button>}</header>
  {!token?<form className={s.login} onSubmit={login}>
    <small>KARAM EL SHEIKH</small><h1>Admin sign in</h1>
    <label>Local admin password<input name="password" type="password" required autoComplete="current-password"/></label>
    <button className={s.gold} disabled={busy}>Sign in</button>
    <p role="status">{message}</p></form>
  :item?<form key={item.id} className={s.editor} onSubmit={save}>
    <button type="button" disabled={busy} onClick={()=>{setItem(null);notify("")}}>← Products</button>
    <h1>{item.id?"Edit product":"Add product"}</h1>
    <div className={s.columns}><div>
    {photo(item.image)&&<img className={s.hero} src={photo(item.image)} alt={item.name}/>}
    <label>New main photo<input name="image" type="file" accept="image/png,image/jpeg,image/webp"/></label>
    <p>JPG, PNG or WebP · under 5 MB</p>
    </div><div>
    <label>Product name<input dir="auto" name="name" required maxLength={150} defaultValue={item.name}/></label>
    <label>Category<select name="category" defaultValue={item.category} required>{data.categories.map(c=><option key={c.id} value={c.id}>{c.name}{!c.active?" (inactive)":""}</option>)}</select></label>
    <label>Description / Arabic name<textarea dir="auto" name="description" defaultValue={item.description}/></label>
    <div className={s.prices}>
    <label>Price<input type="number" name="price" min="0.01" step="0.01" required placeholder="0.00" defaultValue={Number(item.price)>0?item.price:""}/></label>
    <label>Currency<input required name="currency" maxLength={3} pattern="[A-Za-z]{3}" defaultValue={item.currency}/></label></div>
    <label><input type="checkbox" name="visible" defaultChecked={item.visible}/> Show on public menu</label>
    <button className={s.gold} disabled={busy}>Save changes</button>
    {!!item.id&&<button type="button" className={s.danger} disabled={busy} onClick={()=>remove(item)}>Delete product</button>}
    <p role="status">{message}</p></div></div></form>
  :<>
    <div className={s.bar}><h1>Products</h1>
    <button className={s.gold} onClick={()=>{notify("");setItem({id:0,name:"",description:"",currency:"USD",price:"",image:"",category:data.categories.find(c=>c.active)?.id??0,visible:true})}}>+ Add product</button></div>
    <nav>{filters.map((f,i)=><button key={f} aria-pressed={i===tab} onClick={()=>{select(i);search("")}}>{f} · {data.products.filter(p=>!i||statusOf(p)===i).length}</button>)}</nav>
    <input type="search" aria-label="Search products" placeholder="Search by product or category" value={query} onChange={e=>search(e.target.value)}/>
    <p role="status">{message}</p>
    {!list.length&&<p>No matching products.</p>}
    {list.map(p=><button className={s.row} key={p.id} onClick={()=>{notify("");setItem(p)}}>
      {photo(p.image)?<img src={photo(p.image)} alt=""/>:<span>♛</span>}
      <span><small>{data.categories.find(c=>c.id===p.category)?.name}</small>{p.name}</span>
      <span>{Number(p.price)>0?p.price+" "+p.currency:"—"}<small>{filters[statusOf(p)]}</small></span>
      <span>›</span></button>)}
  </>}
 </section></main>
}
