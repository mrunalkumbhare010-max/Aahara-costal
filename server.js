const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
const ROOT = __dirname, PUBLIC = path.join(ROOT, "public");
const DB = path.join(ROOT, "data.json");
const seed = {
  products: [
    {id:1,name:"Alphonso Mango",category:"Fruits",price:180,unit:"500 g",emoji:"🥭",tag:"Seasonal"},
    {id:2,name:"Organic Bananas",category:"Fruits",price:65,unit:"6 pcs",emoji:"🍌",tag:"Organic"},
    {id:3,name:"Fresh Avocado",category:"Fruits",price:120,unit:"2 pcs",emoji:"🥑",tag:"Fresh"},
    {id:4,name:"Farm Tomatoes",category:"Vegetables",price:42,unit:"500 g",emoji:"🍅",tag:"Farm fresh"},
    {id:5,name:"Baby Spinach",category:"Vegetables",price:55,unit:"200 g",emoji:"🥬",tag:"Organic"},
    {id:6,name:"Carrots",category:"Vegetables",price:48,unit:"500 g",emoji:"🥕",tag:"Fresh"},
    {id:7,name:"Cold Pressed Coconut Oil",category:"Organic",price:260,unit:"500 ml",emoji:"🥥",tag:"Natural"},
    {id:8,name:"Raw Forest Honey",category:"Organic",price:320,unit:"250 g",emoji:"🍯",tag:"Unprocessed"},
    {id:9,name:"A2 Cow Ghee",category:"Organic",price:490,unit:"250 ml",emoji:"🫙",tag:"Small batch"},
    {id:10,name:"Coastal Red Rice",category:"Staples",price:95,unit:"1 kg",emoji:"🍚",tag:"Local"},
    {id:11,name:"Toor Dal",category:"Staples",price:135,unit:"1 kg",emoji:"🫘",tag:"Daily essential"},
    {id:12,name:"Whole Wheat Atta",category:"Staples",price:78,unit:"1 kg",emoji:"🌾",tag:"Stone ground"}
  ],
  orders: []
};
function db(){ if(!fs.existsSync(DB)) fs.writeFileSync(DB, JSON.stringify(seed,null,2)); return JSON.parse(fs.readFileSync(DB)); }
function save(x){fs.writeFileSync(DB,JSON.stringify(x,null,2));}
function send(res,status,data,type="application/json"){res.writeHead(status,{"Content-Type":type,"Access-Control-Allow-Origin":"*"});res.end(type==="application/json"?JSON.stringify(data):data);}
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  if(req.method==="OPTIONS"){res.writeHead(204,{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"GET,POST,OPTIONS"});return res.end();}
  if(u.pathname==="/api/products"&&req.method==="GET") return send(res,200,db().products);
  if(u.pathname==="/api/orders"&&req.method==="POST"){
    let body="";req.on("data",c=>body+=c);req.on("end",()=>{
      try{
        const b=JSON.parse(body), d=db();
        if(!b.customer?.name||!b.customer?.phone||!b.customer?.address||!["Whitefield","Sarjapur Road","Marathahalli","HSR Layout"].includes(b.customer?.zone)||!Array.isArray(b.items)||!b.items.length) return send(res,400,{error:"Please provide your contact, choose one of the four launch zones, enter your address and add items."});
        const items=b.items.map(i=>{const p=d.products.find(x=>x.id===i.id);if(!p)throw Error("A product is unavailable.");return {...p,qty:Math.max(1,Math.min(99,Number(i.qty)||1))};});
        const subtotal=items.reduce((s,i)=>s+i.price*i.qty,0), delivery=subtotal>=299?0:35;
        const order={id:"AH"+Date.now().toString().slice(-8),createdAt:new Date().toISOString(),customer:b.customer,items,subtotal,delivery,total:subtotal+delivery,status:"Received"};
        d.orders.unshift(order);save(d);send(res,201,order);
      }catch(e){send(res,400,{error:e.message||"Invalid order"});}
    });return;
  }
  if(u.pathname==="/api/admin/orders"&&req.method==="GET") return send(res,200,db().orders);
  if(u.pathname.startsWith("/api/orders/")&&req.method==="POST"){
    let body="";req.on("data",c=>body+=c);req.on("end",()=>{
      try{const id=u.pathname.split("/").pop(), b=JSON.parse(body), d=db(), o=d.orders.find(x=>x.id===id);
        if(!o)return send(res,404,{error:"Order not found"});
        if(!["Received","Accepted","Picked up","Out for delivery","Delivered","Cancelled"].includes(b.status))return send(res,400,{error:"Invalid status"});
        o.status=b.status;save(d);return send(res,200,o);
      }catch(e){return send(res,400,{error:"Invalid request"});}
    });return;
  }
  let p=path.join(PUBLIC, u.pathname==="/"?"index.html":decodeURIComponent(u.pathname));
  if(!p.startsWith(PUBLIC)){res.writeHead(403);return res.end("Forbidden");}
  fs.readFile(p,(e,data)=>{if(e)return send(res,404,"Not found","text/plain");const ext=path.extname(p);send(res,200,data,({".html":"text/html",".css":"text/css",".js":"text/javascript",".json":"application/json",".webmanifest":"application/manifest+json"}[ext]||"application/octet-stream"));});
});
const port=process.env.PORT||3000;server.listen(port,()=>console.log(`Ahara Coastal running at http://localhost:${port}`));