const AUTH="http://localhost:8080", PROD="http://localhost:8081", ORDER="http://localhost:8082", REP="http://localhost:8083";
let token=localStorage.getItem("jwt"), currentUser=localStorage.getItem("user"), cart=[], productMap={};
function headers(){return token?{"Authorization":"Bearer "+token,"Content-Type":"application/json"}:{"Content-Type":"application/json"};}
function vnd(n){return (Number(n)||0).toLocaleString("vi-VN")+" đ";}
function toast(msg,type="success"){const t=document.getElementById("toast");t.textContent=msg;t.className="toast "+type+" show";clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),3000);}
function showApp(){document.getElementById("loginView").classList.add("hidden");document.getElementById("registerView").classList.add("hidden");document.getElementById("appView").classList.remove("hidden");document.getElementById("userBadge").textContent=currentUser||"";loadProducts();}
function showLogin(){document.getElementById("loginView").classList.remove("hidden");document.getElementById("registerView").classList.add("hidden");document.getElementById("appView").classList.add("hidden");}
function showRegister(){document.getElementById("loginView").classList.add("hidden");document.getElementById("registerView").classList.remove("hidden");document.getElementById("appView").classList.add("hidden");}
function showLoginView(){showLogin();}
async function register(){
  const u=document.getElementById("regUser").value,p=document.getElementById("regPass").value;
  try{
    const r=await fetch(AUTH+"/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({userName:u,password:p})});
    if(r.ok){document.getElementById("regStatus").textContent="Đăng ký thành công";document.getElementById("regStatus").style.color="#16a34a";toast("Đăng ký thành công");}
    else {document.getElementById("regStatus").textContent="Đăng ký thất bại";document.getElementById("regStatus").style.color="#dc2626";toast("Đăng ký thất bại","error");}
  }catch(e){toast("Lỗi kết nối","error");}
}
async function verifyToken(){
  if(!token)return false;
  try{
    const r=await fetch(AUTH+"/auth",{headers:headers()});
    if(!r.ok){token=null;currentUser=null;localStorage.removeItem("jwt");localStorage.removeItem("user");return false;}
    return true;
  }catch(e){return false;}
}
async function login(){
  const u=document.getElementById("user").value,p=document.getElementById("pass").value;
  try{
    const r=await fetch(AUTH+"/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({userName:u,password:p})});
    if(r.ok){const d=await r.json();token=d.token;currentUser=u;localStorage.setItem("jwt",token);localStorage.setItem("user",u);document.getElementById("authStatus").textContent="";showApp();toast("Đăng nhập thành công");}
    else {document.getElementById("authStatus").textContent="Sai tài khoản";document.getElementById("authStatus").style.color="#e74c3c";toast("Sai tài khoản","error");}
  }catch(e){toast("Lỗi kết nối","error");}
}
function logout(){token=null;currentUser=null;localStorage.removeItem("jwt");localStorage.removeItem("user");cart=[];renderCart();showLogin();toast("Đã đăng xuất");}

// tabs
document.addEventListener("click",e=>{
  if(e.target.classList.contains("menu-btn")){
    document.querySelectorAll(".menu-btn").forEach(t=>t.classList.remove("active"));
    e.target.classList.add("active");
    const tab=e.target.dataset.tab;
    document.querySelectorAll(".tab-pane").forEach(c=>c.classList.remove("active"));
    document.getElementById("tab-"+tab).classList.add("active");
    if(tab==="sales")loadProducts();
    if(tab==="orders")loadOrders();
    if(tab==="reports")loadReports();
  }
});

async function loadProducts(){
  try{
    const r=await fetch(PROD+"/products",{headers:headers()});
    const data=await r.json();
    productMap={};
    data.forEach(p=>{productMap[p.id]=p.name;});
    const tb=document.querySelector("#products tbody");tb.innerHTML="";
    data.forEach(p=>{
      const stockClass=p.quantity>10?"stock-ok":(p.quantity>0?"stock-low":"stock-out");
      const disabled=p.quantity<=0?"disabled":"";
      const tr=document.createElement("tr");
      tr.innerHTML=`<td>${p.id}</td><td>${p.name}</td><td>${vnd(p.price)}</td><td><span class="stock-badge ${stockClass}">${p.quantity}</span></td><td><button class="btn-ghost btn-sm" onclick="viewProduct(${p.id})">Chi tiết</button> <button class="btn-add" ${disabled} onclick="addToCart(${p.id},'${p.name.replace(/'/g,"")}',${p.price},${p.quantity})">+ Thêm</button></td>`;
      tb.appendChild(tr);
    });
  }catch(e){toast("Lỗi tải sản phẩm","error");}
}
function addToCart(id,name,price,stock){
  const ex=cart.find(c=>c.id===id);
  if(ex){if(ex.qty<stock)ex.qty+=1;else{toast("Vượt tồn kho","error");return;}}
  else cart.push({id,name,price,qty:1,stock});
  renderCart();
}
function changeQty(id,delta){
  const c=cart.find(x=>x.id===id);if(!c)return;
  c.qty+=delta;
  if(c.qty<1)c.qty=1;
  if(c.qty>c.stock){c.qty=c.stock;toast("Vượt tồn kho","error");}
  renderCart();
}
function removeFromCart(id){cart=cart.filter(c=>c.id!==id);renderCart();}
function renderCart(){
  const el=document.getElementById("cart");el.innerHTML="";
  if(cart.length===0){el.innerHTML="<div class='cart-empty'>Chưa có sản phẩm</div>";}
  cart.forEach(c=>{
    const div=document.createElement("div");div.className="cart-item";
    div.innerHTML=`<div><div class="cart-name">${c.name}</div><div style="font-size:12px;color:#7f8c8d">${vnd(c.price)}</div></div>
      <div class="cart-qty"><button class="qty-btn" onclick="changeQty(${c.id},-1)">-</button><span>${c.qty}</span><button class="qty-btn" onclick="changeQty(${c.id},1)">+</button><button class="btn-remove" onclick="removeFromCart(${c.id})">Xóa</button></div>`;
    el.appendChild(div);
  });
  const total=cart.reduce((s,c)=>s+c.price*c.qty,0);
  document.getElementById("cartTotal").textContent=vnd(total);
}
async function createOrder(){
  if(cart.length===0){toast("Giỏ hàng trống","error");return;}
  const name=document.getElementById("custName").value,email=document.getElementById("custEmail").value;
  if(!name||!email){toast("Nhập tên và email","error");return;}
  const items=cart.map(c=>({productId:c.id,quantity:c.qty}));
  const totalAmount=cart.reduce((s,c)=>s+c.price*c.qty,0);
  const orderBody={customerName:name,customerEmail:email,status:"pending",totalAmount,items};
  try{
    const or=await fetch(ORDER+"/orders",{method:"POST",headers:headers(),body:JSON.stringify(orderBody)});
    if(!or.ok){toast("Tạo đơn thất bại","error");return;}
    const order=await or.json();
    // create order_items
    for(const c of cart){
      await fetch(ORDER+"/order_items",{method:"POST",headers:headers(),body:JSON.stringify({orderId:order.id,productId:c.id,quantity:c.qty})});
    }
    // reduce stock
    for(const c of cart){
      const pr=await fetch(PROD+"/products/"+c.id,{headers:headers()});const product=await pr.json();
      product.quantity=product.quantity-c.qty;
      await fetch(PROD+"/products/"+c.id,{method:"PUT",headers:headers(),body:JSON.stringify(product)});
    }
    cart=[];renderCart();
    document.getElementById("custName").value="";document.getElementById("custEmail").value="";
    toast("Đã tạo đơn #"+order.id);
    loadProducts();
  }catch(e){toast("Lỗi tạo đơn","error");}
}

async function loadOrders(){
  try{
    const r=await fetch(ORDER+"/orders",{headers:headers()});
    const data=await r.json();
    const tb=document.querySelector("#orders tbody");tb.innerHTML="";
    data.forEach(o=>{
      const tr=document.createElement("tr");
      const btn=o.status==="pending"?`<button class="btn-sm btn-complete" onclick="completeOrder(${o.id})">Hoàn thành</button>`:"";
      tr.innerHTML=`<td>${o.id}</td><td>${o.customerName}</td><td>${o.customerEmail}</td><td>${vnd(o.totalAmount)}</td><td><span class="status-badge status-${o.status}">${o.status}</span></td><td><button class="btn-ghost btn-sm" onclick="viewOrder(${o.id})">Chi tiết</button> ${btn} <button class="btn-remove" onclick="deleteOrder(${o.id})">Xóa</button></td>`;
      tb.appendChild(tr);
    });
  }catch(e){toast("Lỗi tải đơn hàng","error");}
}
async function completeOrder(id){
  await fetch(ORDER+"/orders/"+id,{method:"PUT",headers:headers(),body:JSON.stringify({status:"completed"})});
  toast("Đã hoàn thành đơn #"+id);
  loadOrders();
}

async function loadReports(){
  try{
    const o=await (await fetch(REP+"/reports/orders",{headers:headers()})).json();
    const p=await (await fetch(REP+"/reports/products",{headers:headers()})).json();
    const ot=document.querySelector("#orderReports tbody");ot.innerHTML="";
    o.forEach(x=>{const tr=document.createElement("tr");tr.innerHTML=`<td>${x.id}</td><td>${x.orderId}</td><td>${vnd(x.totalRevenue)}</td><td>${vnd(x.totalCost)}</td><td>${vnd(x.totalProfit)}</td><td><button class="btn-ghost btn-sm" onclick="viewOrderReport(${x.id})">Chi tiết</button> <button class="btn-remove" onclick="deleteOrderReport(${x.id})">Xóa</button></td>`;ot.appendChild(tr);});
    const pt=document.querySelector("#productReports tbody");pt.innerHTML="";
    p.forEach(x=>{const name=productMap[x.productId]?`#${x.productId} - ${productMap[x.productId]}`:`#${x.productId}`;const tr=document.createElement("tr");tr.innerHTML=`<td>${x.id}</td><td>${name}</td><td>${x.totalSold}</td><td>${x.stock}</td><td>${vnd(x.revenue)}</td><td>${vnd(x.cost)}</td><td>${vnd(x.profit)}</td><td><button class="btn-ghost btn-sm" onclick="viewProductReport(${x.id})">Chi tiết</button> <button class="btn-remove" onclick="deleteProductReport(${x.id})">Xóa</button></td>`;pt.appendChild(tr);});
    const totalRev=o.reduce((s,x)=>s+(x.totalRevenue||0),0);
    const totalCost=o.reduce((s,x)=>s+(x.totalCost||0),0);
    const totalProfit=o.reduce((s,x)=>s+(x.totalProfit||0),0);
    document.getElementById("kpiOrders").textContent=o.length;
    document.getElementById("kpiRev").textContent=vnd(totalRev);
    document.getElementById("kpiCost").textContent=vnd(totalCost);
    document.getElementById("kpiProfit").textContent=vnd(totalProfit);
    const orSel=document.getElementById("orderReportId");orSel.innerHTML="";
    o.forEach(x=>{const opt=document.createElement("option");opt.value=x.orderId;opt.textContent="#"+x.orderId;orSel.appendChild(opt);});
    const pr=await fetch(PROD+"/products",{headers:headers()});const prods=await pr.json();
    prods.forEach(p=>{productMap[p.id]=p.name;});
    const prSel=document.getElementById("productReportId");prSel.innerHTML="";
    prods.forEach(x=>{const opt=document.createElement("option");opt.value=x.id;opt.textContent=x.name+" (#"+x.id+")";prSel.appendChild(opt);});
  }catch(e){toast("Lỗi tải báo cáo","error");}
}
async function createOrderReport(){
  const id=document.getElementById("orderReportId").value; if(!id)return;
  const cost=parseFloat(document.getElementById("orderCost").value);
  if(isNaN(cost)){toast("Nhập chi phí","error");return;}
  await fetch(REP+"/reports/orders",{method:"POST",headers:headers(),body:JSON.stringify({orderId:parseInt(id),totalCost:cost})});
  toast("Đã tạo báo cáo đơn");
  loadReports();
}
async function createProductReport(){
  const pid=document.getElementById("productReportId").value; if(!pid)return;
  const cost=parseFloat(document.getElementById("productCost").value);
  if(isNaN(cost)){toast("Nhập chi phí","error");return;}
  await fetch(REP+"/reports/products",{method:"POST",headers:headers(),body:JSON.stringify({productId:parseInt(pid),cost:cost})});
  toast("Đã tạo báo cáo SP");
  loadReports();
}

function kvRow(k,v){return `<div class="k">${k}</div><div class="v">${v}</div>`;}
function openModal(title,html){document.getElementById("modalTitle").textContent=title;document.getElementById("modalBody").innerHTML=html;document.getElementById("modal").classList.remove("hidden");}
function closeModal(){document.getElementById("modal").classList.add("hidden");}
async function viewProduct(id){
  const r=await fetch(PROD+"/products/"+id,{headers:headers()});const d=await r.json();
  let html=`<div class="kv">
    ${kvRow("Mã SP",d.id)}
    ${kvRow("Tên sản phẩm",d.name||"-")}
    ${kvRow("Mô tả",d.description||"-")}
    ${kvRow("Giá bán",`<span class="money">${vnd(d.price)}</span>`)}
    ${kvRow("Tồn kho",d.quantity)}
    ${d.createdAt?kvRow("Ngày tạo",d.createdAt):""}
    ${d.updatedAt?kvRow("Ngày cập nhật",d.updatedAt):""}
  </div>`;
  openModal("Chi tiết sản phẩm #"+id,html);
}
async function viewOrder(id){
  const r=await fetch(ORDER+"/orders/"+id,{headers:headers()});const d=await r.json();
  let itemsHtml="";
  if(Array.isArray(d.items)&&d.items.length){
    itemsHtml=`<table class="items-table"><thead><tr><th>Product ID</th><th>Số lượng</th></tr></thead><tbody>`+d.items.map(it=>`<tr><td>${it.productId}</td><td>${it.quantity}</td></tr>`).join("")+`</tbody></table>`;
  } else if(Array.isArray(d.orderItems)&&d.orderItems.length){
    itemsHtml=`<table class="items-table"><thead><tr><th>Product ID</th><th>Số lượng</th></tr></thead><tbody>`+d.orderItems.map(it=>`<tr><td>${it.productId}</td><td>${it.quantity}</td></tr>`).join("")+`</tbody></table>`;
  }
  const html=`<div class="kv">
    ${kvRow("Mã đơn",d.id)}
    ${kvRow("Khách hàng",d.customerName||"-")}
    ${kvRow("Email",d.customerEmail||"-")}
    ${kvRow("Trạng thái",`<span class="status-badge status-${d.status}">${d.status}</span>`)}
    ${kvRow("Tổng tiền",`<span class="money">${vnd(d.totalAmount)}</span>`)}
    ${d.createdAt?kvRow("Ngày tạo",d.createdAt):""}
    ${d.updatedAt?kvRow("Ngày cập nhật",d.updatedAt):""}
  </div>${itemsHtml}`;
  openModal("Chi tiết đơn hàng #"+id,html);
}
async function viewOrderReport(id){
  const r=await fetch(REP+"/reports/orders/"+id,{headers:headers()});const d=await r.json();
  const html=`<div class="kv">
    ${kvRow("Mã báo cáo",d.id)}
    ${kvRow("Mã đơn hàng",d.orderId)}
    ${kvRow("Doanh thu",`<span class="money">${vnd(d.totalRevenue)}</span>`)}
    ${kvRow("Chi phí",`<span class="money">${vnd(d.totalCost)}</span>`)}
    ${kvRow("Lợi nhuận",`<span class="money">${vnd(d.totalProfit)}</span>`)}
  </div>`;
  openModal("Chi tiết báo cáo đơn #"+id,html);
}
async function viewProductReport(id){
  const r=await fetch(REP+"/reports/products/"+id,{headers:headers()});const d=await r.json();
  let pname=productMap[d.productId];
  if(!pname){try{const pr=await fetch(PROD+"/products/"+d.productId,{headers:headers()});const pd=await pr.json();pname=pd.name;productMap[d.productId]=pname;}catch(e){}}
  const prodLabel=pname?`#${d.productId} - ${pname}`:`#${d.productId}`;
  const html=`<div class="kv">
    ${kvRow("Mã báo cáo",d.id)}
    ${kvRow("Mã báo cáo đơn",d.orderReportId!=null?d.orderReportId:"—")}
    ${kvRow("Sản phẩm",prodLabel)}
    ${kvRow("Đã bán",d.totalSold!=null?d.totalSold:0)}
    ${d.stock!=null?kvRow("Tồn kho",d.stock):""}
    ${kvRow("Doanh thu",`<span class="money">${vnd(d.revenue)}</span>`)}
    ${kvRow("Chi phí",`<span class="money">${vnd(d.cost)}</span>`)}
    ${kvRow("Lợi nhuận",`<span class="money">${vnd(d.profit)}</span>`)}
  </div>`;
  openModal("Chi tiết báo cáo SP #"+id,html);
}
function closeModal(){document.getElementById("modal").classList.add("hidden");}
async function deleteOrder(id){if(!confirm("Xóa đơn #"+id+"?"))return;await fetch(ORDER+"/orders/"+id,{method:"DELETE",headers:headers()});toast("Đã xóa đơn #"+id);loadOrders();}
async function deleteOrderReport(id){if(!confirm("Xóa báo cáo đơn #"+id+"?"))return;await fetch(REP+"/reports/orders/"+id,{method:"DELETE",headers:headers()});toast("Đã xóa");loadReports();}
async function deleteProductReport(id){if(!confirm("Xóa báo cáo SP #"+id+"?"))return;await fetch(REP+"/reports/products/"+id,{method:"DELETE",headers:headers()});toast("Đã xóa");loadReports();}

// init
(async function init(){
  if(token){
    const ok=await verifyToken();
    if(ok)showApp();else showLogin();
  }else showLogin();
})();