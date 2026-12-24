const AUTH="http://localhost:8080", PROD="http://localhost:8081", ORDER="http://localhost:8082", REP="http://localhost:8083";
let token=null;
function headers(){return token?{"Authorization":"Bearer "+token,"Content-Type":"application/json"}:{"Content-Type":"application/json"};}
async function login(){
  const u=document.getElementById("user").value,p=document.getElementById("pass").value;
  const r=await fetch(AUTH+"/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({userName:u,password:p})});
  if(r.ok){const d=await r.json();token=d.token;document.getElementById("authStatus").textContent="Đăng nhập OK";document.getElementById("authStatus").style.color="green";}
  else document.getElementById("authStatus").textContent="Sai tài khoản";document.getElementById("authStatus").style.color="red";
}
async function loadProducts(){
  const r=await fetch(PROD+"/products",{headers:headers()});
  const data=await r.json();
  const tb=document.querySelector("#products tbody");tb.innerHTML="";
  data.forEach(p=>{const tr=document.createElement("tr");tr.innerHTML=`<td>${p.id}</td><td>${p.name}</td><td>${p.price}</td><td>${p.quantity}</td>`;tb.appendChild(tr);});
}
async function createOrder(){
  const name=document.getElementById("custName").value,email=document.getElementById("custEmail").value;
  const pid=parseInt(document.getElementById("prodId").value),qty=parseInt(document.getElementById("qty").value);
  // get product
  const pr=await fetch(PROD+"/products/"+pid,{headers:headers()});const product=await pr.json();
  if(product.quantity<qty){alert("Không đủ tồn kho");return;}
  const orderBody={customerName:name,customerEmail:email,status:"pending",items:[{productId:pid,quantity:qty}]};
  const or=await fetch(ORDER+"/orders",{method:"POST",headers:headers(),body:JSON.stringify(orderBody)});
  const order=await or.json();
  // update stock
  product.quantity=product.quantity-qty;
  await fetch(PROD+"/products/"+pid,{method:"PUT",headers:headers(),body:JSON.stringify(product)});
  // complete
  await fetch(ORDER+"/orders/"+order.id,{method:"PUT",headers:headers(),body:JSON.stringify({status:"completed"})});
  alert("Đã tạo & hoàn thành đơn #"+order.id);
  loadOrders();
}
async function loadOrders(){
  const r=await fetch(ORDER+"/orders",{headers:headers()});
  const data=await r.json();
  document.getElementById("orders").innerHTML=data.map(o=>`<p>#${o.id} ${o.customerName} - ${o.status} - ${o.totalAmount}</p>`).join("");
}
async function createOrderReport(){
  const id=prompt("orderId?"); if(!id)return;
  await fetch(REP+"/reports/orders",{method:"POST",headers:headers(),body:JSON.stringify({orderId:parseInt(id),totalCost:0})});
  alert("Đã tạo báo cáo đơn");
}
async function createProductReport(){
  const pid=prompt("productId?"); if(!pid)return;
  await fetch(REP+"/reports/products",{method:"POST",headers:headers(),body:JSON.stringify({productId:parseInt(pid)})});
  alert("Đã tạo báo cáo SP");
}
async function loadReports(){
  const o=await (await fetch(REP+"/reports/orders",{headers:headers()})).json();
  const p=await (await fetch(REP+"/reports/products",{headers:headers()})).json();
  document.getElementById("reports").innerHTML="<h3>Order reports</h3>"+o.map(x=>`<p>#${x.id} order ${x.orderId} rev ${x.totalRevenue} profit ${x.totalProfit}</p>`).join("")+
    "<h3>Product reports</h3>"+p.map(x=>`<p>#${x.id} prod ${x.productId} sold ${x.totalSold} profit ${x.profit}</p>`).join("");
}
